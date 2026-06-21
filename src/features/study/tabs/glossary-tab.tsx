"use client";

import { Search } from "lucide-react";
import { useState } from "react";

import type { GlossaryTerm } from "@/lib/ai/ai-types";
import { Card, CardContent } from "@/components/ui/card";

interface GlossaryTabProps {
  terms: GlossaryTerm[];
}

export function GlossaryTab({ terms }: GlossaryTabProps) {
  const [filter, setFilter] = useState("");

  if (terms.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm">
        No glossary terms available.
      </p>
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
    </div>
  );
}
