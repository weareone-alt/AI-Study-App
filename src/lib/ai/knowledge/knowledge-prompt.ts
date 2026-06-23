export function buildKnowledgeExtractionPrompt(
  text: string,
  filename: string
): {
  system: string;
  user: string;
} {
  return {
    system: `You are a document intelligence system that deeply analyzes study materials. You extract structured knowledge from documents. Respond with ONLY a valid JSON object. Start with { end with }.`,
    user: `You must follow these steps IN ORDER:

STEP 1 — READ the entire material below carefully. Identify every heading, term, concept, process, person, and relationship.

STEP 2 — EXTRACT structured knowledge into the JSON format below. Do NOT skip any topic. Do NOT make up information not in the material.

Return this exact JSON structure:

{
  "metadata": {
    "title": "document title or filename",
    "subject": "main subject area",
    "language": "en",
    "pageCount": 0,
    "wordCount": 0
  },
  "headings": [
    {"text": "heading text", "level": 1, "parentHeading": ""}
  ],
  "terms": [
    {
      "term": "domain-specific term",
      "definition": "definition from the material",
      "importance": "critical",
      "difficulty": "basic",
      "relatedTerms": ["related term 1"]
    }
  ],
  "concepts": [
    {
      "name": "concept name",
      "explanation": "what it means and why it matters",
      "importance": "important",
      "difficulty": "intermediate",
      "learningType": "understand",
      "prerequisites": [],
      "relatedConcepts": ["related concept"],
      "examples": ["example from material"]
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
  "processes": [
    {
      "name": "process name",
      "purpose": "what it achieves",
      "steps": ["step 1", "step 2"],
      "result": "outcome"
    }
  ],
  "examples": [
    {
      "concept": "which concept this illustrates",
      "example": "the example",
      "explanation": "why this example matters"
    }
  ],
  "people": [
    {
      "name": "person name",
      "contribution": "what they contributed",
      "importance": "important"
    }
  ],
  "questions": [
    {
      "question": "review question from the material",
      "answer": "answer if provided",
      "concept": "related concept"
    }
  ],
  "commonMistakes": [
    {
      "concept": "concept name",
      "mistake": "what students often get wrong",
      "correction": "the correct understanding"
    }
  ]
}

FIELD VALUES:
- importance: use "critical", "important", or "supporting"
- difficulty: use "basic", "intermediate", or "advanced"
- learningType: use "memorize", "understand", "apply", or "calculate"
- relationship type: use "cause_effect", "comparison", "classification", or "dependency"

RULES:
- Extract EVERY heading, term, and concept — do not skip any
- Use definitions FROM the material — do not invent dictionary definitions
- For "terms": extract domain-specific vocabulary with their definitions (used for Glossary)
- For "concepts": extract major ideas, models, theories, frameworks (used for Study Guide)
- For "relationships": detect cause/effect, comparisons, classifications between concepts
- For "processes": extract any step-by-step procedures or workflows
- For "people": extract any named researchers, authors, historical figures with their contributions
- For "commonMistakes": identify concepts students commonly confuse or get wrong
- For "questions": extract any review questions or exercises found in the material
- Assign importance and difficulty based on how central the concept is to the material
- If a field has no data, use an empty array []

FILENAME: ${filename}

MATERIAL:
${text}

JSON only:`,
  };
}
