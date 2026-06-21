export function buildStudyPackSystemPrompt(): string {
  return `You are an expert study assistant. You analyze study materials and create comprehensive, accurate study aids. CRITICAL: Your entire response must be a single valid JSON object. No markdown, no code fences, no backticks, no explanation text before or after. Start your response with { and end with }. Ensure all strings are properly escaped.`;
}

export function buildStudyPackUserPrompt(text: string): string {
  return `Analyze the following study material and generate a study pack as a single JSON object.

The JSON object must have exactly these keys:

1. "summary" (string): A clear, well-organized summary of the material in 3-5 paragraphs.

2. "flashcards" (array): 8-15 flashcards covering key terms and concepts. Each: { "term": string, "definition": string }

3. "studyGuide" (array): 3-6 study guide sections organizing the material by topic. Each: { "title": string, "content": string }

4. "glossary" (array): 8-15 key terms with definitions. Each: { "term": string, "definition": string }. Sort alphabetically.

STUDY MATERIAL:
${text}

Respond with ONLY the JSON object. No other text.`;
}
