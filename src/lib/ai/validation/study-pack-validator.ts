import type {
  ValidatedFlashcard,
  ValidatedFlashcardDifficulty,
  ValidatedGlossaryTerm,
  ValidatedStudyGuideSection,
  ValidatedStudyPack,
} from "./schema";
import { VALID_FLASHCARD_DIFFICULTIES } from "./schema";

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
      (item): item is Record<string, unknown> =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as Record<string, unknown>).term === "string" &&
        ((item as Record<string, unknown>).term as string).length > 0 &&
        typeof (item as Record<string, unknown>).definition === "string" &&
        ((item as Record<string, unknown>).definition as string).length > 0
    )
    .map((item) => {
      const card: ValidatedFlashcard = {
        term: item.term as string,
        definition: item.definition as string,
      };

      if (typeof item.category === "string" && item.category.length > 0) {
        card.category = item.category;
      }

      if (typeof item.difficulty === "string") {
        const lower =
          item.difficulty.toLowerCase() as ValidatedFlashcardDifficulty;
        if (VALID_FLASHCARD_DIFFICULTIES.includes(lower)) {
          card.difficulty = lower;
        }
      }

      if (typeof item.example === "string" && item.example.length > 0) {
        card.example = item.example;
      }

      if (
        typeof item.commonMistake === "string" &&
        item.commonMistake.length > 0
      ) {
        card.commonMistake = item.commonMistake;
      }

      return card;
    });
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
    .map((item) => {
      const result: ValidatedGlossaryTerm = { term: item.term, definition: item.definition };
      if (typeof item.difficulty === "string" && item.difficulty.length > 0) result.difficulty = item.difficulty;
      if (Array.isArray(item.relatedTerms)) result.relatedTerms = item.relatedTerms.filter((t: unknown) => typeof t === "string");
      return result;
    });
}
