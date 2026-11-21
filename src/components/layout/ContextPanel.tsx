"use client";

import Link from "next/link";
import type { Section } from "@/lib/navigation";
import { useAppStore } from "@/store";
import { usePlanState } from "@/store/hooks";
import {
  activeProject,
  currentPhase,
  currentWeek,
  goalPathName,
  roadmapProgress,
  skillsByStatus,
  totalWeeks,
  weekProgress,
  weekTasks,
  exerciseDone,
  practiceStats,
  projectStats,
  projectSteps,
  recommendedPractice,
} from "@/domain/selectors";
import { WeekTaskList } from "@/features/plan/components/WeekTaskList";
import { NextActionCard } from "@/features/plan/components/NextActionCard";
import { PaceControl } from "@/features/plan/components/PaceControl";
import { PhaseTimeline } from "@/features/plan/components/PhaseTimeline";
import { getPracticeSet } from "@/data/practice";
import { getProject, projectsForPath } from "@/data/projects";
import { getPath } from "@/data/paths";
import { ComingSoonPill } from "@/features/coming-soon/ComingSoon";
import { ChevronRightIcon } from "@/components/icons";
import { ProgressBar, ProgressSegments } from "@/components/ui/Progress";

export type PanelContext = Section | "practice" | "project";

const TITLES: Record<PanelContext, string> = {
  coach: "Your week",
  plan: "My Plan",
  projects: "Projects",
  career: "My Career",
  practice: "Practice",
  project: "Project",
};

/** Desktop right-hand panel (prototype 19). Content follows the active section. */
export function ContextPanel({ view, refId }: { view: PanelContext; refId?: string }) {
  return (
    <aside
      aria-labelledby="context-panel-title"
      className="sticky top-0 flex h-dvh w-[328px] flex-none flex-col gap-[18px] overflow-y-auto border-l border-line bg-surface px-[22px] py-6 animate-rise"
    >
      <h2 id="context-panel-title" className="m-0 font-display text-[18px] font-bold">
        {TITLES[view]}
      </h2>
      {view === "coach" && <WeekView />}
      {view === "plan" && <PlanView />}
      {view === "projects" && <ProjectsView />}
      {view === "career" && <CareerView />}
      {view === "practice" && <PracticePanel setId={refId} />}
      {view === "project" && refId && <ProjectPanel projectId={refId} />}
    </aside>
  );
}

function WeekView() {
  const plan = usePlanState();
  const goal = goalPathName(plan);
  if (!goal || !plan.roadmap) {
    return (
      <p className="m-0 text-[14px] leading-[1.5] text-sub">
        No goal yet. When you&apos;re ready, your coach can help you explore directions and build a plan.{" "}
        <Link href="/start">Get started</Link>
      </p>
    );
  }
  const week = currentWeek(plan);
  const total = totalWeeks(plan);
  const phase = currentPhase(plan);
  const tasks = weekTasks(plan);
  const wp = weekProgress(plan);
  return (
    <>
      <Link href="/plan" className="rounded-2xl bg-navy p-4 text-white no-underline hover:text-white">
        <div className="text-[12px] text-on-navy">Current goal</div>
        <div className="mt-0.5 font-display text-[18px] font-bold">{goal}</div>
        <ProgressSegments count={total} current={week - 1} tone="dark" className="mt-3" label={`Week ${week} of ${total}`} />
        <div className="mt-2 text-[13px] text-on-navy-2">
          Week {week} of {total} · {phase?.shortTitle}
        </div>
      </Link>
      <NextActionCard variant="clay" />
      <div>
        <div className="mb-1 flex items-baseline justify-between">
          <h3 className="m-0 text-[14px] font-semibold">This week</h3>
          <span className="text-[12.5px] text-sub">
            {wp.done} of {wp.total} done
          </span>
        </div>
        <WeekTaskList tasks={tasks} compact />
      </div>
      <Link
        href="/review/weekly"
        className="flex items-center justify-between gap-2 rounded-xl bg-info-soft p-3 text-[14px] font-semibold text-navy no-underline hover:text-navy"
      >
        <span className="flex flex-wrap items-center gap-2">
          Look back on your week
          <ComingSoonPill className="bg-surface" />
        </span>
        <ChevronRightIcon size={16} className="flex-none" />
      </Link>
    </>
  );
}

function PlanView() {
  const plan = usePlanState();
  if (!plan.roadmap) return <p className="m-0 text-[14px] leading-[1.5] text-sub">Your roadmap appears here once you choose a goal.</p>;
  const rp = roadmapProgress(plan);
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <div className="text-[14px]">
          <strong className="font-semibold">{totalWeeks(plan)} weeks</strong> at {plan.hoursPerWeek} hrs a week · week {currentWeek(plan)} now
        </div>
        <ProgressBar value={rp.fraction} label={`${rp.done} of ${rp.total} milestones done`} />
        <div className="text-[12.5px] text-sub">
          {rp.done} of {rp.total} milestones done
        </div>
      </div>
      <PaceControl id="panel-pace" />
      <PhaseTimeline compact />
    </>
  );
}

function ProjectsView() {
  const goal = useAppStore((s) => s.goal);
  const projects = useAppStore((s) => s.projects);
  const ap = activeProject({ projects, goal });
  const pathProjects = goal ? projectsForPath(goal.pathId) : [];
  const status = (id: string) => projects[id]?.status;
  const otherActive = pathProjects.filter((c) => status(c.id) === "active" && c.id !== ap?.content.id);
  const recommended = pathProjects.filter((c) => !status(c.id) || status(c.id) === "recommended" || status(c.id) === "queued");
  const done = pathProjects.filter((c) => status(c.id) === "done");
  const row = (c: { id: string; title: string; duration: string; skills: string[] }, meta: string) => (
    <li key={c.id}>
      <Link href={`/projects/${c.id}`} className="flex flex-col gap-0.5 rounded-[14px] border border-line px-3.5 py-3 text-ink no-underline hover:bg-muted-2 hover:text-ink">
        <span className="text-[14.5px] font-semibold">{c.title}</span>
        <span className="text-[12.5px] text-sub">{meta}</span>
      </Link>
    </li>
  );
  return (
    <>
      {ap ? (
        <Link href={`/projects/${ap.content.id}`} className="rounded-2xl border border-line p-4 text-ink no-underline hover:text-ink">
          <div className="text-[12px] text-sub">
            Active · step {ap.stats.stepNumber} of {ap.stats.total}
          </div>
          <div className="mt-0.5 text-[15px] font-semibold">{ap.content.title}</div>
          <ProgressBar value={ap.stats.fraction} label={`${ap.stats.done} of ${ap.stats.total} steps done`} className="mt-3" />
          <div className="mt-2 text-[13px] text-sub">
            {ap.stats.done} of {ap.stats.total} steps done
          </div>
        </Link>
      ) : (
        <p className="m-0 text-[14px] text-sub">No active project yet.</p>
      )}
      {otherActive.length > 0 && (
        <div>
          <h3 className="caps m-0 mb-1.5 text-[11.5px] text-sub">Also in progress</h3>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">{otherActive.map((c) => row(c, `${projectStats(c, projects[c.id]).done} of ${c.steps.length} steps done`))}</ul>
        </div>
      )}
      {recommended.length > 0 && (
        <div>
          <h3 className="caps m-0 mb-1.5 text-[11.5px] text-sub">Recommended</h3>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0" aria-label="Recommended projects">
            {recommended.map((c) => row(c, `${c.duration} · ${c.skills.slice(0, 2).join(", ")}`))}
          </ul>
        </div>
      )}
      {done.length > 0 && (
        <div>
          <h3 className="caps m-0 mb-1.5 text-[11.5px] text-sub">Completed</h3>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0">{done.map((c) => row(c, "Submitted · evidence of practice"))}</ul>
        </div>
      )}
    </>
  );
}

function CareerView() {
  const goal = useAppStore((s) => s.goal);
  const profile = useAppStore((s) => s.profile);
  const skills = useAppStore((s) => s.skills);
  const evidence = useAppStore((s) => s.evidence);
  const practised = skillsByStatus({ skills }, "practiced");
  const developing = skillsByStatus({ skills }, "developing");
  const rows: [string, string][] = [
    ["Role", [profile.role, profile.yearsExperience].filter(Boolean).join(" · ") || "Not set yet"],
    ["Practised", practised.map((k) => k.name).join(", ") || "None yet. Completed practice and projects show up here."],
    ["Developing", developing.map((k) => k.name).join(", ") || "Nothing yet"],
    ["Evidence of practice", evidence.length ? `${evidence.length} record${evidence.length === 1 ? "" : "s"}: ${evidence.map((e) => e.title).join("; ")}` : "None yet"],
  ];
  const assetsProject = (goal && getPath(goal.pathId)?.projectId) || "onboarding-funnel";
  return (
    <>
      {/* The full My Career section is planned; desktop shows it here, beside the coach. */}
      <section aria-label="My Career is coming soon" className="flex flex-col gap-3 rounded-2xl bg-good-soft p-4">
        <ComingSoonPill className="bg-surface" />
        <p className="m-0 text-[14.5px] leading-[1.5] text-good-ink">
          See how your skills, experience and learning are shaping the career you&apos;re building.
        </p>
        <ul className="m-0 flex list-disc flex-col gap-1 pl-4 text-[13.5px] leading-[1.45] text-ink-2">
          <li>Skills that grow with evidence, shown honestly</li>
          <li>Your practice, projects and reviews in one place</li>
          <li>Where you are, and where you&apos;re heading</li>
        </ul>
      </section>
      <h3 className="m-0 text-[14px] font-semibold">What CareerAI knows so far</h3>
      <dl className="m-0 flex flex-col gap-3.5">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-[12px] text-sub">{k}</dt>
            <dd className="m-0 mt-0.5 text-[14.5px]">{v}</dd>
          </div>
        ))}
      </dl>
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {[
          { href: `/career/assets/${assetsProject}`, label: "Career assets" },
          { href: "/review/weekly", label: "Weekly review" },
        ].map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="flex items-center justify-between gap-2 rounded-xl border border-line px-3 py-2.5 text-[14px] font-semibold text-navy no-underline hover:bg-muted-2 hover:text-navy">
              <span className="flex flex-wrap items-center gap-2">
                {l.label}
                <ComingSoonPill />
              </span>
              <ChevronRightIcon size={16} className="flex-none" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function PracticePanel({ setId }: { setId?: string }) {
  const plan = usePlanState();
  const set = setId ? getPracticeSet(setId) : recommendedPractice(plan)?.set;
  if (!set) return <p className="m-0 text-[14px] leading-[1.5] text-sub">Practice sets for your goal appear here.</p>;
  const prog = plan.practice[set.id];
  const st = practiceStats(set, prog);
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <div className="text-[15px] font-semibold">{set.title}</div>
        <ProgressBar value={st.fraction} label={`${st.done} of ${st.total} exercises done`} />
        <div className="text-[12.5px] text-sub">
          {st.done} of {st.total} exercises done · {st.attempts} attempts · {st.hints} hints
        </div>
      </div>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-0" aria-label="Exercise status">
        {set.exercises.map((e, i) => (
          <li key={e.id} className="flex items-center gap-2.5 text-[13.5px]">
            <span aria-hidden="true" className={exerciseDone(prog?.exercises[e.id]) ? "h-2.5 w-2.5 flex-none rounded-full bg-good" : prog?.exercises[e.id]?.attempts.length ? "h-2.5 w-2.5 flex-none rounded-full bg-clay" : "h-2.5 w-2.5 flex-none rounded-full border-2 border-line-strong"} />
            <span className="flex-1">
              {i + 1}. {e.title}
            </span>
            <span className="sr-only">{exerciseDone(prog?.exercises[e.id]) ? "done" : "not done"}</span>
          </li>
        ))}
      </ol>
      <div className="text-[13px] text-sub">Builds: {set.skills.join(", ")}</div>
    </>
  );
}

function ProjectPanel({ projectId }: { projectId: string }) {
  const prog = useAppStore((s) => s.projects[projectId]);
  const content = getProject(projectId);
  if (!content) return null;
  const st = projectStats(content, prog);
  const steps = projectSteps(content, prog);
  const LABEL = { locked: "Locked", not_started: "Not started", draft: "In progress", complete: "Done" } as const;
  return (
    <>
      <div className="flex flex-col gap-1.5">
        <div className="text-[15px] font-semibold">{content.title}</div>
        <ProgressBar value={st.fraction} label={`${st.done} of ${st.total} steps done`} />
        <div className="text-[12.5px] text-sub">
          {st.done} of {st.total} steps done{st.submitted ? " · submitted" : ""}
        </div>
      </div>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-0" aria-label="Step status">
        {steps.map((v) => (
          <li key={v.def.id} className="flex items-center justify-between gap-2 text-[13.5px]">
            <span>
              {v.index + 1}. {v.def.title}
            </span>
            <span className={v.state === "draft" ? "flex-none font-semibold text-clay-ink" : "flex-none text-sub"}>{LABEL[v.state]}</span>
          </li>
        ))}
      </ol>
      <p className="m-0 text-[12.5px] leading-[1.45] text-sub">Simulated project with fictional data. Completed work is saved as evidence of practice.</p>
    </>
  );
}
