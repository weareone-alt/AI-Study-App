import type {
  ValidatedFlashcard,
  ValidatedFlashcardDifficulty,
  ValidatedGlossaryTerm,
  ValidatedStudyGuideSection,
  ValidatedStudyPack,
} from "../validation/schema";
import { VALID_FLASHCARD_DIFFICULTIES } from "../validation/schema";
import { logAIEvent } from "@/lib/debug";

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

function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 3)
    .sort();
}

function isNearDuplicate(a: string, b: string): boolean {
  const wordsA = extractKeywords(a);
  const wordsB = extractKeywords(b);
  if (wordsA.length === 0 || wordsB.length === 0) return false;

  const setA = new Set(wordsA);
  const overlap = wordsB.filter((w) => setA.has(w)).length;
  const similarity = overlap / Math.max(wordsA.length, wordsB.length);
  return similarity > 0.7;
}

function normalizeFlashcards(raw: ValidatedFlashcard[]): ValidatedFlashcard[] {
  const inputCount = raw.length;
  const seenTerms = new Set<string>();
  const acceptedTerms: string[] = [];
  let exactDupes = 0;
  let nearDupes = 0;

  const result = raw
    .map((card) => {
      const normalized: ValidatedFlashcard = {
        term: card.term.trim(),
        definition: card.definition.trim(),
      };

      if (card.category && typeof card.category === "string") {
        const trimmed = card.category.trim();
        if (trimmed.length > 0) normalized.category = trimmed;
      }

      if (card.difficulty && typeof card.difficulty === "string") {
        const lower =
          card.difficulty.toLowerCase() as ValidatedFlashcardDifficulty;
        if (VALID_FLASHCARD_DIFFICULTIES.includes(lower)) {
          normalized.difficulty = lower;
        }
      }

      if (card.example && typeof card.example === "string") {
        const trimmed = card.example.trim();
        if (trimmed.length > 0) normalized.example = trimmed;
      }

      if (card.commonMistake && typeof card.commonMistake === "string") {
        const trimmed = card.commonMistake.trim();
        if (trimmed.length > 0) normalized.commonMistake = trimmed;
      }

      return normalized;
    })
    .filter((card) => {
      if (card.term.length === 0 || card.definition.length === 0) return false;

      const key = card.term.toLowerCase();
      if (seenTerms.has(key)) {
        exactDupes++;
        return false;
      }

      for (const existing of acceptedTerms) {
        if (isNearDuplicate(card.term, existing)) {
          nearDupes++;
          return false;
        }
      }

      seenTerms.add(key);
      acceptedTerms.push(card.term);
      return true;
    });

  if (exactDupes > 0 || nearDupes > 0) {
    logAIEvent({
      feature: "Flashcard Normalizer",
      stage: "Deduplication",
      message: `Removed ${exactDupes + nearDupes} duplicates`,
      details: {
        input: inputCount,
        exactDuplicates: exactDupes,
        nearDuplicates: nearDupes,
        final: result.length,
      },
    });
  }

  return result;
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
