"use client";

import { useShallow } from "zustand/react/shallow";
import { useAppStore } from "./index";
import type { ActionState } from "@/features/plan/actions";

/**
 * The plan's state slices, read through store hooks (hydration-safe) and compared shallowly
 * so components only re-render when one of them changes. Pass the result to selectors.
 */
export function usePlanState(): ActionState {
  return useAppStore(
    useShallow((s) => ({
      roadmap: s.roadmap,
      hoursPerWeek: s.hoursPerWeek,
      milestoneStatus: s.milestoneStatus,
      milestoneOrder: s.milestoneOrder,
      milestoneProgress: s.milestoneProgress,
      taskDone: s.taskDone,
      goal: s.goal,
      skills: s.skills,
      practice: s.practice,
      projects: s.projects,
    })),
  );
}
