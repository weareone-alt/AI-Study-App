import { cleanResponse } from "./response-cleaner";

export interface ParseSuccess<T> {
  ok: true;
  data: T;
}

export interface ParseFailure {
  ok: false;
  error: "invalid_ai_response";
  rawPreview: string;
}

export type ParseResult<T> = ParseSuccess<T> | ParseFailure;

export function parseJSON(raw: string): ParseResult<unknown> {
  const cleaned = cleanResponse(raw);

  if (!cleaned || cleaned.length < 2) {
    return failure(raw);
  }

  try {
    return success(JSON.parse(cleaned));
  } catch {
    // Already cleaned — no more strategies
  }

  return failure(cleaned);
}

interface StudyPackShape {
  summary: string;
  flashcards: unknown[];
  studyGuide: unknown[];
  glossary: unknown[];
}

export function parseStudyPackResponse(
  raw: string
): ParseResult<StudyPackShape> {
  const result = parseJSON(raw);
  if (!result.ok) return result;

  const data = result.data;
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    return failure(raw);
  }

  const obj = data as Record<string, unknown>;

  const summary =
    typeof obj.summary === "string" && obj.summary.length > 0
      ? obj.summary
      : null;

  const flashcards = extractArray(obj, "flashcards");
  const studyGuide = extractArray(obj, "studyGuide", "study_guide");
  const glossary = extractArray(obj, "glossary");

  if (!summary && flashcards.length === 0 && glossary.length === 0) {
    return failure(raw);
  }

  return success({
    summary: summary ?? "No summary available.",
    flashcards,
    studyGuide,
    glossary,
  });
}

interface QuizShape {
  quiz: unknown[];
}

export function parseQuizResponse(raw: string): ParseResult<QuizShape> {
  const result = parseJSON(raw);
  if (!result.ok) return result;

  const data = result.data;

  if (Array.isArray(data) && data.length > 0) {
    return success({ quiz: data });
  }

  if (typeof data === "object" && data !== null) {
    const obj = data as Record<string, unknown>;
    const quiz = extractArray(obj, "quiz", "questions", "data");

    if (quiz.length === 0) {
      const firstArray = Object.values(obj).find(
        (v) => Array.isArray(v) && v.length > 0 &&
          typeof v[0] === "object" && v[0] !== null && "question" in v[0]
      );
      if (firstArray && Array.isArray(firstArray)) {
        return success({ quiz: firstArray });
      }
    }

    if (quiz.length > 0) {
      return success({ quiz });
    }
  }

  return failure(raw);
}

function extractArray(
  obj: Record<string, unknown>,
  ...keys: string[]
): unknown[] {
  for (const key of keys) {
    const val = obj[key];
    if (Array.isArray(val)) return val;
  }
  return [];
}

function success<T>(data: T): ParseSuccess<T> {
  return { ok: true, data };
}

function failure(raw: string): ParseFailure {
  return {
    ok: false,
    error: "invalid_ai_response",
    rawPreview: raw.slice(0, 200),
  };
}
