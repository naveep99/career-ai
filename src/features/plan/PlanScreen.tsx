"use client";

import { useState } from "react";
import Link from "next/link";
import { usePlanState } from "@/store/hooks";
import { currentPhase, currentWeek, goalPathName, roadmapComplete, roadmapProgress, totalWeeks, weekProgress, weekTasks } from "@/domain/selectors";
import { Screen, ScrollBody } from "@/components/ui/Screen";
import { ButtonLink } from "@/components/ui/Button";
import { ProgressBar } from "@/components/ui/Progress";
import { CoachMark } from "@/components/ui/CoachMark";
import { WeekTaskList } from "./components/WeekTaskList";
import { PaceControl } from "./components/PaceControl";
import { PhaseTimeline } from "./components/PhaseTimeline";

function AdjustIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </svg>
  );
}

/** Prototype 10 — My Plan. */
export function PlanScreen() {
  const plan = usePlanState();
  const [adjust, setAdjust] = useState(false);
  const goal = goalPathName(plan);

  if (!goal || !plan.roadmap) {
    return (
      <Screen label="My Plan">
        <header className="px-5 pt-4">
          <h1 className="m-0 font-display text-[28px] font-extrabold tracking-[-0.025em]">My Plan</h1>
        </header>
        <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
          <CoachMark size={40} />
          <h2 className="m-0 font-display text-[22px] leading-[1.2] font-extrabold">Your plan appears once you choose a goal.</h2>
          <p className="m-0 text-[15px] leading-[1.5] text-sub">Explore a few directions and I&apos;ll build a roadmap around your skills and your week.</p>
          <ButtonLink href="/explore" block>
            Explore career paths
          </ButtonLink>
        </div>
      </Screen>
    );
  }

  const week = currentWeek(plan);
  const total = totalWeeks(plan);
  const rp = roadmapProgress(plan);
  const phase = currentPhase(plan);
  const tasks = weekTasks(plan);
  const wp = weekProgress(plan);
  const complete = roadmapComplete(plan);

  return (
    <Screen label="My Plan">
      <header className="flex flex-none items-center justify-between px-5 pt-3 pb-1">
        <h1 className="m-0 font-display text-[28px] font-extrabold tracking-[-0.025em]">My Plan</h1>
        <button
          type="button"
          aria-expanded={adjust}
          onClick={() => setAdjust(!adjust)}
          className="flex h-10 items-center gap-2 rounded-xl bg-muted px-3.5 text-[14px] font-semibold text-navy"
        >
          <AdjustIcon />
          Adjust
        </button>
      </header>
      <ScrollBody className="px-5 pt-1 pb-6">
        <p className="m-0 text-[14px] leading-[1.5] text-sub">
          Towards <strong className="font-semibold text-ink">{goal}</strong> · Week {week} of {total} · {plan.hoursPerWeek} hrs a week
        </p>
        <div className="mt-2.5 flex items-center gap-3">
          <ProgressBar value={rp.fraction} label={`${rp.done} of ${rp.total} milestones done`} className="flex-1" />
          <span className="flex-none text-[12.5px] text-sub">
            {rp.done} of {rp.total} milestones
          </span>
        </div>
        {phase && !complete && (
          <p className="mt-1.5 mb-0 text-[13px] text-sub">
            Now: <span className="font-medium text-ink">{phase.title}</span>
          </p>
        )}
        <div className="mt-2 flex gap-4 text-[14px] font-semibold">
          <Link href="/practice">Practice sets</Link>
          <Link href="/projects">Projects</Link>
        </div>

        {adjust && (
          <div className="mt-3 flex flex-col gap-3 rounded-2xl bg-surface p-3.5 animate-rise">
            <PaceControl />
            <Link href="/goal" className="text-[14px] font-semibold">
              Change my goal
            </Link>
          </div>
        )}

        <section aria-labelledby="wk" className="mt-4 rounded-[20px] bg-navy p-[18px] text-white">
          <div className="flex items-baseline justify-between">
            <h2 id="wk" className="m-0 font-display text-[17px] font-bold">
              {complete ? "Roadmap complete" : `This week · Week ${week}`}
            </h2>
            <span className="text-[13px] text-on-navy">
              {wp.done} of {wp.total} done
            </span>
          </div>
          {phase && <p className="mt-1 mb-3 text-[14px] text-on-navy-2">{phase.objective}</p>}
          <ProgressBar value={wp.fraction} tone="dark" label={`This week: ${wp.done} of ${wp.total} tasks done`} className="mb-2" />
          <WeekTaskList tasks={tasks} tone="dark" />
        </section>

        <h2 className="mt-6 mb-0 font-display text-[18px] font-bold">The road ahead</h2>
        <p className="mt-1 mb-1 text-[14px] text-sub">Tap a phase to see its milestones.</p>
        <PhaseTimeline />
      </ScrollBody>
    </Screen>
  );
}
