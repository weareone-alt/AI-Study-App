import {
  buildStudyPackSystemPrompt,
  buildStudyPackUserPrompt,
} from "@/prompts/study-pack";

import { complete } from "./ai-client";
import type {
  Flashcard,
  GenerationInput,
  GlossaryTerm,
  QuizQuestion,
  StudyGuideSection,
  StudyPack,
} from "./ai-types";
import { extractJSON } from "./parse-response";

interface RawStudyPack {
  summary?: unknown;
  flashcards?: unknown;
  quiz?: unknown;
  studyGuide?: unknown;
  glossary?: unknown;
}

function validateFlashcards(raw: unknown): Flashcard[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is Flashcard =>
        typeof item === "object" &&
        item !== null &&
        typeof item.term === "string" &&
        typeof item.definition === "string"
    )
    .map(({ term, definition }) => ({ term, definition }));
}

function validateQuizQuestions(raw: unknown): QuizQuestion[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is QuizQuestion =>
        typeof item === "object" &&
        item !== null &&
        typeof item.question === "string" &&
        typeof item.correctAnswer === "string" &&
        typeof item.explanation === "string"
    )
    .map((item) => ({
      type: item.type ?? "multiple_choice",
      question: item.question,
      options: Array.isArray(item.options) ? item.options : undefined,
      correctAnswer: item.correctAnswer,
      explanation: item.explanation,
    }));
}

function validateStudyGuide(raw: unknown): StudyGuideSection[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is StudyGuideSection =>
        typeof item === "object" &&
        item !== null &&
        typeof item.title === "string" &&
        typeof item.content === "string"
    )
    .map(({ title, content }) => ({ title, content }));
}

function validateGlossary(raw: unknown): GlossaryTerm[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is GlossaryTerm =>
        typeof item === "object" &&
        item !== null &&
        typeof item.term === "string" &&
        typeof item.definition === "string"
    )
    .map(({ term, definition }) => ({ term, definition }));
}

export async function generateStudyPack(
  input: GenerationInput
): Promise<StudyPack> {
  const systemPrompt = buildStudyPackSystemPrompt();
  const userPrompt = buildStudyPackUserPrompt(input.text, input.quizConfig);

  const response = await complete({
    model: "",
    systemPrompt,
    userPrompt,
    maxTokens: 4096,
  });

  const raw = extractJSON(response.text) as RawStudyPack;

  const summary =
    typeof raw.summary === "string" && raw.summary.length > 0
      ? raw.summary
      : "No summary could be generated.";

  const flashcards = validateFlashcards(raw.flashcards);
  const quiz = validateQuizQuestions(raw.quiz);
  const studyGuide = validateStudyGuide(raw.studyGuide);
  const glossary = validateGlossary(raw.glossary);

  return {
    id: crypto.randomUUID(),
    sourceFilename: input.filename,
    summary,
    flashcards,
    quiz,
    studyGuide,
    glossary,
    generatedAt: new Date().toISOString(),
    status: "completed",
  };
}
