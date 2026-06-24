import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { ProviderSetupPrompt } from "@/components/provider-setup-prompt";
import { FileUploader } from "@/features/upload/file-uploader";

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
      <div className="mx-auto w-full max-w-2xl">
        <ProviderSetupPrompt />
        <FileUploader />
      </div>
    </div>
  );
}
