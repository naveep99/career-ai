import type { MilestoneContent, RoadmapPhaseTemplate } from "@/domain/types";
import { findMilestone } from "@/data/paths";
import { PRODUCT_ANALYST_MILESTONES } from "./productAnalyst";
import { OTHER_PATH_MILESTONES } from "./otherPaths";

const AUTHORED = new Map([...PRODUCT_ANALYST_MILESTONES, ...OTHER_PATH_MILESTONES].map((m) => [m.id, m]));

/**
 * Coherent content for milestones without authored content yet, built only from
 * the phase's own objective, resources, practice and completion criteria.
 */
function fromPhase(id: string, title: string, phase: RoadmapPhaseTemplate): MilestoneContent {
  return {
    id,
    summary: `${title}, as part of ${phase.title.toLowerCase()}.`,
    whyItMatters: phase.why,
    objectives: [phase.objective],
    concepts: phase.skills.map((k) => ({
      name: k.name,
      explanation: `A core skill in this phase: ${phase.objective.charAt(0).toLowerCase()}${phase.objective.slice(1)}`,
      example: phase.practice,
    })),
    resources: [
      { id: `${id}-primary`, title: phase.resource, type: "Guide", source: "Recommended", description: "The main resource for this phase.", minutes: 90 },
      { id: `${id}-alt`, title: phase.alt, type: "Guide", source: "Alternative", description: "Use this instead if it suits how you learn.", minutes: 60 },
    ],
    practice: { title: "Apply it", description: phase.practice, minutes: 30 },
    criteria: [phase.doneWhen],
    coach: {
      simpler: `In short: ${phase.objective}`,
      example: phase.practice,
      career: phase.why,
    },
    skills: phase.skills.map((k) => k.name),
  };
}

export function getMilestoneContent(id: string): MilestoneContent | undefined {
  const authored = AUTHORED.get(id);
  if (authored) return authored;
  const found = findMilestone(id);
  return found ? fromPhase(id, found.milestone.title, found.phase) : undefined;
}
