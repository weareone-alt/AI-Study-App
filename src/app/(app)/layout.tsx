import { AppShell } from "@/components/app-shell";
import { ProviderSync } from "@/components/provider-sync";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppShell>
      <ProviderSync />
      {children}
    </AppShell>
  );
}
