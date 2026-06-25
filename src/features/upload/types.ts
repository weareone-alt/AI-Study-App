export type FileStatus =
  | "ready"
  | "validating"
  | "error"
  | "processing"
  | "completed";

export interface UploadedFile {
  id: string;
  file: File;
  status: FileStatus;
  error?: string;
  extractedText?: string;
  wordCount?: number;
  chunkCount?: number;
}

export const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

export const MAX_FILE_COUNT = 50;

interface AcceptedFileType {
  extensions: string[];
  mimeTypes: string[];
}

export const ACCEPTED_FILE_TYPES: Record<string, AcceptedFileType> = {
  PDF: {
    extensions: [".pdf"],
    mimeTypes: ["application/pdf"],
  },
  Word: {
    extensions: [".docx"],
    mimeTypes: [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  },
  Text: {
    extensions: [".txt", ".md"],
    mimeTypes: ["text/plain", "text/markdown"],
  },
};

export const ALL_ACCEPTED_EXTENSIONS = Object.values(
  ACCEPTED_FILE_TYPES
).flatMap((t) => t.extensions);

export const ALL_ACCEPTED_MIME_TYPES = Object.values(
  ACCEPTED_FILE_TYPES
).flatMap((t) => t.mimeTypes);

export const ACCEPT_STRING = [
  ...ALL_ACCEPTED_MIME_TYPES,
  ...ALL_ACCEPTED_EXTENSIONS.map((ext) => `.${ext}`),
].join(",");
