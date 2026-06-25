"use client";

import { Search, Sparkles } from "lucide-react";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { GenerationProgress } from "@/components/generation-progress";
import { cn } from "@/lib/utils";
import type { GlossaryTerm } from "@/lib/ai/ai-types";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import { generateGlossaryAction } from "@/app/(app)/study/section-actions";
import { emitUsageChanged } from "@/lib/usage-event";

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
    emitUsageChanged();
  }, [sourceText, knowledge, onGenerated]);

  const populateFromKnowledge = useCallback(() => {
    if (!knowledge || knowledge.terms.length === 0) return;
    const glossary: GlossaryTerm[] = knowledge.terms.map((t) => ({
      term: t.term,
      definition: t.definition,
      difficulty: t.difficulty,
      relatedTerms: t.relatedTerms,
    }));
    onGenerated(glossary);
  }, [knowledge, onGenerated]);

  if (generating) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <GenerationProgress />
      </div>
    );
  }

  if (terms.length === 0) {
    const hasKnowledgeTerms = knowledge && knowledge.terms.length > 0;
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p className="text-muted-foreground text-sm">
          {!sourceText && !hasKnowledgeTerms
            ? "No source text available. Upload a document to generate a glossary."
            : "No glossary generated yet."}
        </p>
        <div className="flex gap-2">
          {hasKnowledgeTerms && (
            <Button variant="outline" onClick={populateFromKnowledge}>
              Quick Glossary ({knowledge.terms.length} terms)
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
          {filtered.map((term) => (
            <Card key={term.term} size="sm">
              <CardContent>
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{term.term}</p>
                  <div className="flex shrink-0 gap-1">
                    {term.difficulty && (
                      <span className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-medium",
                        term.difficulty === "basic" && "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
                        term.difficulty === "intermediate" && "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
                        term.difficulty === "advanced" && "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
                      )}>
                        {term.difficulty}
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-muted-foreground text-sm">
                  {term.definition}
                </p>
                {term.relatedTerms && term.relatedTerms.length > 0 && (
                  <p className="text-muted-foreground mt-1 text-xs">
                    <span className="font-medium">Related:</span>{" "}
                    {term.relatedTerms.join(", ")}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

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
