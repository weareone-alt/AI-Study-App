export const VALID_QUESTION_TYPES = [
  "multiple_choice",
  "true_false",
  "short_answer",
  "fill_in_blank",
  "essay",
] as const;

export type ValidQuestionType = (typeof VALID_QUESTION_TYPES)[number];

export const VALID_DIFFICULTIES = ["easy", "medium", "hard", "expert"] as const;

export type ValidDifficulty = (typeof VALID_DIFFICULTIES)[number];

export type ValidatedFlashcardDifficulty =
  | "basic"
  | "intermediate"
  | "advanced";

export const VALID_FLASHCARD_DIFFICULTIES: ValidatedFlashcardDifficulty[] = [
  "basic",
  "intermediate",
  "advanced",
];

export interface ValidatedFlashcard {
  term: string;
  definition: string;
  category?: string;
  difficulty?: ValidatedFlashcardDifficulty;
  example?: string;
  commonMistake?: string;
}

export interface ValidatedGlossaryTerm {
  term: string;
  definition: string;
  difficulty?: string;
  relatedTerms?: string[];
}

export interface ValidatedStudyGuideSection {
  title: string;
  content: string;
}

export interface ValidatedQuizQuestion {
  type: ValidQuestionType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty?: ValidDifficulty;
  sourceConcept?: string;
}

export interface ValidatedStudyPack {
  summary: string;
  flashcards: ValidatedFlashcard[];
  studyGuide: ValidatedStudyGuideSection[];
  glossary: ValidatedGlossaryTerm[];
}

export interface ValidatedQuiz {
  questions: ValidatedQuizQuestion[];
}

export const TYPE_ALIASES: Record<string, ValidQuestionType> = {
  multiple_choice: "multiple_choice",
  "multiple-choice": "multiple_choice",
  multiplechoice: "multiple_choice",
  mc: "multiple_choice",
  true_false: "true_false",
  "true-false": "true_false",
  truefalse: "true_false",
  tf: "true_false",
  short_answer: "short_answer",
  "short-answer": "short_answer",
  shortanswer: "short_answer",
  fill_in_blank: "fill_in_blank",
  "fill-in-blank": "fill_in_blank",
  "fill-in-the-blank": "fill_in_blank",
  fill_in_the_blank: "fill_in_blank",
  essay: "essay",
};
