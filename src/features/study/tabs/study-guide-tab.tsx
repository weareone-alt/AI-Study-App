"use client";

import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GenerationProgress } from "@/components/generation-progress";
import type { StudyGuideSection } from "@/lib/ai/ai-types";
import type { DocumentKnowledge } from "@/lib/ai/knowledge/knowledge-types";
import { knowledgeToSections } from "@/lib/ai/knowledge/knowledge-mappers";
import { generateStudyGuideAction } from "@/app/(app)/study/section-actions";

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

  useEffect(() => {
    if (sections.length === 0 && knowledge && knowledge.concepts.length > 0) {
      onGenerated(knowledgeToSections(knowledge));
    }
  }, [sections.length, knowledge, onGenerated]);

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
  }, [sourceText, knowledge, onGenerated]);

  if (generating) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <GenerationProgress />
      </div>
    );
  }

  if (sections.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 py-16">
        <p className="text-muted-foreground text-sm">
          No study guide generated yet.
        </p>
        <Button onClick={generate}>
          <Sparkles className="size-4" />
          Generate Study Guide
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
      <div className="flex justify-end">
        <Button variant="outline" size="sm" onClick={generate}>
          <Sparkles className="size-4" />
          Regenerate with AI
        </Button>
      </div>
    </div>
  );
}
