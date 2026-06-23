"use server";

import type {
  Flashcard,
  GlossaryTerm,
  StudyGuideSection,
} from "@/lib/ai/ai-types";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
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
  sourceText: string,
  knowledge?: DocumentKnowledge
): Promise<SummaryResult> {
  const result = await generateSummaryService(sourceText, knowledge);
  if (result.success) return { success: true, summary: result.data };
  return { success: false, error: result.error };
}

interface FlashcardsResult {
  success: boolean;
  flashcards?: Flashcard[];
  error?: string;
}

export async function generateFlashcardsAction(
  sourceText: string,
  knowledge?: DocumentKnowledge
): Promise<FlashcardsResult> {
  const result = await generateFlashcardsService(sourceText, knowledge);
  if (result.success) return { success: true, flashcards: result.data };
  return { success: false, error: result.error };
}

interface StudyGuideResult {
  success: boolean;
  studyGuide?: StudyGuideSection[];
  error?: string;
}

export async function generateStudyGuideAction(
  sourceText: string,
  knowledge?: DocumentKnowledge
): Promise<StudyGuideResult> {
  const result = await generateStudyGuideService(sourceText, knowledge);
  if (result.success) return { success: true, studyGuide: result.data };
  return { success: false, error: result.error };
}

interface GlossaryResult {
  success: boolean;
  glossary?: GlossaryTerm[];
  error?: string;
}

export async function generateGlossaryAction(
  sourceText: string,
  knowledge?: DocumentKnowledge
): Promise<GlossaryResult> {
  const result = await generateGlossaryService(sourceText, knowledge);
  if (result.success) return { success: true, glossary: result.data };
  return { success: false, error: result.error };
}
