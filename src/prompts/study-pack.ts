export function buildStudyPackSystemPrompt(): string {
  return `You are an expert study assistant. You analyze study materials and create comprehensive, accurate study aids. CRITICAL: Your entire response must be a single valid JSON object. No markdown, no code fences, no backticks, no explanation text before or after. Start your response with { and end with }. Ensure all strings are properly escaped.`;
}

export function buildStudyPackUserPrompt(text: string): string {
  const wordCount = text.split(/\s+/).length;
  const flashcardRange =
    wordCount < 300 ? "5-10" : wordCount < 800 ? "10-15" : "15-25";

  return `Analyze the following study material and generate a study pack as a single JSON object.

The JSON object must have exactly these keys:

1. "summary" (string): A clear, well-organized summary of the material in 3-5 paragraphs.

2. "flashcards" (array): ${flashcardRange} high-quality flashcards.

Generate flashcards like an expert teacher preparing students for an exam.

Each flashcard object:
{
  "term": "A question that tests understanding (not just a word)",
  "definition": "A clear, complete answer in student-friendly language",
  "category": "topic area (e.g. 'Cell Biology', 'Chemical Reactions')",
  "difficulty": "basic" or "intermediate" or "advanced",
  "example": "a concrete example if helpful",
  "commonMistake": "what students often get wrong about this concept"
}

Required fields: term, definition.
Optional but preferred: category, difficulty, example, commonMistake.

FLASHCARD QUALITY RULES:
- "term" should be a question testing understanding, NOT just a vocabulary word
- "definition" should explain the concept, NOT copy text from the source
- Cover: definitions, processes, comparisons, cause-and-effect, exam concepts
- Avoid: trivial facts, repeated concepts, overly long answers, unclear wording
- Each card should answer: "Will this help a student understand an important concept?"
- Do NOT create multiple cards for the same concept

Example of a GOOD flashcard:
{"term":"What is the function of mitochondria in a cell?","definition":"Mitochondria produce ATP through cellular respiration, providing the main energy source for cellular activities.","category":"Cell Biology","difficulty":"basic","example":"Muscle cells have many mitochondria because they need a lot of energy.","commonMistake":"Students often confuse mitochondria (energy) with ribosomes (protein synthesis)."}

Example of a BAD flashcard (do NOT generate like this):
{"term":"Mitochondria","definition":"Powerhouse of the cell"}

3. "studyGuide" (array): 3-6 study guide sections organizing the material by topic. Each: { "title": string, "content": string }

4. "glossary" (array): 8-15 key terms with definitions. Each: { "term": string, "definition": string }. Sort alphabetically.

STUDY MATERIAL:
${text}

Respond with ONLY the JSON object. No other text.`;
}
