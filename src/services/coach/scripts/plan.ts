/**
 * Plan-aware coach scripts: Coach Home (once the user has a roadmap) and milestones.
 * Every reply reads the live plan. Plan changes are returned as `proposals` (tool-call
 * shaped) and only applied after the user confirms — replies never change the plan.
 */
import type { ActionCard, PlanAction } from "@/domain/types";
import { getPath } from "@/data/paths";
import { getMilestoneContent } from "@/data/milestones";
import {
  allMilestones,
  currentMilestone,
  currentPhase,
  currentWeek,
  milestoneProgress,
  nextAction,
  phaseSchedule,
  roadmapComplete,
  totalWeeks,
  weekProgress,
} from "@/domain/selectors";
import { fasterHours, previewAction, skipCandidate, slowerHours, suggestedMove } from "@/features/plan/actions";
import { lowerMid } from "@/lib/text";
import type { CoachReply, CoachScript, CoachUserContext } from "../types";
import { homePracticeProjectResponses, interpretPracticeProject } from "./projects";

const say = (...texts: string[]): CoachReply => ({ messages: texts.map((text) => ({ text })) });
const withCard = (r: CoachReply, action: ActionCard): CoachReply => {
  const msgs = [...r.messages];
  msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], action };
  return { ...r, messages: msgs };
};
const propose = (r: CoachReply, action: PlanAction): CoachReply => ({ ...r, proposals: [action] });

/** Text for the before → after weeks of an action, from the same preview the card shows. */
function finishChange(user: CoachUserContext, action: PlanAction): string {
  const p = previewAction(user.plan, action);
  if (!p.ok) return "";
  const row = p.changes.find((c) => c.label === "Estimated finish");
  return row && row.after !== "No change" && row.before !== row.after ? ` Your estimated finish moves from ${row.before.toLowerCase()} to ${row.after.toLowerCase()}.` : "";
}

export const REVISE_CHIPS = ["Work is busy, I have less time", "I want to go faster", "Skip what I already know", "Change the order"];

/* ---------------- Home (with a roadmap) ---------------- */

export function homePlanResponses(user: CoachUserContext): Record<string, CoachReply> {
  const plan = user.plan;
  const goal = user.goalPathId ? getPath(user.goalPathId)?.name : undefined;
  const week = currentWeek(plan);
  const total = totalWeeks(plan);
  const phase = currentPhase(plan);
  const wp = weekProgress(plan);
  const next = nextAction(plan);
  const cur = currentMilestone(plan);
  const done = roadmapComplete(plan);

  const today: CoachReply = done
    ? say(`You've finished every milestone on your roadmap to ${goal}. That's a real achievement.`, "Next, we'll turn your project into something you can show. Your project page has the next steps.")
    : next
      ? withCard(
          say(
            next.milestoneId && plan.milestoneStatus[next.milestoneId] === "in_progress"
              ? `You're partway through ${lowerMid(next.title)}${(() => {
                  const mp = milestoneProgress(plan, next.milestoneId!);
                  return mp.total ? ` (${mp.done} of ${mp.total} checks ticked)` : "";
                })()}. Finishing it is the best use of today.`
              : `Next up is ${lowerMid(next.title)}. It's ${next.detail.split(" · ")[0].replace("~", "about ")}.`,
            `This week you've done ${wp.done} of ${wp.total} tasks.`,
          ),
          { kicker: "Your next step", title: next.title, meta: next.detail.split(" · ")[0], cta: next.actionLabel, href: next.href },
        )
      : say("Your week is clear. Open My Plan to look ahead.");

  const slots = phaseSchedule(plan);
  const phases = plan.roadmap?.phases ?? [];
  const pi = phase ? phases.findIndex((p) => p.id === phase.id) : -1;
  const ahead = phases
    .map((p, i) => ({ p, slot: slots[i] }))
    .filter(({ slot }, i) => i > pi && !slot.skipped)
    .map(({ p, slot }) => `${lowerMid(p.shortTitle)} (${slot.label.toLowerCase()})`);
  const explain = withCard(
    say(
      phase ? `You're in week ${week} of ${total}, in phase ${pi + 1} of ${phases.length}: ${lowerMid(phase.title)}.` : `Your roadmap to ${goal} is complete.`,
      ahead.length ? `After that: ${ahead.join(", then ")}.` : "This is the last phase, where your project comes together.",
      `At ${plan.hoursPerWeek} hours a week you'd finish around week ${total}. That's an estimate, and it moves with you.`,
    ),
    { kicker: "My Plan", title: "See every phase and milestone", meta: `${total} weeks · ${plan.hoursPerWeek} hrs a week`, cta: "Open", href: "/plan" },
  );

  const slower = slowerHours(plan.hoursPerWeek);
  const faster = fasterHours(plan.hoursPerWeek);
  const skip = skipCandidate(plan);
  const move = suggestedMove(plan);
  const moveTitle = move ? allMilestones(plan).find((x) => x.milestone.id === move)?.milestone.title : "";

  const lessTime: CoachReply = slower
    ? propose(say("Thanks for telling me. The plan should fit your life, not the other way round.", `Here's what I'd suggest: drop to ${slower} hours a week.${finishChange(user, { type: "setHours", hours: slower })} Nothing you've done is lost.`), { type: "setHours", hours: slower })
    : { ...say("You're already on the lightest pace, 3 hours a week.", "We could skip something you already know, or reorder for a quicker win."), chips: ["Skip what I already know", "Change the order"] };

  const goFaster: CoachReply = faster
    ? propose(say(`Love the energy. At ${faster} hours a week you'd finish sooner.${finishChange(user, { type: "setHours", hours: faster })}`, "One honest note: busy weeks at work will feel tighter at that pace."), { type: "setHours", hours: faster })
    : say("You're already on the fastest pace I'd recommend, 8 hours a week. Going faster usually means less sticks.");

  const skipReply: CoachReply = skip
    ? propose(
        say(
          skip.type === "skipPhase"
            ? `If you already know ${lowerMid(phases.find((p) => p.id === skip.phaseId)?.skills[0].name ?? "this")}, we can skip ${lowerMid(phases.find((p) => p.id === skip.phaseId)?.title ?? "that phase")}.${finishChange(user, skip)}`
            : `If you already know it, we can skip "${allMilestones(plan).find((x) => x.milestone.id === skip.milestoneId)?.milestone.title}".${finishChange(user, skip)}`,
          "You can restore it any time from My Plan.",
        ),
        skip,
      )
    : say("There's nothing optional left to skip. Every remaining milestone builds on the one before it.");

  const orderReply: CoachReply =
    move && moveTitle
      ? propose(
          say(
            `${cur && plan.milestoneStatus[cur.milestone.id] === "in_progress" ? `After ${lowerMid(cur.milestone.title)}, I'd` : "I'd"} do "${moveTitle}" next: it's shorter, so it's a quicker win.`,
            "Nothing is removed and your finish date stays the same.",
          ),
          { type: "moveMilestoneFirst", milestoneId: move },
        )
      : say("Your next milestones are already in a sensible order: each one builds on the last.");

  const behind: CoachReply = slower
    ? propose(
        say(
          "That happens to everyone, and it doesn't mean you're failing. Work gets busy.",
          `Want me to lighten the plan? ${slower} hours a week keeps every milestone.${finishChange(user, { type: "setHours", hours: slower })} Nothing you've done is lost.`,
        ),
        { type: "setHours", hours: slower },
      )
    : move && moveTitle
      ? propose(say("That happens to everyone. You're already on the lightest pace, so let's make the next step easier instead.", `Doing "${moveTitle}" next gives you a quick win to get going again.`), { type: "moveMilestoneFirst", milestoneId: move })
      : say("That happens to everyone. Let's just do one thing this week:", next ? `${next.title}. That's enough to keep moving.` : "pick up where you left off in My Plan.");

  const nextMilestone: CoachReply = cur
    ? (() => {
        const c = getMilestoneContent(cur.milestone.id);
        const mp = milestoneProgress(plan, cur.milestone.id);
        return withCard(
          say(`Your current milestone is ${lowerMid(cur.milestone.title)}: ${c?.summary.charAt(0).toLowerCase()}${c?.summary.slice(1)}`, c ? `${c.whyItMatters} You're done when you can tick ${mp.total} checks; you've ticked ${mp.done}.` : ""),
          { kicker: "Milestone", title: cur.milestone.title, meta: `~${cur.milestone.hours} hrs`, cta: "Open", href: `/plan/milestones/${cur.milestone.id}` },
        );
      })()
    : say("You've completed every milestone. Well done.");

  return {
    "What should I work on today?": today,
    "Explain my roadmap": explain,
    "Can we revise my roadmap?": { ...say("Of course. The plan should fit your life.", "What's changed?"), chips: REVISE_CHIPS },
    "Work is busy, I have less time": lessTime,
    "I want to go faster": goFaster,
    "Skip what I already know": skipReply,
    "Change the order": orderReply,
    "I've fallen behind": behind,
    "What's my next milestone?": nextMilestone,
    ...homePracticeProjectResponses(user),
  };
}

export const HOME_PLAN_DEFAULTS = [
  "What should I work on today?",
  "Help me practise",
  "What's next on my project?",
  "Explain my roadmap",
  "Can we revise my roadmap?",
  "I've fallen behind",
  "What's my next milestone?",
];

/** Free-text intent detection for Coach Home (mock NLU). */
export function interpretHomePlan(text: string): string | null {
  const pp = interpretPracticeProject(text);
  if (pp) return pp;
  const t = text.toLowerCase();
  if (/behind|fell off|falling|missed|catch up|slipp/.test(t)) return "I've fallen behind";
  if (/less time|busy|no time|slow(er)? down|fewer hours|too much|overwhelm|lighter/.test(t)) return "Work is busy, I have less time";
  if (/faster|speed up|more time|more hours|quicker|accelerat/.test(t)) return "I want to go faster";
  if (/skip|already know/.test(t)) return "Skip what I already know";
  if (/reorder|order|swap|rearrange|switch .* around/.test(t)) return "Change the order";
  if (/revise|change (my )?(plan|roadmap)|adjust/.test(t)) return "Can we revise my roadmap?";
  if (/milestone/.test(t)) return "What's my next milestone?";
  if (/today|work on|focus|what next|what should i do|next step/.test(t)) return "What should I work on today?";
  if (/roadmap|plan|explain|where am i|timeline/.test(t)) return "Explain my roadmap";
  return null;
}

/* ---------------- Milestone ---------------- */

const MILESTONE_DEFAULTS = ["Explain this more simply", "Give me an example", "Why does this matter for my career?", "Help me with this", "What should I do next?"];

export const milestoneScript: CoachScript = {
  matches: (c) => c.startsWith("milestone:"),
  defaults: MILESTONE_DEFAULTS,
  responses: (user, ctx) => {
    const id = ctx.slice("milestone:".length);
    const c = getMilestoneContent(id);
    if (!c) return {};
    const plan = user.plan;
    const entries = allMilestones(plan);
    const idx = entries.findIndex((x) => x.milestone.id === id);
    const entry = entries[idx];
    const title = entry?.milestone.title ?? "this milestone";
    const goal = user.goalPathId ? getPath(user.goalPathId)?.name : undefined;
    const status = plan.milestoneStatus[id] ?? "up_next";
    const ticks = plan.milestoneProgress[id]?.criteria ?? [];
    const firstOpen = c.criteria.findIndex((_, i) => !ticks[i]);
    const mp = milestoneProgress(plan, id);
    const next = entries.slice(idx + 1).find((x) => !["done", "skipped"].includes(plan.milestoneStatus[x.milestone.id] ?? "up_next"));
    const resourcesDone = plan.milestoneProgress[id]?.resources ?? [];
    const firstResource = c.resources.find((r) => !resourcesDone.includes(r.id)) ?? c.resources[0];

    const concepts = Object.fromEntries(
      c.concepts.map((k) => [`concept:${k.name}`, say(`${k.name}: ${k.explanation}`, `For example: ${k.example}`)]),
    );

    return {
      ...concepts,
      "Explain this more simply": say(c.coach.simpler),
      "Give me an example": say(c.coach.example),
      "Why does this matter for my career?": say(
        goal ? `For your goal of becoming ${/^[aeiou]/i.test(goal) ? "an" : "a"} ${goal}: ${c.coach.career}` : c.coach.career,
        `${user.profile.role ? `It builds on your work as ${/^[aeiou]/i.test(user.profile.role) ? "an" : "a"} ${user.profile.role}, and it's` : "It's"} part of ${lowerMid(entry?.phase.title ?? "your roadmap")}.`,
      ),
      "Help me with this": say(
        firstOpen >= 0
          ? `Let's take it one step at a time. Start with being able to explain "${lowerMid(c.criteria[firstOpen])}". ${firstResource ? `The quickest way in is "${firstResource.title}" (about ${firstResource.minutes} min).` : ""}`
          : "You've ticked every check. If it all feels true, mark the milestone complete.",
        `At ${plan.hoursPerWeek} hours a week, this milestone fits in about ${Math.max(1, Math.round(((entry?.milestone.hours ?? 2) / plan.hoursPerWeek) * 10) / 10)} week${(entry?.milestone.hours ?? 2) / plan.hoursPerWeek > 1 ? "s" : ""}.`,
      ),
      "What should I do next?":
        status === "done"
          ? next
            ? withCard(say(`You've finished ${lowerMid(title)}. Next is ${lowerMid(next.milestone.title)}.`), { kicker: "Up next", title: next.milestone.title, meta: `~${next.milestone.hours} hrs`, cta: "Open", href: `/plan/milestones/${next.milestone.id}` })
            : say("That was your last milestone. Your roadmap is complete.")
          : mp.total > 0 && mp.done === mp.total
            ? say("You've ticked every check. Mark the milestone complete, and I'll line up the next one.")
            : say(
                `You've ticked ${mp.done} of ${mp.total} checks. Next, work towards "${lowerMid(c.criteria[Math.max(0, firstOpen)])}".`,
                `A good way to get there: ${lowerMid(c.practice.title)}.`,
              ),
      "Give me a practice question": say(`Here's one: ${c.practice.description}`, "Have a go and send me your answer. I'll show you what a strong one looks like."),
    };
  },
  interpret: (text, _user, ctx) => {
    const c = getMilestoneContent(ctx.slice("milestone:".length));
    const t = text.toLowerCase();
    const concept = c?.concepts.find((k) => t.includes(k.name.toLowerCase()));
    if (/practi[sc]e question|quiz|test me/.test(t)) return "Give me a practice question";
    if (concept) return `concept:${concept.name}`;
    if (/simpl|confus|don'?t (get|understand)|eli5|plain/.test(t)) return "Explain this more simply";
    if (/example|instance|show me/.test(t)) return "Give me an example";
    if (/career|why .*matter|why does|job|interview/.test(t)) return "Why does this matter for my career?";
    if (/help|stuck|start|how do i/.test(t)) return "Help me with this";
    if (/next|then what|after this/.test(t)) return "What should I do next?";
    return null;
  },
  fallback: (user, ctx) => {
    const c = getMilestoneContent(ctx.slice("milestone:".length));
    if (!c) return say("Good question. Let's look at it together.");
    return say(`Good question. Here's the core of it: ${c.coach.simpler}`, `If that's not what you meant, compare your thinking with this example: ${c.coach.example}`);
  },
};

export { currentWeek };
