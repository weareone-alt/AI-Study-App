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
  "metadata": {"title": "document title", "subject": "subject area", "language": "en", "pageCount": 0, "wordCount": 0, "documentType": "textbook", "keywords": ["keyword1", "keyword2"]},
  "headings": [{"text": "heading name", "level": 1}],
  "terms": [{"term": "term name", "definition": "definition from material", "importance": "critical", "difficulty": "basic", "relatedTerms": []}],
  "concepts": [{"name": "concept", "explanation": "explanation", "importance": "critical", "difficulty": "intermediate", "learningType": "understand", "prerequisites": [], "relatedConcepts": [], "examples": []}],
  "relationships": [],
  "processes": [],
  "examples": [],
  "people": [{"name": "person", "contribution": "what they did", "importance": "important"}],
  "questions": [],
  "commonMistakes": []
}

DOCUMENT TYPE VALUES: textbook, lecture_notes, research_paper, exam, worksheet, presentation, article, study_guide, other

IMPORTANCE — vary these, do NOT mark everything "important":
- "critical" = must know for exams, core definitions (~20% of items)
- "important" = should know, supports understanding (~50% of items)
- "supporting" = nice to know, background (~30% of items)

DIFFICULTY — vary based on actual complexity:
- "basic" = simple facts, straightforward definitions
- "intermediate" = requires understanding connections
- "advanced" = requires analysis or synthesis

LEARNING TYPE:
- "memorize" = names, dates, formulas, definitions
- "understand" = concepts, theories, explanations
- "apply" = methods, procedures, problem-solving
- "calculate" = mathematical operations

RULES:
- Extract EVERY heading and topic — do not skip any
- Extract EVERY term that has a definition in the material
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
      "You are an expert educational content analyst. You extract structured knowledge from study materials with accurate importance and difficulty classification. Completeness is your #1 priority. Respond with ONLY valid JSON. Start with { end with }.",
    user: `STEP 1 — Read the ENTIRE material below. Count every heading and every term that has a definition.

STEP 2 — Classify the document type and extract ALL knowledge.

Return:
{
  "metadata": {
    "title": "${filename.replace(/"/g, "")}",
    "subject": "main subject",
    "language": "en",
    "pageCount": 0,
    "wordCount": 0,
    "documentType": "textbook",
    "keywords": ["keyword1", "keyword2", "keyword3"]
  },
  "headings": [
    {"text": "heading text exactly as written", "level": 1}
  ],
  "terms": [
    {
      "term": "term exactly as written",
      "definition": "definition from the material",
      "importance": "critical",
      "difficulty": "basic",
      "relatedTerms": ["other term"]
    }
  ],
  "concepts": [
    {
      "name": "major idea, model, theory, or framework",
      "explanation": "explanation from the material",
      "importance": "important",
      "difficulty": "intermediate",
      "learningType": "understand",
      "prerequisites": ["concept that must be learned first"],
      "relatedConcepts": ["connected concept"],
      "examples": ["example from the material"]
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
      "purpose": "what it does",
      "steps": ["step 1", "step 2"],
      "result": "outcome"
    }
  ],
  "examples": [
    {
      "concept": "related concept name",
      "example": "the example",
      "explanation": "why this example matters"
    }
  ],
  "people": [
    {"name": "person name", "contribution": "what they contributed", "importance": "important"}
  ],
  "questions": [
    {"question": "review question from the material", "answer": "answer if provided", "concept": "related concept"}
  ],
  "commonMistakes": [
    {"concept": "concept name", "mistake": "what students get wrong", "correction": "the correct understanding"}
  ]
}

DOCUMENT TYPE — choose one: textbook, lecture_notes, research_paper, exam, worksheet, presentation, article, study_guide, other

IMPORTANCE — you MUST vary these realistically:
- "critical" = core definitions, exam-essential, fundamental to the subject (~20% of items)
- "important" = key supporting knowledge (~50% of items)
- "supporting" = background, context, nice-to-know (~30% of items)

DIFFICULTY — assign based on actual cognitive complexity:
- "basic" = simple recall, straightforward facts
- "intermediate" = requires connecting ideas, understanding why
- "advanced" = requires analysis, synthesis, or application to new situations

LEARNING TYPE — how a student would study this:
- "memorize" = definitions, names, dates, formulas
- "understand" = theories, models, cause-effect, why things work
- "apply" = procedures, methods, problem-solving techniques
- "calculate" = mathematical formulas, computations

RELATIONSHIP TYPES: cause_effect, comparison, classification, dependency, sequence

WHAT COUNTS AS A HEADING:
- Any topic name that introduces a new section
- Named models, theories, frameworks

WHAT COUNTS AS A TERM:
- Any word or phrase followed by a definition or explanation
- Named models, concepts, roles, frameworks

CRITICAL: If a heading has a bullet point explanation after it, it IS a term too. Extract it with its definition.

EXTRACTION PRIORITY:
1. ALL headings and ALL terms first
2. Concepts with proper importance/difficulty/learningType classification
3. Relationships between concepts
4. Processes and step-by-step procedures
5. Examples linked to concepts
6. Common mistakes students make
7. People and their contributions
8. Review questions if present

Empty array [] for anything not found.

MATERIAL:
${text}

JSON only:`,
  };
}
