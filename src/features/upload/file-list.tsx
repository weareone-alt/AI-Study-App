import { FileText } from "lucide-react";

import { EmptyState } from "@/components/empty-state";

import { FileItem } from "./file-item";
import type { UploadedFile } from "./types";

interface FileListProps {
  files: UploadedFile[];
  onRemove: (id: string) => void;
}

export function FileList({ files, onRemove }: FileListProps) {
  if (files.length === 0) {
    return (
      <EmptyState
        icon={FileText}
        title="No files selected"
        description="Drag and drop files above or click browse to add study materials."
      />
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">
          {files.length} {files.length === 1 ? "file" : "files"} selected
        </h2>
      </div>
      <div
        className="flex flex-col gap-2"
        role="list"
        aria-label="Selected files"
      >
        {files.map((file) => (
          <div key={file.id} role="listitem">
            <FileItem file={file} onRemove={onRemove} />
          </div>
        ))}
      </div>
    </div>
  );
}
