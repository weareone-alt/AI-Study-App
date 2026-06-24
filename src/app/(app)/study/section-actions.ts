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
  try {
    const result = await generateSummaryService(sourceText, knowledge);
    if (result.success) return { success: true, summary: result.data };
    return { success: false, error: result.error };
  } catch {
    return { success: false, error: "Summary generation failed. Please try again." };
  }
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
  try {
    const result = await generateFlashcardsService(sourceText, knowledge);
    if (result.success) return { success: true, flashcards: result.data };
    return { success: false, error: result.error };
  } catch {
    return { success: false, error: "Flashcard generation failed. Please try again." };
  }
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
  try {
    const result = await generateStudyGuideService(sourceText, knowledge);
    if (result.success) return { success: true, studyGuide: result.data };
    return { success: false, error: result.error };
  } catch {
    return { success: false, error: "Study guide generation failed. Please try again." };
  }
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
  try {
    const result = await generateGlossaryService(sourceText, knowledge);
    if (result.success) return { success: true, glossary: result.data };
    return { success: false, error: result.error };
  } catch {
    return { success: false, error: "Glossary generation failed. Please try again." };
  }
}
