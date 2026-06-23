import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { ArenaView } from "@/features/arena/arena-view";

export const metadata: Metadata = {
  title: "Arena",
};

export default function ArenaPage() {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-8">
      <PageHeader
        title="Arena"
        description="Test your knowledge with quizzes and flashcards."
      />
      <ArenaView />
    </div>
  );
}
