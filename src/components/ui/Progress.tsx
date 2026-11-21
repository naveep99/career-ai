import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Segmented progress (8-week goal bar, practice steps).
 * Segments before `current` are done; `current` is highlighted.
 */
export function ProgressSegments({
  count,
  current,
  tone = "light",
  height = 5,
  label,
  className,
}: {
  count: number;
  /** 0-based index of the current segment; segments before it are done. */
  current: number;
  tone?: "light" | "dark";
  height?: number;
  /** Accessible summary, e.g. "Week 2 of 8". Omit when adjacent text already says it. */
  label?: string;
  className?: string;
}) {
  const colours =
    tone === "dark"
      ? { done: "bg-clay-glow", now: "bg-white", todo: "bg-white/20" }
      : { done: "bg-navy", now: "bg-clay", todo: "bg-line" };
  return (
    <div
      className={cn("grid gap-[3px]", className)}
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={cn("rounded-[3px] transition-colors", i < current ? colours.done : i === current ? colours.now : colours.todo)}
          style={{ height }}
        />
      ))}
    </div>
  );
}

export function ProgressBar({
  value,
  tone = "light",
  label,
  className,
}: {
  /** 0..1 */
  value: number;
  tone?: "light" | "dark";
  label: string;
  className?: string;
}) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn("h-1.5 overflow-hidden rounded-[3px]", tone === "dark" ? "bg-white/15" : "bg-line", className)}
    >
      <div
        className={cn("h-full rounded-[3px] transition-[width] duration-400 ease-out", tone === "dark" ? "bg-clay-glow" : "bg-clay")}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export type TimelineState = "done" | "current" | "upcoming";

/** Vertical timeline with dot + connector (path transition, journey, plan phases). */
export function Timeline({ items, className }: { items: { key: string; state: TimelineState; content: ReactNode }[]; className?: string }) {
  return (
    <ol className={cn("m-0 list-none p-0", className)}>
      {items.map((it, i) => {
        const last = i === items.length - 1;
        return (
          <li key={it.key} className="flex gap-3">
            <span className="flex w-3 flex-none flex-col items-center" aria-hidden="true">
              <span
                className={cn(
                  "mt-1 h-3 w-3 flex-none rounded-full",
                  it.state === "done" && "bg-good",
                  it.state === "current" && "bg-clay",
                  it.state === "upcoming" && "border-2 border-line-strong bg-canvas",
                )}
              />
              {!last && <span className="mt-1 w-0.5 flex-1 bg-line-2" />}
            </span>
            <div className={cn("min-w-0 flex-1", !last && "pb-4")}>{it.content}</div>
          </li>
        );
      })}
    </ol>
  );
}
