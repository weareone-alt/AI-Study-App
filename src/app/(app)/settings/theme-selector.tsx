"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { useMounted } from "@/hooks/use-mounted";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

const themes = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

export function ThemeSelector() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Theme</CardTitle>
        <CardDescription>Choose your preferred color scheme.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          {themes.map((t) => (
            <Button
              key={t.value}
              variant={mounted && theme === t.value ? "default" : "outline"}
              size="sm"
              onClick={() => setTheme(t.value)}
              aria-pressed={mounted && theme === t.value}
              className={cn(!mounted && "opacity-50")}
            >
              <t.icon className="size-4" />
              {t.label}
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
