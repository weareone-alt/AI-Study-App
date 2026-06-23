function isLocalProvider(): boolean {
  return (process.env.AI_PROVIDER ?? "ollama") === "ollama";
}

export function buildKnowledgeExtractionPrompt(
  text: string,
  filename: string
): {
  system: string;
  user: string;
} {
  if (isLocalProvider()) {
    return buildLocalPrompt(text);
  }
  return buildCloudPrompt(text, filename);
}

function buildLocalPrompt(text: string): { system: string; user: string } {
  return {
    system:
      "You extract key information from study materials. Respond with ONLY valid JSON. Start with { end with }.",
    user: `Read the material below. Extract ALL headings, terms with definitions, and main concepts.

Return:
{
  "metadata": {"title": "document title", "subject": "subject area", "language": "en", "pageCount": 0, "wordCount": 0},
  "headings": [{"text": "heading name", "level": 1}],
  "terms": [{"term": "term name", "definition": "definition from material", "importance": "important", "difficulty": "basic", "relatedTerms": []}],
  "concepts": [{"name": "concept", "explanation": "explanation", "importance": "important", "difficulty": "basic", "learningType": "understand", "prerequisites": [], "relatedConcepts": [], "examples": []}],
  "relationships": [],
  "processes": [],
  "examples": [],
  "people": [{"name": "person", "contribution": "what they did", "importance": "important"}],
  "questions": [],
  "commonMistakes": []
}

RULES:
- Extract EVERY heading and topic — do not skip any
- Extract EVERY term that has a definition in the material
- Extract named people with their contributions
- For concepts: extract major ideas, models, theories
- Use definitions FROM the material
- If no data for a field, use empty array []

MATERIAL:
${text}

JSON only:`,
  };
}

function buildCloudPrompt(
  text: string,
  filename: string
): { system: string; user: string } {
  return {
    system:
      "You are a document analyzer. Your PRIMARY job is to extract EVERY heading and EVERY term with its definition. Completeness is more important than complexity. Respond with ONLY a valid JSON object. Start with { end with }.",
    user: `STEP 1 — Read the ENTIRE material. Count every heading and every term that has a definition.

STEP 2 — Extract them ALL into the JSON below. Your #1 priority is: DO NOT SKIP ANY HEADING OR DEFINED TERM.

STEP 3 — ONLY if the material contains them, also extract: relationships, processes, examples, people, common mistakes. If the material does not contain these, use empty arrays. Do NOT invent data.

{
  "metadata": {
    "title": "${filename.replace(/"/g, "")}",
    "subject": "main subject",
    "language": "en",
    "pageCount": 0,
    "wordCount": 0
  },
  "headings": [
    {"text": "every heading in the document", "level": 1}
  ],
  "terms": [
    {
      "term": "every term that has a definition",
      "definition": "the definition FROM the material",
      "importance": "important",
      "difficulty": "basic",
      "relatedTerms": []
    }
  ],
  "concepts": [
    {
      "name": "major idea, model, theory, or framework",
      "explanation": "explanation from the material",
      "importance": "important",
      "difficulty": "basic",
      "learningType": "understand",
      "prerequisites": [],
      "relatedConcepts": [],
      "examples": []
    }
  ],
  "relationships": [],
  "processes": [],
  "examples": [],
  "people": [],
  "questions": [],
  "commonMistakes": []
}

PRIORITY ORDER (most important first):
1. HEADINGS — extract every single heading/topic name. If you see 20 headings, return 20.
2. TERMS — extract every term that has a definition written after it. Use the EXACT definition from the material.
3. CONCEPTS — extract major ideas, models, theories, frameworks. A concept is bigger than a term — it's a theory, model, or major idea.
4. PEOPLE — extract named people with what they contributed.
5. RELATIONSHIPS — only if the material shows clear connections between concepts.
6. PROCESSES — only if the material describes step-by-step procedures.
7. EXAMPLES — only if the material gives specific examples.
8. COMMON MISTAKES — only if the material mentions what students get wrong.

FIELD VALUES:
- importance: "critical", "important", or "supporting"
- difficulty: "basic", "intermediate", or "advanced"
- learningType: "memorize", "understand", "apply", or "calculate"

CRITICAL RULES:
- If the material has 20 headings, you MUST return 20 headings
- If the material defines 15 terms, you MUST return 15 terms
- Use definitions FROM the material — never invent definitions
- Empty array [] for categories not found in the material
- Do NOT make up relationships, processes, or examples that aren't in the material

FILENAME: ${filename}

MATERIAL:
${text}

JSON only:`,
  };
}
