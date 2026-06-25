"use client";

import { CheckCircle, Play, Upload } from "lucide-react";
import { useCallback, useRef, useState, useTransition } from "react";

import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { saveStudyPack } from "@/lib/storage/study-pack-storage";
import { SUPPORTED_PROCESSING_TYPES } from "@/lib/document-types";
import {
  processTextAction,
  extractKnowledgeAction,
  extractPdfServerAction,
} from "@/app/(app)/upload/actions";
import { GenerationProgress } from "@/components/generation-progress";
import { logAIEvent } from "@/lib/debug";
import Link from "next/link";

import { FileList } from "./file-list";
import { ACCEPT_STRING, MAX_FILE_COUNT, type UploadedFile } from "./types";
import { validateFile } from "./utils";

function canProcess(file: UploadedFile): boolean {
  const ext = "." + (file.file.name.split(".").pop()?.toLowerCase() ?? "");
  const supported = SUPPORTED_PROCESSING_TYPES as readonly string[];
  return file.status === "ready" && supported.includes(ext);
}

function getExtension(filename: string): string {
  return "." + (filename.split(".").pop()?.toLowerCase() ?? "");
}

async function extractTextFromFile(file: File): Promise<string> {
  const ext = getExtension(file.name);

  if (ext === ".pdf") {
    try {
      const { extractPdfTextClient } = await import("@/lib/extract-pdf-client");
      return await extractPdfTextClient(file);
    } catch (clientErr) {
      if (file.size > 3 * 1024 * 1024) {
        throw clientErr instanceof Error ? clientErr : new Error("Could not extract text from this PDF.");
      }
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const dataUrl = reader.result as string;
          resolve(dataUrl.split(",")[1] ?? "");
        };
        reader.onerror = () => reject(new Error("Failed to read file"));
        reader.readAsDataURL(file);
      });
      const result = await extractPdfServerAction(base64);
      if (result.success && result.text) return result.text;
      throw new Error(result.error ?? "Could not extract text from PDF.");
    }
  }

  if (ext === ".txt" || ext === ".md") {
    return file.text();
  }

  if (ext === ".docx") {
    const buffer = await file.arrayBuffer();
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value;
  }

  throw new Error(`Unsupported file type: ${ext}`);
}

type UploadPhase = "idle" | "processing" | "analyzing" | "done" | "error";

export function FileUploader() {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [, startTransition] = useTransition();
  const [phase, setPhase] = useState<UploadPhase>("idle");
  const [savedPackId, setSavedPackId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  const processingRef = useRef(false);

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
      if (inputRef.current) inputRef.current.value = "";
    },
    [files.length]
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const processFiles = useCallback(() => {
    if (processingRef.current) return;
    const toProcess = files.filter(canProcess);
    if (toProcess.length === 0) return;

    processingRef.current = true;
    setPhase("processing");
    setErrorMsg(undefined);

    setFiles((prev) =>
      prev.map((f) =>
        canProcess(f) ? { ...f, status: "processing" as const } : f
      )
    );

    startTransition(async () => {
      const extractedTexts: string[] = [];
      let firstName = "";

      for (const uploadedFile of toProcess) {
        try {
          let rawText = await extractTextFromFile(uploadedFile.file);

          if (!rawText.trim()) {
            throw new Error(
              "No text could be extracted. The file may be a scanned document or image-only PDF."
            );
          }

          const MAX_TEXT = 500_000;
          if (rawText.length > MAX_TEXT) {
            rawText = rawText.slice(0, MAX_TEXT);
          }

          const result = await processTextAction(rawText, uploadedFile.file.name, uploadedFile.file.size);

          if (result.success && result.document) {
            extractedTexts.push(result.document.text);
            if (!firstName) firstName = uploadedFile.file.name;
          }

          setFiles((prev) =>
            prev.map((f) => {
              if (f.id !== uploadedFile.id) return f;
              if (result.success && result.document) {
                return {
                  ...f,
                  status: "completed" as const,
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
        } catch (e) {
          const message = e instanceof Error ? e.message : "Processing failed.";
          setFiles((prev) =>
            prev.map((f) =>
              f.id === uploadedFile.id
                ? { ...f, status: "error" as const, error: message }
                : f
            )
          );
        }
      }

      if (extractedTexts.length === 0) {
        setPhase("error");
        setErrorMsg("No text could be extracted.");
        processingRef.current = false;
        return;
      }

      const combinedText = extractedTexts.join("\n\n---\n\n");
      const filename =
        extractedTexts.length === 1
          ? firstName
          : `${extractedTexts.length} files (${firstName}, ...)`;

      setPhase("analyzing");

      logAIEvent({
        feature: "Upload",
        stage: "Analyze",
        message: "Extracting document knowledge",
        details: { filename, textLength: combinedText.length },
      });

      let knowledge;
      try {
        const knowledgeResult = await extractKnowledgeAction(
          combinedText,
          filename
        );
        knowledge = knowledgeResult.success
          ? knowledgeResult.knowledge
          : undefined;
      } catch {
        knowledge = undefined;
      }

      const maxSourceText = 200_000;
      const pack = {
        id: crypto.randomUUID(),
        sourceFilename: filename,
        sourceText: combinedText.length > maxSourceText
          ? combinedText.slice(0, maxSourceText)
          : combinedText,
        summary: "",
        flashcards: [],
        quiz: [],
        studyGuide: [],
        glossary: [],
        generatedAt: new Date().toISOString(),
        status: "completed" as const,
        knowledge,
      };

      const saved = saveStudyPack(pack);
      if (!saved) {
        setPhase("error");
        setErrorMsg("Could not save study pack — storage is full. Export and delete old packs, then try again.");
        processingRef.current = false;
        return;
      }
      setSavedPackId(pack.id);
      setPhase("done");
      processingRef.current = false;
    });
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
            PDF, Word, TXT, or Markdown — up to 50 MB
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
          Maximum of {MAX_FILE_COUNT} files reached.
        </p>
      )}

      <FileList files={files} onRemove={removeFile} />

      {hasProcessable && phase === "idle" && (
        <div className="flex justify-center">
          <Button onClick={processFiles} size="lg">
            <Play className="size-4" />
            Process Files
          </Button>
        </div>
      )}

      {phase === "processing" && (
        <div className="flex flex-col items-center gap-2 py-4">
          <p className="text-sm font-medium">Processing document...</p>
        </div>
      )}

      {phase === "analyzing" && (
        <div className="flex flex-col items-center gap-2 py-4">
          <p className="text-sm font-medium">Analyzing document structure...</p>
          <GenerationProgress />
          <p className="text-muted-foreground text-xs">
            Extracting terms, concepts, and relationships
          </p>
        </div>
      )}

      {phase === "error" && errorMsg && (
        <div className="flex flex-col items-center gap-3 py-4">
          <p className="text-destructive text-sm" role="alert">
            {errorMsg}
          </p>
          <Button onClick={() => {
            setFiles((prev) => prev.map((f) => f.status === "error" ? { ...f, status: "ready" as const, error: undefined } : f));
            setPhase("idle");
            setErrorMsg(undefined);
          }} variant="outline">
            Retry
          </Button>
        </div>
      )}

      {phase === "done" && savedPackId && (
        <div
          className="flex flex-col items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-6 text-center dark:border-green-900 dark:bg-green-950"
          role="status"
        >
          <CheckCircle className="size-6 text-green-600 dark:text-green-400" />
          <p className="text-sm font-medium text-green-800 dark:text-green-200">
            Document processed successfully!
          </p>
          <Link href="/library" className={buttonVariants({ size: "lg" })}>
            Go to Library
          </Link>
        </div>
      )}
    </div>
  );
}
