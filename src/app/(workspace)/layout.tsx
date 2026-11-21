import { HydrationGate } from "@/store/hydration";
import { AppShell } from "@/components/layout/AppShell";

/** Everyday workspace (prototype 09–19). */
export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <HydrationGate>
      <AppShell>{children}</AppShell>
    </HydrationGate>
  );
}
