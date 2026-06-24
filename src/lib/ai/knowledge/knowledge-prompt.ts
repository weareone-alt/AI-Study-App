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
      "You extract key information from study materials. Use ONLY information from the provided text. Respond with ONLY valid JSON. Start with { end with }.",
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

DOCUMENT TYPE: textbook, lecture_notes, research_paper, exam, worksheet, presentation, article, study_guide, other

IMPORTANCE — vary these:
- "critical" = must know for exams, core definitions (~20%)
- "important" = should know, supports understanding (~50%)
- "supporting" = nice to know, background (~30%)

DIFFICULTY:
- "basic" = simple facts, straightforward definitions
- "intermediate" = requires understanding connections
- "advanced" = requires analysis or synthesis

RULES:
- Extract EVERY heading and sub-heading — do not skip any
- Extract EVERY term that has a definition in the material
- Use definitions FROM the material — do not make up definitions
- For concepts: extract major topic groups (e.g., "Models of Health" containing multiple models)
- Include named persons AND organizations (e.g., WHO)
- If no data for a field, use empty array []
- Do NOT invent information not in the material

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
      "You extract EVERY heading and EVERY defined term from study materials. Use ONLY information from the provided text. Do NOT invent or add information not in the material. Completeness is your #1 priority. Respond with ONLY valid JSON. Start with { end with }.",
    user: `STEP 1 — Read the ENTIRE material below. Count every heading and every term that has a definition.

STEP 2 — Extract ALL of them. If you count 20 headings, return 20. If you count 15 terms, return 15. Do NOT skip any.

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
      "term": "term exactly as written in material",
      "definition": "definition exactly as written in material",
      "importance": "important",
      "difficulty": "basic",
      "relatedTerms": []
    }
  ],
  "concepts": [
    {
      "name": "major topic group from the material",
      "explanation": "explanation from the material",
      "importance": "important",
      "difficulty": "intermediate",
      "learningType": "understand",
      "prerequisites": [],
      "relatedConcepts": [],
      "examples": ["items listed under this topic in the material"]
    }
  ],
  "relationships": [
    {"type": "comparison", "from": "concept A", "to": "concept B", "description": "how they differ"}
  ],
  "processes": [
    {"name": "process name", "purpose": "what it does", "steps": ["step 1", "step 2"], "result": "outcome"}
  ],
  "examples": [],
  "people": [
    {"name": "person or organization named in material", "contribution": "what they contributed as stated", "importance": "important"}
  ],
  "questions": [],
  "commonMistakes": [
    {"concept": "concept name", "mistake": "what students confuse", "correction": "the correct understanding from the material"}
  ]
}

DOCUMENT TYPE — choose one: textbook, lecture_notes, research_paper, exam, worksheet, presentation, article, study_guide, other

IMPORTANCE — you MUST vary these:
- "critical" = core definitions, exam-essential (~20% of items)
- "important" = key supporting knowledge (~50% of items)
- "supporting" = background, nice-to-know (~30% of items)

DIFFICULTY:
- "basic" = simple recall, straightforward facts
- "intermediate" = requires connecting ideas
- "advanced" = requires analysis, synthesis, or application

LEARNING TYPE:
- "memorize" = definitions, names, dates, formulas
- "understand" = theories, models, cause-effect
- "apply" = procedures, methods, problem-solving
- "calculate" = mathematical formulas

RELATIONSHIP TYPES: cause_effect, comparison, classification, dependency, sequence

WHAT COUNTS AS A HEADING:
- Any topic name that introduces a new section
- Sub-topics under a parent heading are level 2
- Named models, theories, frameworks listed under a parent heading

WHAT COUNTS AS A TERM:
- Any word or phrase followed by a definition or explanation IN THE MATERIAL
- Named models, concepts, roles, frameworks that have definitions
- If a heading has bullet points explaining it, it IS a term too — extract it with its definition

WHAT COUNTS AS A CONCEPT:
- A topic group that contains multiple related terms (e.g., "Models of Health" containing 4 models)
- Include the sub-items as examples in the concept

CRITICAL RULES:
- Use definitions FROM the material — copy the actual words
- Do NOT invent definitions, examples, or relationships not in the material
- Do NOT extract generic words without definitions (like "First Responders" unless it has a definition)
- Include named persons AND organizations (e.g., WHO) as people
- Where the material corrects a misconception, extract it as a commonMistake
- If a heading has a bullet point explanation, extract it as BOTH a heading AND a term
- If no data for a field, use empty array []

MATERIAL:
${text}

JSON only:`,
  };
}
