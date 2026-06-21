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

const MAX_INPUT_LENGTH = 100_000;
const SERVICE_TIMEOUT_MS = 60000;

export async function generateStudyPackService(
  text: string,
  filename: string
): Promise<ServiceResult<StudyPack>> {
  const start = Date.now();
  console.log(`[StudyPackService] Starting generation for "${filename}"`);

  const trimmed = text.trim();
  if (!trimmed) {
    return { success: false, error: "No text content to generate from." };
  }

  const inputText =
    trimmed.length > MAX_INPUT_LENGTH
      ? trimmed.slice(0, MAX_INPUT_LENGTH)
      : trimmed;

  const { data: studyPack, usedFallback } = await withRetry(
    () => generateWithPipeline(inputText, filename),
    {
      retries: 1,
      fallback: () => fallbackStudyPack(filename),
      label: "StudyPackService",
    }
  );

  const elapsed = Date.now() - start;

  if (usedFallback) {
    console.log(`[StudyPackService] Fallback used — ${elapsed}ms`);
    return {
      success: false,
      error: "AI generation temporarily unavailable. Please try again later.",
    };
  }

  console.log(
    `[StudyPackService] Success — ${elapsed}ms — ${studyPack.flashcards.length} flashcards, ${studyPack.glossary.length} terms`
  );
  return { success: true, data: studyPack };
}

async function generateWithPipeline(
  inputText: string,
  filename: string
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

  const parsed = parseStudyPackResponse(response.text);
  if (!parsed.ok) {
    throw new Error("Failed to parse AI response.");
  }

  const validated = validateStudyPack(
    parsed.data as unknown as Record<string, unknown>
  );
  const normalized = normalizeStudyPack(validated);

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
