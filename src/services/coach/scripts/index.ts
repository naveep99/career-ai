import type { CoachScript } from "../types";
import { JOURNEY_SCRIPTS } from "./journey";
import { milestoneScript } from "./plan";
import { projectScript } from "./projects";

/**
 * Scripted coach conversations, one per context (home, snapshot, path:*, milestone:*, project:*).
 * Each phase registers the scripts for the screens it builds.
 */
export const SCRIPTS: CoachScript[] = [...JOURNEY_SCRIPTS, milestoneScript, projectScript];
