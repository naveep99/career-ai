import type { AnswerValue, Evaluation, Exercise, ProjectReview, ProjectStepDef } from "@/domain/types";
import { evaluateExercise, evaluateStep } from "@/features/evaluation/evaluate";
import { postAI } from "@/services/ai/client";

/**
 * Evaluation seam.
 *  - exercise / step: instant, deterministic (answer keys for choice and numeric; rule-based step checks)
 *  - written: written practice answers, reviewed on the server (AI, or the rule-based check in demo mode)
 *  - project: whole-project review on the server
 */
export interface EvaluationService {
  exercise(ex: Exercise, answer: AnswerValue): Evaluation;
  step(step: ProjectStepDef, answers: Record<string, string>): Evaluation;
}

export const evaluator: EvaluationService = {
  exercise: evaluateExercise,
  step: (s, answers) => evaluateStep(s.prompts, answers, s.criteria),
};

/** Written answers are the ones worth a reviewer; everything else has an exact key. */
export const needsReviewer = (ex: Exercise) => ex.type === "text" || ex.type === "structured";

export interface WrittenEvaluationRequest {
  setId: string;
  exerciseId: string;
  answer: Extract<AnswerValue, { type: "text" } | { type: "structured" }>;
  hintsUsed: number;
  previous: { outcome: Evaluation["outcome"]; missed: string[] } | null;
  learner: { role: string; goal: string | null };
}

export async function evaluateWrittenRemote(req: WrittenEvaluationRequest, signal?: AbortSignal): Promise<Evaluation> {
  return (await postAI<{ evaluation: Evaluation }>("/api/ai/evaluate", req, signal)).evaluation;
}

export interface ProjectReviewRequest {
  projectId: string;
  work: Record<string, Record<string, string>>;
  completedStepIds: string[];
  submitted: boolean;
  learner: { role: string; goal: string | null };
}

export async function reviewProjectRemote(req: ProjectReviewRequest, signal?: AbortSignal): Promise<ProjectReview> {
  return (await postAI<{ review: ProjectReview }>("/api/ai/review", req, signal)).review;
}
