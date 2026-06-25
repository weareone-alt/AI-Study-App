"use client";

import { ArrowLeft, Brain, ListChecks } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ErrorBoundary } from "@/components/error-boundary";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";
import { getStudyPack, saveStudyPack } from "@/lib/storage/study-pack-storage";
import type { StudyPack, Flashcard, QuizQuestion } from "@/lib/ai/ai-types";

import { QuizTab } from "@/features/study/tabs/quiz-tab";
import { FlashcardTab } from "@/features/study/tabs/flashcard-tab";

const tabs = [
  { id: "quiz", label: "Quiz", icon: ListChecks },
  { id: "flashcards", label: "Flashcards", icon: Brain },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function ArenaViewer({ packId }: { packId: string }) {
  const mounted = useMounted();
  const [activeTab, setActiveTab] = useState<TabId>("quiz");
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (mounted && !loaded) {
      setPack(getStudyPack(packId));
      setLoaded(true);
    }
  }, [mounted, loaded, packId]);

  const onFlashcardsGenerated = useCallback(
    (flashcards: Flashcard[]) => {
      setPack((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, flashcards };
        saveStudyPack(updated);
        return updated;
      });
    },
    []
  );

  const onBankUpdate = useCallback(
    (bank: QuizQuestion[]) => {
      setPack((prev) => {
        if (!prev) return prev;
        const updated = { ...prev, questionBank: bank };
        saveStudyPack(updated);
        return updated;
      });
    },
    []
  );

  if (!mounted) return null;

  if (!pack) {
    return (
      <div className="flex flex-col gap-8 p-4 lg:p-8">
        <EmptyState
          icon={ListChecks}
          title="Study pack not found"
          description="This study pack may have been deleted or the link is invalid."
          action={{ label: "Back to Arena", href: "/arena" }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 p-4 lg:p-8">
      <div className="flex items-center gap-3">
        <Link
          href="/library"
          className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
          aria-label="Back to study packs"
        >
          <ArrowLeft className="size-4" />
        </Link>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h1 className="truncate text-lg font-semibold">
            {pack.sourceFilename}
          </h1>
          <p className="text-muted-foreground text-xs">Arena</p>
        </div>
      </div>

      <div
        className="flex gap-1 overflow-x-auto border-b"
        role="tablist"
        aria-label="Arena sections"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2 text-sm font-medium transition-colors",
              activeTab === tab.id
                ? "border-primary text-foreground"
                : "text-muted-foreground hover:text-foreground border-transparent"
            )}
          >
            <tab.icon className="size-4" />
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      <div id={`panel-${activeTab}`} role="tabpanel" aria-label={activeTab}>
        <ErrorBoundary feature={`Arena:${activeTab}`} fallbackHome="/arena">
          {activeTab === "quiz" && (
            <QuizTab
              sourceText={pack.sourceText ?? ""}
              knowledge={pack.knowledge}
              questionBank={pack.questionBank}
              onBankUpdate={onBankUpdate}
            />
          )}
          {activeTab === "flashcards" && (
            <FlashcardTab
              flashcards={pack.flashcards}
              sourceText={pack.sourceText ?? ""}
              knowledge={pack.knowledge}
              onGenerated={onFlashcardsGenerated}
            />
          )}
        </ErrorBoundary>
      </div>
    </div>
  );
}
