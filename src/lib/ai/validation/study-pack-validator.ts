import type {
  ValidatedFlashcard,
  ValidatedGlossaryTerm,
  ValidatedStudyGuideSection,
  ValidatedStudyPack,
} from "./schema";

export function validateStudyPack(
  raw: Record<string, unknown>
): ValidatedStudyPack {
  return {
    summary: validateSummary(raw.summary),
    flashcards: validateFlashcards(raw.flashcards),
    studyGuide: validateStudyGuide(
      raw.studyGuide ?? raw.study_guide ?? raw.studyguide
    ),
    glossary: validateGlossary(raw.glossary),
  };
}

function validateSummary(raw: unknown): string {
  if (typeof raw === "string" && raw.length > 0) return raw;
  return "No summary available.";
}

function validateFlashcards(raw: unknown): ValidatedFlashcard[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ValidatedFlashcard =>
        typeof item === "object" &&
        item !== null &&
        typeof item.term === "string" &&
        item.term.length > 0 &&
        typeof item.definition === "string" &&
        item.definition.length > 0
    )
    .map(({ term, definition }) => ({ term, definition }));
}

function validateStudyGuide(raw: unknown): ValidatedStudyGuideSection[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ValidatedStudyGuideSection =>
        typeof item === "object" &&
        item !== null &&
        typeof item.title === "string" &&
        item.title.length > 0 &&
        typeof item.content === "string" &&
        item.content.length > 0
    )
    .map(({ title, content }) => ({ title, content }));
}

function validateGlossary(raw: unknown): ValidatedGlossaryTerm[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is ValidatedGlossaryTerm =>
        typeof item === "object" &&
        item !== null &&
        typeof item.term === "string" &&
        item.term.length > 0 &&
        typeof item.definition === "string" &&
        item.definition.length > 0
    )
    .map(({ term, definition }) => ({ term, definition }));
}
