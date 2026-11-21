"use client";

import { useState } from "react";
import Link from "next/link";
import type { WeekTask } from "@/domain/types";
import { useAppStore } from "@/store";
import { cn } from "@/lib/cn";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";

const STATUS: Record<WeekTask["status"], string> = { not_started: "Not started", in_progress: "In progress", done: "Done" };
const KIND: Record<WeekTask["kind"], string> = { learn: "Learn", practice: "Practice", project: "Project" };

/**
 * This week's tasks (derived from the plan). Ticking a learn task completes its milestone;
 * practice and project tasks tick on their own. Each row expands to details and an action.
 */
export function WeekTaskList({ tasks, tone = "light", compact = false }: { tasks: WeekTask[]; tone?: "light" | "dark"; compact?: boolean }) {
  const toggle = useAppStore((s) => s.toggleWeekTask);
  const [open, setOpen] = useState<string | null>(null);
  const dark = tone === "dark";

  return (
    <ul className="m-0 flex list-none flex-col p-0" aria-label="This week's tasks">
      {tasks.map((t) => {
        const done = t.status === "done";
        const isOpen = open === t.id;
        const detailsId = `task-${t.id.replace(/[^a-z0-9-]/gi, "-")}`;
        return (
          <li key={t.id} className={cn("flex flex-col", !compact && "py-0.5")}>
            <div className="flex items-start gap-2.5">
              {!t.toggleable ? (
                // Follows real work (a practice set or project steps): shown, not ticked by hand.
                <span role="img" aria-label={`${STATUS[t.status]}: ${t.title}`} className="-m-[11px] flex h-11 w-11 flex-none items-center justify-center">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-[22px] w-[22px] items-center justify-center rounded-full",
                      done ? (dark ? "bg-clay-glow" : "bg-good") : t.status === "in_progress" ? "border-[5px] border-clay" : dark ? "border-2 border-white/50" : "border-2 border-line-strong",
                    )}
                  >
                    {done && <CheckIcon size={12} strokeWidth={3} className="text-white" />}
                  </span>
                </span>
              ) : (
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                aria-label={`${done ? "Mark not done" : "Mark done"}: ${t.title}`}
                onClick={() => toggle(t)}
                className="-m-[11px] flex h-11 w-11 flex-none items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex h-[22px] w-[22px] items-center justify-center rounded-[7px] transition-all duration-200",
                    done ? (dark ? "bg-clay-glow" : "bg-good") : dark ? "border-2 border-white/50" : "border-2 border-line-strong",
                  )}
                >
                  {done && <CheckIcon size={12} strokeWidth={3} className="text-white" />}
                </span>
              </button>
              )}
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={detailsId}
                onClick={() => setOpen(isOpen ? null : t.id)}
                className="flex min-h-11 min-w-0 flex-1 items-start gap-2 bg-transparent p-0 pl-2.5 text-left"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className={cn("text-[14px] leading-[1.35]", done ? (dark ? "text-on-navy line-through" : "text-sub line-through") : dark ? "text-white" : "text-ink")}>
                    {t.title}
                  </span>
                  <span className={cn("text-[12.5px]", dark ? "text-on-navy" : "text-sub")}>
                    {KIND[t.kind]} · {t.estimate} · <span className={cn(t.status === "in_progress" && (dark ? "font-semibold text-clay-glow" : "font-semibold text-clay-ink"))}>{STATUS[t.status]}</span>
                  </span>
                </span>
                <ChevronDownIcon size={16} className={cn("mt-0.5 flex-none transition-transform duration-200", dark ? "text-on-navy" : "text-sub", isOpen && "rotate-180")} />
              </button>
            </div>
            {isOpen && (
              <div id={detailsId} className="flex flex-col gap-2 pt-1 pb-2 pl-[33px] animate-rise">
                <p className={cn("m-0 text-[13.5px] leading-[1.45]", dark ? "text-on-navy-2" : "text-sub")}>{t.description}</p>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={t.href}
                    className={cn(
                      "flex h-10 items-center rounded-xl px-3.5 text-[14px] font-semibold no-underline",
                      dark ? "bg-white text-navy hover:text-navy" : "bg-navy text-white hover:text-white",
                    )}
                  >
                    {t.actionLabel}
                  </Link>
                  {t.kind !== "learn" && t.milestoneId && (
                    <Link
                      href={`/plan/milestones/${t.milestoneId}`}
                      className={cn("flex h-10 items-center rounded-xl px-3 text-[14px] font-semibold no-underline", dark ? "text-white hover:text-white" : "text-navy hover:text-navy")}
                    >
                      Open milestone
                    </Link>
                  )}
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
