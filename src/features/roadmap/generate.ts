import type { CareerPath, HoursPerWeek, Roadmap, RoadmapPhase, RoadmapPhaseTemplate, Skill } from "@/domain/types";
import { planTotalWeeks, schedulePhases, type PhaseSlot } from "@/features/plan/schedule";
import { hasSkill } from "@/features/onboarding/profile";

/** Resource order follows the user's stated learning preference, when we know it. */
function preferResource(phase: RoadmapPhaseTemplate, learningStyle: string): Pick<RoadmapPhaseTemplate, "resource" | "alt"> {
  const pref = learningStyle.toLowerCase();
  const patterns: [RegExp, RegExp][] = [
    [/talk/, /coach/i],
    [/video/, /video|podcast/i],
    [/read/, /guide|book|tutorial|chapter/i],
    [/doing|project/, /drill|practice|interactive|role-play/i],
  ];
  for (const [p, r] of patterns) {
    if (p.test(pref) && r.test(phase.alt) && !r.test(phase.resource)) return { resource: phase.alt, alt: phase.resource };
  }
  return { resource: phase.resource, alt: phase.alt };
}

/**
 * Builds a personal roadmap for a path:
 *  - adds the foundations phase only if the user hasn't reported its prerequisite skill;
 *  - estimates each phase's hours from the skills the user still needs (skills they already
 *    have shrink a phase to a short review rather than removing it).
 * `createdAt` is set by the caller (never computed during render).
 */
export function generateRoadmap(path: CareerPath, skills: Skill[], learningStyle = "", createdAt = ""): Roadmap {
  const addedFoundations = !!path.foundations && !hasSkill(skills, path.foundations.skill.aliases);
  const templates = [...(addedFoundations && path.foundations ? [path.foundations.phase] : []), ...path.phases];

  const phases: RoadmapPhase[] = templates.map((t) => {
    const full = t.skills.reduce((n, s) => n + s.hours, 0);
    const missing = t.skills.filter((s) => !hasSkill(skills, s.aliases)).reduce((n, s) => n + s.hours, 0);
    const hours = missing > 0 ? missing : Math.max(2, Math.round(full * 0.2));
    return { ...t, ...preferResource(t, learningStyle), hours };
  });

  return { goalPathId: path.id, createdAt, revealed: false, addedFoundations, phases };
}

export function roadmapHours(roadmap: Pick<Roadmap, "phases">): number {
  return roadmap.phases.reduce((n, p) => n + p.hours, 0);
}

export type { PhaseSlot };

/** Phase weeks for a roadmap with no progress yet (exploration, goal preview). */
export function scheduleRoadmap(roadmap: Pick<Roadmap, "phases">, hours: HoursPerWeek): PhaseSlot[] {
  return schedulePhases({ roadmap, hours });
}

export function roadmapWeeks(roadmap: Pick<Roadmap, "phases">, hours: HoursPerWeek): number {
  return planTotalWeeks({ roadmap, hours });
}

/** "about 8 weeks" / "about 6 months" */
export function durationLabel(weeks: number): string {
  if (weeks <= 16) return `about ${weeks} weeks`;
  const months = Math.round(weeks / 4.33);
  return `about ${months} months`;
}
