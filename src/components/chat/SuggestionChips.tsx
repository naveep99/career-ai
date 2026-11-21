"use client";

import { cn } from "@/lib/cn";

/**
 * Tappable suggested replies.
 *  - "pill":  short one-line chips (coach home, desktop)
 *  - "reply": full-sentence answers, right-aligned (onboarding, coach sheets)
 */
export function SuggestionChips({
  chips,
  onPick,
  variant = "pill",
  secondary,
  className,
}: {
  chips: string[];
  onPick: (chip: string) => void;
  variant?: "pill" | "reply";
  /** Optional low-emphasis chip, e.g. "Skip this one". */
  secondary?: { label: string; onPick: () => void };
  className?: string;
}) {
  if (!chips.length && !secondary) return null;
  return (
    <div className={cn("flex flex-wrap", variant === "reply" ? "justify-end gap-2" : "gap-1.5", className)}>
      {chips.map((c) => (
        <button
          key={c}
          type="button"
          onClick={() => onPick(c)}
          className={cn(
            "font-medium text-navy transition-colors",
            variant === "pill"
              ? "h-9 rounded-full border border-line-strong bg-surface px-3 text-[13.5px] hover:bg-muted-2"
              : "min-h-11 max-w-full rounded-2xl border border-navy bg-surface px-3.5 py-2.5 text-left text-[14px] leading-[1.35] hover:bg-muted-2",
          )}
        >
          {c}
        </button>
      ))}
      {secondary && (
        <button
          type="button"
          onClick={secondary.onPick}
          className="min-h-11 rounded-2xl border border-line-strong bg-transparent px-3.5 py-2.5 text-[14px] text-sub"
        >
          {secondary.label}
        </button>
      )}
    </div>
  );
}
