export function buildSummaryPrompt(text: string): {
  system: string;
  user: string;
} {
  return {
    system:
      "You are a study assistant that creates comprehensive summaries. You must cover ALL topics in the material, not just one. Respond with ONLY a valid JSON object. Start with { end with }.",
    user: `Read the ENTIRE material below carefully. Write a comprehensive summary that covers EVERY major topic and concept mentioned.

INSTRUCTIONS:
- First, identify ALL the distinct topics/headings/sections in the material
- Write 3-6 paragraphs that cover ALL of them — do not focus on just one topic
- Each paragraph should cover a different major theme or section from the material
- Include specific details, definitions, names, and facts from the material
- If the material covers 10 topics, your summary must mention all 10
- Do NOT make up information not in the material
- Do NOT write a generic overview — be specific to THIS material

Return: {"summary": "your comprehensive multi-paragraph summary here"}

MATERIAL:
${text}

JSON only:`,
  };
}

export function buildFlashcardsPrompt(text: string): {
  system: string;
  user: string;
} {
  const wordCount = text.split(/\s+/).length;
  const count = wordCount < 300 ? "5-10" : wordCount < 800 ? "10-15" : "15-25";

  return {
    system:
      "You are an expert teacher creating flashcards. Respond with ONLY a valid JSON object. Start with { end with }.",
    user: `Create ${count} high-quality flashcards from this material.

Return: {"flashcards": [flashcard objects]}

Each flashcard:
{
  "term": "A question testing understanding (not just a word)",
  "definition": "Clear, complete answer in student-friendly language",
  "category": "topic area",
  "difficulty": "basic" or "intermediate" or "advanced",
  "example": "concrete example if helpful",
  "commonMistake": "what students often get wrong"
}

Required: term, definition. Optional: category, difficulty, example, commonMistake.

RULES:
- Read the ENTIRE material and create flashcards covering ALL major topics
- Questions that test understanding, NOT vocabulary copying
- Cover definitions, processes, comparisons, cause-and-effect
- No duplicates, no trivial facts
- Quality over quantity

Example:
{"flashcards":[{"term":"What is the function of mitochondria?","definition":"Mitochondria produce ATP through cellular respiration, providing energy for cells.","category":"Cell Biology","difficulty":"basic","example":"Muscle cells have many mitochondria.","commonMistake":"Students confuse mitochondria with ribosomes."}]}

MATERIAL:
${text}

JSON only:`,
  };
}

export function buildStudyGuidePrompt(text: string): {
  system: string;
  user: string;
} {
  return {
    system:
      "You are a study assistant creating study guides. You must organize content based on the ACTUAL topics in the material, not make up your own topics. Respond with ONLY a valid JSON object. Start with { end with }.",
    user: `Create a study guide from this material. Return: {"studyGuide": [section objects]}

Each section: {"title": "topic title", "content": "detailed study content covering key points"}

INSTRUCTIONS:
- Read the ENTIRE material first
- Identify ALL the major topics, headings, and sections in the material
- Create a study guide section for EACH major topic — use the actual topic names from the material as titles
- Each section's content should include the specific definitions, facts, and details from the material
- Do NOT invent generic topics like "Introduction" or "Conclusion" — use the actual subject headings
- Do NOT summarize the whole material into one section — break it into distinct topics
- If the material has 8 topics, create at least 6-8 sections
- Content should be detailed enough to study from without the original material

MATERIAL:
${text}

JSON only:`,
  };
}

export function buildGlossaryPrompt(text: string): {
  system: string;
  user: string;
} {
  return {
    system:
      "You are a study assistant creating glossaries. Extract domain-specific terms and their definitions FROM the material. Do NOT generate generic dictionary definitions. Respond with ONLY a valid JSON object. Start with { end with }.",
    user: `Create a glossary of key terms from this material. Return: {"glossary": [term objects]}

Each term: {"term": "key term or concept", "definition": "the definition as given or explained in the material"}

INSTRUCTIONS:
- Extract terms that are SPECIFIC to the subject matter (e.g., "Public Health", "Clinical Model", "Social Determinants of Health")
- Do NOT extract generic words like "capable", "functioning", "mental", "physical", "state"
- Use the ACTUAL definitions provided in the material — do not make up dictionary definitions
- If the material defines a term, use that exact definition
- Include named concepts, models, frameworks, roles, and technical terms
- Include names of theories, laws, or named frameworks mentioned
- Generate 10-25 key terms sorted alphabetically
- Every term should be something a student would need to know for an exam on this material

MATERIAL:
${text}

JSON only:`,
  };
}
