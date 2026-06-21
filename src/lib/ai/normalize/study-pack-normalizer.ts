import type {
  ValidatedFlashcard,
  ValidatedGlossaryTerm,
  ValidatedStudyGuideSection,
  ValidatedStudyPack,
} from "../validation/schema";

export function normalizeStudyPack(
  pack: ValidatedStudyPack
): ValidatedStudyPack {
  return {
    summary: normalizeSummary(pack.summary),
    flashcards: normalizeFlashcards(pack.flashcards),
    studyGuide: normalizeStudyGuide(pack.studyGuide),
    glossary: normalizeGlossary(pack.glossary),
  };
}

function normalizeSummary(raw: string): string {
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : "No summary available.";
}

function normalizeFlashcards(raw: ValidatedFlashcard[]): ValidatedFlashcard[] {
  const seen = new Set<string>();

  return raw
    .map((card) => ({
      term: card.term.trim(),
      definition: card.definition.trim(),
    }))
    .filter((card) => {
      if (card.term.length === 0 || card.definition.length === 0) return false;
      const key = card.term.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function normalizeStudyGuide(
  raw: ValidatedStudyGuideSection[]
): ValidatedStudyGuideSection[] {
  return raw
    .map((section) => ({
      title: section.title.trim(),
      content: section.content.trim(),
    }))
    .filter(
      (section) => section.title.length > 0 && section.content.length > 0
    );
}

function normalizeGlossary(
  raw: ValidatedGlossaryTerm[]
): ValidatedGlossaryTerm[] {
  const seen = new Set<string>();

  return raw
    .map((term) => ({
      term: term.term.trim(),
      definition: term.definition.trim(),
    }))
    .filter((term) => {
      if (term.term.length === 0 || term.definition.length === 0) return false;
      const key = term.term.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => a.term.toLowerCase().localeCompare(b.term.toLowerCase()));
}
