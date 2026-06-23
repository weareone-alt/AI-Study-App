"use client";

import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GenerationProgress } from "@/components/generation-progress";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import { generateSummaryAction } from "@/app/(app)/study/section-actions";

interface SummaryTabProps {
  summary: string;
  sourceText: string;
  knowledge?: DocumentKnowledge;
  onGenerated: (summary: string) => void;
}

function knowledgeToSummary(knowledge: DocumentKnowledge): string {
  const parts: string[] = [];

  if (knowledge.metadata.subject) {
    parts.push(
      `This material covers ${knowledge.metadata.subject}. It contains ${knowledge.concepts.length} major concepts and ${knowledge.terms.length} key terms.`
    );
  }

  const critical = knowledge.concepts.filter(
    (c) => c.importance === "critical"
  );
  const important = knowledge.concepts.filter(
    (c) => c.importance === "important"
  );

  if (critical.length > 0) {
    parts.push(critical.map((c) => `${c.name}: ${c.explanation}`).join(" "));
  }

  if (important.length > 0) {
    parts.push(important.map((c) => `${c.name}: ${c.explanation}`).join(" "));
  }

  if (knowledge.people.length > 0) {
    parts.push(
      "Key figures mentioned include " +
        knowledge.people
          .map((p) => `${p.name} (${p.contribution})`)
          .join(", ") +
        "."
    );
  }

  if (knowledge.relationships.length > 0) {
    const relSummary = knowledge.relationships
      .slice(0, 5)
      .map((r) => `${r.from} ${r.type.replaceAll("_", " ")} ${r.to}`)
      .join("; ");
    parts.push(`Key relationships: ${relSummary}.`);
  }

  return parts.join("\n\n");
}

export function SummaryTab({
  summary,
  sourceText,
  knowledge,
  onGenerated,
}: SummaryTabProps) {
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!summary && knowledge && knowledge.concepts.length > 0) {
      onGenerated(knowledgeToSummary(knowledge));
    }
  }, [summary, knowledge, onGenerated]);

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
  }, [sourceText, knowledge, onGenerated]);

  if (generating) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <GenerationProgress />
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p className="text-muted-foreground text-sm">
          No summary generated yet.
        </p>
        <Button onClick={generate}>
          <Sparkles className="size-4" />
          Generate Summary
        </Button>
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
            {summary.split("\n\n").map((paragraph, i) => (
              <p key={i} className="text-sm leading-relaxed lg:text-base">
                {paragraph}
              </p>
            ))}
          </div>
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={generate}>
          <Sparkles className="size-4" />
          Regenerate with AI
        </Button>
      </div>
    </div>
  );
}
