"use server";

import type {
  Flashcard,
  GlossaryTerm,
  StudyGuideSection,
} from "@/lib/ai/ai-types";
import {
  generateSummaryService,
  generateFlashcardsService,
  generateStudyGuideService,
  generateGlossaryService,
} from "@/lib/ai/services/section-service";

interface SummaryResult {
  success: boolean;
  summary?: string;
  error?: string;
}

export async function generateSummaryAction(
  sourceText: string
): Promise<SummaryResult> {
  const result = await generateSummaryService(sourceText);
  if (result.success) return { success: true, summary: result.data };
  return { success: false, error: result.error };
}

interface FlashcardsResult {
  success: boolean;
  flashcards?: Flashcard[];
  error?: string;
}

export async function generateFlashcardsAction(
  sourceText: string
): Promise<FlashcardsResult> {
  const result = await generateFlashcardsService(sourceText);
  if (result.success) return { success: true, flashcards: result.data };
  return { success: false, error: result.error };
}

interface StudyGuideResult {
  success: boolean;
  studyGuide?: StudyGuideSection[];
  error?: string;
}

export async function generateStudyGuideAction(
  sourceText: string
): Promise<StudyGuideResult> {
  const result = await generateStudyGuideService(sourceText);
  if (result.success) return { success: true, studyGuide: result.data };
  return { success: false, error: result.error };
}

interface GlossaryResult {
  success: boolean;
  glossary?: GlossaryTerm[];
  error?: string;
}

export async function generateGlossaryAction(
  sourceText: string
): Promise<GlossaryResult> {
  const result = await generateGlossaryService(sourceText);
  if (result.success) return { success: true, glossary: result.data };
  return { success: false, error: result.error };
}
