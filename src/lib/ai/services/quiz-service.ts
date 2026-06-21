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
} from "@/features/study/quiz/quiz-prompt";

const MAX_INPUT_LENGTH = 100_000;
const SERVICE_TIMEOUT_MS = 60000;

export async function generateQuizService(
  sourceText: string,
  config: QuizConfig
): Promise<ServiceResult<QuizQuestion[]>> {
  const start = Date.now();
  const configLabel = `${config.questionCount}q-${config.difficulty}-${config.questionTypes.join("+")}`;
  console.log(`[QuizService] Starting — ${configLabel}, mode: ${config.mode}`);

  const trimmed = sourceText.trim();
  if (!trimmed) {
    return { success: false, error: "No source text available." };
  }

  const inputText =
    trimmed.length > MAX_INPUT_LENGTH
      ? trimmed.slice(0, MAX_INPUT_LENGTH)
      : trimmed;

  const { data: questions, usedFallback } = await withRetry(
    () => generateWithPipeline(inputText, config),
    {
      retries: 1,
      fallback: fallbackQuiz,
      label: "QuizService",
    }
  );

  const elapsed = Date.now() - start;

  if (usedFallback || questions.length === 0) {
    console.log(
      `[QuizService] ${usedFallback ? "Fallback used" : "No valid questions"} — ${elapsed}ms`
    );
    return {
      success: false,
      error:
        "Could not generate quiz questions. Try a different question type or difficulty.",
    };
  }

  console.log(
    `[QuizService] Success — ${elapsed}ms — ${questions.length}/${config.questionCount} questions`
  );
  return { success: true, data: questions };
}

async function generateWithPipeline(
  inputText: string,
  config: QuizConfig
): Promise<QuizQuestion[]> {
  const orchestrator = getOrchestrator();
  const maxTokens = Math.min(2000 + 500 * config.questionCount, 16384);

  const response = await withTimeout(
    orchestrator.complete({
      systemPrompt: buildQuizSystemPrompt(),
      userPrompt: buildQuizUserPrompt(inputText, config),
      maxTokens,
      label: `quiz-${config.questionCount}q`,
    }),
    SERVICE_TIMEOUT_MS,
    "QuizService"
  );

  const parsed = parseQuizResponse(response.text);
  if (!parsed.ok) {
    throw new Error("Failed to parse quiz response.");
  }

  const validated = validateQuiz(parsed.data.quiz);
  const normalized = normalizeQuiz(validated);

  const filtered = normalized.questions.filter((q) =>
    config.questionTypes.includes(q.type as QuizQuestionType)
  );

  return filtered.slice(0, config.questionCount);
}
