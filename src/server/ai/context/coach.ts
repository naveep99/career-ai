/**
 * Coach context: assembles only what the current screen and question need.
 *  - always: profile, goal, a one-paragraph progress summary, skills by evidence level
 *  - plan questions: roadmap detail + the exact actions that are currently valid
 *  - milestone / project step / career path screens: that item's content
 *  - bounded conversation history
 */
import type { CoachContextKey, ProjectContent, SituationId } from "@/domain/types";
import type { CoachUserContext } from "@/services/coach/types";
import { getPath, getMorePath } from "@/data/paths";
import { getMilestoneContent } from "@/data/milestones";
import { practiceSetsForPath } from "@/data/practice";
import { getProject, projectsForPath } from "@/data/projects";
import {
  activeProject,
  allMilestones,
  currentMilestone,
  currentPhase,
  currentWeek,
  phaseMilestones,
  practiceStats,
  projectStats,
  projectSteps,
  recommendedPractice,
  roadmapProgress,
  totalWeeks,
  weekTasks,
} from "@/domain/selectors";
import { canMoveFirst, canSkipMilestone, canSkipPhase } from "@/features/plan/actions";
import { assemble, bullets, detectTopics, historyText, renderData, untrusted, type BuiltContext, type HistoryMessage, type Section } from "./builder";

const SITUATION: Record<SituationId, string> = {
  new: "new to working; figuring out how to grow in a first job",
  stuck: "feeling stuck; work isn't helping them grow",
  explore: "exploring career options",
  goal: "knows the role they want; needs a roadmap",
  switch: "preparing for a job switch",
  talk: "wants to talk something through",
};

export type CoachTask = "general" | "milestone" | "project_step" | "path";

export function taskFor(context: CoachContextKey): CoachTask {
  if (context.startsWith("milestone:")) return "milestone";
  if (context.startsWith("project:")) return "project_step";
  if (context.startsWith("path:") || context.startsWith("more:")) return "path";
  return "general";
}

const list = (xs: string[]) => (xs.length ? xs.join(", ") : "none given");

function profileSection(u: CoachUserContext): Section {
  const p = u.profile;
  const lines = [
    p.name && `First name: ${p.name}`,
    `Current role: ${p.role || "not given"}${p.yearsExperience ? ` (${p.yearsExperience})` : ""}${p.industry ? `, ${p.industry}` : ""}`,
    p.dayToDay && `Day to day: ${p.dayToDay}`,
    p.situation && `Situation: ${SITUATION[p.situation]}`,
    `Enjoys: ${list(p.enjoys)}`,
    `Frustrations: ${list(p.blockers)}`,
    `Wants: ${list(p.wants)}`,
    `Interested in: ${list(p.interests)}`,
    p.learningStyle && `Learns best by: ${p.learningStyle}`,
  ].filter(Boolean) as string[];
  return { id: "profile", title: "User profile (as the user described it)", text: untrusted("profile", lines.join("\n")), priority: 2 };
}

function goalSection(u: CoachUserContext): Section {
  const path = u.goalPathId ? getPath(u.goalPathId) : undefined;
  const text = path
    ? `Goal: become a ${path.name}. ${path.summary}\nWeekly time: ${u.plan.hoursPerWeek} hrs a week. Roadmap length: ${totalWeeks(u.plan)} weeks.`
    : `No goal chosen yet.${u.selectedPathId ? ` They were looking at ${getPath(u.selectedPathId)?.name ?? getMorePath(u.selectedPathId)?.name ?? u.selectedPathId}.` : ""}`;
  return { id: "goal", title: "Career goal", text, priority: 1 };
}

function progressSection(u: CoachUserContext): Section {
  const s = u.plan;
  if (!s.roadmap || !s.goal) return { id: "progress", title: "Progress", text: "No roadmap yet.", priority: 1 };
  const rp = roadmapProgress(s);
  const phase = currentPhase(s);
  const cur = currentMilestone(s);
  const tasks = weekTasks(s);
  const rec = recommendedPractice(s);
  const ap = activeProject(s);
  const step = ap && ap.stats.currentIndex >= 0 ? ap.content.steps[ap.stats.currentIndex] : undefined;
  const lines = [
    `Week ${currentWeek(s)} of ${totalWeeks(s)}. Milestones done: ${rp.done} of ${rp.total}.`,
    phase && `Current phase: ${phase.title} — ${phase.objective}`,
    cur && `Current milestone: ${cur.milestone.title} [id ${cur.milestone.id}, ${s.milestoneStatus[cur.milestone.id] ?? "up_next"}]`,
    tasks.length && `This week's tasks: ${tasks.map((t) => `${t.title} (${t.status.replace("_", " ")})`).join("; ")}`,
    rec && `Recommended practice: "${rec.set.title}" [id ${rec.set.id}], ${rec.stats.done} of ${rec.stats.total} exercises done`,
    ap && `Active project: "${ap.content.title}" [id ${ap.content.id}], ${ap.stats.done} of ${ap.stats.total} steps done${step ? `; next step: ${step.title}` : ""}${ap.stats.submitted ? "; submitted" : ""}`,
  ].filter(Boolean) as string[];
  return { id: "progress", title: "Progress right now", text: lines.join("\n"), priority: 1 };
}

function skillsSection(u: CoachUserContext): Section {
  const by = (st: string) => u.skills.filter((k) => k.status === st).map((k) => k.name);
  const text = [
    `Reported by the user (self-described, NOT verified): ${list(by("reported"))}`,
    `Developing (on the roadmap, not yet practised): ${list(by("developing"))}`,
    `Practised (completed practice or a simulated project; evidence of learning, not of job experience): ${list(by("practiced"))}`,
    `Demonstrated (AI-reviewed submitted work on a simulated project; not employer-verified): ${list(by("demonstrated"))}`,
  ].join("\n");
  return { id: "skills", title: "Skills by evidence level", text, priority: 2 };
}

function roadmapSection(u: CoachUserContext): Section {
  const s = u.plan;
  if (!s.roadmap) return { id: "roadmap", title: "Roadmap", text: "", priority: 3 };
  const text = s.roadmap.phases
    .map((p, i) => {
      const ms = phaseMilestones(s, p).map((m) => `  - ${m.title} [id ${m.id}] ${s.milestoneStatus[m.id] ?? "up_next"}, ~${m.hours}h`);
      return `Phase ${i + 1}: ${p.title} [id ${p.id}]${p.skippable ? " (optional prerequisite)" : ""}\n${ms.join("\n")}`;
    })
    .join("\n");
  return { id: "roadmap", title: "Roadmap (milestones in order, with status)", text, priority: 2 };
}

/** The only plan changes the coach may propose right now, with valid ids. */
export function actionsSection(u: CoachUserContext): Section {
  const s = u.plan;
  if (!s.roadmap) return { id: "actions", title: "Plan changes available", text: "None: there's no roadmap yet.", priority: 1 };
  const hours = ([3, 5, 8] as const).filter((h) => h !== s.hoursPerWeek);
  const phases = s.roadmap.phases.filter((p) => canSkipPhase(s, p.id)).map((p) => `${p.id} (${p.title})`);
  const skip = allMilestones(s).filter((x) => canSkipMilestone(s, x.milestone.id)).map((x) => `${x.milestone.id} (${x.milestone.title})`);
  const move = allMilestones(s).filter((x) => canMoveFirst(s, x.milestone.id)).map((x) => `${x.milestone.id} (${x.milestone.title})`);
  const text = [
    `setHours: hours must be one of ${hours.join(", ")} (currently ${s.hoursPerWeek}).`,
    `skipPhase: ${phases.length ? phases.join("; ") : "no phase can be skipped"}.`,
    `skipMilestone: ${skip.length ? skip.join("; ") : "no milestone can be skipped"}.`,
    `moveMilestoneFirst (do it next within its phase): ${move.length ? move.join("; ") : "nothing can be moved"}.`,
    "Completed or started work can't be skipped or moved. Anything else is invalid and will be rejected.",
  ].join("\n");
  return { id: "actions", title: "Plan changes available (propose only these, only when the user wants a change)", text, priority: 1 };
}

function linksSection(u: CoachUserContext): Section {
  const s = u.plan;
  if (!s.goal) return { id: "links", title: "Things you can point to", text: "", priority: 3 };
  const sets = practiceSetsForPath(s.goal.pathId).map((set) => {
    const st = practiceStats(set, s.practice[set.id]);
    return `practice_set ${set.id}: ${set.title} (${st.complete ? "complete" : `${st.done}/${st.total}`})`;
  });
  const projects = projectsForPath(s.goal.pathId).map((c) => `project ${c.id}: ${c.title} (${s.projects[c.id]?.status ?? "not started"})`);
  const phase = currentPhase(s);
  const ms = phase ? phaseMilestones(s, phase).map((m) => `milestone ${m.id}: ${m.title}`) : [];
  return { id: "links", title: "Things you can point to (suggestion ids)", text: [...sets, ...projects, ...ms].join("\n"), priority: 3 };
}

function milestoneSection(id: string, u: CoachUserContext): Section | null {
  const m = getMilestoneContent(id);
  const entry = allMilestones(u.plan).find((x) => x.milestone.id === id);
  if (!m || !entry) return null;
  const ticks = u.plan.milestoneProgress[id]?.criteria ?? [];
  const text = [
    `Milestone: ${entry.milestone.title} [id ${id}], status ${u.plan.milestoneStatus[id] ?? "up_next"}, phase "${entry.phase.title}", ~${entry.milestone.hours}h`,
    `Summary: ${m.summary}`,
    `Why it matters: ${m.whyItMatters}`,
    `Learning objectives:\n${bullets(m.objectives)}`,
    `Concepts:\n${m.concepts.map((c) => `- ${c.name}: ${c.explanation} Example: ${c.example}`).join("\n")}`,
    `Completion checks (ticked by the user):\n${m.criteria.map((c, i) => `- [${ticks[i] ? "x" : " "}] ${c}`).join("\n")}`,
    `Practice: ${m.practice.title} — ${m.practice.description}`,
    `Resources: ${m.resources.map((r) => `${r.title} (${r.type}, ${r.minutes} min)`).join("; ")}`,
    `Authored notes you may draw on: simpler — ${m.coach.simpler} | example — ${m.coach.example} | career — ${m.coach.career}`,
  ].join("\n");
  return { id: "milestone", title: "The milestone the user is looking at", text, priority: 1 };
}

function projectStepSections(content: ProjectContent, index: number, u: CoachUserContext): Section[] {
  const progress = u.plan.projects[content.id];
  const views = projectSteps(content, progress);
  const view = views[index];
  if (!view) return [];
  const def = view.def;
  const hintsSeen = view.progress?.hintsUsed ?? 0;
  const stats = projectStats(content, progress);
  const step: Section = {
    id: "project_step",
    title: "The project step the user is working on",
    priority: 1,
    text: [
      `Project: ${content.title} (simulated, fictional data). ${stats.done} of ${stats.total} steps done.`,
      `Scenario: ${content.scenario}`,
      `Business context: ${content.businessContext}`,
      `Step ${index + 1} of ${content.steps.length}: ${def.title} (${view.state.replace("_", " ")})`,
      `Objective: ${def.objective}`,
      `Instructions:\n${bullets(def.instructions)}`,
      `Deliverable: ${def.deliverable}`,
      `Guidance:\n${bullets(def.guidance)}`,
      `Done when:\n${bullets(def.criteria)}`,
      `Questions the user answers: ${def.prompts.map((p) => p.label).join(" | ")}`,
      hintsSeen ? `Hints already shown: ${def.hints.slice(0, hintsSeen).join(" | ")}` : "No hints shown yet.",
      def.hints[hintsSeen] ? `Next hint (offer it if they ask for a nudge): ${def.hints[hintsSeen]}` : "",
      `A question that helps here: ${def.coach.question}`,
    ].join("\n"),
  };
  const data: Section = {
    id: "project_data",
    title: "Data for this step",
    priority: 2,
    text: content.data.filter((d) => def.dataIds?.includes(d.id)).map(renderData).join("\n\n"),
  };
  const answers = view.progress?.answers ?? {};
  const work: Section = {
    id: "project_work",
    title: "The user's saved work on this step",
    priority: 1,
    text: Object.keys(answers).length
      ? untrusted("user_project_work", def.prompts.map((p) => `${p.label}: ${answers[p.id]?.trim() || "(blank)"}`).join("\n"))
      : "Nothing saved yet.",
  };
  const earlier: Section = {
    id: "project_earlier",
    title: "Earlier steps (their saved work, abbreviated)",
    priority: 3,
    text: views
      .slice(0, index)
      .map((v) => {
        const txt = Object.values(v.progress?.answers ?? {}).join(" / ").replace(/\s+/g, " ").slice(0, 300);
        return `Step ${v.index + 1} ${v.def.title} (${v.state.replace("_", " ")}): ${txt ? untrusted("user_project_work", txt) : "no work saved"}`;
      })
      .join("\n"),
  };
  return [step, data, work, earlier];
}

function pathSection(context: CoachContextKey): Section | null {
  const id = context.split(":")[1];
  const path = getPath(id);
  if (path) {
    return {
      id: "path",
      title: "The career path the user is looking at",
      priority: 1,
      text: [`${path.name}: ${path.summary}`, `Responsibilities:\n${bullets(path.responsibilities)}`, `Reality: ${path.reality}`, `Core question: ${path.coreQuestion}`, `Tools: ${path.mainTools}`, `Growth: ${path.growthPath}`].join("\n"),
    };
  }
  const more = getMorePath(id);
  return more ? { id: "path", title: "The career path the user is looking at", priority: 1, text: `${more.name}: ${more.line}\n${more.detail}` } : null;
}

export interface CoachContextResult extends BuiltContext {
  task: CoachTask;
  topics: string[];
}

export function buildCoachContext(args: { user: CoachUserContext; context: CoachContextKey; text: string; history: HistoryMessage[]; budget: number }): CoachContextResult {
  const { user, context, text, history, budget } = args;
  const task = taskFor(context);
  const recentUser = history.filter((m) => m.role === "user").slice(-2).map((m) => m.text).join(" ");
  const topics = detectTopics(`${text} ${recentUser}`);
  const planTalk = topics.has("plan") || context === "roadmap" || context === "goal";

  const sections: Section[] = [goalSection(user), progressSection(user), profileSection(user), skillsSection(user)];
  if (task === "milestone") {
    const ms = milestoneSection(context.slice("milestone:".length), user);
    if (ms) sections.push(ms);
  }
  if (task === "project_step") {
    const m = context.match(/^project:(.+):(\d+)$/);
    const content = m ? getProject(m[1]) : undefined;
    if (content && m) sections.push(...projectStepSections(content, Number(m[2]), user));
  }
  if (task === "path") {
    const ps = pathSection(context);
    if (ps) sections.push(ps);
  }
  if (planTalk) sections.push(roadmapSection(user), actionsSection(user));
  if (task === "general") sections.push(linksSection(user));
  sections.push({ id: "conversation", title: "Recent conversation", text: historyText(history), priority: 2 });

  const built = assemble(sections, budget);
  return { ...built, task, topics: [...topics] };
}
