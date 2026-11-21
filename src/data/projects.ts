import type { ProjectContent, ProjectStepDef } from "@/domain/types";
import { FUNNEL_PHASE_STEPS, ONBOARDING_FUNNEL } from "./projects/onboardingFunnel";
import { MORE_PA_PROJECTS } from "./projects/morePaProjects";

/**
 * Business Analyst / Data Scientist roadmap projects in the step format.
 * Their steps have no automated rubric yet: submissions get an honest self-review checklist.
 */
function lightProject(
  base: Omit<ProjectContent, "steps" | "data" | "completionCriteria" | "level" | "scenario" | "businessContext" | "objective" | "expectedOutcome"> & {
    brief: string;
    steps: { title: string; preview: string }[];
  },
): ProjectContent {
  const steps: ProjectStepDef[] = base.steps.map((s, i) => ({
    id: `step-${i + 1}`,
    title: s.title,
    objective: s.preview,
    instructions: [s.preview],
    prompts: [{ id: "work", label: "Your work for this step", kind: "text", minWords: 15 }],
    deliverable: "A short written answer or summary of your work.",
    guidance: ["Write down what you did and what you found, in a few sentences."],
    criteria: [s.preview],
    hints: ["Start by restating what this step asks in your own words."],
    requires: i > 0 ? [`step-${i}`] : undefined,
    minutes: 45,
    coach: { simpler: s.preview, example: "Write two or three sentences: what you did, what you found, what's next.", question: "What's the one thing this step needs to answer?" },
  }));
  return {
    id: base.id,
    title: base.title,
    pathIds: base.pathIds,
    shortBrief: base.shortBrief,
    scenario: base.brief,
    businessContext: base.brief,
    objective: base.brief,
    expectedOutcome: "A short write-up you could share (simulated project).",
    skills: base.skills,
    duration: base.duration,
    level: "Core",
    data: [],
    steps,
    completionCriteria: ["Every step written up"],
  };
}

const PRICING_CHANGE = lightProject({
  id: "pricing-change",
  title: "Estimate a pricing change",
  pathIds: ["business-analyst"],
  shortBrief: "Work out how a new delivery fee would change orders and revenue, and recommend what to do.",
  brief:
    "Estimate how a proposed delivery-fee change would affect order volume and monthly revenue for a food delivery app, and write a recommendation the leadership team could act on.",
  skills: ["Requirements", "Excel modelling", "Business cases", "Recommendation writing"],
  duration: "about 2 weeks in total",
  steps: [
    { title: "Frame the business question", preview: "Turn the pricing request into a question with a clear scope." },
    { title: "Understand the data", preview: "Review the order and fee sample sheets and their gaps." },
    { title: "Map the order process", preview: "See where a fee change touches customers, orders and support." },
    { title: "Build the pricing model", preview: "Model orders and revenue under the current and new fee." },
    { title: "Test your assumptions", preview: "Try optimistic and cautious scenarios." },
    { title: "Size the impact", preview: "Estimate the monthly revenue change and its range." },
    { title: "Write a recommendation", preview: "Recommend ship, change or stop, with the risks." },
    { title: "Create a case study", preview: "Your coach helps you turn this into a short case study." },
  ],
});

const CHURN_PREDICTION = lightProject({
  id: "churn-prediction",
  title: "Predict customer churn",
  pathIds: ["data-scientist"],
  shortBrief: "Build a model that flags customers likely to cancel next month, and explain what drives it.",
  brief:
    "Use a sample subscription dataset to build and evaluate a model that predicts which customers are likely to cancel, then explain the main drivers to a non-technical team.",
  skills: ["Python", "Statistics", "Machine learning", "Explaining models"],
  duration: "about 4 weeks in total",
  steps: [
    { title: "Define the prediction question", preview: "Decide exactly what counts as churn and when you predict it." },
    { title: "Load and describe the data", preview: "Load the sample dataset in pandas and summarise it." },
    { title: "Explore churn patterns", preview: "Compare customers who left with those who stayed." },
    { title: "Build features", preview: "Turn raw activity into features a model can use." },
    { title: "Train a baseline model", preview: "Start with logistic regression as a baseline." },
    { title: "Evaluate and improve", preview: "Check precision and recall, then try one better model." },
    { title: "Explain the drivers", preview: "Show which signals matter most, in plain language." },
    { title: "Create a case study", preview: "Your coach helps you turn this into a short write-up." },
  ],
});

/** All simulated projects (static content). Progress lives in the store. */
export const PROJECTS: ProjectContent[] = [ONBOARDING_FUNNEL, ...MORE_PA_PROJECTS, PRICING_CHANGE, CHURN_PREDICTION];

export function getProject(id: string): ProjectContent | undefined {
  return PROJECTS.find((p) => p.id === id);
}

export function projectsForPath(pathId: string): ProjectContent[] {
  return PROJECTS.filter((p) => p.pathIds.includes(pathId));
}

/** Project steps covered by a phase's weekly project task, if mapped. */
export function phaseProjectSteps(phaseId: string): { projectId: string; stepIds: string[] } | null {
  const stepIds = FUNNEL_PHASE_STEPS[phaseId];
  return stepIds ? { projectId: ONBOARDING_FUNNEL.id, stepIds } : null;
}
