/**
 * Coach turns. The model writes the words; code decides what is actionable:
 * suggestions must reference real content, plan changes must pass the existing plan-action rules.
 * Nothing here changes user state — proposals go back to the browser to be confirmed.
 */
import type { ActionCard, CoachContextKey, CoachMessage, PlanAction } from "@/domain/types";
import type { CoachReply, CoachUserContext } from "@/services/coach/types";
import { createMockCoach } from "@/services/coach/mockCoach";
import { allMilestones, practiceStats, projectStats, projectSteps } from "@/domain/selectors";
import { practiceSetsForPath } from "@/data/practice";
import { getProject, projectsForPath } from "@/data/projects";
import { planFingerprint, previewAction } from "@/features/plan/actions";
import type { AIPurpose } from "../config";
import { AIError } from "../errors";
import { cleanText } from "../guard";
import { BASE_POLICY, COACH_TASK } from "../policy";
import { CoachTurnSchema, type CoachTurn } from "../schemas";
import { buildCoachContext, taskFor } from "../context/coach";
import { untrusted, type HistoryMessage } from "../context/builder";
import { recordMock, runModel, type AIRuntime } from "../runtime";

export interface CoachInput {
  context: CoachContextKey;
  text: string;
  history: HistoryMessage[];
  user: CoachUserContext;
  /** Plan fingerprint the browser saw when sending */
  basis: string;
}

export interface CoachOutput {
  mode: "openai" | "mock";
  reply: CoachReply;
}

const PURPOSE: Record<ReturnType<typeof taskFor>, AIPurpose> = {
  general: "coach",
  path: "coach",
  milestone: "milestone_coach",
  project_step: "project_coach",
};

/** Turn a suggestion into a link card, only if it points at real content for this user. */
export function suggestionCard(s: CoachTurn["suggestion"], user: CoachUserContext): ActionCard | null {
  if (s.kind === "none" || !s.id) return null;
  const plan = user.plan;
  const pathId = plan.goal?.pathId;
  if (s.kind === "practice_set") {
    const set = pathId ? practiceSetsForPath(pathId).find((x) => x.id === s.id) : undefined;
    if (!set) return null;
    const st = practiceStats(set, plan.practice[set.id]);
    return { kicker: "Practice", title: set.title, meta: `${st.done} of ${st.total} done · ~${set.minutes} min`, cta: st.complete ? "Review" : st.started ? "Resume" : "Start", href: `/practice/${set.id}` };
  }
  if (s.kind === "project") {
    const content = pathId ? projectsForPath(pathId).find((x) => x.id === s.id) : getProject(s.id);
    if (!content) return null;
    const prog = plan.projects[content.id];
    const stats = projectStats(content, prog);
    const next = stats.currentIndex >= 0 ? projectSteps(content, prog)[stats.currentIndex] : undefined;
    const started = !!prog && prog.status !== "recommended" && prog.status !== "queued";
    return {
      kicker: "Project",
      title: content.title,
      meta: started ? `${stats.done} of ${stats.total} steps done` : `${content.duration} · simulated`,
      cta: started ? "Resume" : "Open",
      href: `/projects/${content.id}${started && next ? `#step-${next.def.id}` : ""}`,
    };
  }
  const entry = allMilestones(plan).find((x) => x.milestone.id === s.id);
  if (!entry) return null;
  const status = plan.milestoneStatus[entry.milestone.id] ?? "up_next";
  if (status === "skipped") return null;
  return { kicker: "Milestone", title: entry.milestone.title, meta: `~${entry.milestone.hours} hrs · ${entry.phase.shortTitle}`, cta: "Open", href: entry.milestone.href ?? `/plan/milestones/${entry.milestone.id}` };
}

/** The model's planChange → a PlanAction the existing rules accept, or a reason it can't be. */
export function toPlanAction(c: CoachTurn["planChange"], user: CoachUserContext): { action: PlanAction } | { rejected: string } | null {
  if (c.type === "none") return null;
  let action: PlanAction;
  if (c.type === "setHours") {
    if (c.hours !== 3 && c.hours !== 5 && c.hours !== 8) return { rejected: "invalid_hours" };
    action = { type: "setHours", hours: c.hours };
  } else if (!c.targetId) {
    return { rejected: "missing_target" };
  } else if (c.type === "skipPhase") {
    if (!user.plan.roadmap?.phases.some((p) => p.id === c.targetId)) return { rejected: "unknown_phase" };
    action = { type: "skipPhase", phaseId: c.targetId };
  } else {
    if (!allMilestones(user.plan).some((x) => x.milestone.id === c.targetId)) return { rejected: "unknown_milestone" };
    action = c.type === "skipMilestone" ? { type: "skipMilestone", milestoneId: c.targetId } : { type: "moveMilestoneFirst", milestoneId: c.targetId };
  }
  const preview = previewAction(user.plan, action);
  return preview.ok ? { action } : { rejected: "not_applicable" };
}

/** Validate and shape a model turn into the app's CoachReply. Pure; unit-tested. */
export function validateCoachTurn(turn: CoachTurn, user: CoachUserContext, notes: string[] = []): CoachReply {
  const texts = turn.messages.map((m) => cleanText(m, 1200).trim()).filter(Boolean).slice(0, 3);
  if (!texts.length) throw new AIError("invalid_output", "no messages");
  // Over-long follow-ups are dropped, not cut mid-sentence.
  const chips = Array.from(new Set(turn.followUps.map((f) => cleanText(f, 500).trim()).filter((f) => f && f.length <= 60))).slice(0, 3);

  const card = suggestionCard(turn.suggestion, user);
  if (turn.suggestion.kind !== "none" && !card) notes.push(`suggestion_rejected:${turn.suggestion.kind}`);

  const proposals: PlanAction[] = [];
  const planned = toPlanAction(turn.planChange, user);
  if (planned && "action" in planned) {
    proposals.push(planned.action);
    notes.push(`proposal:${planned.action.type}`);
  } else if (planned && "rejected" in planned) {
    notes.push(`action_rejected:${planned.rejected}`);
    texts.push("I looked at changing your plan that way, but it isn't something I can set up right now: it doesn't fit your current roadmap. Your plan is unchanged.");
  }

  const messages: CoachReply["messages"] = texts.map((text) => ({ text }));
  if (card) messages[messages.length - 1] = { ...messages[messages.length - 1], action: card };
  return { messages, chips: chips.length ? chips : undefined, proposals: proposals.length ? proposals : undefined };
}

export async function coachTurn(rt: AIRuntime, input: CoachInput, signal?: AbortSignal): Promise<CoachOutput> {
  const started = Date.now();
  const purpose = PURPOSE[taskFor(input.context)];

  if (rt.config.mode === "mock") {
    const history: CoachMessage[] = input.history.map((m, i) => ({ id: `h${i}`, role: m.role, text: m.text, at: "" }));
    const reply = await createMockCoach(rt.config.mockDelayMs).reply({ context: input.context, user: input.user, text: input.text, history }, signal);
    recordMock(rt, purpose, started);
    return { mode: "mock", reply };
  }
  if (rt.config.mode !== "openai") throw new AIError("not_configured", rt.config.modeReason);

  // The browser's plan view must match the plan it sent; otherwise the request is inconsistent.
  if (planFingerprint(input.user.plan) !== input.basis) throw new AIError("bad_request", "basis mismatch");

  let ctx;
  try {
    ctx = buildCoachContext({ user: input.user, context: input.context, text: input.text, history: input.history, budget: rt.config.maxContextChars });
  } catch (e) {
    throw new AIError("context", e instanceof Error ? e.message : "context");
  }
  const userText = cleanText(input.text, 2000);
  const notes: string[] = [`task:${ctx.task}`];
  const key = JSON.stringify([input.context, input.basis, userText, input.history.length]);
  const { value } = await rt.inflight.run(key, async () => {
    const res = await runModel(
      rt,
      {
        purpose,
        instructions: `${BASE_POLICY}\n\n${COACH_TASK}`,
        input: `${ctx.text}\n\n## The user's new message\n${untrusted("user_message", userText)}`,
        schema: CoachTurnSchema,
        schemaName: "coach_turn",
        contextChars: ctx.chars,
        truncated: ctx.truncated,
        signal,
      },
      notes,
    );
    return validateCoachTurn(res.data, input.user, notes);
  });
  return { mode: "openai", reply: value };
}
