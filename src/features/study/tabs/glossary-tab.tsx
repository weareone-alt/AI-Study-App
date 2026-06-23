"use client";

import { Search, Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GenerationProgress } from "@/components/generation-progress";
import type { GlossaryTerm } from "@/lib/ai/ai-types";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import { generateGlossaryAction } from "@/app/(app)/study/section-actions";

interface GlossaryTabProps {
  terms: GlossaryTerm[];
  sourceText: string;
  knowledge?: DocumentKnowledge;
  onGenerated: (terms: GlossaryTerm[]) => void;
}

export function GlossaryTab({
  terms,
  sourceText,
  knowledge,
  onGenerated,
}: GlossaryTabProps) {
  const [filter, setFilter] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (terms.length === 0 && knowledge && knowledge.terms.length > 0) {
      const mapped: GlossaryTerm[] = knowledge.terms.map((t) => ({
        term: t.term,
        definition: t.definition,
      }));
      onGenerated(mapped);
    }
  }, [terms.length, knowledge, onGenerated]);

  const generate = useCallback(async () => {
    setGenerating(true);
    setError(undefined);

    const result = await generateGlossaryAction(sourceText, knowledge);

    if (result.success && result.glossary) {
      onGenerated(result.glossary);
    } else {
      setError(result.error ?? "Failed to generate glossary.");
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

  if (terms.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p className="text-muted-foreground text-sm">
          No glossary generated yet.
        </p>
        <Button onClick={generate}>
          <Sparkles className="size-4" />
          Generate Glossary
        </Button>
        {error && (
          <p className="text-destructive text-center text-sm" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  }

  const filtered = terms.filter(
    (t) =>
      t.term.toLowerCase().includes(filter.toLowerCase()) ||
      t.definition.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search terms..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-9 w-full rounded-lg border pr-3 pl-9 text-sm focus:ring-2 focus:outline-none"
          aria-label="Search glossary terms"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted-foreground py-8 text-center text-sm">
          No terms match &ldquo;{filter}&rdquo;
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((term, i) => (
            <Card key={i} size="sm">
              <CardContent>
                <p className="text-sm font-medium">{term.term}</p>
                <p className="text-muted-foreground text-sm">
                  {term.definition}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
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
