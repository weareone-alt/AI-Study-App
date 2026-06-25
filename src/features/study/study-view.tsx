"use client";

import { BookOpen, FileText, Lightbulb, ScrollText } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { ErrorBoundary } from "@/components/error-boundary";
import { cn } from "@/lib/utils";
import { useMounted } from "@/hooks/use-mounted";
import {
  getStudyPack,
  getStudyPacks,
  saveStudyPack,
} from "@/lib/storage/study-pack-storage";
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

export function StudyView() {
  const mounted = useMounted();
  const [packs, setPacks] = useState<StudyPack[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [pack, setPack] = useState<StudyPack | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("summary");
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
    setActiveTab("summary");
  }, []);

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
        </>
      )}
    </div>
  );
}
