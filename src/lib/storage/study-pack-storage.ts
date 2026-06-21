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
    return parsed.filter(
      (item): item is StudyPack =>
        typeof item === "object" &&
        item !== null &&
        typeof item.id === "string" &&
        typeof item.generatedAt === "string"
    );
  } catch {
    return [];
  }
}

function writePacks(packs: StudyPack[]): void {
  if (!isBrowser()) return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(packs));
  } catch {
    // Storage full or unavailable — fail silently
  }
}

export function saveStudyPack(pack: StudyPack): void {
  const packs = readPacks();
  const existing = packs.findIndex((p) => p.id === pack.id);
  if (existing >= 0) {
    packs[existing] = pack;
  } else {
    packs.push(pack);
  }
  writePacks(packs);
}

export function getStudyPacks(): StudyPack[] {
  return readPacks().sort(
    (a, b) =>
      new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()
  );
}

export function getStudyPack(id: string): StudyPack | null {
  return readPacks().find((p) => p.id === id) ?? null;
}

export function getLatestStudyPack(): StudyPack | null {
  const sorted = getStudyPacks();
  return sorted[0] ?? null;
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
