"use client";

import { Sparkles } from "lucide-react";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GenerationProgress } from "@/components/generation-progress";
import type { StudyGuideSection } from "@/lib/ai/ai-types";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import { generateStudyGuideAction } from "@/app/(app)/study/section-actions";
import { emitUsageChanged } from "@/lib/usage-event";

interface StudyGuideTabProps {
  sections: StudyGuideSection[];
  sourceText: string;
  knowledge?: DocumentKnowledge;
  onGenerated: (sections: StudyGuideSection[]) => void;
}

export function StudyGuideTab({
  sections,
  sourceText,
  knowledge,
  onGenerated,
}: StudyGuideTabProps) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string>();

  const generate = useCallback(async () => {
    setGenerating(true);
    setError(undefined);

    const result = await generateStudyGuideAction(sourceText, knowledge);

    if (result.success && result.studyGuide) {
      onGenerated(result.studyGuide);
    } else {
      setError(result.error ?? "Failed to generate study guide.");
    }

    setGenerating(false);
    emitUsageChanged();
  }, [sourceText, knowledge, onGenerated]);

  const populateFromKnowledge = useCallback(() => {
    if (!knowledge) return;
    const guide: StudyGuideSection[] = [];

    const critical = knowledge.concepts.filter((c) => c.importance === "critical");
    const important = knowledge.concepts.filter((c) => c.importance === "important");
    const supporting = knowledge.concepts.filter((c) => c.importance === "supporting");

    if (critical.length > 0) {
      guide.push({
        title: "Must Know (Critical)",
        content: critical.map((c) => {
          let line = `${c.name}: ${c.explanation}`;
          if (c.prerequisites.length > 0) line += `\n\nPrerequisites: ${c.prerequisites.join(", ")}`;
          return line;
        }).join("\n\n"),
      });
    }
    if (important.length > 0) {
      guide.push({
        title: "Should Know (Important)",
        content: important.map((c) => `${c.name}: ${c.explanation}`).join("\n\n"),
      });
    }
    if (supporting.length > 0) {
      guide.push({
        title: "Good to Know (Supporting)",
        content: supporting.map((c) => `${c.name}: ${c.explanation}`).join("\n\n"),
      });
    }
    if (knowledge.commonMistakes.length > 0) {
      guide.push({
        title: "Common Mistakes to Avoid",
        content: knowledge.commonMistakes
          .map((m) => `${m.concept}: ✗ ${m.mistake}\n✓ ${m.correction}`)
          .join("\n\n"),
      });
    }

    if (guide.length > 0) onGenerated(guide);
  }, [knowledge, onGenerated]);

  if (generating) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <GenerationProgress />
      </div>
    );
  }

  if (sections.length === 0) {
    const hasKnowledge = knowledge && knowledge.concepts.length > 0;
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p className="text-muted-foreground text-sm">
          {!sourceText && !hasKnowledge
            ? "No source text available. Upload a document to generate a study guide."
            : "No study guide generated yet."}
        </p>
        <div className="flex gap-2">
          {hasKnowledge && (
            <Button variant="outline" onClick={populateFromKnowledge}>
              Quick Guide from Knowledge
            </Button>
          )}
          {sourceText && (
            <Button onClick={generate}>
              <Sparkles className="size-4" />
              Generate with AI
            </Button>
          )}
        </div>
        {error && (
          <p className="text-destructive text-center text-sm" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {sections.map((section, i) => (
        <Card key={i}>
          <CardHeader>
            <CardTitle>{section.title}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {section.content.split("\n\n").map((paragraph, j) => (
                <p key={j} className="text-sm leading-relaxed lg:text-base">
                  {paragraph}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>
      ))}
      {error && (
        <p className="text-destructive text-center text-sm" role="alert">
          {error}
        </p>
      )}

      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={generate}>
          <Sparkles className="size-4" />
          Regenerate with AI
        </Button>
      </div>
    </div>
  );
}
