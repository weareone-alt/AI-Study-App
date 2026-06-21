export type GenerationStatus = "idle" | "generating" | "completed" | "error";

export type QuizDifficulty = "easy" | "medium" | "hard" | "expert";

export type QuizQuestionType =
  | "multiple_choice"
  | "true_false"
  | "short_answer";

export interface QuizConfig {
  questionCount: number;
  difficulty: QuizDifficulty;
  questionTypes: QuizQuestionType[];
}

export const DEFAULT_QUIZ_CONFIG: QuizConfig = {
  questionCount: 5,
  difficulty: "medium",
  questionTypes: ["multiple_choice", "true_false"],
};

export interface Flashcard {
  term: string;
  definition: string;
}

export interface QuizQuestion {
  type: QuizQuestionType;
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface GlossaryTerm {
  term: string;
  definition: string;
}

export interface StudyGuideSection {
  title: string;
  content: string;
}

export interface StudyPack {
  id: string;
  sourceFilename: string;
  summary: string;
  flashcards: Flashcard[];
  quiz: QuizQuestion[];
  studyGuide: StudyGuideSection[];
  glossary: GlossaryTerm[];
  generatedAt: string;
  status: GenerationStatus;
  error?: string;
}

export interface GenerationInput {
  text: string;
  filename: string;
  quizConfig: QuizConfig;
}

export interface AIMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface AICompletionRequest {
  model: string;
  systemPrompt: string;
  userPrompt: string;
  maxTokens: number;
}

export interface AICompletionResponse {
  text: string;
}
