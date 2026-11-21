import type { ActionCard, CoachContextKey, CoachEffect, CoachMessage, HoursPerWeek, PlanAction, Profile, Skill } from "@/domain/types";
import type { ActionState } from "@/features/plan/actions";

/** What the coach knows about the user (sent with every request). */
export interface CoachUserContext {
  profile: Profile;
  skills: Skill[];
  goalPathId: string | null;
  selectedPathId: string | null;
  hours: HoursPerWeek;
  roadmapWeeks: number;
  /** The live plan (roadmap, statuses, order, progress) so replies reflect real state */
  plan: ActionState;
}

export interface CoachRequest {
  context: CoachContextKey;
  user: CoachUserContext;
  /** What the user said or the suggestion they tapped */
  text: string;
  history: CoachMessage[];
}

export interface CoachReply {
  messages: { text: string; action?: ActionCard }[];
  /** Suggested replies to offer next. Omit to fall back to the context's defaults. */
  chips?: string[];
  /** UI-only effects (e.g. open a panel). Never change the plan. */
  effects?: CoachEffect[];
  /**
   * Proposed plan changes (tool-call shaped). Shown to the user with a preview and applied
   * only after they confirm. The first one attaches to the reply's last message.
   */
  proposals?: PlanAction[];
}

/**
 * The only seam between the UI and the AI coach.
 * MockCoachService replays scripted responses; a live implementation can call
 * a server route (e.g. /api/coach) without any UI changes.
 */
export interface CoachService {
  reply(req: CoachRequest, signal?: AbortSignal): Promise<CoachReply>;
  /** Suggestions to show when the thread has no pending chips. */
  defaultChips(context: CoachContextKey, used: string[], user: CoachUserContext): string[];
}

/** A scripted response map for one context. */
type Resolver<T> = T | ((user: CoachUserContext, context: CoachContextKey) => T);

export interface CoachScript {
  matches(context: CoachContextKey): boolean;
  /** Replies keyed by the exact suggestion text */
  responses: Resolver<Record<string, CoachReply>>;
  defaults: Resolver<string[]>;
  /** Map free text to one of the response keys (intent detection). A live model replaces this. */
  interpret?: (text: string, user: CoachUserContext, context: CoachContextKey) => string | null;
  /** Reply to free text that doesn't match a suggestion or intent */
  fallback?: Resolver<CoachReply>;
}

export function resolve<T>(r: Resolver<T>, user: CoachUserContext, context: CoachContextKey): T {
  return typeof r === "function" ? (r as (u: CoachUserContext, c: CoachContextKey) => T)(user, context) : r;
}
