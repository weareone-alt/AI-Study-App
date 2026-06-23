import type { QuizQuestion, StudyPack } from "../ai-types";
import { normalizeQuiz } from "../normalize/quiz-normalizer";
import { normalizeStudyPack } from "../normalize/study-pack-normalizer";
import { getOrchestrator } from "../orchestrator/ai-orchestrator";
import {
  parseQuizResponse,
  parseStudyPackResponse,
} from "../parser/json-parser";
import { fallbackStudyPack } from "../safety/fallback-data";
import { withRetry } from "../safety/retry-system";
import { withTimeout } from "../safety/timeout-handler";
import { validateQuiz } from "../validation/quiz-validator";
import { validateStudyPack } from "../validation/study-pack-validator";
import type { ServiceResult } from "./types";
import {
  buildStudyPackSystemPrompt,
  buildStudyPackUserPrompt,
} from "@/prompts/study-pack";
import {
  buildQuestionBankSystemPrompt,
  buildQuestionBankUserPrompt,
  estimateQuestionCount,
} from "@/prompts/question-bank";
import { logAIEvent, logError, logWarning } from "@/lib/debug";

const MAX_INPUT_LENGTH = 100_000;
const SERVICE_TIMEOUT_MS = 60000;
const QUIZ_BANK_TIMEOUT_MS = 90000;
const CURRENT_QUIZ_VERSION = 2;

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
      quizBank: studyPack.quiz.length,
      studyGuide: studyPack.studyGuide.length,
      glossary: studyPack.glossary.length,
      summaryLength: studyPack.summary.length,
      quizVersion: studyPack.quizVersion,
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

  // Step 1: Generate study pack (summary, flashcards, study guide, glossary)
  const response = await withTimeout(
    orchestrator.complete({
      systemPrompt: buildStudyPackSystemPrompt(),
      userPrompt: buildStudyPackUserPrompt(inputText),
      maxTokens: 8192,
      label: "study-pack",
    }),
    SERVICE_TIMEOUT_MS,
    "StudyPackService"
  );

  logAIEvent({
    feature: "Study Pack",
    stage: "AI Response",
    message: "Study pack response received",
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
  const validated = validateStudyPack(rawData);
  const normalized = normalizeStudyPack(validated);

  logAIEvent({
    feature: "Study Pack",
    stage: "Normalize",
    message: "Study pack normalized",
    details: {
      requestId,
      flashcards: normalized.flashcards.length,
      studyGuide: normalized.studyGuide.length,
      glossary: normalized.glossary.length,
    },
  });

  // Step 2: Generate question bank
  const questionBank = await generateQuestionBank(
    inputText,
    requestId,
    orchestrator
  );

  return {
    id: crypto.randomUUID(),
    sourceFilename: filename,
    sourceText: inputText,
    summary: normalized.summary,
    flashcards: normalized.flashcards,
    quiz: questionBank,
    studyGuide: normalized.studyGuide,
    glossary: normalized.glossary,
    generatedAt: new Date().toISOString(),
    status: "completed",
    quizVersion: CURRENT_QUIZ_VERSION,
  };
}

async function generateQuestionBank(
  inputText: string,
  requestId: string,
  orchestrator: ReturnType<typeof getOrchestrator>
): Promise<QuizQuestion[]> {
  const questionCount = estimateQuestionCount(inputText);

  logAIEvent({
    feature: "Question Bank",
    stage: "Start",
    message: `Generating ${questionCount} questions`,
    details: {
      requestId,
      estimatedCount: questionCount,
      inputWords: inputText.split(/\s+/).length,
    },
  });

  try {
    const maxTokens = Math.min(2000 + 500 * questionCount, 16384);

    const response = await withTimeout(
      orchestrator.complete({
        systemPrompt: buildQuestionBankSystemPrompt(),
        userPrompt: buildQuestionBankUserPrompt(inputText, questionCount),
        maxTokens,
        label: "question-bank",
      }),
      QUIZ_BANK_TIMEOUT_MS,
      "QuestionBankService"
    );

    logAIEvent({
      feature: "Question Bank",
      stage: "AI Response",
      message: "Response received",
      details: {
        requestId,
        provider: response.provider,
        responseLength: response.text.length,
      },
      durationMs: response.latencyMs,
    });

    const parsed = parseQuizResponse(response.text);
    if (!parsed.ok) {
      logWarning("Question Bank", "Parse failed — returning empty bank", {
        stage: "Parse",
        details: { requestId },
      });
      return [];
    }

    const rawCount = parsed.data.quiz.length;
    const validated = validateQuiz(parsed.data.quiz);
    const normalized = normalizeQuiz(validated);

    const validatedCount = validated.questions.length;
    const finalCount = normalized.questions.length;

    logAIEvent({
      feature: "Question Bank",
      stage: "Validation",
      message: `${finalCount} questions accepted`,
      details: {
        requestId,
        aiReturned: rawCount,
        validated: validatedCount,
        rejected: rawCount - validatedCount,
        final: finalCount,
      },
    });

    return normalized.questions;
  } catch (e) {
    const message = e instanceof Error ? e.message : "Unknown error";
    logWarning("Question Bank", "Generation failed — returning empty bank", {
      stage: "Error",
      details: { requestId, error: message },
    });
    return [];
  }
}
