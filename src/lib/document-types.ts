export type ProcessingStatus = "pending" | "processing" | "completed" | "error";

export interface TextChunk {
  index: number;
  text: string;
  wordCount: number;
}

export interface ProcessedDocument {
  id: string;
  filename: string;
  fileType: string;
  fileSize: number;
  text: string;
  wordCount: number;
  characterCount: number;
  chunks: TextChunk[];
  createdAt: string;
  status: ProcessingStatus;
  error?: string;
}

export const CHUNK_SIZE = 2000;

export const CHUNK_OVERLAP = 200;

export const SUPPORTED_PROCESSING_TYPES = [
  ".pdf",
  ".docx",
  ".txt",
  ".md",
] as const;

export type SupportedProcessingType =
  (typeof SUPPORTED_PROCESSING_TYPES)[number];
