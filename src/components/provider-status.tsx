"use client";

import { Bot } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { getProviderConfig, PROVIDER_OPTIONS } from "@/lib/storage/provider-storage";
import { getRateLimitAction } from "@/app/(app)/settings/actions";

type Status = "ok" | "warning" | "critical" | "unknown";

export function ProviderStatus() {
  const [label, setLabel] = useState("");
  const [status, setStatus] = useState<Status>("unknown");
  const [detail, setDetail] = useState("");

  useEffect(() => {
    function updateProvider() {
      const config = getProviderConfig();
      if (config) {
        const opt = PROVIDER_OPTIONS.find((o) => o.value === config.provider);
        setLabel(opt?.label?.split(" ")[0] ?? config.provider);
      }
    }
    updateProvider();
    window.addEventListener("focus", updateProvider);
    return () => window.removeEventListener("focus", updateProvider);
  }, []);

  useEffect(() => {
    function checkRateLimit() {
      getRateLimitAction().then((rl) => {
        if (!rl || !rl.requestsLimit) {
          setStatus("ok");
          setDetail("");
          return;
        }
        const remaining = rl.requestsRemaining ?? rl.requestsLimit;
        const pct = remaining / rl.requestsLimit;
        if (pct <= 0) {
          setStatus("critical");
          setDetail("Rate limit reached");
        } else if (pct <= 0.2) {
          setStatus("warning");
          setDetail(`${remaining} requests left`);
        } else {
          setStatus("ok");
          setDetail(`${remaining}/${rl.requestsLimit}`);
        }
      }).catch(() => {});
    }
    checkRateLimit();
    const interval = setInterval(checkRateLimit, 30000);
    return () => clearInterval(interval);
  }, []);

  if (!label) return null;

  const dotColor = {
    ok: "bg-green-500",
    warning: "bg-amber-500",
    critical: "bg-red-500",
    unknown: "bg-gray-500",
  }[status];

  return (
    <Link
      href="/settings"
      className={cn(
        "fixed top-3 right-3 z-40 flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs shadow-sm lg:hidden",
        "bg-background/90 backdrop-blur",
        status === "critical" && "border-red-500/50",
        status === "warning" && "border-amber-500/50",
      )}
      title={detail || label}
    >
      <Bot className="size-3.5" />
      <span className={cn("size-1.5 rounded-full", dotColor)} />
      <span className="text-muted-foreground max-w-16 truncate">{label}</span>
    </Link>
  );
}
