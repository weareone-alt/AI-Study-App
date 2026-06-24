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
  progress?: number;
  extractedText?: string;
  wordCount?: number;
  chunkCount?: number;
  studyPackId?: string;
}

export const MAX_FILE_SIZE = 4.5 * 1024 * 1024; // 4.5MB (Vercel Hobby plan limit)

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
    extensions: [".doc", ".docx"],
    mimeTypes: [
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
  },
  PowerPoint: {
    extensions: [".ppt", ".pptx"],
    mimeTypes: [
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ],
  },
  Text: {
    extensions: [".txt", ".md"],
    mimeTypes: ["text/plain", "text/markdown"],
  },
  Image: {
    extensions: [".png", ".jpg", ".jpeg", ".webp"],
    mimeTypes: ["image/png", "image/jpeg", "image/webp"],
  },
};

export const ALL_ACCEPTED_EXTENSIONS = Object.values(
  ACCEPTED_FILE_TYPES
).flatMap((t) => t.extensions);

export const ALL_ACCEPTED_MIME_TYPES = Object.values(
  ACCEPTED_FILE_TYPES
).flatMap((t) => t.mimeTypes);

export const ACCEPT_STRING = ALL_ACCEPTED_MIME_TYPES.join(",");
