"use client";

import { useEffect, useState } from "react";

export function GenerationProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const startTime = Date.now();
    const estimatedMs = 15000;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const ratio = elapsed / estimatedMs;
      const value = Math.min(Math.round(95 * (1 - Math.exp(-3 * ratio))), 95);
      setProgress(value);
    }, 200);

    return () => clearInterval(interval);
  }, []);

  return (
    <p className="text-muted-foreground text-center text-sm" role="status">
      Generating study pack... {progress}%
    </p>
  );
}
