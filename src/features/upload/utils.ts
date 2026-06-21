import {
  ALL_ACCEPTED_EXTENSIONS,
  ALL_ACCEPTED_MIME_TYPES,
  MAX_FILE_SIZE,
} from "./types";

export function validateFile(file: File): string | null {
  const extension = "." + (file.name.split(".").pop()?.toLowerCase() ?? "");
  const extensionValid = ALL_ACCEPTED_EXTENSIONS.includes(extension);
  const mimeValid =
    ALL_ACCEPTED_MIME_TYPES.includes(file.type) ||
    (file.type === "" && extensionValid);

  if (!extensionValid || !mimeValid) {
    return `Unsupported file type. Accepted: PDF, Word, PowerPoint, TXT, MD, PNG, JPG, WEBP.`;
  }

  if (file.size > MAX_FILE_SIZE) {
    return `File is too large. Maximum size is ${formatFileSize(MAX_FILE_SIZE)}.`;
  }

  if (file.size === 0) {
    return "File is empty.";
  }

  return null;
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, i);
  return `${size % 1 === 0 ? size : size.toFixed(1)} ${units[i]}`;
}

export function getFileExtensionCategory(fileName: string): string {
  const extension = fileName.split(".").pop()?.toLowerCase() ?? "";

  switch (extension) {
    case "pdf":
    case "txt":
    case "md":
      return "text";
    case "doc":
    case "docx":
      return "word";
    case "ppt":
    case "pptx":
      return "presentation";
    case "png":
    case "jpg":
    case "jpeg":
    case "webp":
      return "image";
    default:
      return "text";
  }
}
