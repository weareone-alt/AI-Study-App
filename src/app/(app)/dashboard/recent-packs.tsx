"use client";

import { BookOpen, FileText } from "lucide-react";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMounted } from "@/hooks/use-mounted";
import { getStudyPacks } from "@/lib/storage/study-pack-storage";

export function RecentPacks() {
  const mounted = useMounted();

  if (!mounted) return null;

  const packs = getStudyPacks().slice(0, 3);

  if (packs.length === 0) {
    return (
      <section>
        <h2 className="mb-4 text-lg font-medium">Recent Study Materials</h2>
        <EmptyState
          icon={FileText}
          title="No study materials"
          description="Upload your notes, PDFs, or documents to get started."
          action={{ label: "Upload Materials", href: "/upload" }}
        />
      </section>
    );
  }

  return (
    <section>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-medium">Recent Study Materials</h2>
        <Link href="/library" className="text-primary text-sm hover:underline">
          View all
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {packs.map((pack) => (
          <Link key={pack.id} href={`/study/${pack.id}`}>
            <Card className="hover:bg-accent h-full transition-colors">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <BookOpen className="text-primary size-4 shrink-0" />
                  <CardTitle className="truncate text-sm">{pack.sourceFilename}</CardTitle>
                </div>
                <CardDescription className="text-xs">
                  {new Date(pack.generatedAt).toLocaleDateString()}
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
