import { BookOpen, FileText, ListChecks, Upload } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Dashboard",
};

const quickActions = [
  {
    icon: Upload,
    title: "Upload Materials",
    description: "Add notes, PDFs, or documents",
    href: "/upload",
  },
  {
    icon: ListChecks,
    title: "Take a Quiz",
    description: "Test your knowledge",
    href: "/study",
  },
  {
    icon: BookOpen,
    title: "Review Flashcards",
    description: "Study key concepts",
    href: "/study",
  },
  {
    icon: FileText,
    title: "View Summaries",
    description: "Read condensed overviews",
    href: "/study",
  },
];

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-8 p-4 lg:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <PageHeader
          title="Welcome back"
          description="Upload study materials to get started with AI-powered study tools."
        />
        <Link href="/upload" className={buttonVariants({ size: "lg" })}>
          <Upload className="size-4" />
          Upload Materials
        </Link>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-medium">Quick Actions</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link key={action.title} href={action.href}>
              <Card className="hover:bg-accent h-full transition-colors">
                <CardHeader>
                  <div className="bg-primary/10 mb-1 flex size-9 items-center justify-center rounded-lg">
                    <action.icon className="text-primary size-4" />
                  </div>
                  <CardTitle>{action.title}</CardTitle>
                  <CardDescription>{action.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-medium">Recent Study Materials</h2>
        <EmptyState
          icon={FileText}
          title="No study materials"
          description="Upload your notes, PDFs, or documents to get started."
          action={{ label: "Upload Materials", href: "/upload" }}
        />
      </section>
    </div>
  );
}
