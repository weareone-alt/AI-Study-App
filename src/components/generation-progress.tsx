"use client";

import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

const messages = [
  "Reading your material...",
  "Analyzing content...",
  "Generating study materials...",
  "Almost there...",
];

export function GenerationProgress() {
  const [messageIndex, setMessageIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMessageIndex((prev) => Math.min(prev + 1, messages.length - 1));
    }, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center gap-3" role="status">
      <Loader2 className="text-primary size-8 animate-spin" />
      <p className="text-muted-foreground text-center text-sm">
        {messages[messageIndex]}
      </p>
    </div>
  );
}
