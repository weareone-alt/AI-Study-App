export function buildQuestionBankSystemPrompt(): string {
  return "You are an expert exam creator. Generate a comprehensive question bank from study material. Respond with ONLY a valid JSON object. No markdown. Start with { and end with }.";
}

export function buildQuestionBankUserPrompt(
  text: string,
  questionCount: number
): string {
  return `Generate a question bank of EXACTLY ${questionCount} questions from this material.

Return: {"quiz": [question objects]}

DISTRIBUTION:
- ~50% multiple_choice
- ~25% true_false
- ~25% short_answer

DIFFICULTY MIX:
- ~40% easy (basic recall)
- ~40% medium (understanding + application)
- ~15% hard (analysis + synthesis)
- ~5% expert (evaluation + edge cases)

Each question object:
{
  "type": "multiple_choice" or "true_false" or "short_answer",
  "question": "clear question text",
  "options": ["opt1","opt2","opt3","opt4"] (MC only, 4 real text options),
  "correctAnswer": "exact text of correct option" (MC: must match one option),
  "explanation": "why this is correct",
  "difficulty": "easy" or "medium" or "hard" or "expert",
  "sourceConcept": "the topic this tests (e.g. 'photosynthesis', 'Calvin Cycle')"
}

RULES:
- Generate EXACTLY ${questionCount} questions
- For multiple_choice: 4 real answer options, correctAnswer matches one exactly, NEVER return index/letter
- For true_false: options must be ["True", "False"]
- For short_answer: no options field
- Every question needs: type, question, correctAnswer, explanation, difficulty, sourceConcept
- Cover ALL major topics from the material
- Do NOT create duplicate questions
- Quality over quantity — skip a topic if you cannot make a good question

Example:
{"quiz": [
{"type":"multiple_choice","question":"What is the primary function of chlorophyll?","options":["To produce glucose","To absorb light energy","To transport water","To store energy"],"correctAnswer":"To absorb light energy","explanation":"Chlorophyll absorbs sunlight for photosynthesis.","difficulty":"easy","sourceConcept":"photosynthesis"},
{"type":"true_false","question":"The Calvin Cycle occurs in the thylakoid membranes.","options":["True","False"],"correctAnswer":"False","explanation":"The Calvin Cycle occurs in the stroma, not the thylakoids.","difficulty":"medium","sourceConcept":"Calvin Cycle"},
{"type":"short_answer","question":"What enzyme catalyzes the first step of the Calvin Cycle?","correctAnswer":"RuBisCO","explanation":"RuBisCO fixes CO2 to RuBP.","difficulty":"hard","sourceConcept":"Calvin Cycle"}
]}

MATERIAL:
${text}

JSON only:`;
}

export function estimateQuestionCount(text: string): number {
  const wordCount = text.split(/\s+/).length;
  if (wordCount < 200) return 15;
  if (wordCount < 500) return 25;
  if (wordCount < 1000) return 35;
  return 50;
}
