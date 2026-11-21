/**
 * Onboarding turns ("getting to know you"). The model writes the coach's words, reads the user's
 * answer into profile fields and suggests reply options; code keeps the conversation's shape:
 *  - questions come from the situation's plan, and only ones still open can be asked;
 *  - bubbles are short, options are few and short, "Skip" / "That's enough for now" stay code's;
 *  - extracted facts are cleaned and limited to known values (hours, path ids);
 *  - anything the rules reject falls back to the scripted engine for that turn, so the chat never stalls.
 * Nothing here stores state: the browser applies the returned OnboardingTurn exactly as before.
 */
import type { OnboardingAnswer, OnboardingState, Profile, ProfilePatch, SituationId, SlotId } from "@/domain/types";
import { CAREER_PATHS } from "@/data/paths";
import {
  CLOSING,
  CLOSING_EARLY,
  FINISH_EARLY,
  OPENINGS,
  PLANS,
  SKIP,
  canFinishEarly,
  chipsFor,
  openSlots,
  questionFor,
  respond,
  type EngineContext,
  type OnboardingInput,
  type OnboardingTurn,
} from "@/features/onboarding/engine";
import { CANONICAL_SKILLS, factsFor, parseForSlot } from "@/features/onboarding/parse";
import { applyPatch } from "@/features/onboarding/profile";
import { AIError, asAIError } from "../errors";
import { cleanText } from "../guard";
import { BASE_POLICY, ONBOARDING_TASK } from "../policy";
import { OnboardingTurnSchema, type OnboardingTurnOutput } from "../schemas";
import { bullets, historyText, untrusted, type HistoryMessage } from "../context/builder";
import { recordMock, runModel, type AIRuntime } from "../runtime";

export interface OnboardingRequest {
  situation: SituationId;
  input: OnboardingInput;
  currentSlot: SlotId | null;
  clarified: SlotId[];
  answers: { slot: SlotId; text: string; skipped: boolean; carried?: boolean }[];
  profile: Profile;
  skills: string[];
  history: HistoryMessage[];
}

export interface OnboardingOutput {
  /** "fallback": the AI reply failed or broke the rules, so the scripted engine answered this turn */
  mode: "openai" | "mock" | "fallback";
  turn: OnboardingTurn;
}

/** Limits that keep replies chat-sized. */
export const LIMITS = { bubbles: 2, bubbleChars: 220, options: 4, optionChars: 40, fieldChars: 120, listItems: 6 } as const;

const SLOT_MEANING: Record<SlotId, string> = {
  role: "their current job title (patch.role)",
  experience: "how long they've been working / in this role (patch.yearsExperience)",
  industry: "their company's industry (patch.industry)",
  dayToDay: "what a typical day looks like, where their time goes (patch.dayToDay)",
  skills: "tools and skills they use most (patch.skills)",
  enjoys: "what they enjoy about their work (patch.enjoys)",
  frustrations: "what's frustrating or making them want to move (patch.blockers)",
  aspirations: "what they'd ideally like to be doing (patch.wants)",
  directions: "career directions they're curious about or aiming for (patch.interests, patch.targetPathIds)",
  learningStyle: "how they like to learn (patch.learningStyle)",
  hours: "hours a week they can give this (patch.hours: 3, 5 or 8)",
};

const SITUATION: Record<SituationId, string> = {
  new: "new to working; figuring out a first job",
  stuck: "feeling stuck; work isn't helping them grow",
  explore: "exploring career options",
  goal: "knows the role they want to become",
  switch: "preparing for a job switch",
  talk: "came to talk, now opted in to a quick snapshot",
};

const PATH_IDS = CAREER_PATHS.map((p) => p.id);

export function toEngine(req: OnboardingRequest): { state: OnboardingState; ctx: EngineContext } {
  const answers: OnboardingAnswer[] = req.answers.map((a, i) => ({ id: `a${i}`, slot: a.slot, text: a.text, patch: {}, facts: [], skipped: a.skipped, carried: a.carried, messageIndex: -1 }));
  const state: OnboardingState = { status: "in_progress", situation: req.situation, messages: [], answers, currentSlot: req.currentSlot, chips: [], clarified: req.clarified, base: null };
  return { state, ctx: { situation: req.situation, profile: req.profile, skills: req.skills, answers } };
}

/* ---------------- Context ---------------- */

function profileLines(p: Profile, skills: string[]): string {
  const lines = [
    p.role && `Role: ${p.role}`,
    p.yearsExperience && `Experience: ${p.yearsExperience}`,
    p.industry && `Industry: ${p.industry}`,
    p.dayToDay && `Day to day: ${p.dayToDay}`,
    skills.length && `Skills: ${skills.join(", ")}`,
    p.enjoys.length && `Enjoys: ${p.enjoys.join("; ")}`,
    p.blockers.length && `Frustrations: ${p.blockers.join("; ")}`,
    p.wants.length && `Wants: ${p.wants.join("; ")}`,
    p.interests.length && `Curious about: ${p.interests.join("; ")}`,
    p.learningStyle && `Learns by: ${p.learningStyle}`,
  ].filter(Boolean) as string[];
  return lines.length ? lines.join("\n") : "Nothing yet.";
}

export function buildOnboardingContext(req: OnboardingRequest, ctx: EngineContext): string {
  const open = openSlots(ctx).filter((s) => s !== req.currentSlot);
  const current = req.input.kind === "start" ? null : req.currentSlot;
  const ask = req.input.kind === "start" ? openSlots(ctx) : open;
  const event =
    req.input.kind === "start"
      ? "The conversation is starting. Welcome them briefly (their situation), then ask the first open question."
      : req.input.kind === "skip"
        ? `The user tapped "${SKIP}" on the current question. Acknowledge lightly ("No problem, we can come back to that.") and ask the next open question. kind "answer", empty patch.`
        : `The user replied:\n${untrusted("user_message", cleanText(req.input.text ?? "", 2000))}`;

  const sections = [
    `## Their situation\n${SITUATION[req.situation]}. Opening used by the scripted version, for tone: "${OPENINGS[req.situation]}"`,
    `## The question plan for this situation (slot ids, in order)\n${bullets(PLANS[req.situation].map((s) => `${s}: ${SLOT_MEANING[s]}`))}`,
    `## What they've told us so far\n${untrusted("profile", profileLines(req.profile, req.skills))}`,
    current
      ? `## Current question\nSlot: ${current} — ${SLOT_MEANING[current]}\nAlready asked to clarify: ${req.clarified.includes(current) ? "yes" : "no"}`
      : "## Current question\nNone yet.",
    `## Questions still open (choose nextSlot from these)\n${ask.length ? ask.join(", ") : "none: this is the last one; set nextSlot null and close"}`,
    `## Example options per question (adapt them to the user; same style and length)\n${bullets(ask.slice(0, 3).map((s) => `${s}: ${chipsFor(s, ctx).join(" | ")}`))}`,
    `## Canonical values\nCareer path ids: ${CAREER_PATHS.map((p) => `${p.id} (${p.name})`).join(", ")}\nSkill names: ${CANONICAL_SKILLS.join(", ")}\nHours: 3, 5 or 8`,
    req.history.length ? `## Conversation so far\n${historyText(req.history.slice(-12), { recent: 12, maxChars: 300 })}` : "",
    `## What just happened\n${event}`,
  ];
  return sections.filter(Boolean).join("\n\n");
}

/* ---------------- Validation ---------------- */

const short = (t: string | null | undefined, max: number = LIMITS.fieldChars) => {
  const c = cleanText(t ?? "", max * 2).replace(/\s+/g, " ").trim();
  return c && c.length <= max ? c : undefined;
};
const list = (xs: string[], max: number = LIMITS.fieldChars) => Array.from(new Set(xs.map((x) => short(x, max)).filter((x): x is string => !!x))).slice(0, LIMITS.listItems);

/** The model's patch → a ProfilePatch with only clean, known values. */
export function cleanPatch(p: OnboardingTurnOutput["patch"]): ProfilePatch {
  const out: ProfilePatch = {};
  const role = short(p.role, 60);
  if (role) out.role = role;
  const exp = short(p.yearsExperience, 40);
  if (exp) out.yearsExperience = exp;
  const industry = short(p.industry, 60);
  if (industry) out.industry = industry;
  const day = short(p.dayToDay);
  if (day) out.dayToDay = day;
  const style = short(p.learningStyle, 60);
  if (style) out.learningStyle = style;
  for (const k of ["skills", "enjoys", "blockers", "wants", "interests"] as const) {
    const v = list(p[k], k === "skills" ? 40 : LIMITS.fieldChars);
    if (v.length) out[k] = v;
  }
  const ids = p.targetPathIds.filter((id) => PATH_IDS.includes(id));
  if (ids.length) out.targetPathIds = Array.from(new Set(ids));
  if (p.hours === 3 || p.hours === 5 || p.hours === 8) out.hours = p.hours;
  return out;
}

/** Does the patch actually answer this slot? */
function covers(slot: SlotId, p: ProfilePatch): boolean {
  switch (slot) {
    case "role": return !!p.role;
    case "experience": return !!p.yearsExperience;
    case "industry": return !!p.industry;
    case "dayToDay": return !!p.dayToDay;
    case "skills": return !!p.skills?.length;
    case "enjoys": return !!p.enjoys?.length;
    case "frustrations": return !!p.blockers?.length;
    case "aspirations": return !!p.wants?.length;
    case "directions": return !!(p.interests?.length || p.targetPathIds?.length);
    case "learningStyle": return !!p.learningStyle;
    case "hours": return !!p.hours;
  }
}

function bubbles(out: OnboardingTurnOutput): string[] {
  const texts = out.messages.map((m) => cleanText(m, 1000).replace(/\s+/g, " ").trim()).filter(Boolean);
  if (!texts.length) throw new AIError("invalid_output", "no messages");
  // Over-long replies are rejected rather than cut mid-sentence: the chat must stay chat-sized.
  if (texts.length > LIMITS.bubbles + 1 || texts.some((t) => t.length > LIMITS.bubbleChars)) throw new AIError("invalid_output", "too long");
  return texts.slice(-LIMITS.bubbles);
}

function options(out: OnboardingTurnOutput, slot: SlotId, ctx: EngineContext): string[] {
  const reserved = new Set([SKIP, FINISH_EARLY].map((x) => x.toLowerCase()));
  const picked = Array.from(new Set(out.options.map((o) => cleanText(o, 200).replace(/\s+/g, " ").trim().replace(/[.!]$/, ""))))
    .filter((o) => o && o.length <= LIMITS.optionChars && !reserved.has(o.toLowerCase()) && !/^skip\b/i.test(o))
    .slice(0, LIMITS.options);
  const chips = picked.length >= 2 ? picked : chipsFor(slot, ctx);
  return [...chips, ...(canFinishEarly(ctx, slot) ? [FINISH_EARLY] : [])];
}

/**
 * Shape a model reply into the OnboardingTurn the chat already understands, or throw
 * `invalid_output` so the caller can use the scripted engine for this turn. Pure; unit-tested.
 */
export function validateOnboardingTurn(out: OnboardingTurnOutput, req: OnboardingRequest, notes: string[] = []): OnboardingTurn {
  const { ctx } = toEngine(req);
  const kind = req.input.kind;
  const texts = bubbles(out);

  // Start: just the first question.
  if (kind === "start") {
    const open = openSlots(ctx);
    if (!open.length) return { messages: [OPENINGS[req.situation], CLOSING], nextSlot: null, chips: [], done: true };
    if (!out.nextSlot || !open.includes(out.nextSlot)) throw new AIError("invalid_output", `start slot ${out.nextSlot}`);
    return { messages: texts, nextSlot: out.nextSlot, chips: options(out, out.nextSlot, ctx), done: false };
  }

  const slot = req.currentSlot;
  if (!slot) return { messages: [], nextSlot: null, chips: [], done: true };
  const text = cleanText(req.input.text ?? "", 2000).trim();

  // The user asked their own question: answer it, stay on the same question.
  if (kind === "answer" && out.kind === "question") {
    notes.push("user_question");
    return { messages: texts, nextSlot: slot, chips: options(out, slot, ctx), done: false };
  }

  // Not usable as an answer: clarify once, then move on.
  const unclear = kind === "answer" && out.kind === "unclear";
  if (unclear && !req.clarified.includes(slot)) {
    notes.push(`clarify:${slot}`);
    return { messages: texts, nextSlot: slot, chips: options(out, slot, ctx), done: false, clarified: slot };
  }

  let patch: ProfilePatch = {};
  let skipped = kind === "skip" || unclear;
  if (!skipped) {
    patch = cleanPatch(out.patch);
    if (!covers(slot, patch)) {
      // The answer was usable but the model didn't file it under this question: keep the user's own words.
      const own = parseForSlot(slot, text);
      if (!own) {
        if (slot === "hours") throw new AIError("invalid_output", "hours without a number");
        skipped = true;
      } else patch = { ...patch, ...own };
    }
  }
  if (skipped) patch = {};

  const after: EngineContext = {
    ...ctx,
    profile: applyPatch(ctx.profile, patch),
    skills: Array.from(new Set([...ctx.skills, ...(patch.skills ?? [])])),
    answers: [...ctx.answers, { id: "pending", slot, text, patch, facts: [], skipped, messageIndex: -1 }],
  };
  const answer = { slot, text: kind === "skip" ? SKIP : text, patch, facts: skipped ? [] : factsFor(patch), skipped };
  const open = openSlots(after);

  if (!open.length) {
    // Nothing left to ask: keep the model's acknowledgement if it gave one, then the standard closing.
    const ack = out.nextSlot === null && texts.length > 1 ? texts.slice(0, -1) : [];
    return { messages: [...ack, out.nextSlot === null ? texts[texts.length - 1] : CLOSING], answer, nextSlot: null, chips: [], done: true };
  }
  if (!out.nextSlot || !open.includes(out.nextSlot)) throw new AIError("invalid_output", `next slot ${out.nextSlot}`);
  return { messages: texts, answer, nextSlot: out.nextSlot, chips: options(out, out.nextSlot, after), done: false };
}

/* ---------------- The turn ---------------- */

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new AIError("aborted"));
    });
  });

export async function onboardingTurn(rt: AIRuntime, req: OnboardingRequest, signal?: AbortSignal): Promise<OnboardingOutput> {
  const started = Date.now();
  const { state, ctx } = toEngine(req);

  // "That's enough for now" needs no model: the closing line is fixed.
  if (req.input.kind === "finish") return { mode: rt.config.mode === "openai" ? "openai" : "mock", turn: { messages: [CLOSING_EARLY], nextSlot: null, chips: [], done: true } };

  // Demo mode, or no key: the scripted engine (onboarding never blocks on AI).
  if (rt.config.mode !== "openai") {
    if (req.input.kind !== "start") await wait(rt.config.mockDelayMs, signal);
    recordMock(rt, "onboarding", started);
    return { mode: "mock", turn: respond(state, req.profile, req.skills, req.input) };
  }

  const notes: string[] = [`input:${req.input.kind}`];
  const input = buildOnboardingContext(req, ctx);
  try {
    const key = JSON.stringify(["onboarding", req.situation, req.currentSlot, req.input, req.answers.length, req.history.length]);
    const { value } = await rt.inflight.run(key, async () => {
      const res = await runModel(
        rt,
        { purpose: "onboarding", instructions: `${BASE_POLICY}\n\n${ONBOARDING_TASK}`, input, schema: OnboardingTurnSchema, schemaName: "onboarding_turn", contextChars: input.length, truncated: [], signal },
        notes,
      );
      return validateOnboardingTurn(res.data, req, notes);
    });
    return { mode: "openai", turn: value };
  } catch (e) {
    const err = asAIError(e);
    if (err.kind === "aborted") throw err;
    console.warn(`[careerai-ai] onboarding fallback: ${err.kind}${err.detail ? `: ${err.detail}` : ""}`);
    return { mode: "fallback", turn: respond(state, req.profile, req.skills, req.input) };
  }
}

export { questionFor };
