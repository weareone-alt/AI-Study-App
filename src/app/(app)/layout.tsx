import { AppShell } from "@/components/app-shell";
import { ProviderSync } from "@/components/provider-sync";
import { ToastProvider } from "@/components/toast";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AppShell>
        <ProviderSync />
        {children}
      </AppShell>
    </ToastProvider>
  );
}
