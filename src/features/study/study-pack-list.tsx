"use client";

import { BookOpen, Download, FileText, Swords, Trash2, Upload } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMounted } from "@/hooks/use-mounted";
import type { StudyPack, StudyGuideSection } from "@/lib/ai/ai-types";
import {
  deleteStudyPack,
  getStudyPacks,
  saveStudyPack,
} from "@/lib/storage/study-pack-storage";

interface StudyPackListProps {
  mode?: "library" | "study" | "arena";
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return text.slice(0, max).trimEnd() + "...";
}

export function StudyPackList({ mode = "library" }: StudyPackListProps) {
  const mounted = useMounted();
  const [packs, setPacks] = useState<StudyPack[]>([]);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [importError, setImportError] = useState<string>();

  if (mounted && !loaded) {
    setPacks(getStudyPacks());
    setLoaded(true);
  }

  const handleDelete = useCallback((id: string) => {
    deleteStudyPack(id);
    setPacks(getStudyPacks());
    setPendingDelete(null);
  }, []);

  const exportPack = useCallback((pack: StudyPack) => {
    const data = JSON.stringify(pack, null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${pack.sourceFilename.replace(/\.[^.]+$/, "")}-study-pack.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const importPack = useCallback(() => {
    setImportError(undefined);
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data: unknown = JSON.parse(text);
        if (
          typeof data === "object" &&
          data !== null &&
          "id" in data &&
          "sourceFilename" in data &&
          "generatedAt" in data
        ) {
          const raw = data as Record<string, unknown>;
          const guideRaw = raw.studyGuide ?? raw.study_guide;
          const pack: StudyPack = {
            id: crypto.randomUUID(),
            sourceFilename: String(raw.sourceFilename ?? ""),
            sourceText: String(raw.sourceText ?? ""),
            summary: String(raw.summary ?? ""),
            flashcards: Array.isArray(raw.flashcards)
              ? (raw.flashcards.filter((f: unknown) => typeof f === "object" && f !== null && "term" in f && "definition" in f) as StudyPack["flashcards"])
              : [],
            quiz: Array.isArray(raw.quiz)
              ? (raw.quiz.filter((q: unknown) => typeof q === "object" && q !== null && "question" in q && "correctAnswer" in q) as StudyPack["quiz"])
              : [],
            studyGuide: Array.isArray(guideRaw)
              ? ((guideRaw as unknown[]).filter((s: unknown) => typeof s === "object" && s !== null && "title" in s && "content" in s) as StudyGuideSection[])
              : [],
            glossary: Array.isArray(raw.glossary)
              ? (raw.glossary.filter((g: unknown) => typeof g === "object" && g !== null && "term" in g && "definition" in g) as StudyPack["glossary"])
              : [],
            generatedAt: String(raw.generatedAt ?? new Date().toISOString()),
            status: "completed",
            knowledge: typeof raw.knowledge === "object" && raw.knowledge !== null && "terms" in raw.knowledge
              ? raw.knowledge as StudyPack["knowledge"]
              : undefined,
            questionBank: Array.isArray(raw.questionBank) ? raw.questionBank : undefined,
          };
          saveStudyPack(pack);
          setPacks(getStudyPacks());
        } else {
          setImportError("Invalid study pack file.");
        }
      } catch {
        setImportError("Could not read file. Make sure it is a valid study pack JSON.");
      }
    };
    input.click();
  }, []);

  if (!mounted) return null;

  if (packs.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4">
        <EmptyState
          icon={BookOpen}
          title="No study materials available"
          description="Upload your notes first to get started."
          action={{ label: "Upload Materials", href: "/upload" }}
        />
        <Button variant="outline" size="sm" onClick={importPack}>
          <Upload className="size-4" />
          Import Study Pack
        </Button>
        {importError && (
          <p className="text-destructive text-center text-sm" role="alert">
            {importError}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          {packs.length} {packs.length === 1 ? "study pack" : "study packs"}
        </p>
        <Button variant="outline" size="sm" onClick={importPack}>
          <Upload className="size-4" />
          Import
        </Button>
      </div>
      {importError && (
        <p className="text-destructive text-center text-sm" role="alert">
          {importError}
        </p>
      )}
      {packs.map((pack) => {
        const href =
          mode === "study"
            ? `/study/${pack.id}`
            : mode === "arena"
              ? `/arena/${pack.id}`
              : undefined;

        const card = (
          <Card
            className={
              href ? "hover:bg-accent transition-colors" : "transition-colors"
            }
          >
            <CardHeader>
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-col gap-1">
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="size-4 shrink-0" />
                    <span className="truncate">{pack.sourceFilename}</span>
                  </CardTitle>
                  <CardDescription>
                    {formatDate(pack.generatedAt)}
                  </CardDescription>
                </div>
                {pendingDelete === pack.id ? (
                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.preventDefault()}
                  >
                    <Button
                      variant="destructive"
                      size="xs"
                      onClick={() => handleDelete(pack.id)}
                    >
                      Delete
                    </Button>
                    <Button
                      variant="ghost"
                      size="xs"
                      onClick={() => setPendingDelete(null)}
                    >
                      Cancel
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Delete study pack for ${pack.sourceFilename}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setPendingDelete(pack.id);
                    }}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {pack.summary ? (
                <p className="text-muted-foreground text-sm">
                  {truncate(pack.summary, 150)}
                </p>
              ) : (
                <p className="text-muted-foreground text-sm">
                  Document processed — ready to generate study materials
                </p>
              )}
              {mode === "library" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    href={`/study/${pack.id}`}
                    className={buttonVariants({
                      variant: "default",
                      size: "sm",
                    })}
                  >
                    <BookOpen className="size-4" />
                    Study
                  </Link>
                  <Link
                    href={`/arena/${pack.id}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    <Swords className="size-4" />
                    Arena
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      exportPack(pack);
                    }}
                  >
                    <Download className="size-4" />
                    Export
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );

        if (href) {
          return (
            <Link key={pack.id} href={href} className="block">
              {card}
            </Link>
          );
        }

        return <div key={pack.id}>{card}</div>;
      })}
    </div>
  );
}
