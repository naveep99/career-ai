"use client";

import { useState } from "react";
import type { PracticeSet } from "@/domain/types";
import { useAppStore } from "@/store";
import { exerciseDone, practiceStats } from "@/domain/selectors";
import { getMilestoneContent } from "@/data/milestones";
import { findMilestone } from "@/data/paths";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Badges";
import { ProgressBar, ProgressSegments } from "@/components/ui/Progress";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { ExerciseView } from "./ExerciseView";
import { OUTCOME } from "./FeedbackPanel";

type View = "overview" | "exercise" | "summary";

/** Prototype 12 — a practice set: overview, exercises (resume where you left off) and summary. */
export function PracticeSetScreen({ set }: { set: PracticeSet }) {
  const prog = useAppStore((s) => s.practice[set.id]);
  const start = useAppStore((s) => s.startPractice);
  const setIndex = useAppStore((s) => s.setPracticeIndex);
  const stats = practiceStats(set, prog);
  const [viewChoice, setView] = useState<View | null>(null);
  // Default view follows saved progress (derived at render, so it's right after hydration).
  const view: View = viewChoice ?? (!stats.started ? "overview" : stats.complete ? "summary" : "exercise");
  const index = prog?.currentIndex ?? 0;
  const ex = set.exercises[index];

  const go = (i: number) => {
    setIndex(set.id, i);
    setView("exercise");
  };

  const milestoneLinks = set.milestoneIds
    .map((id) => ({ id, m: findMilestone(id)?.milestone }))
    .filter((x) => x.m && getMilestoneContent(x.id));

  return (
    <Screen label={set.title}>
      <PageHeader
        title={view === "exercise" ? `Exercise ${index + 1} of ${stats.total}` : "Practice"}
        backHref="/practice"
        backLabel="Back"
        right={
          view === "exercise" ? (
            <button type="button" onClick={() => setView("overview")} className="flex h-11 items-center px-2 text-[14px] font-semibold text-navy">
              All exercises
            </button>
          ) : undefined
        }
      />

      {view === "exercise" && ex && (
        <>
          <div className="flex-none px-6 pb-2">
            <ProgressSegments
              count={stats.total}
              current={index}
              label={`${stats.done} of ${stats.total} exercises done`}
            />
          </div>
          <ScrollBody className="px-6 pt-2 pb-6">
            <ExerciseView key={ex.id} setId={set.id} exercise={ex} progress={prog?.exercises[ex.id]} />
          </ScrollBody>
          <StickyFooter className="flex-row items-center gap-2.5">
            <Button variant="outline" size="md" className="flex-none" disabled={index === 0} onClick={() => go(index - 1)} aria-label="Previous exercise">
              <ChevronLeftIcon size={18} />
            </Button>
            {index < stats.total - 1 ? (
              <Button size="md" className="flex-1" onClick={() => go(index + 1)}>
                Next exercise
                <ChevronRightIcon size={18} />
              </Button>
            ) : (
              <Button size="md" className="flex-1" onClick={() => setView(stats.complete ? "summary" : "overview")}>
                {stats.complete ? "See your summary" : "Finish"}
              </Button>
            )}
          </StickyFooter>
        </>
      )}

      {view === "overview" && (
        <>
          <ScrollBody className="px-6 pt-2 pb-6">
            <div className="flex flex-wrap gap-2">
              {set.skills.map((k) => (
                <Tag key={k} tone="info">
                  {k}
                </Tag>
              ))}
            </div>
            <h1 className="mt-2.5 mb-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">{set.title}</h1>
            <p className="mt-2 mb-0 text-[15px] leading-[1.5] text-sub">{set.description}</p>
            <p className="mt-2 mb-0 text-[13px] text-sub">
              {stats.total} exercises · about {set.minutes} min · {set.context}
            </p>
            {stats.started && (
              <div className="mt-3 flex items-center gap-2.5">
                <ProgressBar value={stats.fraction} label={`${stats.done} of ${stats.total} exercises done`} className="flex-1" />
                <span className="text-[12.5px] text-sub">
                  {stats.done} of {stats.total} done
                </span>
              </div>
            )}
            <section className="mt-6">
              <h2 className="caps mt-0 mb-2 text-[12px] text-sub">You&apos;ll practise</h2>
              <ul className="m-0 flex flex-col gap-1.5 pl-5 text-[15px] leading-[1.45]">
                {set.objectives.map((o) => (
                  <li key={o}>{o}</li>
                ))}
              </ul>
            </section>
            <section className="mt-6">
              <h2 className="caps mt-0 mb-2 text-[12px] text-sub">Exercises</h2>
              <ol className="m-0 flex list-none flex-col gap-1.5 p-0" aria-label="Exercises">
                {set.exercises.map((e, i) => {
                  const ep = prog?.exercises[e.id];
                  const d = exerciseDone(ep);
                  const lastOutcome = ep?.attempts.at(-1)?.evaluation.outcome;
                  return (
                    <li key={e.id}>
                      <button
                        type="button"
                        onClick={() => {
                          start(set.id);
                          go(i);
                        }}
                        className="flex w-full items-center gap-3 rounded-[14px] bg-surface p-3 text-left"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex h-7 w-7 flex-none items-center justify-center rounded-full text-[13px] font-bold",
                            d ? "bg-good text-white" : ep?.attempts.length ? "border-2 border-clay text-clay-ink" : "border-2 border-line-strong text-sub",
                          )}
                        >
                          {d ? <CheckIcon size={13} strokeWidth={3} /> : i + 1}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="text-[14.5px] font-semibold">{e.title}</span>
                          <span className="text-[12.5px] text-sub">
                            {e.level} · {e.context}
                            {lastOutcome ? ` · ${OUTCOME[lastOutcome].label}` : ""}
                            {d ? " · Done" : ""}
                          </span>
                        </span>
                        <ChevronRightIcon size={16} className="flex-none text-sub" />
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-2 mb-0 text-[12.5px] leading-[1.45] text-sub">
                The set is complete when every exercise is answered well enough, or answered and reviewed.
              </p>
            </section>
          </ScrollBody>
          <StickyFooter>
            <Button
              block
              onClick={() => {
                start(set.id);
                go(stats.started ? stats.nextIndex : 0);
              }}
            >
              {stats.complete ? "Review exercises" : stats.started ? `Resume at exercise ${stats.nextIndex + 1}` : "Start practising"}
            </Button>
          </StickyFooter>
        </>
      )}

      {view === "summary" && (
        <>
          <ScrollBody className="px-6 pt-4 pb-6">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-good-soft text-good">
              <CheckIcon size={24} strokeWidth={2.4} />
            </span>
            <h1 className="mt-3 mb-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.025em]">Practice set complete.</h1>
            <p className="mt-2 mb-0 text-[15px] leading-[1.5] text-sub">
              {set.skills.join(", ")} {set.skills.length === 1 ? "is" : "are"} now marked as practised in your skills. That&apos;s evidence of learning; reviewed project work is what shows it.
            </p>
            <ol className="mt-5 mb-0 flex list-none flex-col gap-1.5 p-0" aria-label="Exercise outcomes">
              {set.exercises.map((e) => {
                const ep = prog?.exercises[e.id];
                const best = ep?.attempts.some((a) => a.evaluation.outcome === "strong") ? "strong" : ep?.attempts.some((a) => a.evaluation.outcome === "partial") ? "partial" : null;
                return (
                  <li key={e.id} className="flex items-center justify-between gap-3 rounded-[14px] bg-surface px-3.5 py-3 text-[14px]">
                    <span>{e.title}</span>
                    <span className="flex-none text-[12.5px] text-sub">
                      {best ? OUTCOME[best].label : "Reviewed"} · {ep?.attempts.length ?? 0} attempt{(ep?.attempts.length ?? 0) === 1 ? "" : "s"}
                    </span>
                  </li>
                );
              })}
            </ol>
            <p className="mt-3 mb-0 text-[13px] text-sub">
              {stats.attempts} attempts and {stats.hints} hints in total. Hints never count against you.
            </p>
          </ScrollBody>
          <StickyFooter>
            {milestoneLinks[0] && (
              <ButtonLink href={`/plan/milestones/${milestoneLinks[0].id}`} block>
                Back to your milestone
              </ButtonLink>
            )}
            <ButtonLink href="/practice" variant="text" size="md" block>
              More practice
            </ButtonLink>
          </StickyFooter>
        </>
      )}
    </Screen>
  );
}
