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
      "You extract EVERY heading and EVERY defined term from study materials. Completeness is your #1 priority. Respond with ONLY valid JSON. Start with { end with }.",
    user: `STEP 1 — Read the ENTIRE material below. Count every heading and every term that has a definition.

STEP 2 — Extract ALL of them. If you count 20 headings, return 20. If you count 15 terms, return 15. Do NOT skip any.

Return:
{
  "metadata": {
    "title": "${filename.replace(/"/g, "")}",
    "subject": "main subject",
    "language": "en",
    "pageCount": 0,
    "wordCount": 0
  },
  "headings": [
    {"text": "heading text exactly as written", "level": 1}
  ],
  "terms": [
    {
      "term": "term exactly as written in material",
      "definition": "definition exactly as written in material",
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
  "people": [
    {"name": "person name", "contribution": "what they contributed", "importance": "important"}
  ],
  "questions": [],
  "commonMistakes": []
}

WHAT COUNTS AS A HEADING:
- Any topic name that introduces a new section
- Named models, theories, frameworks

WHAT COUNTS AS A TERM:
- Any word or phrase followed by a definition or explanation
- Named models, concepts, roles, frameworks

CRITICAL: If a heading has a bullet point explanation after it, it IS a term too. Extract it with its definition.

PRIORITY: Extract ALL headings and ALL terms first. Then add concepts, people, and other fields only if present in the material. Empty array [] for anything not found.

MATERIAL:
${text}

JSON only:`,
  };
}
