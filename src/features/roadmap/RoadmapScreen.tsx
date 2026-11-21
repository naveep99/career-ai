"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useAppStore } from "@/store";
import { useHydrated } from "@/store/hydration";
import type { HoursPerWeek } from "@/domain/types";
import { getPath } from "@/data/paths";
import { phaseSchedule, totalWeeks } from "@/domain/selectors";
import { usePlanState } from "@/store/hooks";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { ButtonLink } from "@/components/ui/Button";
import { SegmentedControl } from "@/components/ui/Choice";
import { CoachMark } from "@/components/ui/CoachMark";
import { CoachSheet } from "@/components/chat/CoachSheet";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { lowerMid } from "@/lib/text";

const PACE_NOTES: Record<HoursPerWeek, string> = {
  3: "A gentler pace. Same milestones, more breathing room.",
  5: "Steady, and enough to see progress every week.",
  8: "Faster, but leaves less slack for busy weeks at work.",
};

/** Prototype 08. Generation sequence on first view, then the stored, adjustable roadmap. */
export function RoadmapScreen() {
  const hydrated = useHydrated();
  const roadmap = useAppStore((s) => s.roadmap);
  const reveal = useAppStore((s) => s.markRoadmapRevealed);
  const [step, setStep] = useState(0);

  const loading = !!roadmap && !roadmap.revealed;
  useEffect(() => {
    if (!hydrated || !loading) return;
    const timers = [700, 1400, 2100].map((ms, i) => setTimeout(() => setStep(i + 1), ms));
    timers.push(setTimeout(reveal, 2700));
    return () => timers.forEach(clearTimeout);
  }, [hydrated, loading, reveal]);

  if (!roadmap) {
    return (
      <Screen label="Roadmap">
        <PageHeader title="Roadmap" backHref="/goal" backLabel="Back to goal" />
        <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
          <CoachMark size={40} />
          <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.025em]">Your roadmap starts with a goal.</h1>
          <p className="m-0 text-[15px] leading-[1.5] text-sub">Choose a direction and I&apos;ll build a plan around your skills and your week.</p>
          <ButtonLink href="/explore" block>
            Explore career paths
          </ButtonLink>
        </div>
      </Screen>
    );
  }

  if (loading) return <Generating step={step} pathName={getPath(roadmap.goalPathId)?.name ?? "your goal"} />;
  return <RoadmapView />;
}

function Generating({ step, pathName }: { step: number; pathName: string }) {
  const steps = ["Reading your career snapshot", `Matching your skills to ${pathName}`, "Pacing it for your week"];
  return (
    <section aria-label="Building your roadmap" className="flex h-full flex-col justify-center gap-7 px-8">
      <CoachMark size={48} />
      <h1 className="m-0 font-display text-[26px] leading-[1.2] font-extrabold tracking-[-0.02em]">Building a roadmap around you…</h1>
      <ul aria-live="polite" className="m-0 flex list-none flex-col gap-3.5 p-0">
        {steps.map((t, i) => {
          const done = step > i;
          const active = step === i;
          return (
            <li key={t} className={cn("flex items-center gap-3 text-[15px] transition-colors", done || active ? "text-ink" : "text-faint")}>
              <span
                aria-hidden="true"
                className={cn(
                  "flex h-5 w-5 flex-none items-center justify-center rounded-full transition-all",
                  done ? "bg-good text-white" : active ? "border-2 border-clay" : "border-2 border-line-strong",
                )}
              >
                {done && <CheckIcon size={12} strokeWidth={3} />}
              </span>
              {t}
              <span className="sr-only">{done ? " (done)" : active ? " (in progress)" : ""}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function RoadmapView() {
  const roadmap = useAppStore((s) => s.roadmap)!;
  const hours = useAppStore((s) => s.hoursPerWeek);
  const setHours = useAppStore((s) => s.setHours);
  const milestoneStatus = useAppStore((s) => s.milestoneStatus);
  const [open, setOpen] = useState(0);
  const [adjust, setAdjust] = useState(false);
  const [sheet, setSheet] = useState(false);

  const path = getPath(roadmap.goalPathId);
  const plan = usePlanState();
  // Same schedule as My Plan (accounts for skips and order).
  const schedule = phaseSchedule(plan);
  const weeks = totalWeeks(plan);
  const foundation = roadmap.addedFoundations ? roadmap.phases[0] : null;

  return (
    <Screen label="Your roadmap">
      <PageHeader
        title="Roadmap"
        backHref="/goal"
        backLabel="Back to goal"
        right={
          <Link href="/goal" className="flex h-11 items-center px-2.5 text-[14px] font-semibold text-navy no-underline hover:text-navy">
            Edit goal
          </Link>
        }
      />
      <ScrollBody className="px-5 pt-1.5 pb-6 animate-rise">
        <h1 className="mx-1 my-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">Your path to {path?.name}</h1>
        <div className="mx-1 mt-3.5 flex items-center justify-between">
          <span className="text-[14px] text-sub" aria-live="polite">
            <strong className="font-semibold text-ink">{weeks} weeks</strong> at {hours} hrs a week
          </span>
          <button type="button" aria-expanded={adjust} onClick={() => setAdjust(!adjust)} className="h-10 rounded-xl bg-muted px-3.5 text-[14px] font-semibold text-navy">
            Adjust
          </button>
        </div>
        {adjust && (
          <div className="mt-3 rounded-2xl bg-surface p-3.5 animate-rise">
            <div id="hrs-label" className="mb-2 text-[13px] text-sub">
              Time you can give each week
            </div>
            <SegmentedControl
              labelledBy="hrs-label"
              options={[3, 5, 8].map((h) => ({ value: h as HoursPerWeek, label: `${h} hrs` }))}
              value={hours}
              onChange={setHours}
            />
            <p className="mt-2.5 mb-0 text-[13px] leading-[1.45] text-sub">{PACE_NOTES[hours]}</p>
          </div>
        )}
        <p className="mx-1 mt-3 mb-0 text-[12.5px] leading-[1.45] text-sub">
          Estimated from the skills you still need.
          {foundation && ` It starts with ${lowerMid(foundation.shortTitle)} because you haven't mentioned using ${lowerMid(foundation.skills[0].name)} yet.`}
        </p>

        <ol className="mt-[22px] mb-0 flex list-none flex-col gap-2.5 p-0">
          {roadmap.phases.map((p, i) => {
            const isOpen = open === i;
            const started = p.milestones.some((m) => milestoneStatus[m.id] === "in_progress" || milestoneStatus[m.id] === "done");
            return (
              <li key={p.id} className="overflow-hidden rounded-[18px] bg-surface">
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? -1 : i)} className="flex w-full items-center gap-3.5 bg-transparent p-4 text-left">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "flex h-8 w-8 flex-none items-center justify-center rounded-full font-display text-[14px] font-bold",
                      i === 0 ? "bg-navy text-white" : i === roadmap.phases.length - 1 ? "bg-clay-soft text-clay-deep" : "bg-info-soft text-navy",
                    )}
                  >
                    {i + 1}
                  </span>
                  <span className="flex flex-1 flex-col gap-0.5">
                    <span className="caps text-[12px] tracking-[.06em] text-sub">
                      {p.phaseLabel} · {schedule[i].shortLabel}
                    </span>
                    <span className="text-[16px] font-semibold">{p.title}</span>
                  </span>
                  <ChevronDownIcon size={18} className={cn("flex-none transition-transform duration-200", isOpen && "rotate-180")} />
                </button>
                {isOpen && (
                  <div className="flex flex-col gap-3 px-4 pb-4 pl-[62px] animate-rise">
                    <Row label="Why it matters">{p.why}</Row>
                    <Row label="You'll be able to">{p.objective}</Row>
                    <Row label="Skills you'll build">{p.skills.map((k) => k.name).join(", ")}</Row>
                    <div className="rounded-xl bg-canvas p-3">
                      <div className="text-[12px] text-sub">Start with</div>
                      <div className="mt-0.5 text-[14px] leading-[1.4] font-semibold">{p.resource}</div>
                      <div className="mt-1 text-[13px] text-sub">Or: {p.alt}</div>
                    </div>
                    <Row label="Practise">{p.practice}</Row>
                    <Row label="Use it in your project">{p.projectUse}</Row>
                    <div>
                      <div className="text-[12px] text-sub">Milestones</div>
                      <ul className="m-0 mt-1 flex list-none flex-col gap-1 p-0">
                        {p.milestones.map((m) => (
                          <li key={m.id} className="flex justify-between gap-3 text-[14px] leading-[1.45]">
                            <span>{m.title}</span>
                            <span className="flex-none text-sub">~{m.hours} hr{m.hours === 1 ? "" : "s"}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Row label="Done when">{p.doneWhen}</Row>
                    <div className="text-[13px] text-sub">
                      ~{p.hours} hrs (estimate) · <span className="font-medium text-ink">{started ? "In progress" : "Not started"}</span>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <button type="button" onClick={() => setSheet(true)} className="mt-4 flex w-full items-center gap-2.5 rounded-2xl bg-info-soft px-4 py-3.5 text-left text-navy">
          <CoachMark size={24} />
          <span className="flex-1 text-[14px] leading-[1.4]">
            <strong className="font-semibold">Not sure about something?</strong> Ask your coach about this roadmap.
          </span>
        </button>
      </ScrollBody>
      <StickyFooter>
        <ButtonLink href="/coach" block>
          Start my roadmap
        </ButtonLink>
      </StickyFooter>
      <CoachSheet
        open={sheet}
        onClose={() => setSheet(false)}
        context="roadmap"
        topic="your roadmap"
        greeting={`Happy to explain anything about your ${weeks}-week roadmap. What would help?`}
        withComposer
        composerPlaceholder="Ask about your roadmap..."
      />
    </Screen>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <div className="text-[12px] text-sub">{label}</div>
      <div className="text-[14px] leading-[1.5]">{children}</div>
    </div>
  );
}
