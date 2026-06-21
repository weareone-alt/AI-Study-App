import type { StudyPack } from "../ai-types";
import { normalizeStudyPack } from "../normalize/study-pack-normalizer";
import { getOrchestrator } from "../orchestrator/ai-orchestrator";
import { parseStudyPackResponse } from "../parser/json-parser";
import { fallbackStudyPack } from "../safety/fallback-data";
import { withRetry } from "../safety/retry-system";
import { withTimeout } from "../safety/timeout-handler";
import { validateStudyPack } from "../validation/study-pack-validator";
import type { ServiceResult } from "./types";
import {
  buildStudyPackSystemPrompt,
  buildStudyPackUserPrompt,
} from "@/prompts/study-pack";
import { logAIEvent, logError, logWarning } from "@/lib/debug";

const MAX_INPUT_LENGTH = 100_000;
const SERVICE_TIMEOUT_MS = 60000;

export async function generateStudyPackService(
  text: string,
  filename: string
): Promise<ServiceResult<StudyPack>> {
  const start = Date.now();
  const requestId = `sp_${crypto.randomUUID().slice(0, 8)}`;

  logAIEvent({
    feature: "Study Pack",
    stage: "Start",
    message: `Generation started for "${filename}"`,
    details: {
      requestId,
      filenameLength: filename.length,
      inputLength: text.trim().length,
    },
  });

  const trimmed = text.trim();
  if (!trimmed) {
    return { success: false, error: "No text content to generate from." };
  }

  const inputText =
    trimmed.length > MAX_INPUT_LENGTH
      ? trimmed.slice(0, MAX_INPUT_LENGTH)
      : trimmed;

  const { data: studyPack, usedFallback } = await withRetry(
    () => generateWithPipeline(inputText, filename, requestId),
    {
      retries: 1,
      fallback: () => fallbackStudyPack(filename),
      label: "StudyPackService",
    }
  );

  const elapsed = Date.now() - start;

  if (usedFallback) {
    logWarning("Study Pack", "Fallback used", {
      stage: "Final",
      details: { requestId },
      durationMs: elapsed,
    });
    return {
      success: false,
      error: "AI generation temporarily unavailable. Please try again later.",
    };
  }

  logAIEvent({
    feature: "Study Pack",
    stage: "Final",
    message: "Generation complete",
    details: {
      requestId,
      flashcards: studyPack.flashcards.length,
      studyGuide: studyPack.studyGuide.length,
      glossary: studyPack.glossary.length,
      summaryLength: studyPack.summary.length,
    },
    durationMs: elapsed,
  });

  return { success: true, data: studyPack };
}

async function generateWithPipeline(
  inputText: string,
  filename: string,
  requestId: string
): Promise<StudyPack> {
  const orchestrator = getOrchestrator();

  const response = await withTimeout(
    orchestrator.complete({
      systemPrompt: buildStudyPackSystemPrompt(),
      userPrompt: buildStudyPackUserPrompt(inputText),
      maxTokens: 4096,
      label: "study-pack",
    }),
    SERVICE_TIMEOUT_MS,
    "StudyPackService"
  );

  logAIEvent({
    feature: "Study Pack",
    stage: "AI Response",
    message: "Response received",
    details: {
      requestId,
      provider: response.provider,
      responseLength: response.text.length,
    },
    durationMs: response.latencyMs,
  });

  const parsed = parseStudyPackResponse(response.text);
  if (!parsed.ok) {
    logError("Study Pack", "Parse failed", {
      stage: "Parse",
      details: { requestId, rawPreview: parsed.rawPreview },
    });
    throw new Error("Failed to parse AI response.");
  }

  const rawData = parsed.data as unknown as Record<string, unknown>;
  const flashcardsRaw = Array.isArray(rawData.flashcards)
    ? rawData.flashcards.length
    : 0;
  const glossaryRaw = Array.isArray(rawData.glossary)
    ? rawData.glossary.length
    : 0;

  logAIEvent({
    feature: "Study Pack",
    stage: "Parse",
    message: "Parsed successfully",
    details: { requestId, flashcardsRaw, glossaryRaw },
  });

  const validated = validateStudyPack(rawData);

  logAIEvent({
    feature: "Study Pack",
    stage: "Validate",
    message: "Validated",
    details: {
      requestId,
      flashcards: validated.flashcards.length,
      studyGuide: validated.studyGuide.length,
      glossary: validated.glossary.length,
      flashcardsLost: flashcardsRaw - validated.flashcards.length,
      glossaryLost: glossaryRaw - validated.glossary.length,
    },
  });

  const normalized = normalizeStudyPack(validated);

  logAIEvent({
    feature: "Study Pack",
    stage: "Normalize",
    message: "Normalized",
    details: {
      requestId,
      flashcards: normalized.flashcards.length,
      studyGuide: normalized.studyGuide.length,
      glossary: normalized.glossary.length,
    },
  });

  return {
    id: crypto.randomUUID(),
    sourceFilename: filename,
    sourceText: inputText,
    summary: normalized.summary,
    flashcards: normalized.flashcards,
    quiz: [],
    studyGuide: normalized.studyGuide,
    glossary: normalized.glossary,
    generatedAt: new Date().toISOString(),
    status: "completed",
  };
}
