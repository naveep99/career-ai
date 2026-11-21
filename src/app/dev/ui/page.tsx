import { notFound } from "next/navigation";
import { HydrationGate } from "@/store/hydration";
import { Gallery } from "./Gallery";

/** Dev-only component gallery for validating shared UI. Not available in production builds. */
export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <HydrationGate>
      <main className="mx-auto w-full max-w-[480px]">
        <Gallery />
      </main>
    </HydrationGate>
  );
}
