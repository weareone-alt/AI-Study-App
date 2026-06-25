import { MobileNav } from "@/components/mobile-nav";
import { ProviderStatus } from "@/components/provider-status";
import { Sidebar } from "@/components/sidebar";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-1">
      <Sidebar />
      <main
        id="main-content"
        className="flex flex-1 flex-col overflow-y-auto pb-16 lg:pb-0"
      >
        {children}
      </main>
      <ProviderStatus />
      <MobileNav />
    </div>
  );
}
