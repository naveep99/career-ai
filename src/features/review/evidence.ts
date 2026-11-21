/**
 * Skill-evidence rules for whole-project reviews. Pure, shared by the server (deciding levels)
 * and the store (applying them). The AI only *assesses*; these rules decide what a skill becomes.
 */
import type { EvidenceRef, ProjectContent, ProjectProgress, ProjectReview, ProjectReviewRubric, ReviewDimension, Skill, SkillAssessment } from "@/domain/types";
import { skillId } from "@/features/onboarding/profile";
import { shortHash } from "@/features/plan/actions";

/** The project's own rubric, or one derived from its completion criteria. */
export function reviewRubricFor(content: ProjectContent): ProjectReviewRubric {
  if (content.review) return content.review;
  const dimensions = content.completionCriteria.map((c, i) => ({ id: `c${i + 1}`, label: c, lookFor: c }));
  return { dimensions, skills: content.skills.map((skill) => ({ skill, requires: dimensions.map((d) => d.id) })) };
}

/**
 * The user's work in one canonical form, used by the browser and the server alike (so the work hash
 * of what was reviewed matches what's on screen): known steps and prompts only, control characters
 * removed, trimmed, capped, blanks dropped.
 */
export function normalizeWork(content: ProjectContent, raw: Record<string, Record<string, string> | undefined>): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  for (const step of content.steps) {
    out[step.id] = {};
    for (const p of step.prompts) {
      const v = raw[step.id]?.[p.id];
      const clean = typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, 6000) : "";
      if (clean) out[step.id][p.id] = clean;
    }
  }
  return out;
}

/** Everything the user wrote, per step, for fingerprinting and quote checks. */
export function projectWork(content: ProjectContent, progress: ProjectProgress | undefined): Record<string, Record<string, string>> {
  return normalizeWork(content, Object.fromEntries(content.steps.map((s) => [s.id, progress?.steps[s.id]?.answers])));
}

export function workHash(work: Record<string, Record<string, string>>): string {
  return shortHash(JSON.stringify(Object.keys(work).sort().map((k) => [k, Object.keys(work[k]).sort().map((p) => [p, work[k][p].trim()])])));
}

const norm = (t: string) => t.toLowerCase().replace(/[“”"'‘’`]/g, "").replace(/\s+/g, " ").trim();

/** A quote counts only if it appears in the user's own work (case/whitespace-insensitive) and is long enough to mean something. */
export function verifyQuote(quote: string, work: Record<string, Record<string, string>>): boolean {
  const q = norm(quote).replace(/(\.\.\.|…)$/, "").trim();
  if (q.length < 12) return false;
  return Object.values(work).some((answers) => Object.values(answers).some((a) => norm(a).includes(q)));
}

/**
 * Decide each skill's evidence level from the review's dimension ratings.
 * "demonstrated" needs: the project submitted, every step complete, the AI judging the skill supported,
 * every required dimension rated strong with a verified quote, and the reviewer not reporting low confidence.
 */
export function decideSkillLevels(args: {
  rubric: ProjectReviewRubric;
  dimensions: ReviewDimension[];
  aiSkills: { skill: string; supported: boolean; evidence: string; explanation: string }[];
  work: Record<string, Record<string, string>>;
  submitted: boolean;
  allStepsComplete: boolean;
  confidence: "high" | "medium" | "low";
  ai: boolean;
}): SkillAssessment[] {
  const byId = new Map(args.dimensions.map((d) => [d.id, d]));
  const label = (id: string) => args.rubric.dimensions.find((d) => d.id === id)?.label ?? id;
  return args.rubric.skills.map(({ skill, requires }) => {
    const a = args.aiSkills.find((x) => x.skill.toLowerCase() === skill.toLowerCase());
    const evidenceVerified = !!a?.evidence && verifyQuote(a.evidence, args.work);
    const unmet = requires.filter((id) => {
      const d = byId.get(id);
      return !d || d.rating !== "strong" || !d.evidenceVerified;
    });
    const base = { skill, requires: requires.map(label), unmet: unmet.map(label), evidence: evidenceVerified ? a!.evidence : "", evidenceVerified };
    if (!args.ai || !a) {
      return { ...base, level: args.submitted ? "evidence_submitted" : "practiced", explanation: args.ai ? "The review didn't assess this skill." : "Demo mode: no AI review, so this stays as practice." };
    }
    if (!a.supported || !evidenceVerified) {
      const why = !a.supported ? a.explanation : "The review couldn't point to a passage in your work that shows it.";
      return { ...base, level: args.submitted ? "evidence_submitted" : "practiced", explanation: why };
    }
    const blockers: string[] = [];
    if (!args.submitted) blockers.push("submit the project");
    if (!args.allStepsComplete) blockers.push("complete every step");
    if (unmet.length) blockers.push(`strengthen ${base.unmet.join(", ").toLowerCase()}`);
    if (args.confidence === "low") blockers.push("get a confident review (the reviewer was unsure)");
    if (blockers.length) return { ...base, level: "ai_reviewed", explanation: `${a.explanation} To count as demonstrated: ${blockers.join("; ")}.` };
    return { ...base, level: "demonstrated", explanation: a.explanation };
  });
}

const REVIEW_NOTE = "AI-reviewed simulated project";

/**
 * Apply a review to the user's skills. Only "demonstrated" assessments change a skill's status;
 * a skill previously demonstrated by an earlier review of this same project falls back to practised
 * if the new review no longer supports it. Other projects' evidence is untouched.
 */
export function applyReviewToSkills(skills: Skill[], content: ProjectContent, review: ProjectReview): Skill[] {
  const ref: EvidenceRef = { kind: "ai_review", refId: content.id, label: `${content.title} (${REVIEW_NOTE})`, at: review.reviewedAt };
  const demonstrated = new Set(review.skills.filter((k) => k.level === "demonstrated").map((k) => skillId(k.skill)));
  return skills.map((k): Skill => {
    const hadThis = k.evidence.some((e) => e.kind === "ai_review" && e.refId === content.id);
    const others = k.evidence.filter((e) => !(e.kind === "ai_review" && e.refId === content.id));
    if (demonstrated.has(k.id)) return { ...k, status: "demonstrated", note: `Shown in ${REVIEW_NOTE}`, evidence: [...others, ref] };
    if (!hadThis) return k;
    const stillShown = others.some((e) => e.kind === "ai_review");
    return { ...k, status: stillShown ? "demonstrated" : "practiced", note: stillShown ? k.note : "Practised", evidence: others };
  }).concat(
    // A demonstrated skill the user didn't have on their list yet.
    review.skills
      .filter((a) => a.level === "demonstrated" && !skills.some((k) => k.id === skillId(a.skill)))
      .map((a) => ({ id: skillId(a.skill), name: a.skill, status: "demonstrated" as const, note: `Shown in ${REVIEW_NOTE}`, evidence: [ref] })),
  );
}
