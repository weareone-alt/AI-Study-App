import type { QuizConfig, QuizQuestion, QuizQuestionType } from "../ai-types";
import { normalizeQuiz } from "../normalize/quiz-normalizer";
import { getOrchestrator } from "../orchestrator/ai-orchestrator";
import { parseQuizResponse } from "../parser/json-parser";
import { fallbackQuiz } from "../safety/fallback-data";
import { withRetry } from "../safety/retry-system";
import { withTimeout } from "../safety/timeout-handler";
import { validateQuiz } from "../validation/quiz-validator";
import type { ServiceResult } from "./types";
import {
  buildQuizSystemPrompt,
  buildQuizUserPrompt,
} from "@/prompts/quiz-prompt";
import { logAIEvent, logError, logWarning } from "@/lib/debug";

const MAX_INPUT_LOCAL = 15_000;
const MAX_INPUT_CLOUD = 100_000;
const SERVICE_TIMEOUT_MS = 120000;

function getMaxInput(): number {
  const orchestrator = getOrchestrator();
  const dc = orchestrator.getDynamicConfig();
  const provider = dc?.provider ?? process.env.AI_PROVIDER ?? "ollama";
  return provider === "ollama" ? MAX_INPUT_LOCAL : MAX_INPUT_CLOUD;
}
const BUFFER_QUESTIONS = 3;

export async function generateQuizService(
  sourceText: string,
  config: QuizConfig
): Promise<ServiceResult<QuizQuestion[]>> {
  const start = Date.now();
  const requestId = `quiz_${crypto.randomUUID().slice(0, 8)}`;

  logAIEvent({
    feature: "Quiz Generation",
    stage: "Config",
    message: `Requested ${config.questionCount} questions`,
    details: {
      requestId,
      questionCount: config.questionCount,
      difficulty: config.difficulty,
      types: config.questionTypes.join("+"),
      mode: config.mode,
    },
  });

  const trimmed = sourceText.trim();
  if (!trimmed) {
    return { success: false, error: "No source text available." };
  }

  const maxInput = getMaxInput();
  const inputText =
    trimmed.length > maxInput ? trimmed.slice(0, maxInput) : trimmed;

  let lastPipelineError = "";
  const { data: questions, usedFallback } = await withRetry(
    async () => {
      try {
        return await generateWithPipeline(inputText, config, false, requestId);
      } catch (e) {
        lastPipelineError = e instanceof Error ? e.message : String(e);
        throw e;
      }
    },
    {
      retries: 1,
      fallback: fallbackQuiz,
      label: "QuizService",
    }
  );

  const elapsed = Date.now() - start;

  if (usedFallback || questions.length === 0) {
    logWarning("Quiz Generation", "No valid questions", {
      stage: "Final",
      details: {
        requestId,
        usedFallback,
        questionsReturned: questions.length,
        lastError: lastPipelineError,
      },
      durationMs: elapsed,
    });

    let errorMsg = "Could not generate quiz questions.";
    if (lastPipelineError.includes("API key")) {
      errorMsg += " Check your AI provider in Settings.";
    } else if (lastPipelineError.includes("timed out")) {
      errorMsg += " The AI provider timed out. Try a smaller question count or switch providers.";
    } else if (lastPipelineError.includes("rate limit") || lastPipelineError.includes("429")) {
      errorMsg += " Rate limit reached. Wait a moment and try again.";
    } else {
      errorMsg += " Try a different question type or difficulty. Check your AI provider in Settings.";
    }
    return { success: false, error: errorMsg };
  }

  if (questions.length < config.questionCount) {
    logWarning("Quiz Generation", "Count short — retrying with buffer", {
      stage: "Retry",
      details: {
        requestId,
        got: questions.length,
        requested: config.questionCount,
        buffer: BUFFER_QUESTIONS,
      },
    });

    try {
      const retryQuestions = await generateWithPipeline(
        inputText,
        config,
        true,
        requestId
      );
      if (retryQuestions.length > questions.length) {
        const retryElapsed = Date.now() - start;
        logAIEvent({
          feature: "Quiz Generation",
          stage: "Retry",
          message: "Buffer retry improved count",
          details: {
            requestId,
            before: questions.length,
            after: retryQuestions.length,
            requested: config.questionCount,
          },
          durationMs: retryElapsed,
        });
        return { success: true, data: retryQuestions };
      }
    } catch {
      // retry failed, use what we have
    }
  }

  logAIEvent({
    feature: "Quiz Generation",
    stage: "Final",
    message: `Returning ${questions.length}/${config.questionCount} questions`,
    details: {
      requestId,
      returned: questions.length,
      requested: config.questionCount,
    },
    durationMs: elapsed,
  });

  return { success: true, data: questions };
}

async function generateWithPipeline(
  inputText: string,
  config: QuizConfig,
  withBuffer: boolean,
  requestId: string
): Promise<QuizQuestion[]> {
  const requestCount = withBuffer
    ? config.questionCount + BUFFER_QUESTIONS
    : config.questionCount;

  const bufferedConfig: QuizConfig = { ...config, questionCount: requestCount };

  const orchestrator = getOrchestrator();
  const maxTokens = Math.min(2000 + 500 * requestCount, 16384);

  const response = await withTimeout(
    orchestrator.complete({
      systemPrompt: buildQuizSystemPrompt(),
      userPrompt: buildQuizUserPrompt(inputText, bufferedConfig),
      maxTokens,
      label: `quiz-${requestCount}q`,
    }),
    SERVICE_TIMEOUT_MS,
    "QuizService"
  );

  logAIEvent({
    feature: "Quiz Generation",
    stage: "AI Response",
    message: "Response received",
    details: {
      requestId,
      provider: response.provider,
      responseLength: response.text.length,
      withBuffer,
    },
    durationMs: response.latencyMs,
  });

  const parsed = parseQuizResponse(response.text);
  if (!parsed.ok) {
    logError("Quiz Generation", "Parse failed", {
      stage: "Parse",
      details: { requestId },
    });
    throw new Error("Failed to parse quiz response.");
  }

  const parsedCount = parsed.data.quiz.length;

  const validated = validateQuiz(parsed.data.quiz);
  const validatedCount = validated.questions.length;
  const validationLost = parsedCount - validatedCount;

  const normalized = normalizeQuiz(validated);
  const normalizedCount = normalized.questions.length;
  const normalizationLost = validatedCount - normalizedCount;

  const filtered = normalized.questions.filter((q) =>
    config.questionTypes.includes(q.type as QuizQuestionType)
  );
  const filteredCount = filtered.length;
  const filterLost = normalizedCount - filteredCount;

  const final = filtered.slice(0, config.questionCount);

  logAIEvent({
    feature: "Quiz Generation",
    stage: "Pipeline",
    message: `${final.length}/${config.questionCount} questions through pipeline`,
    details: {
      requestId,
      requested: requestCount,
      parsed: parsedCount,
      validated: validatedCount,
      validationLost,
      normalized: normalizedCount,
      normalizationLost,
      filtered: filteredCount,
      filterLost,
      final: final.length,
    },
  });

  if (validationLost > 0) {
    logWarning("Quiz Generation", `${validationLost} questions rejected`, {
      stage: "Validate",
      details: { requestId, lost: validationLost },
    });
  }

  if (filterLost > 0) {
    logWarning(
      "Quiz Generation",
      `${filterLost} wrong-type questions removed`,
      {
        stage: "Filter",
        details: {
          requestId,
          lost: filterLost,
          allowedTypes: config.questionTypes,
        },
      }
    );
  }

  return final;
}
