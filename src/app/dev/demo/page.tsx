import { HydrationGate } from "@/store/hydration";
import { DemoControls } from "./DemoControls";

/**
 * Explicit demo / reset controls for development and testing.
 * Unlinked from the product UI; available in all builds so later phases can be tested anywhere.
 */
export default function Page() {
  return (
    <HydrationGate>
      <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col px-6 py-10">
        <DemoControls />
      </main>
    </HydrationGate>
  );
}
