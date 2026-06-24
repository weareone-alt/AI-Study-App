"use client";

import {
  BookOpen,
  Home,
  Library,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Swords,
  Upload,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getProviderConfig, PROVIDER_OPTIONS } from "@/lib/storage/provider-storage";

const navItems = [
  { href: "/dashboard", label: "Home", icon: Home },
  { href: "/upload", label: "Upload", icon: Upload },
  { href: "/library", label: "Library", icon: Library },
  { href: "/study", label: "Study", icon: BookOpen },
  { href: "/arena", label: "Arena", icon: Swords },
  { href: "/settings", label: "Settings", icon: Settings },
] as const;

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [providerLabel, setProviderLabel] = useState("");

  useEffect(() => {
    const config = getProviderConfig();
    if (config) {
      const option = PROVIDER_OPTIONS.find((o) => o.value === config.provider);
      setProviderLabel(option?.label ?? config.provider);
    } else {
      setProviderLabel("");
    }
  }, [pathname]);

  useEffect(() => {
    const interval = setInterval(() => {
      const config = getProviderConfig();
      if (config) {
        const option = PROVIDER_OPTIONS.find((o) => o.value === config.provider);
        setProviderLabel(option?.label ?? config.provider);
      } else {
        setProviderLabel("");
      }
    }, 2000);
    return () => clearInterval(interval);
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
              "bg-muted text-muted-foreground hover:text-foreground flex items-center gap-1.5 rounded-md px-2 py-1 text-xs transition-colors",
              collapsed ? "justify-center" : ""
            )}
            title={`AI Provider: ${providerLabel}`}
          >
            <span className="size-1.5 shrink-0 rounded-full bg-green-500" />
            {!collapsed && <span className="truncate">{providerLabel}</span>}
          </Link>
        )}
        <div className={collapsed ? "" : "flex justify-end"}>
          <ThemeToggle />
        </div>
      </div>
    </aside>
  );
}
