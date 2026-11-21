"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { CheckIcon } from "@/components/icons";

/** Toggleable pill (concept chips, weekly challenges). */
export function Chip({
  selected = false,
  onClick,
  children,
  className,
}: {
  selected?: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "h-10 rounded-full border px-3.5 text-[14px] font-medium transition-colors",
        selected ? "border-navy bg-navy text-white" : "border-line-strong bg-surface text-navy hover:bg-muted-2",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Single-select card with a radio indicator (prototype screen 02). */
export function RadioCard({
  title,
  description,
  selected,
  onSelect,
}: {
  title: string;
  description?: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "flex min-h-[72px] w-full items-center gap-3.5 rounded-2xl border-2 bg-surface px-4 py-3.5 text-left transition-all duration-200",
        selected ? "border-navy shadow-lift" : "border-surface hover:border-line",
      )}
    >
      <span className="flex flex-1 flex-col gap-[3px]">
        <span className="text-[16px] font-semibold text-ink">{title}</span>
        {description && <span className="text-[14px] leading-[1.4] text-sub">{description}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          "flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full border-2",
          selected ? "border-navy" : "border-line-strong",
        )}
      >
        <span className={cn("h-2.5 w-2.5 rounded-full", selected ? "bg-clay" : "bg-transparent")} />
      </span>
    </button>
  );
}

/** Segmented control (hours 3/5/8, skill tabs). role="radiogroup" or "tablist". */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
  labelledBy,
  mode = "radio",
  tone = "light",
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label?: string;
  labelledBy?: string;
  mode?: "radio" | "tab";
  /** "dark" for use on navy cards (weekly review). */
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <div
      role={mode === "radio" ? "radiogroup" : "tablist"}
      aria-label={label}
      aria-labelledby={labelledBy}
      className={cn(
        "grid gap-1 rounded-xl p-1",
        tone === "dark" ? "bg-white/10" : "bg-muted",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role={mode === "radio" ? "radio" : "tab"}
            aria-checked={mode === "radio" ? on : undefined}
            aria-selected={mode === "tab" ? on : undefined}
            onClick={() => onChange(o.value)}
            className={cn(
              "h-10 rounded-[9px] text-[14px] font-semibold transition-colors",
              on ? "bg-surface text-navy shadow-seg" : tone === "dark" ? "text-on-navy-2" : "text-sub",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/** Checkbox row (weekly tasks, done-when criteria, improvement checklist). */
export function CheckRow({
  checked,
  onToggle,
  children,
  meta,
  tone = "light",
  strike = true,
  className,
}: {
  checked: boolean;
  onToggle: () => void;
  children: ReactNode;
  meta?: ReactNode;
  /** "dark" for the navy "this week" card on My Plan. */
  tone?: "light" | "dark";
  /** Strike through when checked (tasks). Off for things you've learned (criteria). */
  strike?: boolean;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={cn("flex min-h-11 w-full items-center gap-2.5 bg-transparent p-0 text-left text-[14px]", className)}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex h-[22px] w-[22px] flex-none items-center justify-center rounded-[7px] transition-all duration-200",
          checked ? (dark ? "bg-clay-glow" : "bg-good") : dark ? "border-2 border-white/50" : "border-2 border-line-strong",
        )}
      >
        {checked && <CheckIcon size={12} strokeWidth={3} className="text-white" />}
      </span>
      <span
        className={cn(
          "flex-1",
          checked ? (dark ? "text-on-navy" : "text-sub") : dark ? "text-white" : "text-ink",
          checked && strike && "line-through",
        )}
      >
        {children}
      </span>
      {meta && <span className={cn("flex-none text-[13px]", dark ? "text-on-navy" : "text-sub")}>{meta}</span>}
    </button>
  );
}
