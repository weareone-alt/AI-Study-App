"use server";

import type { ProcessedDocument } from "@/lib/document-types";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import { extractDocumentKnowledge } from "@/lib/ai/knowledge/knowledge-extractor";
import { chunkText } from "@/lib/chunk-text";

interface ProcessResult {
  success: boolean;
  document?: ProcessedDocument;
  error?: string;
}

function cleanText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/ {2,}/g, " ")
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n")
    .trim();
}

function countWords(text: string): number {
  if (!text.trim()) return 0;
  return text.split(/\s+/).length;
}

export async function processTextAction(
  rawText: string,
  filename: string,
  fileSize: number
): Promise<ProcessResult> {
  const MAX_TEXT_LENGTH = 500_000;
  if (rawText.length > MAX_TEXT_LENGTH) {
    return {
      success: false,
      error: `Text is too large (${Math.round(rawText.length / 1000)}K chars). Maximum is ${MAX_TEXT_LENGTH / 1000}K characters.`,
    };
  }

  try {
    const text = cleanText(rawText);

    if (!text) {
      return {
        success: false,
        error:
          "No text could be extracted from this file. It may be a scanned document or image-only PDF.",
      };
    }

    const extension = "." + (filename.split(".").pop()?.toLowerCase() ?? "");
    const wordCount = countWords(text);
    const chunks = chunkText(text);

    const document: ProcessedDocument = {
      id: crypto.randomUUID(),
      filename,
      fileType: extension,
      fileSize,
      text,
      wordCount,
      characterCount: text.length,
      chunks,
      createdAt: new Date().toISOString(),
      status: "completed",
    };

    return { success: true, document };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Processing failed.";
    return { success: false, error: message };
  }
}

export async function extractPdfServerAction(
  base64: string
): Promise<{ success: boolean; text?: string; error?: string }> {
  try {
    const buffer = Buffer.from(base64, "base64");
    const data = new Uint8Array(buffer);
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse(data);
    // @ts-expect-error -- load() is marked private in types but is the public API in pdf-parse v5
    await parser.load();
    const result = await parser.getText();
    const text = (typeof result === "string" ? result : result?.text ?? "").trim();
    if (!text) {
      return { success: false, error: "No text found — this may be a scanned document or image-only PDF." };
    }
    return { success: true, text };
  } catch (e) {
    return { success: false, error: `Server PDF error: ${e instanceof Error ? e.message : String(e)}` };
  }
}

interface KnowledgeExtractionResult {
  success: boolean;
  knowledge?: DocumentKnowledge;
  error?: string;
}

export async function extractKnowledgeAction(
  sourceText: string,
  filename: string
): Promise<KnowledgeExtractionResult> {
  try {
    const result = await extractDocumentKnowledge(sourceText, filename);
    if (result.success && result.knowledge) {
      return { success: true, knowledge: result.knowledge };
    }
    return { success: false, error: result.error ?? "Extraction failed." };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Extraction failed.";
    return { success: false, error: message };
  }
}
