"use client";

import {
  ArrowLeft,
  BookOpen,
  FileText,
  Lightbulb,
  ScrollText,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

import { ErrorBoundary } from "@/components/error-boundary";
import { EmptyState } from "@/components/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";
import { getStudyPack, saveStudyPack } from "@/lib/storage/study-pack-storage";
import type {
  StudyPack,
  GlossaryTerm,
  StudyGuideSection,
} from "@/lib/ai/ai-types";

import { SummaryTab } from "./tabs/summary-tab";
import { StudyGuideTab } from "./tabs/study-guide-tab";
import { GlossaryTab } from "./tabs/glossary-tab";
import { ConceptsTab } from "./tabs/concepts-tab";

const tabs = [
  { id: "summary", label: "Summary", icon: FileText },
  { id: "guide", label: "Study Guide", icon: BookOpen },
  { id: "glossary", label: "Glossary", icon: ScrollText },
  { id: "concepts", label: "Concepts", icon: Lightbulb },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function StudyPackViewer({ packId }: { packId: string }) {
  const mounted = useMounted();
  const [activeTab, setActiveTab] = useState<TabId>("summary");
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (mounted && !loaded) {
      setPack(getStudyPack(packId));
      setLoaded(true);
    }
  }, [mounted, loaded, packId]);

  const updatePack = useCallback((updates: Partial<StudyPack>) => {
    setPack((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      saveStudyPack(updated);
      return updated;
    });
  }, []);

  const onSummaryGenerated = useCallback(
    (summary: string) => updatePack({ summary }),
    [updatePack]
  );

  const onGuideGenerated = useCallback(
    (studyGuide: StudyGuideSection[]) => updatePack({ studyGuide }),
    [updatePack]
  );

  const onGlossaryGenerated = useCallback(
    (glossary: GlossaryTerm[]) => updatePack({ glossary }),
    [updatePack]
  );

  if (!mounted) return null;

  if (!pack) {
    return (
      <div className="flex flex-col gap-8 p-4 lg:p-8">
        <EmptyState
          icon={FileText}
          title="Study pack not found"
          description="This study pack may have been deleted or the link is invalid."
          action={{ label: "Back to Study", href: "/study" }}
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
          <p className="text-muted-foreground text-xs">
            {pack.glossary.length > 0 && `${pack.glossary.length} terms · `}
            {pack.studyGuide.length > 0 && `${pack.studyGuide.length} sections`}
          </p>
        </div>
      </div>

      <div
        className="flex gap-1 overflow-x-auto border-b"
        role="tablist"
        aria-label="Study sections"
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
        <ErrorBoundary feature={`Study:${activeTab}`} fallbackHome="/study">
          {activeTab === "summary" && (
            <SummaryTab
              summary={pack.summary}
              sourceText={pack.sourceText ?? ""}
              knowledge={pack.knowledge}
              onGenerated={onSummaryGenerated}
            />
          )}
          {activeTab === "guide" && (
            <StudyGuideTab
              sections={pack.studyGuide}
              sourceText={pack.sourceText ?? ""}
              knowledge={pack.knowledge}
              onGenerated={onGuideGenerated}
            />
          )}
          {activeTab === "glossary" && (
            <GlossaryTab
              terms={pack.glossary}
              sourceText={pack.sourceText ?? ""}
              knowledge={pack.knowledge}
              onGenerated={onGlossaryGenerated}
            />
          )}
          {activeTab === "concepts" && (
            <ConceptsTab knowledge={pack.knowledge} />
          )}
        </ErrorBoundary>
      </div>
    </div>
  );
}
