/**
 * Coach for project steps (context `project:<id>:<stepIndex>`) and the practice/project
 * replies used on Coach Home. Helps the user think; never hands over a full solution.
 */
import type { ActionCard } from "@/domain/types";
import { getProject } from "@/data/projects";
import { activeProject, projectSteps, recommendedPractice } from "@/domain/selectors";
import { evaluator } from "@/services/evaluation";
import { lowerMid } from "@/lib/text";
import type { CoachReply, CoachScript, CoachUserContext } from "../types";

const say = (...texts: string[]): CoachReply => ({ messages: texts.filter(Boolean).map((text) => ({ text })) });
const withCard = (r: CoachReply, action: ActionCard): CoachReply => {
  const msgs = [...r.messages];
  msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], action };
  return { ...r, messages: msgs };
};

function parse(ctx: string) {
  const m = ctx.match(/^project:(.+):(\d+)$/);
  if (!m) return null;
  const content = getProject(m[1]);
  const index = Number(m[2]);
  const def = content?.steps[index];
  return content && def ? { content, index, def } : null;
}

export const projectScript: CoachScript = {
  matches: (c) => /^project:.+:\d+$/.test(c),
  defaults: ["Explain this step", "Give me a hint", "Review my approach", "Help me read the data", "Give me an example", "Make it simpler"],
  responses: (user, ctx): Record<string, CoachReply> => {
    const p = parse(ctx);
    if (!p) return {};
    const { content, index, def } = p;
    const prog = user.plan.projects[content.id];
    const views = projectSteps(content, prog);
    const saved = prog?.steps[def.id]?.answers ?? {};
    const hasWork = Object.values(saved).some((a) => a.trim());
    const hintsSeen = prog?.steps[def.id]?.hintsUsed ?? 0;
    const tables = content.data.filter((d) => def.dataIds?.includes(d.id));
    const done = views.filter((v) => v.state === "complete");

    const review = (() => {
      if (!hasWork) return say("Save a draft of this step first, then I'll look at your approach.", `To get going: ${def.coach.question}`);
      const e = evaluator.step(def, saved);
      return say(
        "Here's what I see in your saved draft. It's a rule-based check of key ideas, not a full review.",
        e.didWell.length ? `Working well: ${e.didWell.slice(0, 2).join("; ")}.` : "",
        e.missed.length ? `Worth another look: ${e.missed.slice(0, 2).join("; ")}.` : "You've covered the key ideas I look for.",
        `A question to sharpen it: ${def.coach.question}`,
      );
    })();

    return {
      "Explain this step": say(
        `Step ${index + 1}, ${lowerMid(def.title)}: ${def.objective}`,
        `How to approach it: ${def.instructions.join(" ")}`,
        `You're done when: ${def.criteria.map(lowerMid).join("; ")}.`,
      ),
      "Make it simpler": say(def.coach.simpler),
      "Give me an example": say(def.coach.example, "Use your own numbers and reasoning in your answer."),
      "Give me a hint": say(
        def.hints[hintsSeen] ? `Here's a nudge: ${def.hints[hintsSeen]}` : `You've seen the hints for this step. Try this question: ${def.coach.question}`,
      ),
      "Review my approach": review,
      "Help me read the data": tables.length
        ? say(
            `This step uses ${tables.map((t) => `"${t.title}"`).join(" and ")}.`,
            "Start by comparing the same row across periods or segments, and look for the number that moved, not the biggest number.",
            def.coach.question,
          )
        : say("This step doesn't need a new table. Build on what you found in earlier steps.", def.coach.question),
      "Remind me what I found so far": done.length
        ? say(
            `You've finished ${done.length} of ${views.length} steps.`,
            ...done.slice(-2).map((v) => {
              const first = Object.values(v.progress?.answers ?? {}).find((a) => a.trim().split(/\s+/).length > 4);
              return `Step ${v.index + 1} (${lowerMid(v.def.title)}): ${first ? `"${first}"` : "done"}`;
            }),
          )
        : say("You haven't completed a step yet. Step 1 is the place to start."),
    };
  },
  interpret: (text) => {
    const t = text.toLowerCase();
    if (/simpl|confus|don'?t (get|understand)|plain/.test(t)) return "Make it simpler";
    if (/example/.test(t)) return "Give me an example";
    if (/hint|stuck|nudge|clue/.test(t)) return "Give me a hint";
    if (/review|check|feedback|is (this|my) (right|ok|good)|approach/.test(t)) return "Review my approach";
    if (/data|table|number|read/.test(t)) return "Help me read the data";
    if (/found so far|previous|earlier step|recap|remind/.test(t)) return "Remind me what I found so far";
    if (/explain|what (do|should) i|what is this step/.test(t)) return "Explain this step";
    return null;
  },
  fallback: (_user, ctx) => {
    const p = parse(ctx);
    return p ? say("Good question. Let's think it through together.", p.def.coach.question) : say("Let's look at this step together.");
  },
};

/* ---------------- Coach Home: practice & projects ---------------- */

export function homePracticeProjectResponses(user: CoachUserContext): Record<string, CoachReply> {
  const plan = user.plan;
  const rec = recommendedPractice(plan);
  const ap = activeProject(plan);
  const views = ap ? projectSteps(ap.content, ap.progress) : [];
  const step = ap && ap.stats.currentIndex >= 0 ? views[ap.stats.currentIndex] : undefined;

  const practice: CoachReply = rec
    ? withCard(say(rec.stats.started ? `Let's pick up "${rec.set.title}". ${rec.reason}` : `I'd start with "${rec.set.title}". ${rec.reason}`, "Use the hints when you're stuck; they never count against you."), {
        kicker: "Practice",
        title: rec.set.title,
        meta: `${rec.stats.done} of ${rec.stats.total} done · ~${rec.set.minutes} min`,
        cta: rec.stats.started ? "Resume" : "Start",
        href: `/practice/${rec.set.id}`,
      })
    : say("You've completed the practice sets for your goal. Your project is the best next place to apply them.");

  const projectNext: CoachReply = ap
    ? step
      ? withCard(
          say(
            `On ${lowerMid(ap.content.title)}, you're on step ${step.index + 1}: ${lowerMid(step.def.title)}. ${step.state === "draft" ? "You've started it; your draft is saved." : step.def.objective}`,
            "Ask me inside the step if you get stuck. I'll help you think it through.",
          ),
          { kicker: "Your project", title: `Step ${step.index + 1}: ${step.def.title}`, meta: `${ap.stats.done} of ${ap.stats.total} steps done`, cta: step.state === "draft" ? "Resume" : "Open", href: `/projects/${ap.content.id}#step-${step.def.id}` },
        )
      : ap.stats.complete && !ap.stats.submitted
        ? withCard(say("Every step is done. Submit it and it's saved as evidence of practice."), { kicker: "Your project", title: ap.content.title, meta: "Ready to submit", cta: "Open", href: `/projects/${ap.content.id}` })
        : say("Finish the earlier steps of your project to unlock the next one.")
    : withCard(say("You don't have a project in progress. Your roadmap's project is a good place to start."), { kicker: "Projects", title: "See your projects", meta: "Simulated, portfolio-style", cta: "Open", href: "/projects" });

  const projectProgress: CoachReply = ap
    ? say(
        `${ap.content.title}: ${ap.stats.done} of ${ap.stats.total} steps done${ap.stats.submitted ? ", and submitted" : ""}.`,
        step ? `Next up is step ${step.index + 1}, ${lowerMid(step.def.title)}.` : "",
        "It's a simulated project, so when it's done it counts as evidence of practice, not professional experience.",
      )
    : say("You haven't started a project yet.");

  const stuck: CoachReply = step
    ? withCard(say(`Getting stuck is part of it. If it's your project, step ${step.index + 1} has hints, and I can review your draft without giving you the answer.`), {
        kicker: "Your project",
        title: `Step ${step.index + 1}: ${step.def.title}`,
        meta: "Hints and coach inside",
        cta: "Open",
        href: `/projects/${ap!.content.id}#step-${step.def.id}`,
      })
    : rec
      ? practice
      : say("Getting stuck is normal. Tell me what you're working on and where it stopped making sense.");

  return {
    "Help me practise": practice,
    "What's next on my project?": projectNext,
    "How is my project going?": projectProgress,
    "I'm stuck": stuck,
  };
}

export function interpretPracticeProject(text: string): string | null {
  const t = text.toLowerCase();
  if (/stuck|lost|confused/.test(t)) return "I'm stuck";
  if (/practi[cs]e|exercise|quiz/.test(t)) return "Help me practise";
  if (/project/.test(t) && /(how|progress|going)/.test(t)) return "How is my project going?";
  if (/project|step \d/.test(t)) return "What's next on my project?";
  return null;
}
