/**
 * Whole-project review. The model assesses against the project's rubric and quotes the user's
 * work; code verifies every quote and applies the skill-evidence rules. Demo mode returns a
 * clearly labelled scripted review that can never mark a skill as demonstrated.
 */
import type { ProjectContent, ProjectReview, ReviewDimension } from "@/domain/types";
import { getProject } from "@/data/projects";
import { evaluator } from "@/services/evaluation";
import { decideSkillLevels, normalizeWork, reviewRubricFor, verifyQuote, workHash } from "@/features/review/evidence";
import { uid } from "@/lib/id";
import { AIError } from "../errors";
import { cleanText } from "../guard";
import { BASE_POLICY, PROJECT_REVIEW_TASK } from "../policy";
import { ProjectReviewSchema, type ProjectReviewOutput } from "../schemas";
import { assemble, bullets, renderData, untrusted } from "../context/builder";
import { recordMock, runModel, type AIRuntime } from "../runtime";

export interface ReviewInput {
  projectId: string;
  work: Record<string, Record<string, string>>;
  completedStepIds: string[];
  submitted: boolean;
  learner: { role: string; goal: string | null };
}

export const AI_REVIEW_NOTE = "AI review of a simulated project with fictional data. It's feedback on your reasoning, not verification by an employer, and it can be wrong.";

/** Keep only known steps/prompts, cleaned — the same normalisation the browser uses for the work hash. */
export const cleanWork = (content: ProjectContent, raw: ReviewInput["work"]) => normalizeWork(content, raw);

const capPoints = (xs: { point: string; stepId: string | null }[], content: ProjectContent, n: number) =>
  xs
    .map((x) => ({ point: cleanText(x.point, 400).trim(), stepId: content.steps.some((s) => s.id === x.stepId) ? x.stepId : null }))
    .filter((x) => x.point)
    .slice(0, n);
const capList = (xs: string[], n: number) => xs.map((x) => cleanText(x, 400).trim()).filter(Boolean).slice(0, n);

/** Model output → ProjectReview, with quotes verified and skill levels decided by rule. Pure; unit-tested. */
export function toProjectReview(
  out: ProjectReviewOutput,
  args: { content: ProjectContent; work: Record<string, Record<string, string>>; completedStepIds: string[]; submitted: boolean; model: string; now?: string },
  notes: string[] = [],
): ProjectReview {
  const { content, work } = args;
  const rubric = reviewRubricFor(content);
  const byId = new Map(out.dimensions.map((d) => [d.id, d]));
  const dimensions: ReviewDimension[] = rubric.dimensions.map((r) => {
    const d = byId.get(r.id);
    if (!d) {
      notes.push("review_unassessed_dimension");
      return { id: r.id, label: r.label, rating: "not_shown", comment: "Not assessed by the reviewer.", evidence: "", evidenceVerified: false, stepId: null };
    }
    const quote = cleanText(d.evidence, 300).trim();
    const verified = !!quote && verifyQuote(quote, work);
    if (quote && !verified) notes.push("review_quote_unverified");
    return {
      id: r.id,
      label: r.label,
      rating: d.rating,
      comment: cleanText(d.comment, 500),
      evidence: verified ? quote : "",
      evidenceVerified: verified,
      stepId: content.steps.some((s) => s.id === d.stepId) ? d.stepId : null,
    };
  });
  const allStepsComplete = content.steps.every((s) => args.completedStepIds.includes(s.id));
  const skills = decideSkillLevels({
    rubric,
    dimensions,
    aiSkills: out.skills.map((k) => ({ skill: k.skill, supported: k.supported, evidence: cleanText(k.evidence, 300), explanation: cleanText(k.explanation, 400) })),
    work,
    submitted: args.submitted,
    allStepsComplete,
    confidence: out.confidence,
    ai: true,
  });
  return {
    id: uid(),
    reviewedAt: args.now ?? new Date().toISOString(),
    mode: "ai",
    model: args.model,
    workHash: workHash(work),
    submitted: args.submitted,
    headline: cleanText(out.headline, 140).trim() || "Here's my read on your project",
    summary: cleanText(out.summary, 800),
    didWell: capPoints(out.didWell, content, 5),
    improve: capPoints(out.improve, content, 5),
    reasoning: { strengths: cleanText(out.reasoning.strengths, 800), weaknesses: cleanText(out.reasoning.weaknesses, 800) },
    recommendations: capList(out.recommendations, 5),
    whyItMatters: cleanText(out.whyItMatters, 600),
    nextSteps: capList(out.nextSteps, 4),
    dimensions,
    skills,
    confidence: out.confidence,
    limitation: allStepsComplete ? AI_REVIEW_NOTE : `${AI_REVIEW_NOTE} Some steps aren't complete yet, so parts of the project weren't reviewed.`,
  };
}

/** Demo mode: built from the rule-based step checks. Labelled; never demonstrates a skill. */
export function scriptedReview(content: ProjectContent, work: Record<string, Record<string, string>>, completedStepIds: string[], submitted: boolean): ProjectReview {
  const rubric = reviewRubricFor(content);
  const steps = content.steps.map((s) => ({ s, e: evaluator.step(s, work[s.id] ?? {}) }));
  const done = steps.filter((x) => completedStepIds.includes(x.s.id));
  const dimensions: ReviewDimension[] = rubric.dimensions.map((d) => ({ id: d.id, label: d.label, rating: "not_shown", comment: "Not assessed in demo mode.", evidence: "", evidenceVerified: false, stepId: null }));
  return {
    id: uid(),
    reviewedAt: new Date().toISOString(),
    mode: "scripted",
    model: null,
    workHash: workHash(work),
    submitted,
    headline: "Demo mode: a scripted summary, not an AI review",
    summary: `You've completed ${done.length} of ${content.steps.length} steps. This summary comes from the automatic step checks. Connect an AI provider for a full review of your reasoning.`,
    didWell: done.flatMap((x) => x.e.didWell.slice(0, 1).map((point) => ({ point, stepId: x.s.id }))).slice(0, 4),
    improve: done.flatMap((x) => x.e.missed.slice(0, 1).map((point) => ({ point, stepId: x.s.id }))).slice(0, 4),
    reasoning: { strengths: "Not assessed in demo mode.", weaknesses: "Not assessed in demo mode." },
    recommendations: [],
    whyItMatters: "In a real team, a clear, evidenced analysis is what turns a finding into a decision.",
    nextSteps: content.steps.filter((s) => !completedStepIds.includes(s.id)).map((s) => `Complete "${s.title}"`).slice(0, 3),
    dimensions,
    skills: decideSkillLevels({ rubric, dimensions, aiSkills: [], work, submitted, allStepsComplete: done.length === content.steps.length, confidence: "low", ai: false }),
    confidence: "low",
    limitation: "Demo mode: scripted from rule-based checks, not AI. It can't mark skills as demonstrated.",
  };
}

function reviewContext(content: ProjectContent, work: Record<string, Record<string, string>>, input: ReviewInput, budget: number) {
  const rubric = reviewRubricFor(content);
  const reference = content.steps
    .flatMap((s) => s.prompts.map((p) => (p.expected ? `${s.id}/${p.id} "${p.label}": ≈${p.expected.value}${p.expected.unit ?? ""} (±${p.expected.tolerance})` : p.best ? `${s.id}/${p.id} "${p.label}": best choice "${p.best}"` : "")))
    .filter(Boolean);
  return assemble(
    [
      { id: "brief", title: "Project brief (simulated, fictional data)", priority: 1, text: [`${content.title}`, `Scenario: ${content.scenario}`, `Business context: ${content.businessContext}`, `Objective: ${content.objective}`, `Expected outcome: ${content.expectedOutcome}`, `Completion criteria:\n${bullets(content.completionCriteria)}`].join("\n") },
      { id: "rubric", title: "Review rubric (use these dimension ids)", priority: 1, text: rubric.dimensions.map((d) => `${d.id}: ${d.label} — look for: ${d.lookFor}`).join("\n") + `\n\nSkills to assess: ${rubric.skills.map((k) => k.skill).join(", ")}` },
      { id: "steps", title: "Steps", priority: 1, text: content.steps.map((s) => `${s.id}: ${s.title} — ${s.objective}${input.completedStepIds.includes(s.id) ? "" : " (NOT COMPLETED)"}\n  Done when: ${s.criteria.join("; ")}`).join("\n") },
      { id: "reference", title: "Reference answers for checkable questions", priority: 2, text: reference.join("\n") },
      { id: "data", title: "The data the user had", priority: 2, text: content.data.map(renderData).join("\n\n") },
      { id: "learner", title: "Learner", priority: 3, text: `Role: ${untrusted("profile", input.learner.role || "not given")}\nGoal: ${input.learner.goal ?? "not chosen"}\nSubmitted: ${input.submitted ? "yes" : "not yet"}` },
      {
        id: "work",
        title: "The user's work, by step (quote from here only)",
        priority: 1,
        text: content.steps
          .map((s) => `### ${s.id}: ${s.title}\n${untrusted("user_project_work", s.prompts.map((p) => `${p.label}: ${work[s.id][p.id] ?? "(blank)"}`).join("\n"))}`)
          .join("\n\n"),
      },
    ],
    budget,
  );
}

export async function reviewProject(rt: AIRuntime, input: ReviewInput, signal?: AbortSignal): Promise<{ mode: "openai" | "mock"; review: ProjectReview }> {
  const content = getProject(input.projectId);
  if (!content) throw new AIError("bad_request", "unknown project");
  const work = cleanWork(content, input.work);
  if (!Object.values(work).some((a) => Object.keys(a).length)) throw new AIError("bad_request", "no work to review");
  const completed = input.completedStepIds.filter((id) => content.steps.some((s) => s.id === id));
  const started = Date.now();

  if (rt.config.mode === "mock") {
    const review = scriptedReview(content, work, completed, input.submitted);
    recordMock(rt, "project_review", started);
    return { mode: "mock", review };
  }
  if (rt.config.mode !== "openai") throw new AIError("not_configured", rt.config.modeReason);

  // The work section is essential; give reviews a larger budget than chat.
  const ctx = reviewContext(content, work, input, rt.config.maxContextChars * 2);
  const notes: string[] = [];
  const key = `review:${content.id}:${workHash(work)}:${input.submitted}:${completed.length}`;
  const { value, reused } = await rt.cache.run(key, async () => {
    const res = await runModel(rt, { purpose: "project_review", instructions: `${BASE_POLICY}\n\n${PROJECT_REVIEW_TASK}`, input: ctx.text, schema: ProjectReviewSchema, schemaName: "project_review", contextChars: ctx.chars, truncated: ctx.truncated, signal }, notes);
    return toProjectReview(res.data, { content, work, completedStepIds: completed, submitted: input.submitted, model: res.model }, notes);
  });
  if (reused) notes.push("dedupe_hit");
  return { mode: "openai", review: value };
}
