"use client";

import { AlertCircle } from "lucide-react";

import { Button } from "@/components/ui/button";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  if (process.env.NODE_ENV !== "production") {
    console.error("[Dashboard Error]", error);
  }
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <div className="bg-destructive/10 flex size-12 items-center justify-center rounded-full">
        <AlertCircle className="text-destructive size-6" />
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-medium">Something went wrong</h2>
        <p className="text-muted-foreground max-w-sm text-sm">
          We couldn&apos;t load the dashboard. Please try again.
        </p>
      </div>
      <Button onClick={reset}>Try Again</Button>
    </div>
  );
}
