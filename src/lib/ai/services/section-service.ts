import type { Flashcard, GlossaryTerm, StudyGuideSection } from "../ai-types";
import type { DocumentKnowledge } from "../knowledge/knowledge-types";
import { normalizeStudyPack } from "../normalize/study-pack-normalizer";
import { capInput, SERVICE_TIMEOUT_MS, LOCAL_SERVICE_TIMEOUT_MS, isLocalProvider } from "../constants";
import { getOrchestrator } from "../orchestrator/ai-orchestrator";
import { parseJSON } from "../parser/json-parser";
import { withRetry } from "../safety/retry-system";
import { validateStudyPack } from "../validation/study-pack-validator";
import type { ServiceResult } from "./types";
import {
  buildSummaryPrompt,
  buildFlashcardsPrompt,
  buildStudyGuidePrompt,
  buildGlossaryPrompt,
} from "@/prompts/section-prompts";
import { logAIEvent, logError } from "@/lib/debug";

function describeError(lastError: Error | null, feature: string): string {
  const msg = lastError?.message?.toLowerCase() ?? "";
  if (msg.includes("rate limit") || msg.includes("429") || msg.includes("too many") || msg.includes("tokens")) {
    return `Rate limit reached. Wait 1 minute for reset, then try again.`;
  }
  if (msg.includes("timed out") || msg.includes("timeout")) {
    return `AI request timed out. Try again or switch to a different provider.`;
  }
  if (msg.includes("api key") || msg.includes("unauthorized") || msg.includes("401")) {
    return `API key is invalid. Check your key in Settings.`;
  }
  return `Could not generate ${feature}. Check your AI provider in Settings and try again.`;
}

export async function generateSummaryService(
  sourceText: string,
  knowledge?: DocumentKnowledge
): Promise<ServiceResult<string>> {
  const start = Date.now();
  logAIEvent({ feature: "Summary", stage: "Start", message: "Generating" });

  const input = capInput(sourceText);
  if (!input) return { success: false, error: "No source text." };

  const { data, usedFallback, lastError } = await withRetry(
    async () => {
      const prompt = buildSummaryPrompt(input, knowledge);
      const orchestrator = getOrchestrator();
      const response = await orchestrator.complete({
          systemPrompt: prompt.system,
          userPrompt: prompt.user,
          maxTokens: 2048,
          timeoutMs: isLocalProvider() ? LOCAL_SERVICE_TIMEOUT_MS : SERVICE_TIMEOUT_MS,
          maxRetries: 0,
          label: "summary",
        });
      const parsed = parseJSON(response.text);
      if (!parsed.ok) throw new Error("Parse failed");
      const obj = parsed.data as Record<string, unknown>;
      const summary =
        typeof obj.summary === "string" && obj.summary.length > 0
          ? obj.summary
          : null;
      if (!summary) throw new Error("No summary in response");
      return summary;
    },
    { retries: 1, fallback: () => "", label: "SummaryService" }
  );

  const elapsed = Date.now() - start;

  if (usedFallback || !data) {
    logError("Summary", "Failed", { durationMs: elapsed });
    return { success: false, error: describeError(lastError, "summary") };
  }

  logAIEvent({
    feature: "Summary",
    stage: "Complete",
    message: `Generated ${data.length} chars`,
    durationMs: elapsed,
  });
  return { success: true, data };
}

export async function generateFlashcardsService(
  sourceText: string,
  knowledge?: DocumentKnowledge
): Promise<ServiceResult<Flashcard[]>> {
  const start = Date.now();
  logAIEvent({ feature: "Flashcards", stage: "Start", message: "Generating" });

  const input = capInput(sourceText);
  if (!input) return { success: false, error: "No source text." };

  const { data, usedFallback, lastError } = await withRetry(
    async () => {
      const prompt = buildFlashcardsPrompt(input, knowledge);
      const orchestrator = getOrchestrator();
      const response = await orchestrator.complete({
          systemPrompt: prompt.system,
          userPrompt: prompt.user,
          maxTokens: 4096,
          timeoutMs: isLocalProvider() ? LOCAL_SERVICE_TIMEOUT_MS : SERVICE_TIMEOUT_MS,
          maxRetries: 0,
          label: "flashcards",
        });
      const parsed = parseJSON(response.text);
      if (!parsed.ok) throw new Error("Parse failed");
      const obj = parsed.data as Record<string, unknown>;
      const raw = Array.isArray(obj.flashcards) ? obj.flashcards : [];
      const validated = validateStudyPack({
        summary: "",
        flashcards: raw,
        studyGuide: [],
        glossary: [],
      });
      const normalized = normalizeStudyPack(validated);
      if (normalized.flashcards.length === 0) throw new Error("No flashcards");
      return normalized.flashcards;
    },
    {
      retries: 1,
      fallback: () => [] as Flashcard[],
      label: "FlashcardsService",
    }
  );

  const elapsed = Date.now() - start;

  if (usedFallback || data.length === 0) {
    logError("Flashcards", "Failed", { durationMs: elapsed });
    return { success: false, error: describeError(lastError, "flashcards") };
  }

  logAIEvent({
    feature: "Flashcards",
    stage: "Complete",
    message: `Generated ${data.length} cards`,
    durationMs: elapsed,
  });
  return { success: true, data };
}

export async function generateStudyGuideService(
  sourceText: string,
  knowledge?: DocumentKnowledge
): Promise<ServiceResult<StudyGuideSection[]>> {
  const start = Date.now();
  logAIEvent({ feature: "Study Guide", stage: "Start", message: "Generating" });

  const input = capInput(sourceText);
  if (!input) return { success: false, error: "No source text." };

  const { data, usedFallback, lastError } = await withRetry(
    async () => {
      const prompt = buildStudyGuidePrompt(input, knowledge);
      const orchestrator = getOrchestrator();
      const response = await orchestrator.complete({
          systemPrompt: prompt.system,
          userPrompt: prompt.user,
          maxTokens: 4096,
          timeoutMs: isLocalProvider() ? LOCAL_SERVICE_TIMEOUT_MS : SERVICE_TIMEOUT_MS,
          maxRetries: 0,
          label: "study-guide",
        });
      const parsed = parseJSON(response.text);
      if (!parsed.ok) throw new Error("Parse failed");
      const obj = parsed.data as Record<string, unknown>;
      const raw = Array.isArray(obj.studyGuide)
        ? obj.studyGuide
        : Array.isArray(obj.study_guide)
          ? obj.study_guide
          : [];
      const validated = validateStudyPack({
        summary: "",
        flashcards: [],
        studyGuide: raw as unknown[],
        glossary: [],
      });
      const normalized = normalizeStudyPack(validated);
      if (normalized.studyGuide.length === 0) throw new Error("No guide");
      return normalized.studyGuide;
    },
    {
      retries: 1,
      fallback: () => [] as StudyGuideSection[],
      label: "StudyGuideService",
    }
  );

  const elapsed = Date.now() - start;

  if (usedFallback || data.length === 0) {
    logError("Study Guide", "Failed", { durationMs: elapsed });
    return { success: false, error: describeError(lastError, "study guide") };
  }

  logAIEvent({
    feature: "Study Guide",
    stage: "Complete",
    message: `Generated ${data.length} sections`,
    durationMs: elapsed,
  });
  return { success: true, data };
}

export async function generateGlossaryService(
  sourceText: string,
  knowledge?: DocumentKnowledge
): Promise<ServiceResult<GlossaryTerm[]>> {
  const start = Date.now();
  logAIEvent({ feature: "Glossary", stage: "Start", message: "Generating" });

  const input = capInput(sourceText);
  if (!input) return { success: false, error: "No source text." };

  const { data, usedFallback, lastError } = await withRetry(
    async () => {
      const prompt = buildGlossaryPrompt(input, knowledge);
      const orchestrator = getOrchestrator();
      const response = await orchestrator.complete({
          systemPrompt: prompt.system,
          userPrompt: prompt.user,
          maxTokens: 2048,
          timeoutMs: isLocalProvider() ? LOCAL_SERVICE_TIMEOUT_MS : SERVICE_TIMEOUT_MS,
          maxRetries: 0,
          label: "glossary",
        });
      const parsed = parseJSON(response.text);
      if (!parsed.ok) throw new Error("Parse failed");
      const obj = parsed.data as Record<string, unknown>;
      const raw = Array.isArray(obj.glossary) ? obj.glossary : [];
      const validated = validateStudyPack({
        summary: "",
        flashcards: [],
        studyGuide: [],
        glossary: raw,
      });
      const normalized = normalizeStudyPack(validated);
      if (normalized.glossary.length === 0) throw new Error("No glossary");
      return normalized.glossary;
    },
    {
      retries: 1,
      fallback: () => [] as GlossaryTerm[],
      label: "GlossaryService",
    }
  );

  const elapsed = Date.now() - start;

  if (usedFallback || data.length === 0) {
    logError("Glossary", "Failed", { durationMs: elapsed });
    return { success: false, error: describeError(lastError, "glossary") };
  }

  logAIEvent({
    feature: "Glossary",
    stage: "Complete",
    message: `Generated ${data.length} terms`,
    durationMs: elapsed,
  });
  return { success: true, data };
}
