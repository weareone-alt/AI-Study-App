import type { Metadata } from "next";

import { PageHeader } from "@/components/page-header";
import { ThemeSelector } from "./theme-selector";

export const metadata: Metadata = {
  title: "Settings",
};

export default function SettingsPage() {
  return (
    <div className="flex flex-col gap-8 p-4 lg:p-8">
      <PageHeader
        title="Settings"
        description="Customize your app preferences."
      />

      <div className="flex max-w-2xl flex-col gap-6">
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">Appearance</h2>
          <ThemeSelector />
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">App Preferences</h2>
          <p className="text-muted-foreground text-sm">
            Default quiz settings and study preferences will appear here in a
            future update.
          </p>
        </section>

        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">AI Settings</h2>
          <p className="text-muted-foreground text-sm">
            AI provider and model configuration will appear here in a future
            update.
          </p>
        </section>
      </div>
    </div>
  );
}
