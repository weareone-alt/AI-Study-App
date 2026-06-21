import { Card, CardContent } from "@/components/ui/card";

interface SummaryTabProps {
  summary: string;
}

export function SummaryTab({ summary }: SummaryTabProps) {
  return (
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
  );
}
