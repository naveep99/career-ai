import { HydrationGate } from "@/store/hydration";

/**
 * First-run journey (prototype 01–08). Mobile-first single column;
 * on wider screens the same column is centred on the canvas (not designed in the prototype).
 */
export default function JourneyLayout({ children }: { children: React.ReactNode }) {
  return (
    <HydrationGate>
      <main className="mx-auto flex h-dvh w-full max-w-[480px] flex-col bg-canvas lg:border-x lg:border-line">{children}</main>
    </HydrationGate>
  );
}
