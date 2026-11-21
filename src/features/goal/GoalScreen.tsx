"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store";
import { getPath } from "@/data/paths";
import { getProject } from "@/data/projects";
import { pathsKey, personalizePath } from "@/features/exploration/personalize";
import { generateRoadmap, scheduleRoadmap } from "@/features/roadmap/generate";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CoachMark } from "@/components/ui/CoachMark";
import { CoachSheet } from "@/components/chat/CoachSheet";
import { lowerMid } from "@/lib/text";

const lc = (s: string) => s.toLowerCase();
const article = (w: string) => (/^[aeiou]/i.test(w) ? "an" : "a");
const listJoin = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
const BAR_COLOURS = ["bg-navy", "bg-[#8C9AA8]", "bg-[#C3CBD3]", "bg-[#C3CBD3]", "bg-clay"];

/** Prototype 07. Confirm the selected path as the current goal (a direction, not a contract). */
export function GoalScreen() {
  const router = useRouter();
  const selectedPathId = useAppStore((s) => s.selectedPathId);
  const goal = useAppStore((s) => s.goal);
  const roadmap = useAppStore((s) => s.roadmap);
  const profile = useAppStore((s) => s.profile);
  const skills = useAppStore((s) => s.skills);
  const hours = useAppStore((s) => s.hoursPerWeek);
  const confirmGoal = useAppStore((s) => s.confirmGoal);
  const insights = useAppStore((s) => s.pathInsights);
  const [sheet, setSheet] = useState(false);

  const pathId = selectedPathId ?? goal?.pathId ?? null;
  const path = pathId ? getPath(pathId) : undefined;

  if (!path) {
    return (
      <Screen label="Choose a goal">
        <PageHeader backHref="/explore" backLabel="Back to career paths" />
        <div className="flex flex-1 flex-col items-start justify-center gap-4 px-6">
          <CoachMark size={40} />
          <h1 className="m-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.025em]">Pick a direction first.</h1>
          <p className="m-0 text-[15px] leading-[1.5] text-sub">Explore a few career paths, then choose the one you want to work towards.</p>
          <ButtonLink href="/explore" block>
            Explore career paths
          </ButtonLink>
        </div>
      </Screen>
    );
  }

  // Same "why it may fit" the Explore card showed (AI), when it was written for this profile.
  const rule = personalizePath(path, profile, skills, hours);
  const ai = insights?.key === pathsKey(profile, skills, hours) ? insights.paths.find((x) => x.id === path.id) : undefined;
  const p = ai ? { ...rule, whyFit: ai.whyFit } : rule;
  const plan = generateRoadmap(path, skills, profile.learningStyle);
  const schedule = scheduleRoadmap(plan, hours);
  const project = getProject(path.projectId);
  const replacing = goal && goal.pathId !== path.id ? getPath(goal.pathId) : undefined;
  const sameGoal = goal?.pathId === path.id && !!roadmap;

  const why = (() => {
    const wants = profile.wants.slice(0, 3).map(lc);
    const have = p.have.slice(0, 2).map((h) => (h === "SQL fundamentals" ? "SQL" : lc(h)));
    if (wants.length && have.length) return `You want ${listJoin(wants)}, and it builds on the ${listJoin(have)} you already do.`;
    if (wants.length) return `You want ${listJoin(wants)}, and this path can lead there.`;
    return p.whyFit;
  })();

  const learnTitles = plan.phases.slice(0, -1).map((x) => lowerMid(x.shortTitle));

  const confirm = () => {
    if (!sameGoal) confirmGoal(path.id);
    router.push("/roadmap/new");
  };

  return (
    <Screen label="Confirm your goal">
      <PageHeader backHref={`/explore/${path.id}`} backLabel="Back to path detail" />
      <ScrollBody className="px-6 pt-1 pb-6">
        <div className="relative mb-2 h-[132px]" aria-hidden="true">
          <svg viewBox="0 0 342 132" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d="M14 112 C 110 112, 120 40, 220 40 S 300 24, 326 22" stroke="#CFC8BB" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeDasharray="1 9" vectorEffect="non-scaling-stroke" />
            <circle cx="14" cy="112" r="7" fill="#263C50" />
            <circle cx="326" cy="22" r="18" fill="#D97757" opacity=".18" />
            <circle cx="326" cy="22" r="9" fill="#D97757" />
          </svg>
          <span className="absolute top-[70px] left-0 text-[12px] font-semibold text-sub">{profile.role || "Where you are now"}</span>
          <span className="absolute top-[50px] right-0 text-[12px] font-semibold text-clay-deep">{path.name}</span>
        </div>
        <h1 className="m-0 font-display text-[30px] leading-[1.12] font-extrabold tracking-[-0.03em]">
          Let&apos;s work towards becoming {article(path.name)} {path.name}.
        </h1>
        <p className="mt-3 mb-0 text-[15px] leading-[1.55] text-sub">
          This is a direction, not a contract. You can change it any time, and what you learn carries over.
        </p>
        <button type="button" onClick={() => setSheet(true)} className="mt-2 min-h-11 p-0 text-[15px] font-semibold text-navy underline underline-offset-2">
          Not sure? Talk it through with your coach
        </button>

        {replacing && (
          <p role="note" className="mt-3 mb-0 rounded-2xl bg-warn-soft px-4 py-3 text-[14px] leading-[1.5] text-warn-ink">
            This replaces your current goal ({replacing.name}) and its roadmap. Skills you&apos;ve reported stay on your profile.
          </p>
        )}

        <section className="mt-[22px] flex flex-col gap-4 rounded-[20px] bg-surface p-[18px]">
          <div>
            <h2 className="caps mt-0 mb-1.5 text-[12px] text-sub">Why you chose it</h2>
            <p className="m-0 text-[15px] leading-[1.55]">{why}</p>
          </div>
          <div className="h-px bg-line" />
          <div>
            <h2 className="caps mt-0 mb-1.5 text-[12px] text-sub">What the goal involves</h2>
            <p className="m-0 text-[15px] leading-[1.55]">
              Learning {listJoin(learnTitles)}, practising on realistic datasets, and finishing a project you can show: {lowerMid(project?.title ?? "a portfolio project")}.
            </p>
          </div>
          <div className="h-px bg-line" />
          <div>
            <h2 className="caps mt-0 mb-2 text-[12px] text-sub">Skills to develop</h2>
            <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
              {p.develop.map((d) => (
                <li key={d} className="rounded-full border border-dashed border-line-dashed px-2.5 py-1.5 text-[13px]">
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mt-[22px]">
          <h2 className="caps mt-0 mb-3 text-[12px] text-sub">A preview of the journey</h2>
          <ol className="m-0 grid list-none gap-1.5 p-0" style={{ gridTemplateColumns: `repeat(${plan.phases.length}, minmax(0, 1fr))` }}>
            {plan.phases.map((ph, i) => (
              <li key={ph.id} className="flex flex-col gap-1.5">
                <span aria-hidden="true" className={`h-1.5 rounded-[3px] ${i === plan.phases.length - 1 ? "bg-clay" : BAR_COLOURS[Math.min(i, 3)]}`} />
                <span className="text-[12px] font-semibold">{ph.shortTitle}</span>
                <span className="text-[11.5px] text-sub">{schedule[i].shortLabel}</span>
              </li>
            ))}
          </ol>
        </section>
      </ScrollBody>
      <StickyFooter>
        <Button block onClick={confirm}>
          {sameGoal ? "Back to my roadmap" : "This is my current career goal"}
        </Button>
        <ButtonLink href="/explore" variant="text" size="md" block>
          I&apos;m still exploring
        </ButtonLink>
      </StickyFooter>
      <CoachSheet
        open={sheet}
        onClose={() => setSheet(false)}
        context="goal"
        topic={`choosing ${path.name}`}
        greeting="Big decisions deserve a second opinion. What's on your mind?"
        withComposer
        composerPlaceholder="Ask about this decision..."
      />
    </Screen>
  );
}
