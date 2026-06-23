import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { StudyView } from "@/features/study/study-view";

export const metadata: Metadata = {
  title: "Study",
};

export default function StudyPage() {
  return (
    <div className="flex flex-col gap-6 p-4 lg:p-8">
      <PageHeader
        title="Study"
        description="Generate summaries, study guides, and glossaries."
      />
      <StudyView />
    </div>
  );
}
