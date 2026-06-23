import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { StudyPackList } from "@/features/study/study-pack-list";

export const metadata: Metadata = {
  title: "Library",
};

export default function LibraryPage() {
  return (
    <div className="flex flex-col gap-8 p-4 lg:p-8">
      <PageHeader
        title="Library"
        description="Your uploaded study materials. Open in Study or Arena."
      />
      <StudyPackList />
    </div>
  );
}
