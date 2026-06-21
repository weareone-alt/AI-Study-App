import type { QuizQuestion, StudyPack } from "../ai-types";

export function fallbackStudyPack(filename: string): StudyPack {
  return {
    id: crypto.randomUUID(),
    sourceFilename: filename,
    sourceText: "",
    summary: "Unable to generate summary. Please try again.",
    flashcards: [],
    quiz: [],
    studyGuide: [],
    glossary: [],
    generatedAt: new Date().toISOString(),
    status: "error",
    error: "AI generation temporarily unavailable.",
  };
}

export function fallbackQuiz(): QuizQuestion[] {
  return [];
}
