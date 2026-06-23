"use server";

import { processDocument } from "@/lib/document-processor";
import type { ProcessedDocument } from "@/lib/document-types";
import { SUPPORTED_PROCESSING_TYPES } from "@/lib/document-types";
import { MAX_FILE_SIZE } from "@/features/upload/types";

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
