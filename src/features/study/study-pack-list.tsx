"use client";

import { BookOpen, Brain, FileText, ListChecks, Trash2 } from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";

import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useMounted } from "@/hooks/use-mounted";
import type { StudyPack } from "@/lib/ai/ai-types";
import {
  deleteStudyPack,
  getStudyPacks,
} from "@/lib/storage/study-pack-storage";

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

export function StudyPackList() {
  const mounted = useMounted();
  const [packs, setPacks] = useState<StudyPack[]>([]);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  if (mounted && !loaded) {
    setPacks(getStudyPacks());
    setLoaded(true);
  }

  const handleDelete = useCallback((id: string) => {
    deleteStudyPack(id);
    setPacks(getStudyPacks());
    setPendingDelete(null);
  }, []);

  if (!mounted) {
    return null;
  }

  if (packs.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No study materials available"
        description="Upload your notes first, then generate study materials to review here."
        action={{ label: "Upload Materials", href: "/upload" }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted-foreground text-sm">
        {packs.length} {packs.length === 1 ? "study pack" : "study packs"}
      </p>
      {packs.map((pack) => (
        <Link key={pack.id} href={`/study/${pack.id}`} className="block">
          <Card className="hover:bg-accent transition-colors">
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
              <p className="text-muted-foreground mb-3 text-sm">
                {truncate(pack.summary, 150)}
              </p>
              <div className="flex flex-wrap gap-3">
                <span className="text-muted-foreground flex items-center gap-1 text-xs">
                  <Brain className="size-3" />
                  {pack.flashcards.length} flashcards
                </span>
                <span className="text-muted-foreground flex items-center gap-1 text-xs">
                  <BookOpen className="size-3" />
                  {pack.studyGuide.length} sections
                </span>
                <span className="text-muted-foreground flex items-center gap-1 text-xs">
                  <ListChecks className="size-3" />
                  Quiz on demand
                </span>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
