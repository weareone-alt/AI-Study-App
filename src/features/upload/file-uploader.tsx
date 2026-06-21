"use client";

import { Play, Sparkles, Upload } from "lucide-react";
import { useCallback, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { GenerationProgress } from "@/components/generation-progress";
import { cn } from "@/lib/utils";
import { saveStudyPack } from "@/lib/storage/study-pack-storage";
import { SUPPORTED_PROCESSING_TYPES } from "@/lib/document-types";
import type { GenerationStatus } from "@/lib/ai/ai-types";
import {
  processFileAction,
  generateStudyPackAction,
} from "@/app/(app)/upload/actions";

import { FileList } from "./file-list";
import { ACCEPT_STRING, MAX_FILE_COUNT, type UploadedFile } from "./types";
import { validateFile } from "./utils";

function canProcess(file: UploadedFile): boolean {
  const ext = "." + (file.file.name.split(".").pop()?.toLowerCase() ?? "");
  const supported = SUPPORTED_PROCESSING_TYPES as readonly string[];
  return file.status === "ready" && supported.includes(ext);
}

export function FileUploader() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [isProcessing, startProcessing] = useTransition();
  const [generationStatus, setGenerationStatus] =
    useState<GenerationStatus>("idle");
  const [generationError, setGenerationError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback(
    (newFiles: FileList | null) => {
      if (!newFiles || newFiles.length === 0) return;

      const incoming = Array.from(newFiles);
      const remaining = MAX_FILE_COUNT - files.length;

      if (remaining <= 0) return;

      const toAdd = incoming.slice(0, remaining);

      const uploadedFiles: UploadedFile[] = toAdd.map((file) => {
        const error = validateFile(file);
        return {
          id: crypto.randomUUID(),
          file,
          status: error ? "error" : "ready",
          error: error ?? undefined,
        };
      });

      setFiles((prev) => [...prev, ...uploadedFiles]);

      if (inputRef.current) {
        inputRef.current.value = "";
      }
    },
    [files.length]
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const processFiles = useCallback(() => {
    const toProcess = files.filter(canProcess);
    if (toProcess.length === 0) return;

    setFiles((prev) =>
      prev.map((f) =>
        canProcess(f) ? { ...f, status: "processing" as const } : f
      )
    );

    startProcessing(async () => {
      for (const uploadedFile of toProcess) {
        const formData = new FormData();
        formData.append("file", uploadedFile.file);

        const result = await processFileAction(formData);

        setFiles((prev) =>
          prev.map((f) => {
            if (f.id !== uploadedFile.id) return f;
            if (result.success && result.document) {
              return {
                ...f,
                status: "completed" as const,
                extractedText: result.document.text,
                wordCount: result.document.wordCount,
                chunkCount: result.document.chunks.length,
              };
            }
            return {
              ...f,
              status: "error" as const,
              error: result.error ?? "Processing failed.",
            };
          })
        );
      }
    });
  }, [files]);

  const generateStudyPack = useCallback(async () => {
    const completedFiles = files.filter(
      (f) => f.status === "completed" && f.extractedText
    );
    if (completedFiles.length === 0) return;

    setGenerationStatus("generating");
    setGenerationError(undefined);

    const combinedText = completedFiles
      .map((f) => f.extractedText)
      .join("\n\n---\n\n");

    const firstName = completedFiles[0]?.file.name ?? "document";
    const filename =
      completedFiles.length === 1
        ? firstName
        : `${completedFiles.length} files (${firstName}, ...)`;

    const result = await generateStudyPackAction(combinedText, filename);

    if (result.success && result.studyPack) {
      saveStudyPack(result.studyPack);
      setGenerationStatus("completed");
      setFiles((prev) =>
        prev.map((f) =>
          f.status === "completed" && f.extractedText
            ? { ...f, studyPackId: result.studyPack?.id }
            : f
        )
      );
    } else {
      setGenerationStatus("error");
      setGenerationError(result.error ?? "Generation failed.");
    }
  }, [files]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setDragActive(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      addFiles(e.target.files);
    },
    [addFiles]
  );

  const atCapacity = files.length >= MAX_FILE_COUNT;
  const hasProcessable = files.some(canProcess);
  const hasCompleted = files.some(
    (f) => f.status === "completed" && f.extractedText
  );

  return (
    <div className="flex flex-col gap-6">
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload files. Drag and drop or press Enter to browse."
        aria-disabled={atCapacity}
        className={cn(
          "relative flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-8 text-center transition-colors lg:p-12",
          dragActive
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50 hover:bg-muted/50",
          atCapacity && "pointer-events-none opacity-50"
        )}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        onClick={() => !atCapacity && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !atCapacity) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
      >
        <div className="bg-muted flex size-12 items-center justify-center rounded-full">
          <Upload className="text-muted-foreground size-6" />
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium">
            {dragActive
              ? "Drop your files here"
              : "Drag and drop your files here"}
          </p>
          <p className="text-muted-foreground text-xs">
            PDF, Word, PowerPoint, TXT, Markdown, or images — up to 250 MB
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          disabled={atCapacity}
        >
          Browse Files
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={ACCEPT_STRING}
          onChange={handleInputChange}
          className="hidden"
          aria-hidden="true"
          tabIndex={-1}
        />
      </div>

      {atCapacity && (
        <p className="text-muted-foreground text-center text-xs" role="status">
          Maximum of {MAX_FILE_COUNT} files reached. Remove a file to add more.
        </p>
      )}

      <FileList files={files} onRemove={removeFile} />

      {hasProcessable && (
        <div className="flex justify-center">
          <Button onClick={processFiles} disabled={isProcessing} size="lg">
            <Play className="size-4" />
            {isProcessing ? "Processing..." : "Process Files"}
          </Button>
        </div>
      )}

      {hasCompleted && generationStatus !== "completed" && (
        <div className="flex flex-col items-center gap-3">
          <Button
            onClick={generateStudyPack}
            disabled={generationStatus === "generating"}
            size="lg"
          >
            <Sparkles className="size-4" />
            {generationStatus === "generating"
              ? "Generating..."
              : "Generate Study Pack"}
          </Button>
          {generationStatus === "generating" && <GenerationProgress />}
          {generationStatus === "error" && generationError && (
            <p className="text-destructive text-center text-sm" role="alert">
              {generationError}
            </p>
          )}
        </div>
      )}

      {generationStatus === "completed" && (
        <div
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-center dark:border-green-900 dark:bg-green-950"
          role="status"
        >
          <p className="text-sm font-medium text-green-800 dark:text-green-200">
            Study pack generated successfully! View it on the Study page.
          </p>
        </div>
      )}
    </div>
  );
}
