"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { navItems } from "@/config/navigation";
import { cn } from "@/lib/utils";
import { getProviderConfig, PROVIDER_OPTIONS } from "@/lib/storage/provider-storage";

export function MobileNav() {
  const pathname = usePathname();
  const [providerLabel, setProviderLabel] = useState("");

  useEffect(() => {
    function update() {
      const config = getProviderConfig();
      if (config) {
        const opt = PROVIDER_OPTIONS.find((o) => o.value === config.provider);
        setProviderLabel(opt?.label ?? config.provider);
      }
    }
    update();
    window.addEventListener("focus", update);
    return () => window.removeEventListener("focus", update);
  }, []);

  return (
    <nav
      aria-label="Bottom navigation"
      className="bg-background/95 supports-backdrop-filter:bg-background/60 fixed inset-x-0 bottom-0 z-50 border-t backdrop-blur lg:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      {providerLabel && (
        <div className="border-b px-3 py-1 text-center">
          <Link href="/settings" className="text-muted-foreground text-[10px]">
            <span className="mr-1 inline-block size-1.5 rounded-full bg-green-500" />
            {providerLabel}
          </Link>
        </div>
      )}
      <div className="flex h-14 items-center justify-around">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-12 flex-col items-center gap-0.5 px-3 py-1.5 text-xs transition-colors",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <item.icon className="size-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
