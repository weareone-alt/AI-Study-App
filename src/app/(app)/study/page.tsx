import { BookOpen } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Study",
};

export default function StudyPage() {
  return (
    <div className="flex flex-col gap-8 p-4 lg:p-8">
      <PageHeader
        title="Study"
        description="Review your generated flashcards, quizzes, summaries, and study guides."
      />
      <EmptyState
        icon={BookOpen}
        title="No study materials available"
        description="Upload your notes first, then generate study materials to review here."
        action={{ label: "Upload Materials", href: "/upload" }}
      />
    </div>
  );
}
