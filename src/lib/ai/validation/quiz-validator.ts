import {
  TYPE_ALIASES,
  VALID_DIFFICULTIES,
  type ValidDifficulty,
  type ValidQuestionType,
  type ValidatedQuiz,
  type ValidatedQuizQuestion,
} from "./schema";

export function validateQuiz(raw: unknown[]): ValidatedQuiz {
  const questions: ValidatedQuizQuestion[] = [];

  for (const item of raw) {
    const q = validateQuestion(item);
    if (q) questions.push(q);
  }

  return { questions };
}

function validateQuestion(raw: unknown): ValidatedQuizQuestion | null {
  if (typeof raw !== "object" || raw === null) return null;
  const item = raw as Record<string, unknown>;

  const question = extractString(item, "question");
  if (!question || question.length < 5) return null;

  const correctRaw = item.correctAnswer ?? item.correct_answer ?? item.answer;
  if (correctRaw === undefined || correctRaw === null) return null;
  let correctAnswer = String(correctRaw);
  if (correctAnswer.length < 1) return null;

  const explanation =
    extractString(item, "explanation") ?? "No explanation provided.";
  const type = normalizeType(item.type);
  const difficulty = normalizeDifficulty(item.difficulty);

  let options: string[] | undefined;

  if (type === "multiple_choice") {
    const mcOptions = fixMultipleChoiceOptions(item.options, correctAnswer);
    if (!mcOptions) return null;
    correctAnswer = ensureAnswerInOptions(mcOptions, correctAnswer);
    if (!correctAnswer) return null;
    options = shuffle(mcOptions);
  }

  if (type === "true_false") {
    options = ["True", "False"];
    correctAnswer = normalizeTrueFalse(correctAnswer);
  }

  return { type, question, options, correctAnswer, explanation, difficulty };
}

function normalizeType(raw: unknown): ValidQuestionType {
  if (typeof raw !== "string") return "multiple_choice";
  return TYPE_ALIASES[raw.toLowerCase().trim()] ?? "multiple_choice";
}

function normalizeDifficulty(raw: unknown): ValidDifficulty | undefined {
  if (typeof raw !== "string") return undefined;
  const lower = raw.toLowerCase().trim();
  return VALID_DIFFICULTIES.includes(lower as ValidDifficulty)
    ? (lower as ValidDifficulty)
    : undefined;
}

function normalizeTrueFalse(answer: string): string {
  const lower = answer.toLowerCase().trim();
  if (lower === "true" || lower === "yes" || lower === "t") return "True";
  return "False";
}

function extractString(
  obj: Record<string, unknown>,
  ...keys: string[]
): string | null {
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === "string" && val.length > 0) return val;
  }
  return null;
}

function fixMultipleChoiceOptions(
  raw: unknown,
  correctAnswer: string
): string[] | null {
  if (!Array.isArray(raw)) return null;

  const options = raw
    .filter((o): o is string => typeof o === "string" && o.length >= 1)
    .slice(0, 4);

  if (options.length < 2) return null;

  if (/^\d+$/.test(correctAnswer)) {
    const idx = parseInt(correctAnswer, 10);
    const resolved = options[idx] ?? options[idx - 1];
    if (resolved) return padOptions(options, resolved);
  }

  return padOptions(options, correctAnswer);
}

function padOptions(options: string[], correctAnswer: string): string[] {
  // Ensure correct answer is present
  if (
    !options.includes(correctAnswer) &&
    !options.find((o) => o.toLowerCase() === correctAnswer.toLowerCase())
  ) {
    if (options.length >= 4) {
      options[3] = correctAnswer;
    } else {
      options.push(correctAnswer);
    }
  }

  while (options.length < 4) {
    options.push(`Alternative ${options.length}`);
  }

  return options.slice(0, 4);
}

function ensureAnswerInOptions(
  options: string[],
  correctAnswer: string
): string {
  if (options.includes(correctAnswer)) return correctAnswer;

  const match = options.find(
    (o) => o.toLowerCase() === correctAnswer.toLowerCase()
  );
  if (match) return match;

  return "";
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}
