/**
 * Structured plan actions — the shape an LLM tool call would take.
 * The coach can only *propose* these; the UI (or a confirmed proposal) applies them
 * through `applyPlanAction`, the single implementation of each change.
 *
 * Invariants: completed milestones are never changed; skipped work can be restored.
 */
import type { HoursPerWeek, MilestoneStatus, PlanAction, PlanChange, Skill } from "@/domain/types";
import type { UserData } from "@/data/seed";
import {
  allMilestones,
  currentMilestone,
  currentWeek,
  phaseMilestones,
  phaseSchedule,
  totalWeeks,
  type PlanState,
} from "@/domain/selectors";
import { skillId } from "@/features/onboarding/profile";
import { lowerMid } from "@/lib/text";

export type ActionState = PlanState & Pick<UserData, "skills">;

export type Preview =
  | { ok: true; title: string; summary: string; changes: PlanChange[]; confirmation: string }
  | { ok: false; reason: string };

const HOURS: HoursPerWeek[] = [3, 5, 8];
const hrs = (h: number) => `${h} hrs a week`;

/* ---------------- Eligibility ---------------- */

export function phaseOf(s: Pick<PlanState, "roadmap">, phaseId: string) {
  return s.roadmap?.phases.find((p) => p.id === phaseId);
}

export function canSkipPhase(s: PlanState, phaseId: string): boolean {
  const phase = phaseOf(s, phaseId);
  if (!phase?.skippable) return false;
  return phase.milestones.some((m) => !["done", "skipped"].includes(s.milestoneStatus[m.id] ?? "up_next"));
}

export function isPhaseSkipped(s: PlanState, phaseId: string): boolean {
  const phase = phaseOf(s, phaseId);
  return !!phase && phase.milestones.some((m) => s.milestoneStatus[m.id] === "skipped") && phase.milestones.every((m) => ["done", "skipped"].includes(s.milestoneStatus[m.id] ?? ""));
}

export function canSkipMilestone(s: PlanState, milestoneId: string): boolean {
  const m = allMilestones(s).find((x) => x.milestone.id === milestoneId);
  return !!m?.milestone.skippable && !["done", "skipped"].includes(s.milestoneStatus[milestoneId] ?? "up_next");
}

const notStarted = (s: PlanState, ids: { id: string }[]) => ids.filter((m) => (s.milestoneStatus[m.id] ?? "up_next") === "up_next");

/** Only not-started milestones are reordered; started or finished work keeps its place. */
export function canMoveFirst(s: PlanState, milestoneId: string): boolean {
  const entry = allMilestones(s).find((x) => x.milestone.id === milestoneId);
  if (!entry || (s.milestoneStatus[milestoneId] ?? "up_next") !== "up_next") return false;
  const queue = notStarted(s, phaseMilestones(s, entry.phase));
  return queue.length > 1 && queue[0].id !== milestoneId;
}

/** The most useful reorder to suggest: bring the shortest upcoming milestone of the current phase forward (a quicker win). */
export function suggestedMove(s: PlanState): string | null {
  const cur = currentMilestone(s);
  if (!cur) return null;
  const candidates = phaseMilestones(s, cur.phase).filter((m) => canMoveFirst(s, m.id));
  if (!candidates.length) return null;
  return [...candidates].sort((a, b) => a.hours - b.hours)[0].id;
}

/* ---------------- Apply (pure) ---------------- */

export interface PlanPatch {
  hoursPerWeek?: HoursPerWeek;
  hoursConfirmed?: boolean;
  milestoneStatus?: Record<string, MilestoneStatus>;
  milestoneOrder?: Record<string, string[]>;
  skills?: Skill[];
}

/** Keep "developing" skill notes ("Phase 2 · Week 3–4") in step with the schedule. */
export function refreshSkillNotes(s: ActionState): Skill[] {
  if (!s.roadmap) return s.skills;
  const slots = phaseSchedule(s);
  const notes = new Map<string, string>();
  s.roadmap.phases.forEach((p, i) => p.skills.forEach((k) => notes.set(skillId(k.name), slots[i].skipped ? "Skipped" : `Phase ${i + 1} · ${slots[i].label}`)));
  return s.skills.map((k) => (k.status === "developing" && notes.has(k.id) ? { ...k, note: notes.get(k.id)! } : k));
}

export function applyPlanAction(s: ActionState, action: PlanAction): PlanPatch {
  switch (action.type) {
    case "setHours": {
      const next = { ...s, hoursPerWeek: action.hours };
      return { hoursPerWeek: action.hours, hoursConfirmed: true, skills: refreshSkillNotes(next) };
    }
    case "skipPhase": {
      const phase = phaseOf(s, action.phaseId);
      if (!phase || !canSkipPhase(s, action.phaseId)) return {};
      const milestoneStatus = { ...s.milestoneStatus };
      phase.milestones.forEach((m) => {
        if (milestoneStatus[m.id] !== "done") milestoneStatus[m.id] = "skipped";
      });
      // The user says they already know this: their developing skills here become reported.
      const ids = new Set(phase.skills.map((k) => skillId(k.name)));
      const skills = s.skills.map((k) => (ids.has(k.id) && k.status === "developing" ? { ...k, status: "reported" as const, note: "You told me you already know this" } : k));
      const next = { ...s, milestoneStatus, skills };
      return { milestoneStatus, skills: refreshSkillNotes(next) };
    }
    case "skipMilestone": {
      if (!canSkipMilestone(s, action.milestoneId)) return {};
      const milestoneStatus: Record<string, MilestoneStatus> = { ...s.milestoneStatus, [action.milestoneId]: "skipped" };
      return { milestoneStatus, skills: refreshSkillNotes({ ...s, milestoneStatus }) };
    }
    case "moveMilestoneFirst": {
      const entry = allMilestones(s).find((x) => x.milestone.id === action.milestoneId);
      if (!entry || !canMoveFirst(s, action.milestoneId)) return {};
      const ids = phaseMilestones(s, entry.phase).map((m) => m.id);
      // Insert before the first not-started milestone; started and finished ones keep their place.
      const without = ids.filter((id) => id !== action.milestoneId);
      const firstQueued = without.findIndex((id) => (s.milestoneStatus[id] ?? "up_next") === "up_next");
      without.splice(firstQueued < 0 ? without.length : firstQueued, 0, action.milestoneId);
      const milestoneOrder = { ...s.milestoneOrder, [entry.phase.id]: without };
      return { milestoneOrder, skills: refreshSkillNotes({ ...s, milestoneOrder }) };
    }
  }
}

/** Undo a phase skip (restores skipped milestones; completed work was never touched). */
export function restorePhase(s: ActionState, phaseId: string): PlanPatch {
  const phase = phaseOf(s, phaseId);
  if (!phase) return {};
  const milestoneStatus = { ...s.milestoneStatus };
  phase.milestones.forEach((m) => {
    if (milestoneStatus[m.id] === "skipped") milestoneStatus[m.id] = "up_next";
  });
  const ids = new Set(phase.skills.map((k) => skillId(k.name)));
  const skills = s.skills.map((k) => (ids.has(k.id) && k.note === "You told me you already know this" ? { ...k, status: "developing" as const } : k));
  return { milestoneStatus, skills: refreshSkillNotes({ ...s, milestoneStatus, skills }) };
}

export function restoreMilestone(s: ActionState, milestoneId: string): PlanPatch {
  if (s.milestoneStatus[milestoneId] !== "skipped") return {};
  const milestoneStatus: Record<string, MilestoneStatus> = { ...s.milestoneStatus, [milestoneId]: "up_next" };
  return { milestoneStatus, skills: refreshSkillNotes({ ...s, milestoneStatus }) };
}

/* ---------------- Preview (for proposals and confirmations) ---------------- */

const finish = (s: PlanState) => `Week ${totalWeeks(s)}`;

export function previewAction(s: ActionState, action: PlanAction): Preview {
  if (!s.roadmap) return { ok: false, reason: "There's no roadmap yet." };
  const after = { ...s, ...applyPlanAction(s, action) } as ActionState;
  const unchanged = JSON.stringify(after.milestoneStatus) === JSON.stringify(s.milestoneStatus) && JSON.stringify(after.milestoneOrder) === JSON.stringify(s.milestoneOrder) && after.hoursPerWeek === s.hoursPerWeek;
  if (unchanged) return { ok: false, reason: "That change doesn't apply to your plan right now." };

  const weeksRow: PlanChange =
    finish(s) === finish(after)
      ? { label: "Estimated finish", before: finish(s), after: "No change" }
      : { label: "Estimated finish", before: finish(s), after: finish(after) };

  switch (action.type) {
    case "setHours": {
      const slower = action.hours < s.hoursPerWeek;
      return {
        ok: true,
        title: `Change to ${hrs(action.hours)}`,
        summary: slower
          ? "Same milestones, more breathing room. Everything you've finished stays done."
          : "Same milestones, finished sooner. Busy weeks at work will feel tighter.",
        changes: [{ label: "Weekly time", before: hrs(s.hoursPerWeek), after: hrs(action.hours) }, weeksRow],
        confirmation: `Done. You're now on ${hrs(action.hours)}, finishing around ${finish(after).toLowerCase()}.`,
      };
    }
    case "skipPhase": {
      const phase = phaseOf(s, action.phaseId)!;
      const open = phase.milestones.filter((m) => !["done", "skipped"].includes(s.milestoneStatus[m.id] ?? "up_next"));
      return {
        ok: true,
        title: `Skip ${lowerMid(phase.title)}`,
        summary: `This phase covers ${open.map((m) => lowerMid(m.title)).join(", ")}. Later phases assume you can ${lowerMid(phase.doneWhen.replace(/^You can /, "").replace(/\.$/, ""))}. You can restore it any time, and anything you've finished stays done.`,
        changes: [{ label: "Milestones skipped", before: "None", after: `${open.length}` }, weeksRow],
        confirmation: `Done. I've skipped ${lowerMid(phase.title)}. If anything feels shaky later, you can bring it back from My Plan.`,
      };
    }
    case "skipMilestone": {
      const m = allMilestones(s).find((x) => x.milestone.id === action.milestoneId)!.milestone;
      return {
        ok: true,
        title: `Skip "${m.title}"`,
        summary: "Good if you already know it. You can restore it from My Plan any time.",
        changes: [{ label: "Milestone", before: "Up next", after: "Skipped" }, weeksRow],
        confirmation: `Done. I've skipped "${m.title}".`,
      };
    }
    case "moveMilestoneFirst": {
      const entry = allMilestones(s).find((x) => x.milestone.id === action.milestoneId)!;
      const before = notStarted(s, phaseMilestones(s, entry.phase)) as typeof entry.phase.milestones;
      const afterOrder = notStarted(after, phaseMilestones(after, entry.phase)) as typeof entry.phase.milestones;
      return {
        ok: true,
        title: `Do "${entry.milestone.title}" next`,
        summary: "A shorter milestone first gives you a quicker win. Nothing is removed and your finish date stays the same.",
        changes: [
          { label: "Next up", before: before[0].title, after: afterOrder[0].title },
          { label: "Then", before: before[1]?.title ?? "—", after: afterOrder[1]?.title ?? "—" },
        ],
        confirmation: `Done. "${entry.milestone.title}" is now next.`,
      };
    }
  }
}

/* ---------------- Suggestions the coach can make ---------------- */

export function slowerHours(h: HoursPerWeek): HoursPerWeek | null {
  const i = HOURS.indexOf(h);
  return i > 0 ? HOURS[i - 1] : null;
}

export function fasterHours(h: HoursPerWeek): HoursPerWeek | null {
  const i = HOURS.indexOf(h);
  return i < HOURS.length - 1 ? HOURS[i + 1] : null;
}

/** First skippable thing on the roadmap: a prerequisite phase, else a skippable milestone. */
export type SkipAction = Extract<PlanAction, { type: "skipPhase" } | { type: "skipMilestone" }>;

export function skipCandidate(s: PlanState): SkipAction | null {
  const phase = s.roadmap?.phases.find((p) => canSkipPhase(s, p.id));
  if (phase) return { type: "skipPhase", phaseId: phase.id };
  const m = allMilestones(s).find((x) => canSkipMilestone(s, x.milestone.id));
  return m ? { type: "skipMilestone", milestoneId: m.milestone.id } : null;
}

export { currentWeek };

/* ---------------- Plan version ---------------- */

/** Small stable hash (djb2) for fingerprints; not for security. */
export function shortHash(text: string): string {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

const sortedEntries = (r: Record<string, unknown>) => Object.keys(r).sort().map((k) => [k, r[k]]);

/**
 * The plan "version" an action is proposed against: everything an action reads or changes.
 * If it differs when the user confirms, the proposal is stale and is not applied.
 */
export function planFingerprint(s: Pick<PlanState, "roadmap" | "hoursPerWeek" | "milestoneStatus" | "milestoneOrder" | "goal">): string {
  return shortHash(
    JSON.stringify([s.goal?.pathId ?? null, s.roadmap?.createdAt ?? null, s.hoursPerWeek, sortedEntries(s.milestoneStatus), sortedEntries(s.milestoneOrder)]),
  );
}
