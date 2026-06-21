import { Upload } from "lucide-react";
import type { Metadata } from "next";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";

export const metadata: Metadata = {
  title: "Upload",
};

export default function UploadPage() {
  return (
    <div className="flex flex-col gap-8 p-4 lg:p-8">
      <PageHeader
        title="Upload Materials"
        description="Upload your notes, PDFs, or documents to generate study materials."
      />
      <EmptyState
        icon={Upload}
        title="No uploads yet"
        description="Drag and drop files or click to upload your study materials. Supports PDF, DOCX, PPTX, TXT, Markdown, and images."
      />
    </div>
  );
}
