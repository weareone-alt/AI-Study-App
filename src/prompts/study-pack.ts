import type { QuizConfig } from "@/lib/ai/ai-types";

const DIFFICULTY_DESCRIPTIONS: Record<QuizConfig["difficulty"], string> = {
  easy: "basic recall and recognition — straightforward questions testing memorization",
  medium:
    "understanding and application — questions requiring comprehension and use of concepts",
  hard: "analysis and synthesis — questions requiring comparison, evaluation, and combining ideas",
  expert:
    "evaluation and edge cases — nuanced questions testing deep mastery and critical thinking",
};

const QUESTION_TYPE_INSTRUCTIONS: Record<string, string> = {
  multiple_choice:
    'Multiple choice: provide "question", "options" (array of 4 strings), "correctAnswer" (the correct option text), "explanation"',
  true_false:
    'True/False: provide "question" (a statement), "options" ["True", "False"], "correctAnswer" ("True" or "False"), "explanation"',
  short_answer:
    'Short answer: provide "question", no "options" field, "correctAnswer" (a concise correct answer), "explanation"',
};

function buildQuizInstructions(config: QuizConfig): string {
  const types = config.questionTypes
    .map((t) => QUESTION_TYPE_INSTRUCTIONS[t])
    .filter(Boolean)
    .join("\n  - ");

  return `Generate exactly ${config.questionCount} quiz questions.
Difficulty level: ${config.difficulty} — ${DIFFICULTY_DESCRIPTIONS[config.difficulty]}
Question types to include:
  - ${types}
Each question must have: "type" ("multiple_choice", "true_false", or "short_answer"), "question", "correctAnswer", "explanation". Include "options" only for multiple_choice and true_false.`;
}

export function buildStudyPackSystemPrompt(): string {
  return `You are an expert study assistant helping students learn effectively. You analyze study materials and create comprehensive, accurate study aids. Always respond with valid JSON only — no markdown, no explanation text, no code fences. Just the raw JSON object.`;
}

export function buildStudyPackUserPrompt(
  text: string,
  quizConfig: QuizConfig
): string {
  const quizInstructions = buildQuizInstructions(quizConfig);

  return `Analyze the following study material and generate a complete study pack as a single JSON object.

The JSON object must have exactly these keys:

1. "summary" (string): A clear, well-organized summary of the material in 3-5 paragraphs. Cover the main topics, key arguments, and important details.

2. "flashcards" (array): 8-15 flashcards covering key terms and concepts. Each flashcard: { "term": string, "definition": string }

3. "quiz" (array): ${quizInstructions}

4. "studyGuide" (array): 3-6 study guide sections organizing the material by topic. Each section: { "title": string, "content": string }. Content should be detailed enough to study from.

5. "glossary" (array): 8-15 key terms with definitions from the material. Each entry: { "term": string, "definition": string }. Sort alphabetically by term.

STUDY MATERIAL:
${text}

Respond with ONLY the JSON object. No other text.`;
}
