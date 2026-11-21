import { cn } from "@/lib/cn";

/** Loading placeholder block (AI review, asset drafting). */
export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn("block animate-pulse rounded-xl bg-line", className)} />;
}

/** Three-dot typing animation. */
export function TypingDots() {
  return (
    <span className="flex gap-[5px]" aria-hidden="true">
      {[0, 0.2, 0.4].map((d) => (
        <span key={d} className="h-[7px] w-[7px] rounded-full bg-sub" style={{ animation: `blink 1.2s ${d}s infinite` }} />
      ))}
    </span>
  );
}
