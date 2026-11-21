/**
 * Mock onboarding coach: a small slot-filling conversation that adapts to the user's
 * situation and to what they've already said. Pure functions; the store calls it through
 * OnboardingService so a live model can replace it without UI changes.
 */
import type { OnboardingAnswer, OnboardingState, Profile, ProfilePatch, SituationId, SlotId } from "@/domain/types";
import { getPath } from "@/data/paths";
import { extractConfident, extractSkills, extractWants, factsFor, parseForSlot } from "./parse";
import { applyPatch } from "./profile";

export interface OnboardingInput {
  kind: "start" | "answer" | "skip" | "finish";
  text?: string;
}

export interface OnboardingTurn {
  /** Coach messages to append (after the user's message, if any) */
  messages: string[];
  /** The user's answer, if this input answered the current question */
  answer?: Omit<OnboardingAnswer, "id" | "messageIndex">;
  nextSlot: SlotId | null;
  chips: string[];
  done: boolean;
  /** The current slot was asked to clarify (unusable answer) */
  clarified?: SlotId;
}

export interface EngineContext {
  situation: SituationId;
  profile: Profile;
  /** Names of skills the user has reported so far */
  skills: string[];
  answers: OnboardingAnswer[];
}

/* ---------------- Plans ---------------- */

export const PLANS: Record<SituationId, SlotId[]> = {
  new: ["role", "experience", "dayToDay", "enjoys", "frustrations", "aspirations", "learningStyle", "hours"],
  stuck: ["role", "experience", "dayToDay", "frustrations", "aspirations", "directions", "hours"],
  explore: ["role", "experience", "skills", "enjoys", "aspirations", "directions", "learningStyle", "hours"],
  goal: ["directions", "role", "experience", "skills", "learningStyle", "hours"],
  switch: ["role", "experience", "industry", "frustrations", "directions", "skills", "hours"],
  // "I just want to talk" users who later opt in to building a snapshot.
  talk: ["role", "experience", "dayToDay", "aspirations", "directions", "hours"],
};

const INTRO = "Hi, I'm your CareerAI coach.";

export const OPENINGS: Record<SituationId, string> = {
  new: `${INTRO} You said you're new to working, so we'll start with your role and what good looks like there. No forms, just a conversation. Skip anything you like.`,
  stuck: `${INTRO} You said you're feeling stuck, so let's start there. No forms, just a conversation. Skip anything you like.`,
  explore: `${INTRO} You're exploring your options, so we'll look at your strengths first, then the directions that could suit you. Skip anything you like.`,
  goal: `${INTRO} You already know what you want to become. Tell me the role, and I'll help you work out how to get there. Skip anything you like.`,
  switch: `${INTRO} You're getting ready for a job switch, so we'll start with where you are and what you're aiming for. Skip anything you like.`,
  talk: "Happy to build your career snapshot. A few quick questions, one at a time. Skip anything you like.",
};

/* ---------------- Questions & suggestions ---------------- */

interface ChipDef {
  label: string;
  patch: ProfilePatch;
}

const lc = (s: string) => s.toLowerCase();
const isDataRole = (role: string) => /analy|data|\bbi\b|report/i.test(role);

function question(slot: SlotId, ctx: EngineContext): string {
  const { situation: s, profile: p } = ctx;
  switch (slot) {
    case "role":
      if (s === "new") return "Let's start with your first job. What's your role?";
      if (s === "goal") return "And what do you do today?";
      return "Let's start with your current work. What do you do?";
    case "experience":
      if (s === "new") return "How long have you been in this job?";
      return p.role ? `How long have you been working as ${article(p.role)} ${p.role}?` : "How long have you been working?";
    case "industry":
      return "What industry is your company in? It changes which moves are easiest.";
    case "dayToDay":
      return "What does a typical day look like for you? Where does most of your time actually go?";
    case "skills":
      return "Which tools or skills do you use most in your work?";
    case "enjoys":
      return "What parts of your work do you enjoy most, even a little?";
    case "frustrations":
      if (s === "stuck") return "What's making you feel stuck right now?";
      if (s === "switch") return "What's making you want to move?";
      if (s === "new") return "What's been hardest about starting out?";
      return "What frustrates you most about your work right now?";
    case "aspirations":
      if (s === "new") return "What would you like to be able to do a year from now?";
      return "What would you ideally want to be doing?";
    case "directions":
      if (s === "goal") return "What role are you aiming for?";
      if (s === "switch") return "What kind of role are you aiming for next?";
      return "Are there any directions you're curious about?";
    case "learningStyle":
      return "How do you like to learn new things?";
    case "hours":
      return "One practical question, so any plan stays realistic: how much time could you give this each week?";
  }
}

function chipDefs(slot: SlotId, ctx: EngineContext): ChipDef[] {
  const { situation: s, profile: p } = ctx;
  const data = isDataRole(p.role);
  const sk = (label: string, skills: string[]): ChipDef => ({ label, patch: { skills } });
  switch (slot) {
    case "role":
      return ["Data Analyst", "Business Analyst", "Operations Associate", "Marketing Executive", "Software Engineer"].map((r) => ({ label: r, patch: { role: r } }));
    case "experience":
      return ["Less than a year", "1–2 years", "About 2 years", "3+ years"].map((e) => ({ label: e, patch: { yearsExperience: e } }));
    case "industry":
      return ["E-commerce", "Fintech", "SaaS", "Consulting"].map((i) => ({ label: i, patch: { industry: i } }));
    case "dayToDay":
      return data
        ? [
            { label: "Mostly reporting, data cleaning and manual work", patch: { dayToDay: "Mostly reporting, data cleaning and manual work", skills: ["Reporting", "Data cleaning"] } },
            { label: "A mix of reporting and real analysis", patch: { dayToDay: "A mix of reporting and real analysis", skills: ["Reporting"] } },
            { label: "Mostly ad-hoc requests from other teams", patch: { dayToDay: "Mostly ad-hoc requests from other teams" } },
          ]
        : [
            { label: "Mostly meetings and coordination", patch: { dayToDay: "Mostly meetings and coordination" } },
            { label: "Hands-on work with tools and data", patch: { dayToDay: "Hands-on work with tools and data" } },
            { label: "A lot of repetitive tasks", patch: { dayToDay: "A lot of repetitive tasks" } },
          ];
    case "skills":
      return data
        ? [sk("Excel and SQL", ["Excel", "SQL fundamentals"]), sk("Excel, SQL and Python", ["Excel", "SQL fundamentals", "Python"]), sk("Mostly Excel and dashboards", ["Excel", "Dashboards"])]
        : [sk("Excel and presentations", ["Excel", "Presentations"]), sk("Some SQL or Python", ["SQL fundamentals", "Python"]), sk("Communication and planning", ["Stakeholder communication", "Project management"])];
    case "enjoys":
      return ["Solving problems with data", "Explaining findings to people", "Building or automating things", "Improving how things work"].map((e) => ({ label: e, patch: { enjoys: [e] } }));
    case "frustrations": {
      const opts =
        s === "switch"
          ? ["I want a bigger role", "I want better pay", "I want a better team or company", "I want a different kind of work"]
          : s === "new"
            ? ["I'm not sure what good looks like", "Not enough guidance", "Too much repetitive work"]
            : ["I'm not learning anything new", "Too much repetitive work", "No clear path to grow", "My pay isn't keeping up"];
      return opts.map((o) => ({ label: o, patch: { blockers: [o] } }));
    }
    case "aspirations": {
      if (s === "new")
        return [
          { label: "Get really good at my current role", patch: { wants: ["Get really good at my current role"] } },
          { label: "Grow into a bigger role", patch: { wants: ["A clear path to a better role"] } },
          { label: "Figure out what I enjoy", patch: { wants: ["Figure out what I enjoy"] } },
        ];
      return [
        { label: "A better role", patch: { wants: ["A clear path to a better role"] } },
        { label: "Earn more", patch: { wants: ["Higher earning potential"] } },
        { label: "More meaningful work", patch: { wants: ["More meaningful analytical work"] } },
        { label: "Learn deeper skills", patch: { wants: ["Better growth"] } },
      ];
    }
    case "directions": {
      const base: ChipDef[] = [
        { label: "Product analytics", patch: { interests: ["Product analytics"], targetPathIds: ["product-analyst"] } },
        { label: "Data science", patch: { interests: ["Data science"], targetPathIds: ["data-scientist"] } },
        { label: "Business analysis", patch: { interests: ["Business analysis"], targetPathIds: ["business-analyst"] } },
      ];
      return s === "goal" ? base : [...base, { label: "Not sure yet", patch: { interests: ["Open to ideas"] } }];
    }
    case "learningStyle":
      return ["By doing projects", "Short videos", "Reading guides", "Talking it through"].map((l) => ({ label: l, patch: { learningStyle: l } }));
    case "hours":
      return [
        { label: "2–3 hours", patch: { hours: 3 } },
        { label: "About 5 hours", patch: { hours: 5 } },
        { label: "8+ hours", patch: { hours: 8 } },
      ];
  }
}

export function chipsFor(slot: SlotId, ctx: EngineContext): string[] {
  return chipDefs(slot, ctx).map((c) => c.label);
}

/* ---------------- Slot bookkeeping ---------------- */

function isFilled(slot: SlotId, ctx: EngineContext): boolean {
  const p = ctx.profile;
  if (ctx.answers.some((a) => a.slot === slot)) return true; // answered or skipped
  switch (slot) {
    case "role": return !!p.role;
    case "experience": return !!p.yearsExperience;
    case "industry": return !!p.industry;
    case "dayToDay": return !!p.dayToDay;
    case "skills": return ctx.skills.length > 0;
    case "enjoys": return p.enjoys.length > 0;
    case "frustrations": return p.blockers.length > 0;
    case "aspirations": return p.wants.length > 0;
    case "directions": return p.interests.length > 0 || p.targetPathIds.length > 0;
    case "learningStyle": return !!p.learningStyle;
    case "hours": return false; // only an explicit answer counts (handled above)
  }
}

export function nextSlotFor(ctx: EngineContext): SlotId | null {
  return PLANS[ctx.situation].find((s) => !isFilled(s, ctx)) ?? null;
}

/** Every question in this situation's plan that hasn't been answered, skipped or already known, in order. */
export function openSlots(ctx: EngineContext): SlotId[] {
  return PLANS[ctx.situation].filter((s) => !isFilled(s, ctx));
}

/** Offer "That's enough for now" once the coach knows the essentials. */
export function canFinishEarly(ctx: EngineContext, next: SlotId | null): boolean {
  const answered = ctx.answers.filter((a) => !a.skipped).length;
  return next !== null && answered >= 3 && !!ctx.profile.role;
}

export const FINISH_EARLY = "That's enough for now";
export const SKIP = "Skip this one";

/* ---------------- Acknowledgements ---------------- */

const article = (w: string) => (/^[aeiou]/i.test(w) ? "an" : "a");

function yearsNumber(exp: string): number | null {
  const m = exp.match(/(\d+(?:\.\d+)?)/);
  if (!m) return /about 2/i.test(exp) ? 2 : null;
  return /month/i.test(exp) ? Number(m[1]) / 12 : Number(m[1]);
}

function acknowledge(slot: SlotId, patch: ProfilePatch, ctx: EngineContext): string[] {
  const p = ctx.profile; // already includes this patch
  switch (slot) {
    case "dayToDay":
      return /report|clean|manual|repetit|ad-hoc/i.test(patch.dayToDay ?? "")
        ? ["That's a lot of groundwork. It's useful experience, even if it doesn't always feel like it."]
        : ["That helps me picture it."];
    case "frustrations": {
      if (ctx.situation === "switch") return ["That's a good reason to look around."];
      if (ctx.situation === "new") return ["That's really common in a first job. Most people feel it."];
      const out = ["That sounds frustrating, especially when you want to keep growing."];
      const y = yearsNumber(p.yearsExperience);
      if (y !== null && y >= 1.5 && y <= 3.5)
        out.push("For what it's worth, a lot of people hit this around the two-year mark. It usually means you're ready for more, not that you're behind.");
      return out;
    }
    case "aspirations":
      return (patch.wants ?? []).includes("Higher earning potential")
        ? ["Wanting to earn more is a completely fair goal. Let's make sure the direction supports it."]
        : ["That gives us a good direction."];
    case "directions": {
      const named = (patch.targetPathIds ?? []).map((id) => getPath(id)?.name).filter(Boolean) as string[];
      if (named.length) return [`${named.join(" and ")} ${named.length > 1 ? "are" : "is"} worth looking at properly. I'll include ${named.length > 1 ? "them" : "it"} when we explore paths.`];
      if ((patch.interests ?? []).includes("Open to ideas")) return ["That's fine. We'll look at a few options together."];
      return ["Good to know. I'll keep that in mind."];
    }
    case "skills":
      return ["Noted. Those will matter when we look at which paths fit."];
    case "enjoys":
      return ["That's useful. What you enjoy matters as much as what you're good at."];
    case "learningStyle":
      return ["Good to know. I'll lean on that when I suggest resources."];
    case "hours": {
      const pace = `I'll plan around ${patch.hours === 3 ? "2–3" : patch.hours === 8 ? "8 or more" : "about 5"} hours a week.`;
      return patch.hours === 3
        ? [`${pace} That's enough for steady progress, and we'll keep the plan light.`]
        : patch.hours === 8
          ? [`${pace} That's a strong commitment, so we'll make sure it stays sustainable.`]
          : [`Got it. ${pace} That's enough to make real progress without burning out.`];
    }
    default:
      return [];
  }
}

/* ---------------- Interruptions ---------------- */

const QUESTION_START = /^(what|why|how|can|could|do|does|is|are|will|would|should|when|where|who|which)\b/i;

export function isUserQuestion(text: string): boolean {
  const t = text.trim();
  return /\?\s*$/.test(t) && t.split(/\s+/).length >= 3 && QUESTION_START.test(t);
}

function answerQuestion(text: string, remaining: number): string {
  const t = lc(text);
  if (/why.*(ask|need|want|know)|what.*(for|use)/.test(t))
    return "So the plan fits your real situation rather than a generic one. You can skip anything you'd rather not share.";
  if (/how long|how many|how much longer/.test(t))
    return `Not long. ${remaining <= 1 ? "Just one more question." : `About ${remaining} more questions at most.`} You can stop and see your snapshot any time.`;
  if (/privat|my data|who (can )?see|share|store/.test(t))
    return "What you tell me stays in your profile and is only used to tailor your coaching. You can edit or clear it any time.";
  for (const id of ["product-analyst", "business-analyst", "data-scientist"]) {
    const path = getPath(id)!;
    if (t.includes(lc(path.name)) || t.includes(lc(path.name).replace("ist", "ics").replace("analyst", "analytics")))
      return `${path.name}s ${lc(path.summary.charAt(0)) + path.summary.slice(1)} We'll look at it properly once I know a bit more about you.`;
  }
  if (/(can|will|could) you|what (can|do) you/.test(t))
    return "I can help you work out where you are, explore directions, build a plan and practise. We're starting with the first part.";
  return "Good question. I'll come back to that properly once I know a bit more about you, so my answer actually fits.";
}

/* ---------------- The turn function ---------------- */

export const CLOSING = "I've pulled together what I understand so far. Have a look and correct anything I got wrong.";
export const CLOSING_EARLY = "Sure. I've got enough to start. Here's what I understand so far; correct anything I got wrong.";

export function withChips(ctx: EngineContext, slot: SlotId | null): string[] {
  if (!slot) return [];
  return [...chipsFor(slot, ctx), ...(canFinishEarly(ctx, slot) ? [FINISH_EARLY] : [])];
}

export function respond(state: OnboardingState, profile: Profile, skills: string[], input: OnboardingInput): OnboardingTurn {
  const situation = state.situation ?? "explore";
  const ctx: EngineContext = { situation, profile, skills, answers: state.answers };

  if (input.kind === "start") {
    const next = nextSlotFor(ctx);
    const known = state.answers.some((a) => !a.skipped) || !!profile.role;
    const lead = known && next ? ["I remember what you've already told me, so I'll skip those questions."] : [];
    if (!next) return { messages: [OPENINGS[situation], ...lead, CLOSING], nextSlot: null, chips: [], done: true };
    return { messages: [OPENINGS[situation], ...lead, question(next, ctx)], nextSlot: next, chips: withChips(ctx, next), done: false };
  }

  const slot = state.currentSlot;
  if (!slot) return { messages: [], nextSlot: null, chips: [], done: true };

  if (input.kind === "finish") {
    return { messages: [CLOSING_EARLY], nextSlot: null, chips: [], done: true };
  }

  const text = (input.text ?? "").trim();

  // The user asked their own question: answer it, then return to the current question.
  if (input.kind === "answer" && isUserQuestion(text)) {
    const remaining = PLANS[situation].filter((s) => !isFilled(s, ctx)).length;
    return {
      messages: [answerQuestion(text, remaining), `Back to you: ${lcFirst(question(slot, ctx))}`],
      nextSlot: slot,
      chips: withChips(ctx, slot),
      done: false,
    };
  }

  let patch: ProfilePatch = {};
  let skipped = input.kind === "skip";
  const pre: string[] = [];

  if (!skipped) {
    const chip = chipDefs(slot, ctx).find((c) => c.label === text);
    const parsed = chip ? chip.patch : parseForSlot(slot, text);
    if (!parsed) {
      if (!state.clarified.includes(slot)) {
        return {
          messages: ["Roughly how many hours a week? An estimate is fine."],
          nextSlot: slot,
          chips: withChips(ctx, slot),
          done: false,
          clarified: slot,
        };
      }
      skipped = true;
      pre.push("No problem, we can work that out later.");
    } else {
      // Also keep anything else they clearly mentioned, so we don't ask for it again.
      const extra = chip ? {} : extractConfident(text);
      patch = mergePatch(extra, parsed);
      if (!chip && slot !== "aspirations" && slot !== "frustrations") {
        const wants = extractWants(text);
        if (wants.length && slot !== "directions") patch.wants = [...(patch.wants ?? []), ...wants];
      }
      if (!chip && slot !== "skills" && slot !== "dayToDay") {
        const s = extractSkills(text);
        if (s.length) patch.skills = Array.from(new Set([...(patch.skills ?? []), ...s]));
      }
    }
  } else {
    pre.push("No problem, we can come back to that whenever you like.");
  }

  const after: EngineContext = {
    situation,
    profile: applyPatch(profile, patch),
    skills: Array.from(new Set([...skills, ...(patch.skills ?? [])])),
    answers: [...state.answers, { id: "pending", slot, text, patch, facts: [], skipped, messageIndex: -1 }],
  };
  const ack = skipped ? [] : acknowledge(slot, patch, after);
  const next = nextSlotFor(after);
  const answer = { slot, text: skipped && input.kind === "skip" ? SKIP : text, patch, facts: skipped ? [] : factsFor(patch), skipped };

  if (!next) {
    return { messages: [...pre, ...ack, CLOSING], answer, nextSlot: null, chips: [], done: true };
  }
  return { messages: [...pre, ...ack, question(next, after)], answer, nextSlot: next, chips: withChips(after, next), done: false };
}

function mergePatch(a: ProfilePatch, b: ProfilePatch): ProfilePatch {
  const out: ProfilePatch = { ...a, ...b };
  for (const k of ["skills", "enjoys", "blockers", "wants", "interests", "targetPathIds"] as const) {
    const merged = Array.from(new Set([...(a[k] ?? []), ...(b[k] ?? [])]));
    if (merged.length) out[k] = merged;
  }
  return out;
}

const lcFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export { question as questionFor };
