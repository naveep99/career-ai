/**
 * Pure derivations over user state — the single place progress is calculated.
 * Screens, the desktop panel and the coach all use these, so every view agrees.
 */
import type {
  ExerciseProgress,
  MilestoneStatus,
  PracticeProgress,
  PracticeSet,
  ProjectContent,
  ProjectProgress,
  ProjectStepDef,
  Roadmap,
  RoadmapPhase,
  Skill,
  SkillStatus,
  StepProgress,
  StepState,
  WeekTask,
} from "./types";
import type { UserData } from "@/data/seed";
import { getProject, phaseProjectSteps } from "@/data/projects";
import { practiceSetForPhase, practiceSetsForPath } from "@/data/practice";
import { getPath } from "@/data/paths";
import { getMilestoneContent } from "@/data/milestones";
import {
  orderedMilestones,
  planTotalWeeks,
  scheduleMilestones,
  schedulePhases,
  type MilestoneSlot,
  type PhaseSlot,
  type PlanMilestone,
} from "@/features/plan/schedule";
import { lowerMid } from "@/lib/text";

export type { PhaseSlot, MilestoneSlot };

/** The slices of state the plan depends on. */
export type PlanState = Pick<
  UserData,
  "roadmap" | "hoursPerWeek" | "milestoneStatus" | "milestoneOrder" | "milestoneProgress" | "taskDone" | "goal" | "practice" | "projects"
>;

const planInput = (s: PlanState) => ({
  roadmap: s.roadmap!,
  hours: s.hoursPerWeek,
  milestoneStatus: s.milestoneStatus,
  milestoneOrder: s.milestoneOrder,
});

const isClosed = (st: MilestoneStatus | undefined) => st === "done" || st === "skipped";

/* ---------- Schedule ---------- */

export function totalWeeks(s: Pick<PlanState, "roadmap" | "hoursPerWeek" | "milestoneStatus" | "milestoneOrder">): number {
  return s.roadmap ? planTotalWeeks({ roadmap: s.roadmap, hours: s.hoursPerWeek, milestoneStatus: s.milestoneStatus, milestoneOrder: s.milestoneOrder }) : 0;
}

export function phaseSchedule(s: Pick<PlanState, "roadmap" | "hoursPerWeek" | "milestoneStatus" | "milestoneOrder">): PhaseSlot[] {
  return s.roadmap ? schedulePhases({ roadmap: s.roadmap, hours: s.hoursPerWeek, milestoneStatus: s.milestoneStatus, milestoneOrder: s.milestoneOrder }) : [];
}

export function milestoneSchedule(s: PlanState): Map<string, MilestoneSlot> {
  return s.roadmap ? new Map(scheduleMilestones(planInput(s)).map((m) => [m.id, m])) : new Map();
}

/** All milestones in the user's order, with their phase. */
export function allMilestones(s: Pick<PlanState, "roadmap" | "milestoneOrder">): { milestone: PlanMilestone; phase: RoadmapPhase; phaseIndex: number }[] {
  if (!s.roadmap) return [];
  return s.roadmap.phases.flatMap((phase, phaseIndex) =>
    orderedMilestones(phase, s.milestoneOrder).map((milestone) => ({ milestone, phase, phaseIndex })),
  );
}

export function phaseMilestones(s: Pick<PlanState, "milestoneOrder">, phase: RoadmapPhase): PlanMilestone[] {
  return orderedMilestones(phase, s.milestoneOrder);
}

/* ---------- Where the user is ---------- */

/** The milestone to focus on: the first one in progress, otherwise the first not finished. */
export function currentMilestone(s: Pick<PlanState, "roadmap" | "milestoneOrder" | "milestoneStatus">) {
  const all = allMilestones(s);
  return (
    all.find((x) => s.milestoneStatus[x.milestone.id] === "in_progress") ??
    all.find((x) => !isClosed(s.milestoneStatus[x.milestone.id])) ??
    null
  );
}

export function currentPhase(s: Pick<PlanState, "roadmap" | "milestoneOrder" | "milestoneStatus">): RoadmapPhase | null {
  if (!s.roadmap) return null;
  return currentMilestone(s)?.phase ?? s.roadmap.phases[s.roadmap.phases.length - 1] ?? null;
}

/**
 * Where the user is, by progress rather than the calendar: hours of finished milestones plus
 * the ticked share of in-progress ones, at the user's pace. The plan moves with them.
 */
export function currentWeek(s: PlanState): number {
  if (!s.roadmap) return 0;
  const total = totalWeeks(s);
  if (!currentMilestone(s)) return total;
  let doneHours = 0;
  for (const slot of milestoneSchedule(s).values()) {
    const st = s.milestoneStatus[slot.id];
    if (st === "done") doneHours += slot.hours;
    else if (st === "in_progress") doneHours += slot.hours * milestoneProgress(s, slot.id).fraction;
  }
  return Math.min(Math.max(1, total), Math.floor(doneHours / s.hoursPerWeek + 1e-9) + 1);
}

export function roadmapComplete(s: Pick<PlanState, "roadmap" | "milestoneOrder" | "milestoneStatus">): boolean {
  return !!s.roadmap && !currentMilestone(s);
}

/* ---------- Progress ---------- */

export interface Progress {
  done: number;
  total: number;
  fraction: number;
}

const prog = (done: number, total: number): Progress => ({ done, total, fraction: total ? done / total : 0 });

/** Ticked completion checks for a milestone. */
export function milestoneProgress(s: Pick<PlanState, "milestoneProgress" | "milestoneStatus">, id: string): Progress {
  const content = getMilestoneContent(id);
  const total = content?.criteria.length ?? 0;
  if (s.milestoneStatus[id] === "done") return prog(total, total);
  const ticked = (s.milestoneProgress[id]?.criteria ?? []).filter(Boolean).length;
  return prog(Math.min(ticked, total), total);
}

/** Milestones done out of those not skipped. */
export function roadmapProgress(s: Pick<PlanState, "roadmap" | "milestoneOrder" | "milestoneStatus">): Progress {
  const all = allMilestones(s).filter((x) => s.milestoneStatus[x.milestone.id] !== "skipped");
  return prog(all.filter((x) => s.milestoneStatus[x.milestone.id] === "done").length, all.length);
}

export interface PhaseProgress extends Progress {
  state: "done" | "current" | "upcoming" | "skipped";
  status: string;
}

export function phaseProgress(s: Pick<PlanState, "roadmap" | "milestoneOrder" | "milestoneStatus">, phase: RoadmapPhase): PhaseProgress {
  const statuses = phase.milestones.map((m) => s.milestoneStatus[m.id] ?? "up_next");
  const total = statuses.filter((x) => x !== "skipped").length;
  const done = statuses.filter((x) => x === "done").length;
  if (total === 0) return { ...prog(0, 0), state: "skipped", status: "Skipped · you already know this" };
  const current = currentPhase(s)?.id === phase.id && !roadmapComplete(s);
  const state = done === total ? "done" : current ? "current" : "upcoming";
  const skippedSome = statuses.some((x) => x === "skipped");
  const status =
    state === "done"
      ? "Done"
      : state === "current"
        ? `In progress · ${done} of ${total} milestones`
        : skippedSome
          ? `Upcoming · ${statuses.filter((x) => x === "skipped").length} skipped`
          : "Upcoming";
  return { ...prog(done, total), state, status };
}

export const MILESTONE_STATUS_LABEL: Record<MilestoneStatus, string> = {
  done: "Done",
  in_progress: "In progress",
  up_next: "Up next",
  skipped: "Skipped",
};

/* ---------- This week ---------- */

const hoursLabel = (h: number) => {
  if (h < 0.75) return `~${Math.max(15, Math.round((h * 60) / 5) * 5)} min`;
  const r = Math.round(h * 2) / 2;
  return `~${r} hr${r === 1 ? "" : "s"}`;
};

/**
 * This week's tasks, derived from the schedule: the milestones that fall in the current
 * week (plus any already started), then the current phase's practice and project tasks.
 * Learn tasks are done when their milestone is; practice and project tasks follow their set or
 * mapped project steps (only unmapped ones use `taskDone`).
 */
export function weekTasks(s: PlanState): WeekTask[] {
  if (!s.roadmap || !s.goal) return [];
  const week = currentWeek(s);
  const sched = milestoneSchedule(s);
  const phase = currentPhase(s);
  if (!phase) return [];

  const learn = allMilestones(s)
    .filter(({ milestone }) => {
      const slot = sched.get(milestone.id);
      const st = s.milestoneStatus[milestone.id];
      if (st === "skipped" || !slot) return false;
      return (slot.startWeek <= week && slot.endWeek >= week) || st === "in_progress";
    })
    .map(({ milestone }): WeekTask => {
      const st = s.milestoneStatus[milestone.id] ?? "up_next";
      const content = getMilestoneContent(milestone.id);
      const status = st === "done" ? "done" : st === "in_progress" ? "in_progress" : "not_started";
      return {
        id: `learn:${milestone.id}`,
        kind: "learn",
        title: milestone.title,
        description: content?.summary ?? "",
        estimate: hoursLabel(sched.get(milestone.id)?.hours ?? milestone.hours),
        status,
        milestoneId: milestone.id,
        href: milestone.href ?? `/plan/milestones/${milestone.id}`,
        actionLabel: status === "done" ? "Review" : status === "in_progress" ? "Resume" : "Start",
        toggleable: true,
      };
    });

  const focus = currentMilestone(s)?.milestone;

  // Practice: follows the phase's practice set when there is one; otherwise ticked by hand.
  const set = practiceSetForPhase(phase.id);
  let practice: WeekTask;
  if (set) {
    const st = practiceStats(set, s.practice[set.id]);
    const status = st.complete ? "done" : st.started ? "in_progress" : "not_started";
    practice = {
      id: `practice:${phase.id}`,
      kind: "practice",
      title: set.title,
      description: `${st.total} exercises · ${set.description}`,
      estimate: `~${set.minutes} min`,
      status,
      milestoneId: focus?.id,
      href: `/practice/${set.id}`,
      actionLabel: status === "done" ? "Review" : status === "in_progress" ? "Resume" : "Practise",
      toggleable: false,
    };
  } else {
    const done = !!s.taskDone[`practice:${phase.id}`];
    practice = {
      id: `practice:${phase.id}`,
      kind: "practice",
      title: `Practise ${lowerMid(phase.shortTitle)}`,
      description: phase.practice,
      estimate: "~30 min",
      status: done ? "done" : "not_started",
      milestoneId: focus?.id,
      href: focus ? `/plan/milestones/${focus.id}#practice` : "/plan",
      actionLabel: done ? "Review" : "Practise",
      toggleable: true,
    };
  }

  // Project: follows the mapped project steps when there are any; otherwise ticked by hand.
  const path = getPath(s.roadmap.goalPathId);
  const projectId = path?.projectId ?? "";
  const content = getProject(projectId);
  const mapped = phaseProjectSteps(phase.id);
  let project: WeekTask;
  if (mapped && content && mapped.projectId === projectId) {
    const views = projectSteps(content, s.projects[projectId]).filter((v) => mapped.stepIds.includes(v.def.id));
    const done = views.every((v) => v.state === "complete");
    const started = views.some((v) => v.state === "complete" || v.state === "draft");
    const next = views.find((v) => v.state !== "complete");
    const status = done ? "done" : started ? "in_progress" : "not_started";
    project = {
      id: `project:${phase.id}`,
      kind: "project",
      title: phase.projectUse.replace(/\.$/, ""),
      description: `${content.title}: ${views.map((v) => `step ${v.index + 1} (${lowerMid(v.def.title)})`).join(" and ")}.`,
      estimate: `~${Math.max(1, Math.round(views.reduce((n, v) => n + v.def.minutes, 0) / 30) / 2)} hr`,
      status,
      href: `/projects/${projectId}${next ? `#step-${next.def.id}` : ""}`,
      actionLabel: done ? "Review" : started ? "Resume" : "Open project",
      toggleable: false,
    };
  } else {
    const done = !!s.taskDone[`project:${phase.id}`];
    project = {
      id: `project:${phase.id}`,
      kind: "project",
      title: phase.projectUse.replace(/\.$/, ""),
      description: `Part of your project: ${content?.title ?? "your portfolio project"}.`,
      estimate: "~1 hr",
      status: done ? "done" : "not_started",
      href: `/projects/${projectId}`,
      actionLabel: done ? "Review" : "Open project",
      toggleable: true,
    };
  }

  return [...learn, practice, project];
}

export function weekProgress(s: PlanState): Progress {
  const tasks = weekTasks(s);
  return prog(tasks.filter((t) => t.status === "done").length, tasks.length);
}

export interface NextAction {
  title: string;
  detail: string;
  href: string;
  actionLabel: string;
  milestoneId?: string;
}

/** Today's recommended action: resume what's started, then the next new thing, then practice, then project. */
export function nextAction(s: PlanState): NextAction | null {
  if (!s.roadmap || !s.goal) return null;
  const tasks = weekTasks(s).filter((t) => t.status !== "done");
  const pick =
    tasks.find((t) => t.kind === "learn" && t.status === "in_progress") ??
    tasks.find((t) => t.kind === "learn") ??
    tasks.find((t) => t.kind === "practice") ??
    tasks.find((t) => t.kind === "project");
  if (pick) return { title: pick.title, detail: `${pick.estimate} · ${pick.description}`, href: pick.href, actionLabel: pick.actionLabel, milestoneId: pick.milestoneId };
  const cur = currentMilestone(s);
  if (!cur) return null;
  return {
    title: cur.milestone.title,
    detail: "This week is done. This is up next when you're ready.",
    href: cur.milestone.href ?? `/plan/milestones/${cur.milestone.id}`,
    actionLabel: "Start",
    milestoneId: cur.milestone.id,
  };
}

/* ---------- Practice ---------- */

/** An exercise counts as done once answered well enough, or answered and self-reviewed. */
export function exerciseDone(p: ExerciseProgress | undefined): boolean {
  if (!p?.attempts.length) return false;
  return p.attempts.some((a) => a.evaluation.outcome === "strong" || a.evaluation.outcome === "partial") || !!p.selfReviewed;
}

export interface PracticeStats {
  started: boolean;
  done: number;
  total: number;
  fraction: number;
  /** Every exercise done (the set's completion rule) */
  complete: boolean;
  /** First exercise not yet done (or the last one) */
  nextIndex: number;
  attempts: number;
  hints: number;
}

export function practiceStats(set: PracticeSet, p: PracticeProgress | undefined): PracticeStats {
  const done = set.exercises.filter((e) => exerciseDone(p?.exercises[e.id])).length;
  const firstOpen = set.exercises.findIndex((e) => !exerciseDone(p?.exercises[e.id]));
  const all = Object.values(p?.exercises ?? {});
  return {
    started: !!p,
    done,
    total: set.exercises.length,
    fraction: set.exercises.length ? done / set.exercises.length : 0,
    complete: done === set.exercises.length,
    nextIndex: firstOpen < 0 ? set.exercises.length - 1 : firstOpen,
    attempts: all.reduce((n, e) => n + e.attempts.length, 0),
    hints: all.reduce((n, e) => n + e.hintsUsed, 0),
  };
}

export interface PracticeRecommendation {
  set: PracticeSet;
  reason: string;
  stats: PracticeStats;
}

/** The practice to do next: the current milestone's set, then anything started, then the first unfinished. */
export function recommendedPractice(s: Pick<PlanState, "roadmap" | "goal" | "milestoneOrder" | "milestoneStatus" | "practice">): PracticeRecommendation | null {
  if (!s.goal) return null;
  const sets = practiceSetsForPath(s.goal.pathId);
  if (!sets.length) return null;
  const withStats = sets.map((set) => ({ set, stats: practiceStats(set, s.practice[set.id]) }));
  const cur = currentMilestone(s)?.milestone;
  const forMilestone = cur ? withStats.find((x) => x.set.milestoneIds.includes(cur.id) && !x.stats.complete) : undefined;
  if (forMilestone)
    return { ...forMilestone, reason: forMilestone.stats.started ? `You're ${forMilestone.stats.done} of ${forMilestone.stats.total} through, and it matches your current milestone, ${lowerMid(cur!.title)}.` : `It practises your current milestone, ${lowerMid(cur!.title)}.` };
  const started = withStats.find((x) => x.stats.started && !x.stats.complete);
  if (started) return { ...started, reason: `You're ${started.stats.done} of ${started.stats.total} through. Pick up where you left off.` };
  const next = withStats.find((x) => !x.stats.complete);
  if (next) return { ...next, reason: "It's the next set on your roadmap." };
  return null;
}

/* ---------- Projects (single source of truth: ProjectProgress.steps) ---------- */

export interface StepView {
  def: ProjectStepDef;
  index: number;
  state: StepState;
  progress?: StepProgress;
}

export function projectSteps(content: ProjectContent, p: ProjectProgress | undefined): StepView[] {
  const complete = (id: string) => !!p?.steps[id]?.completedAt;
  return content.steps.map((def, index) => {
    const progress = p?.steps[def.id];
    const hasWork = !!progress && Object.values(progress.answers).some((a) => a.trim());
    const state: StepState = complete(def.id)
      ? "complete"
      : (def.requires ?? []).some((r) => !complete(r))
        ? "locked"
        : hasWork
          ? "draft"
          : "not_started";
    return { def, index, state, progress };
  });
}

export interface ProjectStats {
  total: number;
  done: number;
  /** 0-based index of the step to work on next (first unlocked, unfinished), or -1 */
  currentIndex: number;
  /** 1-based number of the step the user is on (or total when finished) */
  stepNumber: number;
  fraction: number;
  /** All steps complete */
  complete: boolean;
  submitted: boolean;
}

export function projectStats(content: ProjectContent | undefined, p: ProjectProgress | undefined): ProjectStats {
  if (!content) return { total: 0, done: 0, currentIndex: -1, stepNumber: 0, fraction: 0, complete: false, submitted: false };
  const views = projectSteps(content, p);
  const total = views.length;
  const done = views.filter((v) => v.state === "complete").length;
  const currentIndex = views.findIndex((v) => v.state === "draft") >= 0 ? views.findIndex((v) => v.state === "draft") : views.findIndex((v) => v.state === "not_started");
  const complete = total > 0 && done === total;
  return { total, done, currentIndex, stepNumber: complete ? total : currentIndex >= 0 ? currentIndex + 1 : done + 1, fraction: total ? done / total : 0, complete, submitted: !!p?.submission };
}

/** The project in progress, preferring the one on the user's roadmap. */
export function activeProject(s: Pick<UserData, "projects" | "goal">) {
  const active = Object.values(s.projects).filter((p) => p.status === "active");
  const roadmapProject = s.goal ? getPath(s.goal.pathId)?.projectId : undefined;
  const progress = active.find((p) => p.projectId === roadmapProject) ?? active[0];
  if (!progress) return null;
  const content = getProject(progress.projectId);
  if (!content) return null;
  return { content, progress, stats: projectStats(content, progress) };
}

export function projectsByStatus(s: Pick<UserData, "projects">, status: ProjectProgress["status"]) {
  return Object.values(s.projects)
    .filter((p) => p.status === status)
    .map((progress) => ({ progress, content: getProject(progress.projectId)! }))
    .filter((x) => x.content);
}

/* ---------- Skills ---------- */

export function skillsByStatus(s: Pick<UserData, "skills">, status: SkillStatus): Skill[] {
  return s.skills.filter((k) => k.status === status);
}

export const SKILL_STATUS_LABEL: Record<SkillStatus, string> = {
  reported: "You told me",
  developing: "Developing",
  practiced: "Practised",
  demonstrated: "Shown in reviewed work",
};

/* ---------- Goal ---------- */

export function goalPathName(s: Pick<UserData, "goal">): string | null {
  return s.goal ? (getPath(s.goal.pathId)?.name ?? null) : null;
}

export function roadmapPathName(roadmap: Roadmap | null): string | null {
  return roadmap ? (getPath(roadmap.goalPathId)?.name ?? null) : null;
}

/* ---------- Journey ---------- */

/** Where a returning user should land to continue their journey. */
export function resumeRoute(s: Pick<UserData, "onboarding" | "goal" | "roadmap" | "selectedPathId" | "profile">): string {
  if (s.roadmap) return s.roadmap.revealed ? "/coach" : "/roadmap/new";
  if (s.selectedPathId) return "/goal";
  if (s.onboarding.status === "done") return "/start/snapshot";
  if (s.profile.situation === "talk" && s.onboarding.status === "not_started") return "/coach";
  if (s.onboarding.status === "in_progress") return "/start/chat";
  return "/start";
}

export function hasJourney(s: Pick<UserData, "onboarding" | "goal" | "profile">): boolean {
  return s.onboarding.status !== "not_started" || !!s.goal || !!s.profile.situation;
}

/* ---------- Time ---------- */

export function relativeDay(iso: string, now = Date.now()): string {
  const days = Math.floor((now - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  if (days < 7) return "This week";
  if (days < 14) return `${days} days ago`;
  const weeks = Math.round(days / 7);
  return `${weeks} weeks ago`;
}
