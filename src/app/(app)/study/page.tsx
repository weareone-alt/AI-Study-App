import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { StudyPackList } from "@/features/study/study-pack-list";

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
      <StudyPackList />
    </div>
  );
}
