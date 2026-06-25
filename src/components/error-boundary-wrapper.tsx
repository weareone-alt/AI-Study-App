"use client";

import { ErrorBoundary } from "./error-boundary";

export function GlobalErrorBoundary({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ErrorBoundary feature="App" fallbackHome="/dashboard">
      {children}
    </ErrorBoundary>
  );
}
