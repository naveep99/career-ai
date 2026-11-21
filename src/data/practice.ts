import type { PracticeSet } from "@/domain/types";
import { PRODUCT_ANALYST_PRACTICE } from "./practice/productAnalyst";

/** All practice sets (static content). Business Analyst and Data Scientist sets come later. */
export const PRACTICE_SETS: PracticeSet[] = [...PRODUCT_ANALYST_PRACTICE];

export function getPracticeSet(id: string): PracticeSet | undefined {
  return PRACTICE_SETS.find((s) => s.id === id);
}

export function practiceSetsForPath(pathId: string): PracticeSet[] {
  return PRACTICE_SETS.filter((s) => s.pathId === pathId);
}

/** The set a milestone's practice links open. */
export function practiceSetForMilestone(milestoneId: string): PracticeSet | undefined {
  return PRACTICE_SETS.find((s) => s.milestoneIds.includes(milestoneId));
}

/** The set whose completion completes a phase's weekly practice task. */
export function practiceSetForPhase(phaseId: string): PracticeSet | undefined {
  return PRACTICE_SETS.find((s) => s.phaseIds.includes(phaseId));
}
