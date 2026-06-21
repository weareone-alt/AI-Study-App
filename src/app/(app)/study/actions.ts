"use server";

import type { QuizConfig, QuizQuestion } from "@/lib/ai/ai-types";
import { generateQuizService } from "@/lib/ai/services/quiz-service";

interface QuizResult {
  success: boolean;
  questions?: QuizQuestion[];
  error?: string;
}

export async function generateQuizAction(
  sourceText: string,
  config: QuizConfig
): Promise<QuizResult> {
  const result = await generateQuizService(sourceText, config);

  if (result.success) {
    return { success: true, questions: result.data };
  }

  return { success: false, error: result.error };
}
