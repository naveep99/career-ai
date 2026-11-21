"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store";
import { comparisonRows } from "./personalize";
import { usePersonalPaths } from "./usePersonalPaths";
import { durationLabel, generateRoadmap, scheduleRoadmap } from "@/features/roadmap/generate";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Badges";
import { CoachMark } from "@/components/ui/CoachMark";
import { Timeline } from "@/components/ui/Progress";
import { Disclosure } from "@/components/ui/Disclosure";
import { CoachSheet } from "@/components/chat/CoachSheet";
import { CheckIcon } from "@/components/icons";
import { getProject } from "@/data/projects";
import { getPracticeSet } from "@/data/practice";

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const short = (name: string) => name.split(" ")[0];

/** Prototype 06, personalised for any of the supported paths. */
export function PathDetailScreen({ pathId }: { pathId: string }) {
  const router = useRouter();
  const profile = useAppStore((s) => s.profile);
  const skills = useAppStore((s) => s.skills);
  const hours = useAppStore((s) => s.hoursPerWeek);
  const selectPath = useAppStore((s) => s.selectPath);
  const [sheet, setSheet] = useState(false);

  const { paths: ranked } = usePersonalPaths();
  const p = ranked.find((r) => r.path.id === pathId)!;
  const other = ranked.find((r) => r.path.id !== pathId)!;
  const { path } = p;

  // Transition stages from the same roadmap the user would get.
  const roadmap = generateRoadmap(path, skills, profile.learningStyle);
  const schedule = scheduleRoadmap(roadmap, hours);
  const learn = roadmap.phases.slice(0, -1);
  const learnEnd = schedule[learn.length - 1]?.endWeek ?? 0;
  const last = schedule[schedule.length - 1];
  const project = getProject(path.projectId);

  return (
    <Screen label={`${path.name} career path`}>
      <PageHeader title="Career path" backHref="/explore" backLabel="Back to career paths" />
      <ScrollBody className="px-6 pt-2 pb-7">
        <Tag tone={p.tagTone}>{p.fitTag === "Strongest fit" ? "Strongest fit for you" : p.fitTag}</Tag>
        <h1 className="mt-2.5 mb-1.5 font-display text-[32px] font-extrabold tracking-[-0.03em]">{path.name}</h1>
        <p className="m-0 text-[16px] leading-[1.5] text-sub">{path.summary}</p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-[14px] bg-surface px-3.5 py-3">
            <div className="text-[12px] text-sub">Transition (estimate)</div>
            <div className="mt-0.5 text-[15px] font-semibold">{p.difficultyLabel}</div>
          </div>
          <div className="rounded-[14px] bg-surface px-3.5 py-3">
            <div className="text-[12px] text-sub">At {hours} hrs a week</div>
            <div className="mt-0.5 text-[15px] font-semibold">{cap(durationLabel(p.weeks))}</div>
          </div>
        </div>

        <section className="mt-7">
          <h2 className="mt-0 mb-3 font-display text-[18px] font-bold">What does this role involve?</h2>
          <ul className="m-0 grid list-none grid-cols-2 gap-x-3.5 gap-y-2 p-0">
            {path.responsibilities.map((r) => (
              <li key={r} className="flex gap-2 text-[14px] leading-[1.4]">
                <span aria-hidden="true" className="text-clay">
                  —
                </span>
                {r}
              </li>
            ))}
          </ul>
          <p className="mt-3.5 mb-0 text-[14px] leading-[1.55] text-sub">
            <strong className="font-semibold text-ink">In reality: </strong>
            {path.reality}
          </p>
        </section>

        <section className="mt-[26px] rounded-[20px] bg-surface p-[18px]">
          <div className="mb-2.5 flex items-center gap-2">
            <CoachMark size={24} />
            <h2 className="m-0 font-display text-[16px] font-bold">Why this could be a fit</h2>
          </div>
          <p className="m-0 text-[15px] leading-[1.55]">{p.whyFit}</p>
        </section>

        <section className="mt-[26px]">
          <h2 className="mt-0 mb-2.5 font-display text-[18px] font-bold">Skills you already have</h2>
          {p.have.length ? (
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              {p.have.map((h) => (
                <li key={h} className="inline-flex items-center gap-1.5 rounded-full bg-good-soft px-3 py-[7px] text-[14px] font-medium text-good">
                  <CheckIcon size={14} strokeWidth={2.6} />
                  {h}
                </li>
              ))}
            </ul>
          ) : (
            <p className="m-0 text-[14px] leading-[1.5] text-sub">
              None you&apos;ve mentioned yet. <Link href="/start/snapshot">Add skills to your snapshot</Link> if I missed some.
            </p>
          )}
          <p className="mt-2 mb-0 text-[12.5px] text-sub">Based on what you told me, not tested yet.</p>
          <h2 className="mt-[22px] mb-2.5 font-display text-[18px] font-bold">Skills to develop</h2>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {p.develop.map((g) => (
              <li key={g} className="rounded-full border border-dashed border-line-dashed px-3 py-[7px] text-[14px]">
                {g}
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-7">
          <h2 className="mt-0 mb-1 font-display text-[18px] font-bold">What your transition could look like</h2>
          <p className="mt-0 mb-3.5 text-[13px] text-sub">An estimate at {hours} hrs a week. You can change your pace later.</p>
          <Timeline
            items={[
              {
                key: "learn",
                state: "current",
                content: (
                  <Stage title={`Weeks 1–${learnEnd} · Build the skills`} text={`${learn.map((x) => x.shortTitle).join(", ")}, practised on realistic datasets.`} />
                ),
              },
              {
                key: "prove",
                state: "upcoming",
                content: <Stage title={`${last.label.replace("Week", "Weeks")} · Prove it with a project`} text={`${project?.title ?? "A portfolio project"}, written up so you can show employers.`} />,
              },
              {
                key: "move",
                state: "upcoming",
                content: <Stage title="Then · Make the move" text="Ask for this kind of work where you are, or apply with a portfolio behind you." />,
              },
            ]}
          />
        </section>

{getPracticeSet(path.testDrive.practiceSetId) && (
        <section className="mt-6 flex flex-col gap-2.5 rounded-[20px] bg-info-soft p-[18px]">
          <h2 className="caps m-0 text-[12px] text-navy">Test this career before committing</h2>
          <p className="m-0 text-[15px] leading-[1.5]">{path.testDrive.description}</p>
          <p className="m-0 text-[13px] text-[#3D4F61]">{path.testDrive.duration}</p>
          <Link
            href={`/practice/${path.testDrive.practiceSetId}`}
            className="flex h-11 items-center self-start rounded-xl bg-surface px-4 text-[14px] font-semibold text-navy no-underline hover:text-navy"
          >
            Try the taster exercise
          </Link>
        </section>
        )}

        <section className="mt-6">
          <Disclosure
            summary={<span className="text-[15px] font-semibold text-navy">Compare with {other.path.name}</span>}
            buttonClassName="h-[52px] rounded-2xl border border-line bg-surface px-4"
          >
            <div className="mt-2 overflow-hidden rounded-2xl bg-surface">
              <div className="grid grid-cols-3 gap-2 bg-muted px-3.5 py-3 text-[12px] font-semibold text-sub">
                <span />
                <span>{short(path.name)}</span>
                <span>{short(other.path.name)}</span>
              </div>
              {comparisonRows(p, other).map((r) => (
                <div key={r.k} className="grid grid-cols-3 gap-2 border-t border-line px-3.5 py-3 text-[13px] leading-[1.4]">
                  <span className="text-sub">{r.k}</span>
                  <span>{r.a}</span>
                  <span>{r.b}</span>
                </div>
              ))}
            </div>
          </Disclosure>
        </section>
      </ScrollBody>
      <StickyFooter className="flex-row gap-2.5">
        <Button variant="outline" className="flex-none border-navy" onClick={() => setSheet(true)}>
          Ask my coach
        </Button>
        <Button
          className="flex-1"
          onClick={() => {
            selectPath(path.id);
            router.push("/goal");
          }}
        >
          Choose this path
        </Button>
      </StickyFooter>
      <CoachSheet
        open={sheet}
        onClose={() => setSheet(false)}
        context={`path:${path.id}`}
        topic={`the ${path.name} path`}
        greeting={`Ask me anything about the ${path.name} path. I know your background, so I can be specific.`}
        withComposer
        composerPlaceholder="Ask about this path..."
      />
    </Screen>
  );
}

function Stage({ title, text }: { title: string; text: string }) {
  return (
    <>
      <strong className="block text-[15px]">{title}</strong>
      <span className="text-[14px] leading-[1.5] text-sub">{text}</span>
    </>
  );
}
