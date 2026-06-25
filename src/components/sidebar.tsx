"use client";

import { Bot, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { navItems } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { getProviderConfig, PROVIDER_OPTIONS } from "@/lib/storage/provider-storage";
import { getRateLimitAction } from "@/app/(app)/settings/actions";
import { computeRateDisplay, type RateDisplay } from "@/lib/rate-limit";
import { onUsageChanged } from "@/lib/usage-event";

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [providerLabel, setProviderLabel] = useState("");
  const [rate, setRate] = useState<RateDisplay>({ status: "none", detail: "", dotColor: "bg-gray-400", resetIn: "" });

  useEffect(() => {
    function updateLabel() {
      const config = getProviderConfig();
      if (config) {
        const option = PROVIDER_OPTIONS.find((o) => o.value === config.provider);
        setProviderLabel(option?.label ?? config.provider);
      } else {
        setProviderLabel("");
      }
    }
    updateLabel();
    window.addEventListener("focus", updateLabel);
    window.addEventListener("storage", updateLabel);
    return () => {
      window.removeEventListener("focus", updateLabel);
      window.removeEventListener("storage", updateLabel);
    };
  }, [pathname]);

  useEffect(() => {
    function checkRate() {
      if (document.hidden) return;
      getRateLimitAction()
        .then((rl) => setRate(computeRateDisplay(rl)))
        .catch(() => {});
    }
    checkRate();
    const interval = setInterval(checkRate, 60000);
    const unsubUsage = onUsageChanged(checkRate);
    document.addEventListener("visibilitychange", checkRate);
    return () => {
      clearInterval(interval);
      unsubUsage();
      document.removeEventListener("visibilitychange", checkRate);
    };
  }, []);

  return (
    <aside
      className={cn(
        "bg-sidebar text-sidebar-foreground border-sidebar-border hidden h-full flex-col border-r transition-[width] duration-200 lg:flex",
        collapsed ? "w-16" : "w-60"
      )}
    >
      <div
        className={cn(
          "flex h-14 items-center border-b px-4",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {!collapsed && (
          <Link
            href="/dashboard"
            className="text-sm font-semibold tracking-tight"
          >
            AI Study App
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-4" />
          ) : (
            <PanelLeftClose className="size-4" />
          )}
        </Button>
      </div>

      <nav
        aria-label="Main navigation"
        className="flex flex-1 flex-col gap-1 p-2"
      >
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className="size-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div
        className={cn(
          "flex flex-col gap-2 border-t p-2",
          collapsed ? "items-center" : ""
        )}
      >
        {providerLabel && (
          <Link
            href="/settings"
            className={cn(
              "bg-muted text-muted-foreground hover:text-foreground flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs transition-colors",
              collapsed ? "justify-center" : ""
            )}
            title={`${providerLabel}${rate.detail ? ` — ${rate.detail}` : ""}`}
          >
            <Bot className="size-3.5 shrink-0" />
            <span className={cn(
              "size-1.5 shrink-0 rounded-full",
              providerLabel.includes("Ollama") ? "bg-blue-400" : rate.dotColor
            )} />
            {!collapsed && (
              <span className="flex min-w-0 flex-col">
                <span className="truncate">{providerLabel}</span>
                {providerLabel.includes("Ollama") ? (
                  <span className="text-[10px] opacity-70">Local</span>
                ) : rate.detail ? (
                  <span className="text-[10px] opacity-70">
                    {rate.detail}{rate.resetIn ? ` · ${rate.resetIn}` : ""}
                  </span>
                ) : null}
              </span>
            )}
          </Link>
        )}
        <div className={collapsed ? "" : "flex justify-end"}>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
