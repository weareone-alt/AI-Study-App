import type { QuizConfig, StudyPack } from "@/lib/ai/ai-types";
import { DEFAULT_QUIZ_CONFIG } from "@/lib/ai/ai-types";

const STORAGE_KEY = "ai-study-app:study-packs";
const QUIZ_CONFIG_KEY = "ai-study-app:quiz-config";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readPacks(): StudyPack[] {
  if (!isBrowser()) return [];

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is StudyPack =>
          typeof item === "object" &&
          item !== null &&
          typeof item.id === "string" &&
          typeof item.generatedAt === "string"
      )
      .map((pack) => ({
        ...pack,
        sourceText: typeof pack.sourceText === "string" ? pack.sourceText : "",
        summary: typeof pack.summary === "string" ? pack.summary : "",
        flashcards: Array.isArray(pack.flashcards) ? pack.flashcards : [],
        quiz: Array.isArray(pack.quiz) ? pack.quiz : [],
        studyGuide: Array.isArray(pack.studyGuide) ? pack.studyGuide : [],
        glossary: Array.isArray(pack.glossary) ? pack.glossary : [],
      }));
  } catch {
    return [];
  }
}

function writePacks(packs: StudyPack[]): boolean {
  if (!isBrowser()) return false;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(packs));
    return true;
  } catch {
    return false;
  }
}

export function saveStudyPack(pack: StudyPack): boolean {
  const packs = readPacks();
  const existing = packs.findIndex((p) => p.id === pack.id);
  if (existing >= 0) {
    packs[existing] = pack;
  } else {
    packs.push(pack);
  }
  if (!writePacks(packs)) {
    const trimmed = { ...pack, sourceText: pack.sourceText.slice(0, 100_000) };
    if (existing >= 0) {
      packs[existing] = trimmed;
    } else {
      packs[packs.length - 1] = trimmed;
    }
    return writePacks(packs);
  }
  return true;
}

export function getStudyPacks(): StudyPack[] {
  return readPacks().sort(
    (a, b) =>
      (new Date(b.generatedAt).getTime() || 0) - (new Date(a.generatedAt).getTime() || 0)
  );
}

export function getStudyPack(id: string): StudyPack | null {
  return readPacks().find((p) => p.id === id) ?? null;
}

export function deleteStudyPack(id: string): void {
  const packs = readPacks().filter((p) => p.id !== id);
  writePacks(packs);
}

export function saveQuizConfig(config: QuizConfig): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(QUIZ_CONFIG_KEY, JSON.stringify(config));
  } catch {
    // fail silently
  }
}

export function getQuizConfig(): QuizConfig {
  if (!isBrowser()) return DEFAULT_QUIZ_CONFIG;
  try {
    const raw = localStorage.getItem(QUIZ_CONFIG_KEY);
    if (!raw) return DEFAULT_QUIZ_CONFIG;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "questionCount" in parsed &&
      "difficulty" in parsed
    ) {
      return { ...DEFAULT_QUIZ_CONFIG, ...(parsed as Partial<QuizConfig>) };
    }
    return DEFAULT_QUIZ_CONFIG;
  } catch {
    return DEFAULT_QUIZ_CONFIG;
  }
}
