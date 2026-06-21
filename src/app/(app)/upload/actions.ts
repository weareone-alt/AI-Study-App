"use server";

import { processDocument } from "@/lib/document-processor";
import type { ProcessedDocument } from "@/lib/document-types";
import { SUPPORTED_PROCESSING_TYPES } from "@/lib/document-types";
import { MAX_FILE_SIZE } from "@/features/upload/types";
import type { QuizConfig, StudyPack } from "@/lib/ai/ai-types";
import { DEFAULT_QUIZ_CONFIG } from "@/lib/ai/ai-types";
import { generateStudyPack } from "@/lib/ai/generate";

interface ProcessResult {
  success: boolean;
  document?: ProcessedDocument;
  error?: string;
}

export async function processFileAction(
  formData: FormData
): Promise<ProcessResult> {
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return { success: false, error: "No file provided." };
  }

  if (file.size === 0) {
    return { success: false, error: "File is empty." };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { success: false, error: "File exceeds the maximum size limit." };
  }

  const extension = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
  const supported = SUPPORTED_PROCESSING_TYPES as readonly string[];

  if (!supported.includes(extension)) {
    return {
      success: false,
      error: `File type ${extension} is not supported for processing yet.`,
    };
  }

  try {
    const document = await processDocument(file);
    return { success: true, document };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Processing failed.";
    return { success: false, error: message };
  }
}

interface GenerateResult {
  success: boolean;
  studyPack?: StudyPack;
  error?: string;
}

export async function generateStudyPackAction(
  text: string,
  filename: string,
  quizConfig?: QuizConfig
): Promise<GenerateResult> {
  if (!text.trim()) {
    return { success: false, error: "No text content to generate from." };
  }

  try {
    const studyPack = await generateStudyPack({
      text,
      filename,
      quizConfig: quizConfig ?? DEFAULT_QUIZ_CONFIG,
    });

    return { success: true, studyPack };
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Study pack generation failed.";
    return { success: false, error: message };
  }
}
