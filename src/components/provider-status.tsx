"use client";

import { Bot } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";
import { getProviderConfig, PROVIDER_OPTIONS } from "@/lib/storage/provider-storage";
import { getRateLimitAction } from "@/app/(app)/settings/actions";
import { computeRateDisplay, type RateDisplay } from "@/lib/rate-limit";
import { onUsageChanged } from "@/lib/usage-event";

const POSITION_KEY = "ai-study-app:provider-pill-pos";

function loadPosition(): { x: number; y: number } | null {
  try {
    const raw = localStorage.getItem(POSITION_KEY);
    if (!raw) return null;
    const pos = JSON.parse(raw);
    if (typeof pos.x === "number" && typeof pos.y === "number") return pos;
  } catch {}
  return null;
}

function savePosition(x: number, y: number) {
  try {
    localStorage.setItem(POSITION_KEY, JSON.stringify({ x, y }));
  } catch {}
}

export function ProviderStatus() {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [rate, setRate] = useState<RateDisplay>({ status: "none", detail: "", dotColor: "bg-gray-400", resetIn: "" });
  const pillRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const dragMoved = useRef(false);
  const offset = useRef({ x: 0, y: 0 });
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const saved = loadPosition();
    setPos(saved ?? { x: window.innerWidth - 130, y: 12 });
  }, []);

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
      if (document.hidden) return;
      getRateLimitAction()
        .then((rl) => setRate(computeRateDisplay(rl)))
        .catch(() => {});
    }
    checkRateLimit();
    const interval = setInterval(checkRateLimit, 60000);
    const unsubUsage = onUsageChanged(checkRateLimit);
    document.addEventListener("visibilitychange", checkRateLimit);
    return () => {
      clearInterval(interval);
      unsubUsage();
      document.removeEventListener("visibilitychange", checkRateLimit);
    };
  }, []);

  function clampToViewport(x: number, y: number) {
    const w = pillRef.current?.offsetWidth ?? 120;
    const h = pillRef.current?.offsetHeight ?? 32;
    return {
      x: Math.max(0, Math.min(x, window.innerWidth - w)),
      y: Math.max(0, Math.min(y, window.innerHeight - h - 70)),
    };
  }

  function onPointerDown(e: React.PointerEvent) {
    dragging.current = true;
    dragMoved.current = false;
    const rect = pillRef.current!.getBoundingClientRect();
    offset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (!dragging.current) return;
    dragMoved.current = true;
    const clamped = clampToViewport(e.clientX - offset.current.x, e.clientY - offset.current.y);
    setPos(clamped);
  }

  function onPointerUp() {
    dragging.current = false;
    if (pos) savePosition(pos.x, pos.y);
    if (!dragMoved.current) router.push("/settings");
  }

  const config = typeof window !== "undefined" ? getProviderConfig() : null;
  const isLocal = config?.provider === "ollama";
  if (!label || !pos || isLocal) return null;

  return (
    <div
      ref={pillRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      className={cn(
        "fixed z-40 flex cursor-grab items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs shadow-sm select-none touch-none lg:hidden",
        "bg-background/90 backdrop-blur",
        rate.status === "critical" && "border-red-500/50",
        rate.status === "low" && "border-orange-500/50",
        rate.status === "half" && "border-amber-400/50",
      )}
      style={{ left: pos.x, top: pos.y }}
      title={rate.detail || label}
    >
      <Bot className="size-3.5" />
      <span className={cn("size-1.5 rounded-full", rate.dotColor)} />
      <span className="text-muted-foreground max-w-16 truncate">{label}</span>
    </div>
  );
}
