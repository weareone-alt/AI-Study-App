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
  return buildCloudPass1Prompt(text, filename);
}

export function buildCloudPass2Prompt(
  text: string,
  headingNames: string[],
  termNames: string[]
): {
  system: string;
  user: string;
} {
  const headingList = headingNames.join(", ");
  const termList = termNames.join(", ");

  return {
    system:
      "You analyze study materials for deeper understanding. Respond with ONLY valid JSON. Start with { end with }.",
    user: `The material below has these headings: ${headingList}
And these terms: ${termList}

Now extract the DEEPER knowledge. Return:

{
  "concepts": [
    {
      "name": "major idea, model, theory, or framework",
      "explanation": "what it means from the material",
      "importance": "important",
      "difficulty": "basic",
      "learningType": "understand",
      "prerequisites": [],
      "relatedConcepts": [],
      "examples": []
    }
  ],
  "relationships": [
    {
      "type": "cause_effect",
      "from": "concept A",
      "to": "concept B",
      "description": "how they relate"
    }
  ],
  "processes": [],
  "examples": [
    {
      "concept": "concept name",
      "example": "example from material",
      "explanation": "why it matters"
    }
  ],
  "commonMistakes": [
    {
      "concept": "concept name",
      "mistake": "what students get wrong",
      "correction": "correct understanding"
    }
  ]
}

RULES:
- A concept is a MAJOR IDEA, MODEL, THEORY, or FRAMEWORK — bigger than a single term
- Extract concepts for EVERY major topic in the material, not just 3-5
- If the material has 10 major topics, extract 10 concepts
- Relationships: only if the material shows clear connections
- Common mistakes: identify concepts students commonly confuse
- Examples: only if the material provides specific examples
- Empty array [] for categories not in the material
- Do NOT invent data not in the material

MATERIAL:
${text}

JSON only:`,
  };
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

function buildCloudPass1Prompt(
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
  "people": [
    {"name": "person name", "contribution": "what they contributed", "importance": "important"}
  ]
}

WHAT COUNTS AS A HEADING:
- Any bold/underlined topic name
- Any line that introduces a new section or topic
- Named models, theories, frameworks are headings too

WHAT COUNTS AS A TERM:
- Any word or phrase that is followed by a definition or explanation
- Named models (Clinical Model, Adaptive Model, etc.)
- Named concepts (Public Health, Community Health, SDH, etc.)
- Named roles (Public Health Nursing, Community Health Nursing, etc.)

CRITICAL: If you see a heading with a bullet point explanation after it, that heading IS a term. Extract it with its definition.

MATERIAL:
${text}

JSON only:`,
  };
}
