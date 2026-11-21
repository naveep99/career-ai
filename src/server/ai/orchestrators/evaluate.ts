/**
 * Written-answer evaluation. Choice and numeric answers never come here (answer keys are exact).
 * Too-short answers are answered deterministically without a model call.
 */
import type { AiFeedback, AnswerValue, Evaluation, Exercise } from "@/domain/types";
import { getPracticeSet } from "@/data/practice";
import { evaluateExercise, wordCount } from "@/features/evaluation/evaluate";
import { shortHash } from "@/features/plan/actions";
import { AIError } from "../errors";
import { cleanText } from "../guard";
import { BASE_POLICY, PRACTICE_EVAL_TASK } from "../policy";
import { PracticeEvalSchema, type PracticeEvalOutput } from "../schemas";
import { assemble, renderData, untrusted } from "../context/builder";
import { recordMock, runModel, type AIRuntime } from "../runtime";

export interface EvaluateInput {
  setId: string;
  exerciseId: string;
  answer: Extract<AnswerValue, { type: "text" } | { type: "structured" }>;
  hintsUsed: number;
  previous: { outcome: Evaluation["outcome"]; missed: string[] } | null;
  learner: { role: string; goal: string | null };
}

type Written = Extract<Exercise, { type: "text" } | { type: "structured" }>;

export const AI_EVAL_NOTE = "AI feedback can be wrong. Treat it as a second opinion and compare with the model answer.";

/** The exercise's own rubric, flattened (structured exercises have one rubric per field). */
export function rubricOf(ex: Written): { id: string; label: string }[] {
  if (ex.type === "text") return ex.rubric.map((c) => ({ id: c.id, label: c.label }));
  return ex.fields.flatMap((f) => f.rubric.map((c) => ({ id: `${f.id}.${c.id}`, label: `${f.label}: ${c.label}` })));
}

export function answerText(ex: Written, answer: EvaluateInput["answer"]): string {
  if (ex.type === "text" && answer.type === "text") return answer.text;
  if (ex.type === "structured" && answer.type === "structured") return ex.fields.map((f) => `${f.label}: ${answer.fields[f.id]?.trim() || "(blank)"}`).join("\n");
  throw new AIError("bad_request", "answer type");
}

const SCORE: Record<Evaluation["outcome"], number> = { strong: 1, partial: 0.6, needs_work: 0.25, unclear: 0 };
const cap = (xs: string[], n: number, len = 300) => xs.map((x) => cleanText(x, len).trim()).filter(Boolean).slice(0, n);

/** Model output → Evaluation. Unknown rubric ids are ignored; unassessed ones are reported as such. */
export function toEvaluation(out: PracticeEvalOutput, ex: Written, notes: string[] = []): Evaluation {
  const rubric = rubricOf(ex);
  const byId = new Map(out.criteria.map((c) => [c.id, c]));
  if (out.criteria.some((c) => !rubric.some((r) => r.id === c.id))) notes.push("eval_unknown_criteria");
  const criteria: AiFeedback["criteria"] = rubric.map((r) => {
    const c = byId.get(r.id);
    if (!c) notes.push("eval_unassessed_criterion");
    return { id: r.id, label: r.label, assessment: c?.assessment ?? "missing", note: c ? cleanText(c.note, 300) : "Not assessed by the reviewer." };
  });
  const outcome: Evaluation["outcome"] = out.assessable ? out.outcome : "unclear";
  return {
    outcome,
    score: SCORE[outcome],
    headline: cleanText(out.headline, 120).trim() || (outcome === "unclear" ? "I can't assess this reliably" : "Here's my read"),
    didWell: cap(out.didWell, 3),
    missed: cap(out.missed, 3),
    criteria: criteria.map((c) => ({ id: c.id, label: c.label, met: c.assessment === "met" })),
    method: "ai",
    limitation: out.assessable ? AI_EVAL_NOTE : `I couldn't assess this reliably${out.uncertaintyReason ? `: ${cleanText(out.uncertaintyReason, 300)}` : "."} Use the self-review below.`,
    ai: {
      whyItMatters: cleanText(out.whyItMatters, 500),
      improvement: cleanText(out.improvement, 500),
      nextStep: cleanText(out.nextStep, 300),
      alternativeView: out.alternativeView ? cleanText(out.alternativeView, 400) : null,
      criteria,
    },
  };
}

function tooShort(ex: Written, n: number): Evaluation {
  return {
    outcome: "unclear",
    score: 0,
    headline: "Add a little more detail",
    didWell: [],
    missed: [],
    method: "rubric",
    limitation: `Your answer is ${n} word${n === 1 ? "" : "s"}. At least ${ex.minWords} gives enough to judge your reasoning fairly, so I haven't sent it for AI feedback. Add your reasoning, or compare with the model answer below.`,
  };
}

export async function evaluateWritten(rt: AIRuntime, input: EvaluateInput, signal?: AbortSignal): Promise<{ mode: "openai" | "mock"; evaluation: Evaluation }> {
  const set = getPracticeSet(input.setId);
  const ex = set?.exercises.find((e) => e.id === input.exerciseId);
  if (!set || !ex || (ex.type !== "text" && ex.type !== "structured")) throw new AIError("bad_request", "unknown written exercise");
  const started = Date.now();

  if (rt.config.mode === "mock") {
    const evaluation = evaluateExercise(ex, input.answer);
    recordMock(rt, "practice_eval", started);
    return { mode: "mock", evaluation };
  }
  if (rt.config.mode !== "openai") throw new AIError("not_configured", rt.config.modeReason);

  const text = cleanText(answerText(ex, input.answer), 6000);
  const n = wordCount(text.replace(/^[^:\n]+: /gm, ""));
  if (n < ex.minWords) return { mode: "openai", evaluation: tooShort(ex, n) };

  const rubric = rubricOf(ex);
  const reference = ex.type === "text" ? ex.modelAnswer : ex.fields.map((f) => `${f.label}: ${ex.modelAnswer[f.id] ?? ""}`).join("\n");
  const ctx = assemble(
    [
      { id: "exercise", title: "Exercise", priority: 1, text: [`${ex.title} (${ex.level}, skill: ${ex.skill}, context: ${ex.context})`, `Scenario: ${ex.scenario}`, `Question: ${ex.question}`, ex.type === "structured" ? `Fields: ${ex.fields.map((f) => f.label).join(" | ")}` : ""].join("\n") },
      { id: "data", title: "Data shown to the user", priority: 2, text: (ex.data ?? []).map(renderData).join("\n\n") },
      { id: "rubric", title: "Rubric for this exercise (use these ids)", priority: 1, text: rubric.map((r) => `${r.id}: ${r.label}`).join("\n") },
      { id: "reference", title: "Reference material (one good answer and the reasoning; not the only acceptable answer)", priority: 2, text: `Reference answer:\n${reference}\n\nExplanation: ${ex.explanation}\nBetter thinking: ${ex.betterThinking}` },
      {
        id: "learner",
        title: "Learner",
        priority: 3,
        text: [`Role: ${untrusted("profile", input.learner.role || "not given")}`, `Goal: ${input.learner.goal ?? "not chosen"}`, `Hints used on this exercise: ${input.hintsUsed}`, input.previous ? `Previous attempt: ${input.previous.outcome}; missed: ${input.previous.missed.join("; ") || "nothing listed"}` : "First attempt."].join("\n"),
      },
      { id: "answer", title: "The user's answer", priority: 1, text: untrusted("user_answer", text) },
    ],
    rt.config.maxContextChars,
  );
  const notes: string[] = [];
  const key = `eval:${shortHash(JSON.stringify([input.setId, input.exerciseId, text, input.previous]))}`;
  const { value, reused } = await rt.cache.run(key, async () => {
    const res = await runModel(rt, { purpose: "practice_eval", instructions: `${BASE_POLICY}\n\n${PRACTICE_EVAL_TASK}`, input: ctx.text, schema: PracticeEvalSchema, schemaName: "practice_evaluation", contextChars: ctx.chars, truncated: ctx.truncated, signal }, notes);
    return toEvaluation(res.data, ex, notes);
  });
  if (reused) notes.push("dedupe_hit");
  return { mode: "openai", evaluation: value };
}
