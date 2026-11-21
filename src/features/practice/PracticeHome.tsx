"use client";

import Link from "next/link";
import { useAppStore } from "@/store";
import { usePlanState } from "@/store/hooks";
import { practiceSetsForPath } from "@/data/practice";
import { currentMilestone, goalPathName, practiceStats, recommendedPractice } from "@/domain/selectors";
import { PageHeader, Screen, ScrollBody } from "@/components/ui/Screen";
import { ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Badges";
import { ProgressBar } from "@/components/ui/Progress";
import { CoachMark } from "@/components/ui/CoachMark";
import { CheckIcon, ChevronRightIcon } from "@/components/icons";

/** Practice: the next relevant set first, then the rest by state (not a course catalogue). */
export function PracticeHome() {
  const plan = usePlanState();
  const evidence = useAppStore((s) => s.evidence);
  const goal = goalPathName(plan);
  const sets = plan.goal ? practiceSetsForPath(plan.goal.pathId) : [];
  const rec = recommendedPractice(plan);
  const withStats = sets.map((set) => ({ set, stats: practiceStats(set, plan.practice[set.id]) }));
  const inProgress = withStats.filter((x) => x.stats.started && !x.stats.complete && x.set.id !== rec?.set.id);
  const upcoming = withStats.filter((x) => !x.stats.started && x.set.id !== rec?.set.id);
  const done = withStats.filter((x) => x.stats.complete);
  const cur = currentMilestone(plan);

  return (
    <Screen label="Practice">
      <PageHeader title="Practice" backHref="/plan" backLabel="Back" />
      <ScrollBody className="px-5 pt-2 pb-8">
        <h1 className="mx-1 my-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">Practise what you&apos;re learning.</h1>
        <p className="mx-1 mt-2 mb-5 text-[15px] leading-[1.5] text-sub">
          Short, realistic scenarios with hints and feedback. Try, get it wrong, try again: that&apos;s how it sticks.
        </p>

        {!sets.length && (
          <div className="flex flex-col items-start gap-3 rounded-[18px] bg-surface p-4">
            <CoachMark size={32} />
            <p className="m-0 text-[15px] leading-[1.5]">
              {goal
                ? `Practice sets for ${goal} aren't available yet. Each milestone has a practice activity you can do with your coach in the meantime.`
                : "Choose a career goal first, and practice sets that match your roadmap will appear here."}
            </p>
            <ButtonLink href={cur ? `/plan/milestones/${cur.milestone.id}#practice` : goal ? "/plan" : "/explore"} size="md">
              {cur ? "Open your current milestone" : goal ? "Open My Plan" : "Explore career paths"}
            </ButtonLink>
          </div>
        )}

        {rec && (
          <section aria-label="Recommended practice" className="rounded-[20px] bg-navy p-[18px] text-white">
            <div className="caps text-[11.5px] text-on-navy-accent">{rec.stats.started ? "Pick up where you left off" : "Recommended next"}</div>
            <h2 className="mt-1 mb-0 font-display text-[20px] leading-[1.25] font-bold">{rec.set.title}</h2>
            <p className="mt-1.5 mb-0 text-[14px] leading-[1.5] text-on-navy-2">{rec.reason}</p>
            <p className="mt-2 mb-0 text-[13px] text-on-navy">
              {rec.set.skills.join(", ")} · {rec.stats.total} exercises · about {rec.set.minutes} min
            </p>
            {rec.stats.started && (
              <div className="mt-3 flex items-center gap-2.5">
                <ProgressBar tone="dark" value={rec.stats.fraction} label={`${rec.stats.done} of ${rec.stats.total} exercises done`} className="flex-1" />
                <span className="text-[12.5px] text-on-navy">
                  {rec.stats.done} of {rec.stats.total}
                </span>
              </div>
            )}
            <Link href={`/practice/${rec.set.id}`} className="mt-4 flex h-12 items-center justify-center rounded-[14px] bg-white text-[15px] font-semibold text-navy no-underline hover:text-navy">
              {rec.stats.started ? "Resume" : "Start"}
            </Link>
          </section>
        )}

        {inProgress.length > 0 && <SetList title="In progress" items={inProgress} />}
        {upcoming.length > 0 && <SetList title="Up next" items={upcoming} />}
        {done.length > 0 && <SetList title="Completed" items={done} />}

        {evidence.some((e) => e.kind === "practice_set") && (
          <p className="mx-1 mt-5 mb-0 text-[13px] leading-[1.5] text-sub">
            Completed sets are saved as evidence of practice in your profile. They show you&apos;ve practised a skill, not that it&apos;s been verified.
          </p>
        )}
      </ScrollBody>
    </Screen>
  );
}

function SetList({ title, items }: { title: string; items: { set: { id: string; title: string; skills: string[]; minutes: number }; stats: { done: number; total: number; complete: boolean } }[] }) {
  return (
    <section className="mt-6">
      <h2 className="caps mx-1 mt-0 mb-2.5 text-[12px] text-sub">{title}</h2>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {items.map(({ set, stats }) => (
          <li key={set.id}>
            <Link href={`/practice/${set.id}`} className="flex items-center gap-3 rounded-[16px] bg-surface p-3.5 text-ink no-underline hover:text-ink">
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-[15px] font-semibold">{set.title}</span>
                <span className="flex flex-wrap items-center gap-1.5 text-[12.5px] text-sub">
                  {set.skills.slice(0, 2).map((k) => (
                    <Tag key={k} tone="muted">
                      {k}
                    </Tag>
                  ))}
                  ~{set.minutes} min · {stats.complete ? "Complete" : stats.done ? `${stats.done} of ${stats.total} done` : `${stats.total} exercises`}
                </span>
              </span>
              {stats.complete ? <CheckIcon size={18} strokeWidth={2.6} className="flex-none text-good" /> : <ChevronRightIcon size={16} className="flex-none text-sub" />}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
