import {
  AlertCircle,
  CheckCircle,
  FileImage,
  FileText,
  FileType,
  Loader2,
  Presentation,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import type { UploadedFile } from "./types";
import { formatFileSize, getFileExtensionCategory } from "./utils";

interface FileItemProps {
  file: UploadedFile;
  onRemove: (id: string) => void;
}

const iconByCategory = {
  text: FileText,
  word: FileType,
  presentation: Presentation,
  image: FileImage,
} as const;

export function FileItem({ file, onRemove }: FileItemProps) {
  const category = getFileExtensionCategory(file.file.name);
  const Icon = iconByCategory[category as keyof typeof iconByCategory] ?? FileText;

  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border p-3",
        file.status === "error" && "border-destructive/50 bg-destructive/5"
      )}
    >
      <div className="bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg">
        <Icon className="text-muted-foreground size-5" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-sm font-medium">{file.file.name}</p>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground text-xs">
            {formatFileSize(file.file.size)}
          </span>
          <StatusIndicator status={file.status} error={file.error} />
          {file.status === "completed" && file.wordCount != null && (
            <span className="text-muted-foreground text-xs">
              {file.wordCount.toLocaleString()} words
              {file.chunkCount != null && ` · ${file.chunkCount} chunks`}
            </span>
          )}
        </div>
      </div>

      <Button
        variant="ghost"
        size="icon-sm"
        aria-label={`Remove ${file.file.name}`}
        onClick={() => onRemove(file.id)}
      >
        <X className="size-4" />
      </Button>
    </div>
  );
}

function StatusIndicator({
  status,
  error,
}: {
  status: UploadedFile["status"];
  error?: string;
}) {
  switch (status) {
    case "ready":
      return (
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <CheckCircle className="size-3" />
          Ready
        </span>
      );
    case "validating":
      return (
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <Loader2 className="size-3 animate-spin" />
          Validating
        </span>
      );
    case "error":
      return (
        <span className="text-destructive flex items-center gap-1 text-xs">
          <AlertCircle className="size-3" />
          {error ?? "Error"}
        </span>
      );
    case "processing":
      return (
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <Loader2 className="size-3 animate-spin" />
          Processing
        </span>
      );
    case "completed":
      return (
        <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400">
          <CheckCircle className="size-3" />
          Completed
        </span>
      );
  }
}
