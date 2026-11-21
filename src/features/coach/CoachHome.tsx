"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAppStore } from "@/store";
import { usePlanState } from "@/store/hooks";
import { useHydrated } from "@/store/hydration";
import { currentPhase, currentWeek, goalPathName, totalWeeks, weekProgress, weekTasks } from "@/domain/selectors";
import { AiModeNote } from "@/components/chat/AiModeNote";
import { ComingSoonPill } from "@/features/coming-soon/ComingSoon";
import { MessageList } from "@/components/chat/MessageList";
import { SuggestionChips } from "@/components/chat/SuggestionChips";
import { Composer } from "@/components/chat/Composer";
import { useCoachThread } from "@/components/chat/useCoachThread";
import { CoachMark, Wordmark } from "@/components/ui/CoachMark";
import { Avatar } from "@/components/ui/Avatar";
import { ProgressSegments } from "@/components/ui/Progress";
import { ChevronDownIcon, ChevronRightIcon } from "@/components/icons";
import { NextActionCard } from "@/features/plan/components/NextActionCard";
import { WeekTaskList } from "@/features/plan/components/WeekTaskList";
import { cn } from "@/lib/cn";

/**
 * Prototype 09 — Coach Home (mobile). Where you are (goal, week, progress), today's focus,
 * this week's tasks on demand, and a coach that knows your plan.
 */
export function CoachHome() {
  const name = useAppStore((s) => s.profile.name);
  const situation = useAppStore((s) => s.profile.situation);
  const plan = usePlanState();
  const goal = goalPathName(plan);
  const { messages, typing, chips, send, decide, retry } = useCoachThread("home", {
    greeting: "Hi, I'm your CareerAI coach. Whenever you're ready, we can build your career snapshot, or just talk.",
  });
  const scroller = useRef<HTMLDivElement>(null);
  const hydrated = useHydrated();
  const seen = useRef<number | null>(null);

  // Arrive at the top (goal card first). Only follow messages that arrive during this visit,
  // not the saved conversation loading in.
  useEffect(() => {
    if (!hydrated) return;
    if (seen.current === null) {
      seen.current = messages.length;
      return;
    }
    if (messages.length > seen.current || typing) {
      const el = scroller.current;
      if (el) el.scrollTop = el.scrollHeight;
    }
    seen.current = messages.length;
  }, [hydrated, messages.length, typing]);

  const sub = goal ? "Let's keep moving towards your goal." : situation === "talk" ? "What's on your mind?" : "Your coach is here when you need it.";

  return (
    <section aria-label="Coach" className="flex h-full min-h-0 flex-col">
      <header className="flex flex-none items-center justify-between pt-3 pr-4 pb-2 pl-5">
        <div className="flex items-center gap-2">
          <CoachMark size={26} />
          <Wordmark size={17} />
        </div>
        <Link href="/career" aria-label="My profile" className="flex h-11 w-11 items-center justify-center no-underline">
          <Avatar name={name} />
        </Link>
      </header>
      <div ref={scroller} className="scrollbar-none min-h-0 flex-1 overflow-y-auto px-4 pt-2 pb-3">
        <div className="px-1">
          <h1 className="m-0 font-display text-[26px] font-extrabold tracking-[-0.025em]">{name ? `Hey, ${name}.` : "Hey there."}</h1>
          <p className="mt-1 mb-0 text-[15px] text-sub">{sub}</p>
        </div>

        {goal && plan.roadmap && <GoalCard />}

        <div className="mt-[18px] mb-2.5 flex items-center gap-2.5 text-[12px] text-sub" aria-hidden="true">
          <span className="h-px flex-1 bg-line" />
          Today
          <span className="h-px flex-1 bg-line" />
        </div>
        <AiModeNote />
        <MessageList messages={messages} typing={typing} onDecide={decide} onRetry={retry} />
      </div>
      <div className="flex flex-none flex-col gap-2 px-3 pt-1.5 pb-2">
        <SuggestionChips chips={chips} onPick={send} />
        <Composer onSend={send} disabled={typing} />
      </div>
    </section>
  );
}

function GoalCard() {
  const plan = usePlanState();
  const [weekOpen, setWeekOpen] = useState(false);
  const goal = goalPathName(plan);
  const week = currentWeek(plan);
  const total = totalWeeks(plan);
  const phase = currentPhase(plan);
  const tasks = weekTasks(plan);
  const wp = weekProgress(plan);

  return (
    <section aria-label="Your progress" className="mt-3.5 rounded-[18px] bg-surface px-4 pt-3.5 pb-2">
      <Link href="/plan" className="flex items-center gap-3 text-ink no-underline hover:text-ink">
        <span className="flex flex-1 flex-col gap-0.5">
          <span className="caps text-[11px] text-sub">Current goal</span>
          <span className="text-[16px] font-semibold">Become a {goal}</span>
        </span>
        <span className="text-[13px] font-semibold text-navy">
          Week {week} of {total}
        </span>
        <ChevronRightIcon size={16} className="text-sub" />
        <span className="sr-only">Open My Plan</span>
      </Link>
      <ProgressSegments count={total} current={week - 1} className="mt-2.5" label={`Week ${week} of ${total}`} />

      <NextActionCard className="mt-3" />

      <button
        type="button"
        aria-expanded={weekOpen}
        onClick={() => setWeekOpen(!weekOpen)}
        className="mt-1 flex h-11 w-full items-center justify-between bg-transparent p-0 text-[13px] text-sub"
      >
        <span>
          Focus: <strong className="font-semibold text-ink">{phase?.shortTitle}</strong> · This week {wp.done} of {wp.total}
        </span>
        <ChevronDownIcon size={16} className={cn("transition-transform duration-200", weekOpen && "rotate-180")} />
      </button>
      {weekOpen && (
        <div className="animate-rise pb-2">
          <WeekTaskList tasks={tasks} />
          <Link
            href="/review/weekly"
            className="mt-2 flex items-center justify-between rounded-xl bg-info-soft p-3 text-[14px] font-semibold text-navy no-underline hover:text-navy"
          >
            <span className="flex items-center gap-2">
              Look back on your week
              <ComingSoonPill className="bg-surface" />
            </span>
            <ChevronRightIcon size={16} />
          </Link>
        </div>
      )}
    </section>
  );
}
