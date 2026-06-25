"use client";

import { Sparkles } from "lucide-react";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GenerationProgress } from "@/components/generation-progress";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import { generateSummaryAction } from "@/app/(app)/study/section-actions";
import { emitUsageChanged } from "@/lib/usage-event";

interface SummaryTabProps {
  summary: string;
  sourceText: string;
  knowledge?: DocumentKnowledge;
  onGenerated: (summary: string) => void;
}

export function SummaryTab({
  summary,
  sourceText,
  knowledge,
  onGenerated,
}: SummaryTabProps) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string>();

  const generate = useCallback(async () => {
    setGenerating(true);
    setError(undefined);

    const result = await generateSummaryAction(sourceText, knowledge);

    if (result.success && result.summary) {
      onGenerated(result.summary);
    } else {
      setError(result.error ?? "Failed to generate summary.");
    }

    setGenerating(false);
    emitUsageChanged();
  }, [sourceText, knowledge, onGenerated]);

  const populateFromKnowledge = useCallback(() => {
    if (!knowledge) return;
    const critical = knowledge.concepts.filter((c) => c.importance === "critical");
    const important = knowledge.concepts.filter((c) => c.importance === "important");
    const supporting = knowledge.concepts.filter((c) => c.importance === "supporting");

    const sections: string[] = [];
    if (knowledge.metadata.title) {
      sections.push(`${knowledge.metadata.title}${knowledge.metadata.subject ? ` — ${knowledge.metadata.subject}` : ""}`);
    }
    if (critical.length > 0) {
      sections.push("Key Concepts:\n" + critical.map((c) => `• ${c.name}: ${c.explanation}`).join("\n"));
    }
    if (important.length > 0) {
      sections.push("Important Topics:\n" + important.map((c) => `• ${c.name}: ${c.explanation}`).join("\n"));
    }
    if (supporting.length > 0) {
      sections.push("Supporting Details:\n" + supporting.map((c) => `• ${c.name}: ${c.explanation}`).join("\n"));
    }
    if (knowledge.people.length > 0) {
      sections.push("Key People:\n" + knowledge.people.map((p) => `• ${p.name}: ${p.contribution}`).join("\n"));
    }
    onGenerated(sections.join("\n\n") || "No concepts extracted.");
  }, [knowledge, onGenerated]);

  if (generating) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <GenerationProgress />
      </div>
    );
  }

  if (!summary) {
    const hasKnowledge = knowledge && knowledge.concepts.length > 0;
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p className="text-muted-foreground text-sm">
          {!sourceText && !hasKnowledge
            ? "No source text available. Upload a document to generate a summary."
            : "No summary generated yet."}
        </p>
        <div className="flex gap-2">
          {hasKnowledge && (
            <Button variant="outline" onClick={populateFromKnowledge}>
              Quick Summary from Knowledge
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
      <Card>
        <CardContent>
          <div className="prose dark:prose-invert max-w-none">
            {summary.split("\n\n").filter((p) => p.trim()).map((paragraph, i) => (
              <p key={i} className="text-sm leading-relaxed lg:text-base">
                {paragraph}
              </p>
            ))}
          </div>
        </CardContent>
      </Card>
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
