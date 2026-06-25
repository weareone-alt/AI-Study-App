"use client";

import { Brain, ListChecks } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { ErrorBoundary } from "@/components/error-boundary";
import { cn } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";
import { getStudyPack, getStudyPacks, saveStudyPack } from "@/lib/storage/study-pack-storage";
import type { StudyPack, Flashcard, QuizQuestion } from "@/lib/ai/ai-types";

import { QuizTab } from "@/features/study/tabs/quiz-tab";
import { FlashcardTab } from "@/features/study/tabs/flashcard-tab";

const tabs = [
  { id: "quiz", label: "Quiz", icon: ListChecks },
  { id: "flashcards", label: "Flashcards", icon: Brain },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function ArenaView() {
  const mounted = useMounted();
  const [packs, setPacks] = useState<StudyPack[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("quiz");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (mounted && !loaded) {
      const allPacks = getStudyPacks();
      setPacks(allPacks);
      if (allPacks.length > 0) {
        setSelectedId(allPacks[0]!.id);
        setPack(getStudyPack(allPacks[0]!.id));
      }
      setLoaded(true);
    }
  }, [mounted, loaded]);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
    setPack(getStudyPack(id));
    setActiveTab("quiz");
  }, []);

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

  if (!mounted || !loaded) return null;

  if (packs.length === 0) {
    return (
      <p className="text-muted-foreground py-16 text-center text-sm">
        No files uploaded yet. Go to Upload to add study materials.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <select
        value={selectedId}
        onChange={(e) => handleSelect(e.target.value)}
        className="border-input bg-background focus:ring-ring h-10 w-full rounded-lg border px-3 text-sm focus:ring-2 focus:outline-none"
        aria-label="Select a file"
      >
        {packs.map((p) => (
          <option key={p.id} value={p.id}>
            {p.sourceFilename}
          </option>
        ))}
      </select>

      {pack && (
        <>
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
        </>
      )}
    </div>
  );
}
