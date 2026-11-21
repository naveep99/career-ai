/**
 * The single scheduling function for roadmaps.
 *
 * Each milestone takes its share of the phase's estimated hours (scaled so a phase's
 * milestones sum to the phase estimate). Skipped milestones take no time. Milestones are
 * laid end to end at the user's weekly pace; a milestone occupies every week it overlaps.
 * Pace, skips and reordering all re-flow through here, so every screen agrees.
 */
import type { HoursPerWeek, MilestoneStatus, Roadmap, RoadmapPhase } from "@/domain/types";

export interface PlanInput {
  roadmap: Pick<Roadmap, "phases">;
  hours: HoursPerWeek;
  milestoneStatus?: Record<string, MilestoneStatus>;
  /** Per-phase milestone order overrides (ids). Missing ids keep template order. */
  milestoneOrder?: Record<string, string[]>;
}

export type PlanMilestone = RoadmapPhase["milestones"][number];

export interface MilestoneSlot {
  id: string;
  phaseId: string;
  phaseIndex: number;
  /** Effective hours after phase scaling (0 when skipped) */
  hours: number;
  startWeek: number;
  endWeek: number;
}

export interface PhaseSlot {
  phaseId: string;
  startWeek: number;
  endWeek: number;
  /** "Week 1–2", "Week 3" or "Skipped" */
  label: string;
  /** "Wk 1–2", "Wk 3" or "Skipped" */
  shortLabel: string;
  skipped: boolean;
}

/** A phase's milestones in the user's order. */
export function orderedMilestones(phase: Pick<RoadmapPhase, "id" | "milestones">, order?: Record<string, string[]>): PlanMilestone[] {
  const custom = order?.[phase.id];
  if (!custom?.length) return phase.milestones;
  const byId = new Map(phase.milestones.map((m) => [m.id, m]));
  const first = custom.map((id) => byId.get(id)).filter((m): m is PlanMilestone => !!m);
  const rest = phase.milestones.filter((m) => !custom.includes(m.id));
  return [...first, ...rest];
}

const range = (a: number, b: number, prefix: string) => `${prefix} ${a === b ? a : `${a}–${b}`}`;

export function scheduleMilestones({ roadmap, hours, milestoneStatus = {}, milestoneOrder }: PlanInput): MilestoneSlot[] {
  const out: MilestoneSlot[] = [];
  let cum = 0;
  let prevEnd = 0;
  roadmap.phases.forEach((phase, phaseIndex) => {
    const templateHours = phase.milestones.reduce((n, m) => n + m.hours, 0) || 1;
    const scale = phase.hours / templateHours;
    for (const m of orderedMilestones(phase, milestoneOrder)) {
      const skipped = milestoneStatus[m.id] === "skipped";
      const h = skipped ? 0 : m.hours * scale;
      if (skipped) {
        out.push({ id: m.id, phaseId: phase.id, phaseIndex, hours: 0, startWeek: prevEnd, endWeek: prevEnd });
        continue;
      }
      const start = Math.max(prevEnd, Math.floor(cum / hours + 1e-9) + 1);
      cum += h;
      const end = Math.max(start, Math.ceil(cum / hours - 1e-9));
      // Weeks never go backwards; a milestone can start in the week the previous one ends.
      out.push({ id: m.id, phaseId: phase.id, phaseIndex, hours: h, startWeek: start, endWeek: end });
      prevEnd = end;
    }
  });
  return out;
}

export function schedulePhases(input: PlanInput): PhaseSlot[] {
  const ms = scheduleMilestones(input);
  let lastEnd = 0;
  return input.roadmap.phases.map((phase) => {
    const slots = ms.filter((m) => m.phaseId === phase.id && m.hours > 0);
    if (!slots.length) return { phaseId: phase.id, startWeek: lastEnd, endWeek: lastEnd, label: "Skipped", shortLabel: "Skipped", skipped: true };
    const start = slots[0].startWeek;
    const end = slots[slots.length - 1].endWeek;
    lastEnd = end;
    return { phaseId: phase.id, startWeek: start, endWeek: end, label: range(start, end, "Week"), shortLabel: range(start, end, "Wk"), skipped: false };
  });
}

export function planTotalWeeks(input: PlanInput): number {
  const ms = scheduleMilestones(input).filter((m) => m.hours > 0);
  return ms.length ? ms[ms.length - 1].endWeek : 0;
}
