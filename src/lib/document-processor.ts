import { chunkText } from "./chunk-text";
import type { ProcessedDocument } from "./document-types";
import { extractPlainText } from "./process-text";

function cleanText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]+/g, " ")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .trim();
}

function getExtension(filename: string): string {
  return ("." + (filename.split(".").pop()?.toLowerCase() ?? "")).toLowerCase();
}

function countWords(text: string): number {
  if (!text.trim()) return 0;
  return text.split(/\s+/).length;
}

export async function processDocument(file: File): Promise<ProcessedDocument> {
  const id = crypto.randomUUID();
  const extension = getExtension(file.name);
  const buffer = Buffer.from(await file.arrayBuffer());

  let rawText: string;

  switch (extension) {
    case ".pdf": {
      const { extractPdfText } = await import("./process-pdf");
      rawText = await extractPdfText(buffer);
      break;
    }
    case ".docx": {
      const { extractDocxText } = await import("./process-docx");
      rawText = await extractDocxText(buffer);
      break;
    }
    case ".doc":
      throw new Error(
        "Legacy .doc format is not supported. Please convert to .docx."
      );
    case ".txt":
    case ".md":
      rawText = extractPlainText(buffer);
      break;
    default:
      throw new Error(`Unsupported file type: ${extension}`);
  }

  const text = cleanText(rawText);

  if (!text) {
    throw new Error(
      "No text could be extracted from this file. It may be a scanned document or image-only PDF."
    );
  }

  const wordCount = countWords(text);
  const chunks = chunkText(text);

  return {
    id,
    filename: file.name,
    fileType: extension,
    fileSize: file.size,
    text,
    wordCount,
    characterCount: text.length,
    chunks,
    createdAt: new Date().toISOString(),
    status: "completed",
  };
}
