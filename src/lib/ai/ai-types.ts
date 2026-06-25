export type GenerationStatus = "idle" | "generating" | "completed" | "error";

export type StudyPackStatus = "pending" | "generating" | "completed" | "failed";

export type QuizDifficulty = "easy" | "medium" | "hard" | "expert";

export type QuizQuestionType =
  | "multiple_choice"
  | "true_false"
  | "short_answer"
  | "fill_in_blank"
  | "essay";

export type QuizMode = "practice" | "exam";

export interface QuizConfig {
  questionCount: number;
  difficulty: QuizDifficulty;
  questionTypes: QuizQuestionType[];
  mode: QuizMode;
}

export const DEFAULT_QUIZ_CONFIG: QuizConfig = {
  questionCount: 10,
  difficulty: "medium",
  questionTypes: ["multiple_choice", "true_false", "short_answer"],
  mode: "practice",
};

export const QUESTION_COUNT_OPTIONS = [5, 10, 20] as const;

export const DIFFICULTY_OPTIONS: {
  value: QuizDifficulty;
  label: string;
}[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
  { value: "expert", label: "Expert" },
];

export const QUESTION_TYPE_OPTIONS: {
  value: QuizQuestionType;
  label: string;
}[] = [
  { value: "multiple_choice", label: "Multiple Choice" },
  { value: "true_false", label: "True / False" },
  { value: "short_answer", label: "Short Answer" },
  { value: "fill_in_blank", label: "Fill in the Blank" },
  { value: "essay", label: "Essay" },
];

export const QUIZ_MODE_OPTIONS: {
  value: QuizMode;
  label: string;
  description: string;
}[] = [
  {
    value: "practice",
    label: "Practice",
    description: "See explanations after each question. Retry wrong answers.",
  },
  {
    value: "exam",
    label: "Exam",
    description: "No feedback until the end. Results shown after completion.",
  },
];

export type FlashcardDifficulty = "basic" | "intermediate" | "advanced";

export const VALID_FLASHCARD_DIFFICULTIES: FlashcardDifficulty[] = [
  "basic",
  "intermediate",
  "advanced",
];

export interface Flashcard {
  term: string;
  definition: string;
  category?: string;
  difficulty?: FlashcardDifficulty;
  example?: string;
  commonMistake?: string;
}

export interface QuizQuestion {
  type: QuizQuestionType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  difficulty?: QuizDifficulty;
  sourceConcept?: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
  difficulty?: string;
  relatedTerms?: string[];
}

export interface StudyGuideSection {
  title: string;
  content: string;
}

export interface StudyPack {
  id: string;
  sourceFilename: string;
  sourceText: string;
  summary: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  studyGuide: StudyGuideSection[];
  glossary: GlossaryTerm[];
  generatedAt: string;
  status: GenerationStatus | StudyPackStatus;
  error?: string;
  quizVersion?: number;
  generationError?: string;
  knowledge?: import("./knowledge/knowledge-types").DocumentKnowledge;
  questionBank?: QuizQuestion[];
}

export interface AICompletionRequest {
  model: string;
  systemPrompt: string;
  userPrompt: string;
  maxTokens: number;
}

export interface RateLimitInfo {
  requestsLimit?: number;
  requestsRemaining?: number;
  tokensLimit?: number;
  tokensRemaining?: number;
  requestsReset?: string;
  tokensReset?: string;
}

export interface AICompletionResponse {
  text: string;
  rateLimit?: RateLimitInfo;
}
