"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Lightbulb, Search } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";

interface ConceptsTabProps {
  knowledge?: DocumentKnowledge;
}

function ImportanceBadge({ level }: { level: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs font-medium",
        level === "critical" &&
          "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
        level === "important" &&
          "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
        level === "supporting" &&
          "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
      )}
    >
      {level}
    </span>
  );
}

function DifficultyBadge({ level }: { level: string }) {
  return (
    <span
      className={cn(
        "rounded-full px-2 py-0.5 text-xs font-medium",
        level === "basic" &&
          "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
        level === "intermediate" &&
          "bg-yellow-100 text-yellow-700 dark:bg-yellow-950 dark:text-yellow-300",
        level === "advanced" &&
          "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300"
      )}
    >
      {level}
    </span>
  );
}

function ConceptCard({
  concept,
  knowledge,
}: {
  concept: DocumentKnowledge["concepts"][number];
  knowledge: DocumentKnowledge;
}) {
  const [expanded, setExpanded] = useState(false);

  const relatedExamples = knowledge.examples.filter(
    (e) => e.concept.toLowerCase() === concept.name.toLowerCase()
  );
  const relatedMistakes = knowledge.commonMistakes.filter(
    (m) => m.concept.toLowerCase() === concept.name.toLowerCase()
  );
  const relatedRelationships = knowledge.relationships.filter(
    (r) =>
      r.from.toLowerCase() === concept.name.toLowerCase() ||
      r.to.toLowerCase() === concept.name.toLowerCase()
  );

  const hasDetails =
    relatedExamples.length > 0 ||
    relatedMistakes.length > 0 ||
    relatedRelationships.length > 0 ||
    concept.prerequisites.length > 0 ||
    concept.relatedConcepts.length > 0;

  return (
    <Card>
      <CardHeader>
        <button
          onClick={() => hasDetails && setExpanded(!expanded)}
          aria-expanded={hasDetails ? expanded : undefined}
          className={cn(
            "flex w-full items-start justify-between gap-2 text-left",
            hasDetails && "cursor-pointer"
          )}
        >
          <div className="flex flex-col gap-1.5">
            <CardTitle className="text-base">{concept.name}</CardTitle>
            <div className="flex flex-wrap gap-1.5">
              <ImportanceBadge level={concept.importance} />
              <DifficultyBadge level={concept.difficulty} />
              <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-xs">
                {concept.learningType}
              </span>
            </div>
          </div>
          {hasDetails &&
            (expanded ? (
              <ChevronDown className="text-muted-foreground mt-1 size-4 shrink-0" />
            ) : (
              <ChevronRight className="text-muted-foreground mt-1 size-4 shrink-0" />
            ))}
        </button>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground text-sm">{concept.explanation}</p>

        {expanded && (
          <div className="mt-4 flex flex-col gap-3">
            {relatedRelationships.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-medium">Relationships</p>
                <div className="flex flex-col gap-1">
                  {relatedRelationships.map((r, i) => (
                    <p key={i} className="text-muted-foreground text-xs">
                      {r.from} → {r.description || r.type.replaceAll("_", " ")}{" "}
                      → {r.to}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {relatedExamples.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-medium">Examples</p>
                {relatedExamples.map((e, i) => (
                  <p key={i} className="text-muted-foreground text-xs">
                    • {e.example}
                  </p>
                ))}
              </div>
            )}

            {relatedMistakes.length > 0 && (
              <div>
                <p className="mb-1 text-xs font-medium text-red-600 dark:text-red-400">
                  Common Mistakes
                </p>
                {relatedMistakes.map((m, i) => (
                  <div key={i} className="text-xs">
                    <p className="text-destructive">✗ {m.mistake}</p>
                    <p className="text-muted-foreground">✓ {m.correction}</p>
                  </div>
                ))}
              </div>
            )}

            {concept.prerequisites.length > 0 && (
              <p className="text-muted-foreground text-xs">
                <span className="font-medium">Prerequisites:</span>{" "}
                {concept.prerequisites.join(", ")}
              </p>
            )}

            {concept.relatedConcepts.length > 0 && (
              <p className="text-muted-foreground text-xs">
                <span className="font-medium">Related:</span>{" "}
                {concept.relatedConcepts.join(", ")}
              </p>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function ConceptsTab({ knowledge }: ConceptsTabProps) {
  const [filter, setFilter] = useState("");

  if (!knowledge || knowledge.concepts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <Lightbulb className="text-muted-foreground size-8" />
        <p className="text-muted-foreground text-sm">
          No concepts extracted yet. Re-upload the file to extract knowledge.
        </p>
      </div>
    );
  }

  const filtered = knowledge.concepts.filter(
    (c) =>
      c.name.toLowerCase().includes(filter.toLowerCase()) ||
      c.explanation.toLowerCase().includes(filter.toLowerCase())
  );

  const critical = filtered.filter((c) => c.importance === "critical");
  const important = filtered.filter((c) => c.importance === "important");
  const supporting = filtered.filter((c) => c.importance === "supporting");

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-sm">
          {knowledge.concepts.length} concepts ·{" "}
          {knowledge.relationships.length} relationships ·{" "}
          {knowledge.commonMistakes.length} common mistakes
        </p>
      </div>

      <div className="relative">
        <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search concepts..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border-input bg-background placeholder:text-muted-foreground focus:ring-ring h-9 w-full rounded-lg border pr-3 pl-9 text-sm focus:ring-2 focus:outline-none"
          aria-label="Search concepts"
        />
      </div>

      {filtered.length === 0 ? (
        <p className="text-muted-foreground py-8 text-center text-sm">
          No concepts match &ldquo;{filter}&rdquo;
        </p>
      ) : (
        <div className="flex flex-col gap-6">
          {critical.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-red-600 dark:text-red-400">
                Critical Concepts
              </h3>
              {critical.map((c, i) => (
                <ConceptCard key={`critical-${i}-${c.name}`} concept={c} knowledge={knowledge} />
              ))}
            </div>
          )}
          {important.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-amber-600 dark:text-amber-400">
                Important Concepts
              </h3>
              {important.map((c, i) => (
                <ConceptCard key={`important-${i}-${c.name}`} concept={c} knowledge={knowledge} />
              ))}
            </div>
          )}
          {supporting.length > 0 && (
            <div className="flex flex-col gap-2">
              <h3 className="text-muted-foreground text-sm font-semibold">
                Supporting Concepts
              </h3>
              {supporting.map((c, i) => (
                <ConceptCard key={`supporting-${i}-${c.name}`} concept={c} knowledge={knowledge} />
              ))}
            </div>
          )}
        </div>
      )}

      {knowledge.people.length > 0 && !filter && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold">Key People</h3>
          <div className="flex flex-col gap-1">
            {knowledge.people.map((p, i) => (
              <Card key={i} size="sm">
                <CardContent>
                  <p className="text-sm font-medium">{p.name}</p>
                  <p className="text-muted-foreground text-sm">
                    {p.contribution}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
