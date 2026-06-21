import type { QuizConfig, QuizQuestionType } from "@/lib/ai/ai-types";

const DIFFICULTY_LABELS: Record<string, string> = {
  easy: "basic recall and recognition",
  medium: "understanding and application",
  hard: "analysis and synthesis",
  expert: "evaluation and edge cases requiring deep knowledge",
};

const TYPE_PROMPTS: Record<
  QuizQuestionType,
  { instruction: string; example: string }
> = {
  multiple_choice: {
    instruction: "multiple choice with exactly 4 answer options",
    example: `{"type":"multiple_choice","question":"What is the primary function of chlorophyll?","options":["To produce glucose directly","To absorb light energy for photosynthesis","To transport water in plants","To store chemical energy"],"correctAnswer":"To absorb light energy for photosynthesis","explanation":"Chlorophyll absorbs sunlight which powers the light-dependent reactions."}`,
  },
  true_false: {
    instruction: "true or false statements",
    example: `{"type":"true_false","question":"Photosynthesis occurs in the mitochondria.","options":["True","False"],"correctAnswer":"False","explanation":"Photosynthesis occurs in the chloroplasts, not mitochondria."}`,
  },
  short_answer: {
    instruction: "short answer questions (no options field)",
    example: `{"type":"short_answer","question":"What gas do plants absorb during photosynthesis?","correctAnswer":"Carbon dioxide","explanation":"Plants take in CO2 through their stomata."}`,
  },
  fill_in_blank: {
    instruction: "fill in the blank with ___ marking the blank",
    example: `{"type":"fill_in_blank","question":"The ___ cycle uses CO2 to produce glucose.","correctAnswer":"Calvin","explanation":"The Calvin Cycle is the light-independent stage of photosynthesis."}`,
  },
  essay: {
    instruction: "essay questions with a model answer",
    example: `{"type":"essay","question":"Explain how the light-dependent and light-independent reactions work together.","correctAnswer":"The light-dependent reactions produce ATP and NADPH which the Calvin Cycle uses to fix CO2 into glucose.","explanation":"A good answer covers both stages and their energy connection."}`,
  },
};

export function buildQuizSystemPrompt(): string {
  return "You are a quiz generator. Respond with ONLY a valid JSON object. No markdown. No explanation. Start with { and end with }.";
}

export function buildQuizUserPrompt(text: string, config: QuizConfig): string {
  const diffLabel = DIFFICULTY_LABELS[config.difficulty] ?? config.difficulty;
  const types = config.questionTypes;
  const isSingleType = types.length === 1;

  const typeInstructions = types
    .map((t) => `- ${TYPE_PROMPTS[t].instruction}`)
    .join("\n");

  const examples = types.map((t) => TYPE_PROMPTS[t].example).join(",\n");

  const typeConstraint = isSingleType
    ? `ALL ${config.questionCount} questions MUST be "${types[0]}". Do NOT use any other question type.`
    : `Mix these types across the ${config.questionCount} questions.`;

  let mcRules = "";
  if (types.includes("multiple_choice")) {
    mcRules = `
MULTIPLE CHOICE RULES:
- Each option must be a complete, meaningful answer (NOT labels like "a", "b", "c", "d")
- Provide exactly 4 options per question
- "correctAnswer" must be the EXACT text of one of the 4 options — copy the string exactly
- NEVER return an index number (like 0, 1, 2, 3) or a letter (like "A", "B") as correctAnswer
- Do NOT put the explanation as the correctAnswer`;
  }

  return `Generate a quiz with EXACTLY ${config.questionCount} questions.
Difficulty: ${config.difficulty} (${diffLabel}).
${typeConstraint}

Question types:
${typeInstructions}

Return format: {"quiz": [${config.questionCount} question objects]}

Example:
{"quiz": [
${examples}
]}
${mcRules}

RULES:
- Generate EXACTLY ${config.questionCount} questions, no more, no less
- Every question needs: type, question, correctAnswer, explanation
- correctAnswer must exactly match one of the option strings — never return indexes or letters
- For true_false: options must be ["True", "False"], correctAnswer must be "True" or "False"
- For short_answer/fill_in_blank/essay: do NOT include options

MATERIAL:
${text}

JSON only:`;
}
