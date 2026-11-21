/**
 * Mock coach scripts for the first-run journey: home (for "just talk" and right after the
 * roadmap), snapshot, path:*, more:*, goal and roadmap. Replies use only what the user told us.
 */
import type { ActionCard } from "@/domain/types";
import { getMorePath, getPath } from "@/data/paths";
import { personalizePath } from "@/features/exploration/personalize";
import { generateRoadmap, roadmapWeeks } from "@/features/roadmap/generate";
import type { CoachReply, CoachScript, CoachUserContext } from "../types";
import { HOME_PLAN_DEFAULTS, homePlanResponses, interpretHomePlan } from "./plan";

const say = (...texts: string[]): CoachReply => ({ messages: texts.map((text) => ({ text })) });
const withAction = (reply: CoachReply, action: ActionCard): CoachReply => {
  const msgs = [...reply.messages];
  msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], action };
  return { ...reply, messages: msgs };
};
const lc = (s: string) => s.toLowerCase();

const SNAPSHOT_CARD: ActionCard = {
  kicker: "Career snapshot",
  title: "Build my career snapshot",
  meta: "About 3 minutes · skip anything",
  cta: "Start",
  href: "/start/chat",
};

function personal(user: CoachUserContext, pathId: string | null) {
  const path = pathId ? getPath(pathId) : undefined;
  return path ? personalizePath(path, user.profile, user.skills, user.hours) : null;
}

/* ---------------- Home ---------------- */

const hasPlan = (user: CoachUserContext) => !!user.goalPathId && !!user.plan.roadmap;

const home: CoachScript = {
  matches: (c) => c === "home",
  defaults: (user) => (hasPlan(user) ? HOME_PLAN_DEFAULTS : ["I feel stuck at work", "I'm not sure what I want", "Build my career snapshot"]),
  responses: (user) => ({
    "I feel stuck at work": {
      ...say("That's a heavy feeling, especially when you're putting in effort.", "Do you want to talk it through, or think about what could change? Either is completely fine."),
      chips: ["I just need to vent", "Help me think it through"],
    },
    "I just need to vent": { ...say("I'm here and I'm listening. What happened?"), chips: [] },
    "Help me think it through": {
      ...say(
        "Let's start small. What's one part of your week you'd happily never do again, and one part you'd want more of?",
        hasPlan(user)
          ? "Your answer will help me tune your plan."
          : "Your answer tells us a lot about direction. When you're ready, I can turn this into a proper career snapshot.",
      ),
      chips: hasPlan(user) ? [] : ["Build my career snapshot"],
    },
    "I'm not sure what I want": withAction(
      say("That's more common than you'd think, and it's a fine place to start.", "A short conversation usually surfaces a direction. Want to build your career snapshot? It takes about three minutes."),
      SNAPSHOT_CARD,
    ),
    "Build my career snapshot": withAction(say("Happy to. A few quick questions, one at a time, and you can skip anything."), SNAPSHOT_CARD),
    "Look at my options": withAction(say("Let's do it. A few quick questions first so the options fit you."), SNAPSHOT_CARD),
    "Keep talking": { ...say("Go on, I'm here."), chips: [] },
    ...(hasPlan(user) ? homePlanResponses(user) : {}),
  }),
  interpret: (text, user) => (hasPlan(user) ? interpretHomePlan(text) : null),
  fallback: (user) =>
    hasPlan(user)
      ? {
          ...say("Thanks for telling me. Is this about your plan, your learning, or something at work? I want to help with the right thing."),
          chips: ["What should I work on today?", "Can we revise my roadmap?", "I feel stuck at work"],
        }
      : { ...say("Thanks for sharing that. I'm listening.", "Do you want to keep talking it through, or would it help to look at your options?"), chips: ["Keep talking", "Look at my options"] },
};

/* ---------------- Snapshot ---------------- */

const snapshot: CoachScript = {
  matches: (c) => c === "snapshot",
  defaults: (user) =>
    user.profile.situation === "new"
      ? ["Am I doing okay for a first job?", "Why do you think my skills transfer?", "What should I focus on?"]
      : ["Is it bad that I feel behind?", "Why do you think my skills transfer?", "I'm not sure I want to leave my company"],
  responses: (user) => {
    const reported = user.skills.filter((s) => s.status === "reported").map((s) => s.name);
    const years = user.profile.yearsExperience;
    return {
      "Is it bad that I feel behind?": say(
        `No. ${years ? `${years} in` : "At this stage"}, most people are still working out what they're good at. You're not behind; you're noticing earlier than most that you want more. That's useful.`,
      ),
      "Why do you think my skills transfer?": reported.length
        ? say(`${reported.slice(0, 3).join(", ")}: you use these already, and most analytical and business roles rely on them. The gap is usually depth, and that's learnable.`)
        : say("You haven't listed many skills yet, so I'm going on your role. Add the tools you use in the snapshot and I can be much more specific."),
      "I'm not sure I want to leave my company": say(
        "You don't have to decide that now. Some of what we'll build could open doors internally too. We can keep both options open.",
      ),
      "Am I doing okay for a first job?": say(
        "Feeling unsure in a first job is normal. The fact you're already thinking about how to grow puts you ahead of most people.",
      ),
      "What should I focus on?": say("Getting really good at one part of your current role, then choosing a direction. Let's look at the options next."),
    };
  },
  fallback: say("Thanks. If anything in the snapshot is wrong, tap Edit and change it. I'll use your version from now on."),
};

/* ---------------- Paths ---------------- */

const PATH_DEFAULTS: Record<string, string[]> = {
  "product-analyst": ["Will this actually pay more?", "Do I need to know Python?", "What if I don't enjoy it?"],
  "business-analyst": ["Is this a step down from analytics?", "Will this actually pay more?", "What if I don't enjoy it?"],
  "data-scientist": ["Do I need a maths degree?", "How long will this really take?", "What if I don't enjoy it?"],
};

const pathScript: CoachScript = {
  matches: (c) => c.startsWith("path:"),
  defaults: (_user, c) => PATH_DEFAULTS[c.slice(5)] ?? ["How long will this really take?", "What if I don't enjoy it?"],
  responses: (user, c) => {
    const id = c.slice(5);
    const p = personal(user, id);
    const path = getPath(id);
    return {
      "Will this actually pay more?": say(
        "Often, yes, but it depends on company and city, so I won't promise a number. What reliably helps pay is moving from producing reports to influencing decisions. That's the shift this path is built around.",
      ),
      "Do I need to know Python?": say(
        "Not to start. Most product analyst work is SQL plus a product tool. Python helps later, and we can add it once the core is solid.",
      ),
      "What if I don't enjoy it?": say(
        `That's exactly why there's a taster exercise. Try "${path?.testDrive.title ?? "the taster"}" first. If it feels like a chore, we'll look at another path instead. Nothing is wasted.`,
      ),
      "Is this a step down from analytics?": say(
        "No. It's a different emphasis: more people and process, less deep analysis. Many business analysts later move into product or strategy roles.",
      ),
      "Do I need a maths degree?": say(
        "No, but you'll need solid statistics. Plenty of data scientists learned it on the job; the roadmap builds it step by step.",
      ),
      "How long will this really take?": p
        ? say(`My estimate is ${p.timeLabel}, given what you've told me. It's an estimate, not a promise; it shifts with your pace.`)
        : say("It depends on your pace. Tell me how many hours a week you have and I'll estimate it."),
    };
  },
  fallback: say("Good question. The honest answer depends on the company, but the skills on this path are what matter most. Want me to compare it with another path?"),
};

const morePathScript: CoachScript = {
  matches: (c) => c.startsWith("more:"),
  defaults: ["What does a typical week look like?", "Could I move into this later?"],
  responses: (_user, c) => {
    const m = getMorePath(c.slice(5));
    return {
      "What does a typical week look like?": say(m?.detail ?? "It varies a lot by company."),
      "Could I move into this later?": say(
        "Yes. Most analytical paths share a core of SQL, metrics and clear communication, so building one keeps this option open.",
      ),
    };
  },
  fallback: (_user, c) => say(getMorePath(c.slice(5))?.detail ?? "Good question. Let's dig into it once you've picked a direction."),
};

/* ---------------- Goal ---------------- */

const goalScript: CoachScript = {
  matches: (c) => c === "goal",
  defaults: ["Am I choosing too early?", "What if I change my mind?", "Is this realistic for me?"],
  responses: (user) => {
    const p = personal(user, user.selectedPathId ?? user.goalPathId);
    return {
      "Am I choosing too early?": say(
        "Choosing now doesn't lock anything in. A direction gives your learning a shape; we'll check it against how the work actually feels as you go.",
      ),
      "What if I change my mind?": say("Then we change the goal. Skills you've built stay on your profile, and a lot of them carry over between paths."),
      "Is this realistic for me?": p
        ? say(`I'd call it ${lc(p.difficultyLabel)} for you: roughly ${p.timeLabel}. That's an estimate based on what you've told me, not a guarantee.`)
        : say("Pick a path first and I'll give you an honest estimate."),
    };
  },
  fallback: say("It's a reasonable thing to weigh up. Remember: this is a direction, not a contract."),
};

/* ---------------- Roadmap ---------------- */

const roadmapScript: CoachScript = {
  matches: (c) => c === "roadmap",
  defaults: ["Why this order?", "Can I go faster?", "What if I fall behind?"],
  responses: (user) => {
    const path = user.goalPathId ? getPath(user.goalPathId) : undefined;
    const fast = path ? roadmapWeeks(generateRoadmap(path, user.skills, user.profile.learningStyle), 8) : 0;
    return {
      "Why this order?": say("Each phase uses the one before it: first the concepts, then the tools, then applying them, then proving it with a project."),
      "Can I go faster?":
        user.hours < 8 && fast
          ? { ...say(`Yes. At 8 hours a week it would take about ${fast} weeks. You can change it back any time.`), proposals: [{ type: "setHours", hours: 8 }] }
          : say("You're already on the fastest pace I'd recommend, 8 hours a week."),
      "What if I fall behind?": say("Then we adjust. The plan moves with you, and nothing you've done is lost."),
    };
  },
  fallback: say("Good question. The roadmap is a starting point; tell me what doesn't fit and we'll change it."),
};

export const JOURNEY_SCRIPTS: CoachScript[] = [home, snapshot, pathScript, morePathScript, goalScript, roadmapScript];
