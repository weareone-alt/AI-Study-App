"use client";

import { Bug, ChevronDown, Copy, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { DebugEvent, DebugLevel } from "@/lib/debug";
import { clearEvents, getRecentEvents } from "@/lib/debug";

type Filter = "all" | DebugLevel | "ai";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "info", label: "Info" },
  { value: "warning", label: "Warn" },
  { value: "error", label: "Error" },
  { value: "ai", label: "AI" },
];

function matchesFilter(event: DebugEvent, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "ai") return event.source === "ai-pipeline";
  return event.level === filter;
}

function formatReport(events: DebugEvent[]): string {
  const lines = [
    "AI STUDY APP DEBUG REPORT",
    `Generated: ${new Date().toISOString()}`,
    "",
  ];

  for (const e of events) {
    lines.push(
      `[${e.level.toUpperCase()}] ${e.feature}${e.stage ? ` (${e.stage})` : ""}`
    );
    lines.push(`  Message: ${e.message}`);
    if (e.details) {
      const rid = e.details.requestId;
      if (rid) lines.push(`  Request: ${rid}`);
      for (const [key, val] of Object.entries(e.details)) {
        if (key === "requestId") continue;
        lines.push(`  ${key}: ${JSON.stringify(val)}`);
      }
    }
    if (e.durationMs != null) lines.push(`  Duration: ${e.durationMs}ms`);
    lines.push(`  Time: ${e.timestamp}`);
    lines.push("");
  }

  return lines.join("\n");
}

function levelColor(level: DebugLevel): string {
  switch (level) {
    case "error":
      return "text-red-500";
    case "warning":
      return "text-yellow-500";
    default:
      return "text-blue-500";
  }
}

function levelBorder(level: DebugLevel): string {
  switch (level) {
    case "error":
      return "border-red-500/30";
    case "warning":
      return "border-yellow-500/30";
    default:
      return "border-border";
  }
}

export function DebugPanel() {
  const [open, setOpen] = useState(false);
  const [events, setEvents] = useState<DebugEvent[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;

    const interval = setInterval(() => {
      setEvents(getRecentEvents(50));
    }, 2000);

    return () => clearInterval(interval);
  }, [open]);

  const toggleExpand = useCallback((id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const handleClear = useCallback(() => {
    clearEvents();
    setEvents([]);
    setExpanded(new Set());
  }, []);

  const handleCopy = useCallback(() => {
    const filtered = events.filter((e) => matchesFilter(e, filter));
    const report = formatReport(filtered);
    navigator.clipboard.writeText(report).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {});
  }, [events, filter]);

  // Debug panel enabled temporarily for production debugging

  const filtered = events.filter((e) => matchesFilter(e, filter));

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="bg-card ring-border fixed right-4 bottom-20 z-40 flex size-10 items-center justify-center rounded-full shadow-lg ring-1 lg:bottom-4"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
        aria-label="Open debug panel"
      >
        <Bug className="size-4" />
      </button>
    );
  }

  return (
    <div className="bg-card/95 ring-border fixed inset-x-0 bottom-0 z-50 flex max-h-[60vh] flex-col border-t ring-1 backdrop-blur">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <p className="text-xs font-semibold">Debug Panel</p>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleCopy}
            aria-label="Copy debug report"
          >
            <Copy className="size-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={handleClear}
            aria-label="Clear events"
          >
            <Trash2 className="size-3" />
          </Button>
          <Button
            variant="ghost"
            size="icon-xs"
            onClick={() => setOpen(false)}
            aria-label="Close debug panel"
          >
            <X className="size-3" />
          </Button>
        </div>
      </div>

      {copied && (
        <p className="bg-green-50 px-3 py-1 text-center text-xs text-green-700 dark:bg-green-950 dark:text-green-300">
          Debug report copied to clipboard
        </p>
      )}

      <div className="flex gap-1 border-b px-3 py-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              "rounded px-2 py-0.5 text-xs transition-colors",
              filter === f.value
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted"
            )}
          >
            {f.label}
          </button>
        ))}
        <span className="text-muted-foreground ml-auto text-xs">
          {filtered.length} events
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <p className="text-muted-foreground py-8 text-center text-xs">
            No debug events yet.
          </p>
        ) : (
          <div className="flex flex-col">
            {[...filtered].reverse().map((event) => {
              const isExpanded = expanded.has(event.id);
              const hasDetails =
                event.details && Object.keys(event.details).length > 0;

              return (
                <div
                  key={event.id}
                  className={cn(
                    "border-b px-3 py-1.5",
                    levelBorder(event.level)
                  )}
                >
                  <div className="flex items-start gap-2">
                    <span
                      className={cn(
                        "mt-0.5 shrink-0 text-[10px] font-bold uppercase",
                        levelColor(event.level)
                      )}
                    >
                      {event.level.slice(0, 3)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs">
                        <span className="font-medium">{event.feature}</span>
                        {event.stage && (
                          <span className="text-muted-foreground">
                            {" "}
                            ({event.stage})
                          </span>
                        )}
                        {" — "}
                        {event.message}
                        {event.durationMs != null && (
                          <span className="text-muted-foreground">
                            {" "}
                            {event.durationMs}ms
                          </span>
                        )}
                      </p>

                      {hasDetails && (
                        <button
                          onClick={() => toggleExpand(event.id)}
                          className="text-muted-foreground hover:text-foreground mt-0.5 flex items-center gap-0.5 text-[10px]"
                        >
                          <ChevronDown
                            className={cn(
                              "size-3 transition-transform",
                              isExpanded && "rotate-180"
                            )}
                          />
                          Details
                        </button>
                      )}

                      {isExpanded && event.details && (
                        <pre className="bg-muted mt-1 overflow-x-auto rounded p-1.5 text-[10px]">
                          {JSON.stringify(event.details, null, 2)}
                        </pre>
                      )}
                    </div>
                    <span className="text-muted-foreground shrink-0 text-[10px]">
                      {new Date(event.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
