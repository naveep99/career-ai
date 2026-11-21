import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type Tone = "clay" | "info" | "muted" | "good" | "warn" | "attention";

const tones: Record<Tone, string> = {
  clay: "bg-clay-soft text-clay-deep",
  attention: "bg-clay-soft text-clay-deep",
  info: "bg-info-soft text-navy",
  muted: "bg-muted text-sub",
  good: "bg-good-soft text-good-ink",
  warn: "bg-warn-soft text-warn-ink",
};

/** Small pill label ("Strongest fit", "Step 4 of 8"). */
export function Tag({ tone = "info", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center self-start rounded-full px-[9px] py-1 text-[12px] font-semibold", tones[tone], className)}>
      {children}
    </span>
  );
}

export type Level = "strong" | "developing" | "needs_practice";

const LEVELS: Record<Level, { label: string; tone: Tone }> = {
  strong: { label: "Strong understanding", tone: "good" },
  developing: { label: "Developing", tone: "warn" },
  needs_practice: { label: "Needs practice", tone: "attention" },
};

/** Skill level from coach feedback. Always a judgement on submitted work, never self-reported. */
export function LevelBadge({ level, className }: { level: Level; className?: string }) {
  const l = LEVELS[level];
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-[13px] font-semibold", tones[l.tone], className)}>
      {l.label}
    </span>
  );
}

/** Skill chip ("Excel", "SQL fundamentals"). */
export function SkillChip({ children, dashed = false }: { children: ReactNode; dashed?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full text-[14px] font-medium",
        dashed ? "border border-dashed border-line-dashed px-2.5 py-1.5 text-[13px] text-ink" : "bg-info-soft px-3 py-2 text-navy",
      )}
    >
      {children}
    </span>
  );
}
