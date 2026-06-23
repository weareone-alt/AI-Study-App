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
      "You extract knowledge ONLY from the provided material. NEVER invent or add information not in the text. Respond with ONLY valid JSON. Start with { end with }.",
    user: `Read the material below. Extract ONLY what is written. Do NOT add your own knowledge.

Return:
{
  "metadata": {"title": "document title", "subject": "subject area", "language": "en", "pageCount": 0, "wordCount": 0, "documentType": "textbook", "keywords": ["keyword1", "keyword2"]},
  "headings": [{"text": "heading name", "level": 1}],
  "terms": [{"term": "term name", "definition": "definition from material", "importance": "critical", "difficulty": "basic", "relatedTerms": []}],
  "concepts": [{"name": "concept group", "explanation": "explanation from material", "importance": "critical", "difficulty": "intermediate", "learningType": "understand", "prerequisites": [], "relatedConcepts": [], "examples": []}],
  "relationships": [],
  "processes": [],
  "examples": [],
  "people": [{"name": "person", "contribution": "what they did", "importance": "important"}],
  "questions": [],
  "commonMistakes": []
}

🚨 DO NOT INVENT — only use words from the material. If not in the text, use [].

DOCUMENT TYPE: textbook, lecture_notes, research_paper, exam, worksheet, presentation, article, study_guide, other

IMPORTANCE — vary these:
- "critical" = core definitions, exam-essential (~20%)
- "important" = key supporting knowledge (~50%)
- "supporting" = background (~30%)

DIFFICULTY:
- "basic" = simple facts
- "intermediate" = requires connecting ideas
- "advanced" = requires analysis

LEARNING TYPE:
- "memorize" = definitions, names, lists
- "understand" = theories, models, explanations
- "apply" = methods, procedures
- "calculate" = math operations

HEADINGS = EVERY title, section name, topic name. Include sub-headings at level 2. Do NOT skip any.
TERMS = any word/phrase with a definition in the material. Items in a concept group are STILL individual terms. Extract ALL of them.
CONCEPTS = groups of related ideas (e.g., "Models of Health" containing 4 models). Terms and concepts are NOT mutually exclusive.
RELATIONSHIPS = ONLY comparisons or connections explicitly stated in the material
PROCESSES = ONLY if the material lists sequential steps
PEOPLE = include named persons AND organizations (e.g., WHO)

RULES:
- Extract EVERY heading — do not skip any
- Extract EVERY term that has a definition
- Use definitions FROM the material exactly
- Concepts are BIGGER than terms — they group related terms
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
      "You extract knowledge ONLY from the provided material. NEVER invent, fabricate, or add information not explicitly written in the text. If something is not in the material, do not include it. Respond with ONLY valid JSON. Start with { end with }.",
    user: `STEP 1 — Read the ENTIRE material below. List every heading, every term with a definition, and every concept group.

STEP 2 — Extract ONLY what is written in the material. Do NOT add your own knowledge.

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
      "importance": "critical",
      "difficulty": "basic",
      "relatedTerms": ["other term from material"]
    }
  ],
  "concepts": [
    {
      "name": "concept group name from the material",
      "explanation": "explanation using ONLY words from the material",
      "importance": "important",
      "difficulty": "intermediate",
      "learningType": "understand",
      "prerequisites": [],
      "relatedConcepts": ["connected concept from material"],
      "examples": ["example listed in the material"]
    }
  ],
  "relationships": [
    {
      "type": "comparison",
      "from": "concept A from material",
      "to": "concept B from material",
      "description": "relationship as stated in material"
    }
  ],
  "processes": [
    {
      "name": "process name from material",
      "purpose": "purpose as stated in material",
      "steps": ["step from material"],
      "result": "result as stated in material"
    }
  ],
  "examples": [
    {
      "concept": "concept this example belongs to",
      "example": "example as listed in material",
      "explanation": "explanation from material"
    }
  ],
  "people": [
    {"name": "person named in material", "contribution": "their contribution as stated", "importance": "important"}
  ],
  "questions": [],
  "commonMistakes": [
    {"concept": "concept name", "mistake": "what students confuse based on the material", "correction": "the correct distinction from the material"}
  ]
}

🚨 CRITICAL RULE — DO NOT INVENT:
- Do NOT create explanations the material does not contain
- Do NOT add examples the material does not list
- Do NOT invent relationships not stated in the material
- Do NOT fabricate process steps not written in the material
- If the material says "X is Y" — use those exact words
- If a field has no data in the material, use empty array []

DOCUMENT TYPE — choose one: textbook, lecture_notes, research_paper, exam, worksheet, presentation, article, study_guide, other

IMPORTANCE — vary these realistically:
- "critical" = core definitions, exam-essential (~20% of items)
- "important" = key supporting knowledge (~50% of items)
- "supporting" = background, nice-to-know (~30% of items)

DIFFICULTY:
- "basic" = simple recall
- "intermediate" = requires connecting ideas
- "advanced" = requires analysis or synthesis

LEARNING TYPE:
- "memorize" = definitions, names, dates, lists
- "understand" = theories, models, cause-effect
- "apply" = procedures, methods
- "calculate" = math operations

RELATIONSHIP TYPES: cause_effect, comparison, classification, dependency, sequence

WHAT IS A HEADING:
- EVERY title, section name, topic name, or label that introduces content
- Sub-topics under a parent heading are level 2 (e.g., "Clinical Model" under "Models of Health")
- If text is bold, underlined, or on its own line before bullet points — it is a heading
- Named models, theories, frameworks, roles listed under a parent are ALSO headings
- Lists like "Examples" or "Components" are headings
- You MUST extract EVERY heading — do not skip sub-headings
- Count them: if you see 25 headings in the material, return 25

WHAT IS A TERM:
- Any word/phrase followed by a definition or explanation in the material
- Named models, roles, frameworks with definitions
- If a heading has bullet points explaining it, it IS a term — extract with its definition
- Items inside a concept group are STILL individual terms (e.g., "Clinical Model" is a term WITH its definition, even though it also appears in the "Models of Health" concept)
- EVERY sub-heading that has a definition MUST appear as BOTH a heading AND a term
- Terms and concepts are NOT mutually exclusive — extract the SAME item as a term (with definition) AND include it in a concept group
- Count: if you find 15 terms with definitions, return 15. Do NOT skip any.

WHAT IS A CONCEPT:
- A GROUP of related ideas that forms a topic (e.g., "Models of Health" containing 4 models)
- A framework or classification system described in the material
- NOT the same as a term — concepts are bigger ideas that contain multiple terms
- If the material compares multiple items under one heading, that heading is a concept

WHAT IS A RELATIONSHIP:
- ONLY extract relationships explicitly stated or directly compared in the material
- If the material says "A vs B" or "A is different from B" — that is a comparison
- If the material says "A leads to B" — that is cause_effect
- If the material lists steps in order — that is sequence
- Do NOT invent relationships between unrelated sections

WHAT IS A PROCESS:
- ONLY extract if the material lists sequential steps
- Use the EXACT steps from the material
- Do NOT invent steps that are not written

WHAT ARE EXAMPLES:
- ONLY extract examples explicitly listed in the material
- Lists of items under a heading count as examples (e.g., list of roles, list of diseases)

COMMON MISTAKES:
- Where the material presents similar concepts that students would confuse
- Where a definition explicitly corrects a misconception (e.g., "not merely an absence of disease")

PEOPLE/ORGANIZATIONS:
- Extract every named person AND organization (e.g., WHO) mentioned in the material

EXTRACTION ORDER:
1. ALL headings — count every one, include sub-headings at level 2
2. ALL terms with definitions from the material
3. Concept groups (topics that contain multiple related terms)
4. Relationships ONLY if explicitly stated
5. Processes ONLY if steps are listed
6. Examples ONLY if listed in material
7. Common mistakes where concepts are easily confused
8. People and organizations mentioned

MATERIAL:
${text}

JSON only:`,
  };
}
