"use client";

import { useState, type ReactNode } from "react";
import type { CoachContextKey } from "@/domain/types";
import { useAppStore } from "@/store";
import { usePlanState } from "@/store/hooks";
import { getMilestoneContent } from "@/data/milestones";
import { practiceSetForMilestone } from "@/data/practice";
import { allMilestones, goalPathName, MILESTONE_STATUS_LABEL, milestoneProgress, milestoneSchedule } from "@/domain/selectors";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CheckRow, Chip } from "@/components/ui/Choice";
import { Tag } from "@/components/ui/Badges";
import { ProgressBar } from "@/components/ui/Progress";
import { Disclosure } from "@/components/ui/Disclosure";
import { CoachMark } from "@/components/ui/CoachMark";
import { CoachSheet } from "@/components/chat/CoachSheet";
import { CheckIcon } from "@/components/icons";
import { Illustration } from "./Illustration";
import { cn } from "@/lib/cn";
import { lowerMid } from "@/lib/text";

/** Prototype 11 — a milestone as a short, coached learning experience. */
export function MilestoneScreen({ milestoneId }: { milestoneId: string }) {
  const plan = usePlanState();
  const content = getMilestoneContent(milestoneId)!;
  const start = useAppStore((s) => s.startMilestone);
  const complete = useAppStore((s) => s.completeMilestone);
  const reopen = useAppStore((s) => s.reopenMilestone);
  const restore = useAppStore((s) => s.restoreMilestone);
  const toggleCriterion = useAppStore((s) => s.toggleCriterion);
  const toggleResource = useAppStore((s) => s.toggleResource);
  const sendToCoach = useAppStore((s) => s.sendToCoach);
  const [concept, setConcept] = useState(0);
  const [sheet, setSheet] = useState(false);

  const entries = allMilestones(plan);
  const idx = entries.findIndex((x) => x.milestone.id === milestoneId);
  const entry = idx >= 0 ? entries[idx] : null;
  const goal = goalPathName(plan);

  if (!entry) {
    return (
      <Screen label="Milestone">
        <PageHeader title="Milestone" backHref="/plan" backLabel="Back to My Plan" />
        <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
          <CoachMark size={40} />
          <h1 className="m-0 font-display text-[24px] leading-[1.2] font-extrabold">This milestone isn&apos;t on your current roadmap.</h1>
          <p className="m-0 text-[15px] leading-[1.5] text-sub">Your roadmap may have changed with a new goal. Your plan shows what&apos;s on it now.</p>
          <ButtonLink href="/plan" block>
            Open My Plan
          </ButtonLink>
        </div>
      </Screen>
    );
  }

  const { milestone, phase, phaseIndex } = entry;
  const status = plan.milestoneStatus[milestoneId] ?? "up_next";
  const mp = milestoneProgress(plan, milestoneId);
  const ticks = plan.milestoneProgress[milestoneId]?.criteria ?? [];
  const resourcesDone = plan.milestoneProgress[milestoneId]?.resources ?? [];
  const slot = milestoneSchedule(plan).get(milestoneId);
  const weekLabel = slot && status !== "skipped" ? `Week ${slot.startWeek === slot.endWeek ? slot.startWeek : `${slot.startWeek}–${slot.endWeek}`}` : "Skipped";
  const next = entries.slice(idx + 1).find((x) => !["done", "skipped"].includes(plan.milestoneStatus[x.milestone.id] ?? "up_next"));
  const allTicked = mp.total > 0 && mp.done === mp.total;
  const key: CoachContextKey = `milestone:${milestoneId}`;
  const c = content.concepts[concept];
  const practiceSet = practiceSetForMilestone(milestoneId);

  const ask = (text: string) => {
    setSheet(true);
    void sendToCoach(key, text, { title: milestone.title });
  };

  return (
    <Screen label={milestone.title}>
      <PageHeader title={`Phase ${phaseIndex + 1} · ${weekLabel}`} backHref="/plan" backLabel="Back to My Plan" />
      <ScrollBody className="px-6 pt-2 pb-7">
        <h1 className="m-0 font-display text-[28px] leading-[1.12] font-extrabold tracking-[-0.025em]">{milestone.title}</h1>
        <p className="mt-2.5 mb-0 text-[15px] leading-[1.5] text-sub">{content.summary}</p>
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          <Tag tone="muted">~{milestone.hours} hrs total</Tag>
          <Tag tone={status === "done" ? "good" : status === "in_progress" ? "clay" : "info"}>{MILESTONE_STATUS_LABEL[status]}</Tag>
          {mp.total > 0 && status !== "skipped" && (
            <span className="text-[13px] text-sub">
              {mp.done} of {mp.total} checks
            </span>
          )}
        </div>

        <Section title="Why this matters">
          <div className="rounded-[18px] bg-surface p-4">
            <p className="m-0 text-[15px] leading-[1.55]">{content.whyItMatters}</p>
            <p className="mt-2 mb-0 text-[13.5px] leading-[1.5] text-sub">
              Part of <span className="font-medium text-ink">{phase.title}</span> (phase {phaseIndex + 1} of {plan.roadmap!.phases.length})
              {goal ? <> on your path to {goal}.</> : "."} Skills: {content.skills.join(", ")}.
            </p>
          </div>
        </Section>

        <Section title="You'll be able to">
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {content.objectives.map((o) => (
              <li key={o} className="flex gap-2.5 text-[15px] leading-[1.45]">
                <CheckIcon size={16} strokeWidth={2.4} className="mt-0.5 flex-none text-good" />
                {o}
              </li>
            ))}
          </ul>
        </Section>

        <Section title="What you'll learn">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Concepts">
            {content.concepts.map((k, i) => (
              <Chip key={k.name} selected={concept === i} onClick={() => setConcept(i)}>
                {k.name}
              </Chip>
            ))}
          </div>
          {c && (
            <div key={c.name} className="mt-3 flex flex-col gap-2.5 rounded-[18px] bg-surface p-4 animate-rise" aria-live="polite">
              <p className="m-0 text-[15px] leading-[1.5]">
                <strong className="font-semibold">{c.name}:</strong> {c.explanation}
              </p>
              <p className="m-0 rounded-xl bg-canvas px-3 py-2.5 text-[14px] leading-[1.5]">
                <span className="text-sub">Example: </span>
                {c.example}
              </p>
              {c.illustration && <Illustration kind={c.illustration} />}
            </div>
          )}
        </Section>

        <Section title="Recommended learning">
          <div className="flex flex-col gap-2.5">
            <Resource r={content.resources[0]} done={resourcesDone.includes(content.resources[0].id)} onToggle={() => toggleResource(milestoneId, content.resources[0].id)} onTalk={() => ask("Help me with this")} />
            {content.resources.length > 1 && (
              <Disclosure summary={<span className="text-[14px] font-semibold text-navy">Prefer something else?</span>} buttonClassName="min-h-11">
                <div className="mt-1 flex flex-col gap-2.5">
                  {content.resources.slice(1).map((r) => (
                    <Resource key={r.id} r={r} done={resourcesDone.includes(r.id)} onToggle={() => toggleResource(milestoneId, r.id)} onTalk={() => ask("Help me with this")} />
                  ))}
                </div>
              </Disclosure>
            )}
          </div>
        </Section>

        <section id="practice" className="mt-[26px] scroll-mt-4">
          <h2 className="caps mt-0 mb-2.5 text-[12px] text-sub">Practise</h2>
          <div className="flex flex-col gap-2.5 rounded-[18px] bg-info-soft p-4">
            <span className="text-[15px] font-semibold">{content.practice.title}</span>
            <p className="m-0 text-[14px] leading-[1.5]">{content.practice.description}</p>
            <span className="text-[13px] text-[#3D4F61]">About {content.practice.minutes} min</span>
            <div className="flex flex-wrap gap-2">
              {practiceSet && (
                <ButtonLink href={`/practice/${practiceSet.id}`} size="sm">
                  Open practice set
                </ButtonLink>
              )}
              <Button size="sm" variant="outline" onClick={() => ask("Give me a practice question")}>
                Practise with your coach
              </Button>
            </div>
          </div>
        </section>

        <Section title="You're done when you can explain">
          <p className="mt-0 mb-1.5 text-[13px] text-sub">Tick these off when they feel true. There&apos;s no test.</p>
          <ul className="m-0 list-none p-0">
            {content.criteria.map((t, i) => (
              <li key={t}>
                <CheckRow strike={false} checked={status === "done" || !!ticks[i]} onToggle={() => status !== "done" && status !== "skipped" && toggleCriterion(milestoneId, i)}>
                  {t}
                </CheckRow>
              </li>
            ))}
          </ul>
          {mp.total > 0 && status !== "done" && status !== "skipped" && (
            <ProgressBar value={mp.fraction} label={`${mp.done} of ${mp.total} checks ticked`} className="mt-2" />
          )}
          {status === "done" && (
            <p role="status" className="mt-3 mb-0 rounded-[14px] bg-good-soft px-3.5 py-3 text-[14px] text-good-ink">
              Milestone complete.{next ? ` Next up: ${lowerMid(next.milestone.title)}.` : " That's your whole roadmap. Well done."}
            </p>
          )}
        </Section>
      </ScrollBody>

      <StickyFooter className="gap-2">
        {status === "in_progress" && !allTicked && (
          <p className="m-0 text-center text-[13px] text-sub">
            Tick all {mp.total} checks to complete this milestone.
          </p>
        )}
        <div className="flex gap-2.5">
          <Button variant="outline" className="flex-none border-navy px-4! whitespace-nowrap" onClick={() => setSheet(true)}>
            Ask my coach
          </Button>
          {status === "up_next" && (
            <Button className="flex-1 px-4! whitespace-nowrap" onClick={() => start(milestoneId)}>
              Start milestone
            </Button>
          )}
          {status === "in_progress" && (
            <Button className="flex-1 px-4! whitespace-nowrap" disabled={!allTicked} onClick={() => complete(milestoneId)}>
              Mark complete
            </Button>
          )}
          {status === "done" &&
            (next ? (
              <ButtonLink href={`/plan/milestones/${next.milestone.id}`} className="flex-1">
                Next milestone
              </ButtonLink>
            ) : (
              <ButtonLink href="/plan" className="flex-1">
                Back to My Plan
              </ButtonLink>
            ))}
          {status === "skipped" && (
            <Button className="flex-1" onClick={() => restore(milestoneId)}>
              Restore this milestone
            </Button>
          )}
        </div>
        {status === "done" && (
          <button type="button" onClick={() => reopen(milestoneId)} className="min-h-10 text-[13px] font-semibold text-navy">
            Reopen this milestone
          </button>
        )}
      </StickyFooter>

      <CoachSheet
        open={sheet}
        onClose={() => setSheet(false)}
        context={key}
        topic={milestone.title}
        greeting={`Hi! I can see you're on ${lowerMid(milestone.title)}${status === "in_progress" && mp.total ? ` with ${mp.done} of ${mp.total} checks ticked` : ""}. What would help?`}
        withComposer
        composerPlaceholder="Ask about this milestone..."
      />
    </Screen>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-[26px]">
      <h2 className="caps mt-0 mb-2.5 text-[12px] text-sub">{title}</h2>
      {children}
    </section>
  );
}

function Resource({
  r,
  done,
  onToggle,
  onTalk,
}: {
  r: NonNullable<ReturnType<typeof getMilestoneContent>>["resources"][number];
  done: boolean;
  onToggle: () => void;
  onTalk: () => void;
}) {
  const coachSession = r.type === "Coach session";
  return (
    <article className="flex flex-col gap-2 rounded-[18px] bg-surface p-4" aria-label={r.title}>
      <div className="flex flex-wrap items-center gap-2">
        <Tag tone={coachSession ? "clay" : "info"}>{r.type}</Tag>
        <span className="text-[12.5px] text-sub">
          {r.source} · ~{r.minutes} min
        </span>
      </div>
      <h3 className="m-0 text-[15px] font-semibold">{r.title}</h3>
      <p className="m-0 text-[14px] leading-[1.5] text-sub">{r.description}</p>
      <div className="flex flex-wrap gap-2">
        {coachSession && (
          <Button size="sm" onClick={onTalk}>
            Talk it through
          </Button>
        )}
        <button
          type="button"
          role="checkbox"
          aria-checked={done}
          onClick={onToggle}
          className={cn(
            "flex h-10 items-center gap-1.5 rounded-xl px-3.5 text-[14px] font-semibold transition-colors",
            done ? "bg-good-soft text-good-ink" : "border border-line-2 bg-canvas text-navy",
          )}
        >
          {done && <CheckIcon size={14} strokeWidth={2.6} />}
          {done ? "Done" : coachSession ? "Mark as done" : r.type === "Video" ? "Mark as watched" : "Mark as read"}
        </button>
      </div>
    </article>
  );
}
