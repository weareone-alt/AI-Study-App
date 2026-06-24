import {
  TYPE_ALIASES,
  VALID_DIFFICULTIES,
  type ValidDifficulty,
  type ValidQuestionType,
  type ValidatedQuiz,
  type ValidatedQuizQuestion,
} from "../validation/schema";

export function normalizeQuiz(quiz: ValidatedQuiz): ValidatedQuiz {
  return {
    questions: quiz.questions
      .map(normalizeQuestion)
      .filter((q): q is ValidatedQuizQuestion => q !== null),
  };
}

function normalizeQuestion(
  q: ValidatedQuizQuestion
): ValidatedQuizQuestion | null {
  const type = normalizeType(q.type);
  const question = q.question.trim();
  let correctAnswer = q.correctAnswer.trim();
  const explanation = q.explanation.trim();
  const difficulty = normalizeDifficulty(q.difficulty);

  if (question.length < 5 || correctAnswer.length < 1) return null;

  let options: string[] | undefined;

  if (type === "multiple_choice") {
    const mcOptions = normalizeMultipleChoiceOptions(q.options, correctAnswer);
    if (!mcOptions) return null;
    const exactMatch = mcOptions.find(
      (o) => o.toLowerCase() === correctAnswer.toLowerCase()
    );
    if (!exactMatch) return null;
    correctAnswer = exactMatch;
    options = mcOptions;
  }

  if (type === "true_false") {
    options = ["True", "False"];
  }

  const sourceConcept =
    q.sourceConcept && typeof q.sourceConcept === "string"
      ? q.sourceConcept.trim()
      : undefined;

  return {
    type,
    question,
    options,
    correctAnswer,
    explanation,
    difficulty,
    ...(sourceConcept && sourceConcept.length > 0 ? { sourceConcept } : {}),
  };
}

function normalizeType(raw: string): ValidQuestionType {
  const key = raw.toLowerCase().replace(/\s+/g, "_").trim();
  return TYPE_ALIASES[key] ?? "multiple_choice";
}

function normalizeDifficulty(
  raw: string | undefined
): ValidDifficulty | undefined {
  if (!raw) return undefined;
  const lower = raw.toLowerCase().trim();
  return VALID_DIFFICULTIES.includes(lower as ValidDifficulty)
    ? (lower as ValidDifficulty)
    : undefined;
}

function normalizeMultipleChoiceOptions(
  raw: string[] | undefined,
  correctAnswer: string
): string[] | null {
  if (!raw || raw.length < 2) return null;

  // Trim all options
  let options = raw.map((o) => o.trim()).filter((o) => o.length >= 1);

  // Remove duplicates (keep first occurrence, preserve order)
  const seen = new Set<string>();
  options = options.filter((o) => {
    const lower = o.toLowerCase();
    if (seen.has(lower)) return false;
    seen.add(lower);
    return true;
  });

  // Ensure correct answer is present
  if (!options.includes(correctAnswer)) {
    const match = options.find(
      (o) => o.toLowerCase() === correctAnswer.toLowerCase()
    );
    if (!match) return null;
  }

  if (options.length < 2) return null;

  return options.slice(0, 4);
}
