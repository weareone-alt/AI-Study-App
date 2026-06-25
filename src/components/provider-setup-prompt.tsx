"use client";

import { Settings } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { getProviderConfig } from "@/lib/storage/provider-storage";

export function ProviderSetupPrompt() {
  const [needsSetup, setNeedsSetup] = useState(false);

  useEffect(() => {
    function check() {
      setNeedsSetup(!getProviderConfig());
    }
    check();

    function onFocus() {
      check();
    }
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, []);

  if (!needsSetup) return null;

  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-amber-200 bg-amber-50 p-6 text-center dark:border-amber-900 dark:bg-amber-950">
      <Settings className="size-6 text-amber-600 dark:text-amber-400" />
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
          Set up your AI provider
        </p>
        <p className="text-xs text-amber-700 dark:text-amber-300">
          Choose an AI provider in Settings to start generating study materials.
          You can use Groq (free cloud) or Ollama (local).
        </p>
      </div>
      <Link
        href="/settings"
        className={buttonVariants({ size: "sm" })}
      >
        <Settings className="size-4" />
        Go to Settings
      </Link>
    </div>
  );
}
