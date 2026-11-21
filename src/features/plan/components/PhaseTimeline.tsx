"use client";

import { useState } from "react";
import Link from "next/link";
import type { PlanAction, RoadmapPhase } from "@/domain/types";
import { useAppStore } from "@/store";
import { usePlanState } from "@/store/hooks";
import { getMilestoneContent } from "@/data/milestones";
import {
  MILESTONE_STATUS_LABEL,
  currentPhase,
  milestoneProgress,
  milestoneSchedule,
  phaseMilestones,
  phaseProgress,
  phaseSchedule,
} from "@/domain/selectors";
import { canSkipMilestone, canSkipPhase, isPhaseSkipped } from "@/features/plan/actions";
import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from "@/components/icons";
import { ProgressBar } from "@/components/ui/Progress";
import { SkipConfirm } from "./SkipConfirm";
import { cn } from "@/lib/cn";
import { lowerMid } from "@/lib/text";

type SkipAction = Extract<PlanAction, { type: "skipPhase" } | { type: "skipMilestone" }>;

const DOT: Record<string, string> = {
  done: "bg-good",
  in_progress: "bg-clay",
  up_next: "border-2 border-line-strong",
  skipped: "bg-skip",
};

/**
 * The road ahead: phases with purpose, timing, status, skills and milestones.
 * Shared by My Plan (mobile) and the desktop plan panel.
 */
export function PhaseTimeline({ compact = false }: { compact?: boolean }) {
  const plan = usePlanState();
  const restorePhase = useAppStore((s) => s.restorePhase);
  const restoreMilestone = useAppStore((s) => s.restoreMilestone);
  const current = currentPhase(plan);
  const [openId, setOpen] = useState<string | null | undefined>(undefined);
  const [skip, setSkip] = useState<SkipAction | null>(null);
  if (!plan.roadmap) return null;

  const open = openId === undefined ? (current?.id ?? null) : openId;
  const slots = phaseSchedule(plan);
  const msSched = milestoneSchedule(plan);
  const phases = plan.roadmap.phases;

  return (
    <>
      <ol className="m-0 list-none p-0">
        {phases.map((p, i) => {
          const pp = phaseProgress(plan, p);
          const isOpen = open === p.id;
          const isNow = pp.state === "current";
          const last = i === phases.length - 1;
          const hours = Math.round(p.milestones.reduce((n, m) => n + (plan.milestoneStatus[m.id] === "skipped" ? 0 : (msSched.get(m.id)?.hours ?? 0)), 0));
          return (
            <li key={p.id} className="flex gap-3.5">
              <div className="flex w-6 flex-none flex-col items-center" aria-hidden="true">
                <span
                  className={cn(
                    "mt-4 flex h-6 w-6 flex-none items-center justify-center rounded-full",
                    pp.state === "done" && "bg-good text-white",
                    pp.state === "current" && "border-[6px] border-clay bg-surface",
                    pp.state === "upcoming" && "border-2 border-line-strong bg-canvas",
                    pp.state === "skipped" && "bg-skip text-white",
                  )}
                >
                  {pp.state === "done" && <CheckIcon size={12} strokeWidth={3} />}
                </span>
                {!last && <span className="my-1 w-0.5 flex-1 bg-line-2" />}
              </div>
              <div className={cn("min-w-0 flex-1", !last && "pb-2")}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : p.id)}
                  className="flex w-full items-start gap-2 bg-transparent py-3 text-left"
                >
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[12px] text-sub">
                      Phase {i + 1} · {slots[i].label}
                    </span>
                    <span className={cn("text-[16px] font-semibold", isNow ? "text-ink" : "text-ink-2")}>{p.title}</span>
                    <span className={cn("text-[13px]", isNow ? "font-semibold text-clay-ink" : "text-sub")}>{pp.status}</span>
                  </span>
                  <ChevronDownIcon size={18} className={cn("mt-4 flex-none transition-transform duration-200", isOpen && "rotate-180")} />
                </button>

                {isOpen && (
                  <div className="flex flex-col gap-3 pb-3 animate-rise">
                    {!compact && <p className="m-0 text-[14px] leading-[1.5] text-sub">{p.why}</p>}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-sub">
                      <span>{pp.state === "skipped" ? "Skipped" : `~${hours} hrs (estimate)`}</span>
                      {pp.total > 0 && (
                        <span>
                          {pp.done} of {pp.total} milestones done
                        </span>
                      )}
                    </div>
                    {pp.total > 0 && <ProgressBar value={pp.fraction} label={`${p.title}: ${pp.done} of ${pp.total} milestones done`} />}
                    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Skills in this phase">
                      {p.skills.map((k) => (
                        <li key={k.name} className="rounded-full border border-dashed border-line-dashed px-2.5 py-1 text-[12.5px]">
                          {k.name}
                        </li>
                      ))}
                    </ul>
                    {renderMilestones(p)}
                    {renderPhaseSkip(p)}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ol>
      <SkipConfirm action={skip} onClose={() => setSkip(null)} />
    </>
  );

  function renderMilestones(phase: RoadmapPhase) {
    const onSkip = (id: string) => setSkip({ type: "skipMilestone", milestoneId: id });
    const onRestore = restoreMilestone;
    return (
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0" aria-label={`${phase.title} milestones`}>
        {phaseMilestones(plan, phase).map((m) => {
          const st = plan.milestoneStatus[m.id] ?? "up_next";
          const content = getMilestoneContent(m.id);
          const mp = milestoneProgress(plan, m.id);
          const slot = msSched.get(m.id);
          return (
            <li key={m.id} className="rounded-[14px] bg-surface">
              <Link href={`/plan/milestones/${m.id}`} className="flex items-start gap-3 p-3 text-ink no-underline hover:text-ink">
                <span aria-hidden="true" className={cn("mt-1.5 h-2.5 w-2.5 flex-none rounded-full", DOT[st])} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className={cn("text-[14.5px] font-semibold", st === "skipped" && "text-sub line-through")}>{m.title}</span>
                  {!compact && content && <span className="text-[13px] leading-[1.4] text-sub">{content.summary}</span>}
                  <span className="text-[12.5px] text-sub">
                    ~{m.hours} hrs · <span className={cn(st === "in_progress" && "font-semibold text-clay-ink")}>{MILESTONE_STATUS_LABEL[st]}</span>
                    {st !== "skipped" && slot ? ` · Week ${slot.startWeek === slot.endWeek ? slot.startWeek : `${slot.startWeek}–${slot.endWeek}`}` : ""}
                    {mp.total > 0 && st !== "skipped" ? ` · ${mp.done} of ${mp.total} checks` : ""}
                  </span>
                  {!compact && content && <span className="text-[12.5px] text-sub">Skills: {content.skills.join(", ")}</span>}
                </span>
                <span className="flex flex-none items-center gap-1 self-center text-[13px] font-semibold text-navy">
                  <span className="sr-only">Open {m.title}</span>
                  <ChevronRightIcon size={16} />
                </span>
              </Link>
              {canSkipMilestone(plan, m.id) && (
                <div className="border-t border-line px-3 py-1">
                  <button type="button" onClick={() => onSkip(m.id)} className="min-h-10 text-[13px] font-semibold text-navy">
                    I already know this
                  </button>
                </div>
              )}
              {st === "skipped" && (
                <div className="border-t border-line px-3 py-1">
                  <button type="button" onClick={() => onRestore(m.id)} className="min-h-10 text-[13px] font-semibold text-navy">
                    Restore this milestone
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    );
  }

  function renderPhaseSkip(phase: RoadmapPhase) {
    const onSkip = () => setSkip({ type: "skipPhase", phaseId: phase.id });
    const onRestore = () => restorePhase(phase.id);
    if (canSkipPhase(plan, phase.id))
      return (
        <button type="button" onClick={onSkip} className="h-11 self-start rounded-xl border border-line-strong bg-surface px-3.5 text-[14px] font-semibold text-navy">
          I already know {lowerMid(phase.skills[0].name)}
        </button>
      );
    if (isPhaseSkipped(plan, phase.id))
      return (
        <button type="button" onClick={onRestore} className="h-11 self-start rounded-xl border border-line-strong bg-surface px-3.5 text-[14px] font-semibold text-navy">
          Restore this phase
        </button>
      );
    return null;
  }
}
