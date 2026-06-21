import type { StudyGuideSection } from "@/lib/ai/ai-types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StudyGuideTabProps {
  sections: StudyGuideSection[];
}

export function StudyGuideTab({ sections }: StudyGuideTabProps) {
  if (sections.length === 0) {
    return (
      <p className="text-muted-foreground py-8 text-center text-sm">
        No study guide sections available.
      </p>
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
    </div>
  );
}
