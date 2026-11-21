/**
 * Rule-based evaluation (no AI). Choice and numeric answers are checked against an answer key;
 * written answers are checked against a rubric of key ideas. When a written answer can't be
 * assessed reliably, the result says so and the UI offers a model answer and self-review.
 */
import type { AnswerValue, Evaluation, Exercise, ProjectPrompt, RubricCriterion } from "@/domain/types";

export const RUBRIC_NOTE =
  "This is an automated check for key ideas, not a human or AI review. It can miss good answers phrased differently, so compare yours with the model answer too.";

const words = (t: string) => t.toLowerCase().match(/[a-z0-9%./₹,→-]+/g) ?? [];
export const wordCount = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

/** A signal matches when every token in it begins some word of the answer (simple stemming). */
export function signalMatches(text: string, signal: string): boolean {
  const lower = text.toLowerCase();
  if (/[^a-z0-9 ]/.test(signal)) {
    // Signals with punctuation or symbols (e.g. "a/b", "5.2", "11,") match as substrings.
    return lower.includes(signal.toLowerCase());
  }
  const ws = words(text);
  return signal
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((tok) => ws.some((w) => w.startsWith(tok)));
}

export function rubricCheck(text: string, rubric: RubricCriterion[]) {
  return rubric.map((c) => ({ id: c.id, label: c.label, met: c.signals.some((sig) => signalMatches(text, sig)) }));
}

const HEADLINE: Record<Evaluation["outcome"], string> = {
  strong: "Strong answer",
  partial: "Partly there",
  needs_work: "Let's rethink this",
  unclear: "I can't check this reliably",
};

/** Score a written answer against a rubric. */
export function evaluateText(text: string, rubric: RubricCriterion[], minWords: number): Evaluation {
  const n = wordCount(text);
  const criteria = rubricCheck(text, rubric);
  const met = criteria.filter((c) => c.met);
  const score = rubric.length ? met.length / rubric.length : 0;
  const base = {
    score,
    criteria,
    method: "rubric" as const,
    didWell: met.map((c) => c.label),
    missed: criteria.filter((c) => !c.met).map((c) => c.label),
  };
  if (n < minWords) {
    return {
      ...base,
      outcome: "unclear",
      headline: "Add a little more detail",
      limitation: `Your answer is ${n} word${n === 1 ? "" : "s"}; at least ${minWords} gives enough to check. ${RUBRIC_NOTE}`,
    };
  }
  if (!rubric.length) {
    return { ...base, outcome: "unclear", headline: HEADLINE.unclear, limitation: "There's no automated check for this step yet. Use the checklist to review your own work." };
  }
  const outcome = score >= 0.75 ? "strong" : score >= 0.4 ? "partial" : n >= minWords * 2 ? "unclear" : "needs_work";
  return {
    ...base,
    outcome,
    headline: HEADLINE[outcome],
    limitation: outcome === "unclear" ? `Your answer is detailed, but I found few of the key ideas I look for. You may have phrased them differently. ${RUBRIC_NOTE}` : RUBRIC_NOTE,
  };
}

export function evaluateExercise(ex: Exercise, answer: AnswerValue): Evaluation {
  switch (ex.type) {
    case "single": {
      if (answer.type !== "single") break;
      const opt = ex.options.find((o) => o.id === answer.id);
      const best = ex.options.find((o) => o.id === ex.correct)!;
      if (answer.id === ex.correct) return { outcome: "strong", score: 1, headline: HEADLINE.strong, didWell: [opt!.feedback], missed: [], method: "answer_key" };
      const partial = ex.partial?.includes(answer.id);
      return {
        outcome: partial ? "partial" : "needs_work",
        score: partial ? 0.5 : 0,
        headline: partial ? "Close" : HEADLINE.needs_work,
        didWell: partial ? [opt!.feedback] : [],
        missed: partial ? [`The best answer is "${best.text}": ${best.feedback}`] : [opt?.feedback ?? "That's not the best option."],
        method: "answer_key",
      };
    }
    case "multi": {
      if (answer.type !== "multi") break;
      const right = answer.ids.filter((id) => ex.correct.includes(id));
      const wrong = answer.ids.filter((id) => !ex.correct.includes(id));
      const missedIds = ex.correct.filter((id) => !answer.ids.includes(id));
      const score = Math.max(0, (right.length - wrong.length) / ex.correct.length);
      const outcome = right.length === ex.correct.length && !wrong.length ? "strong" : score >= 0.5 ? "partial" : "needs_work";
      const fb = (id: string) => ex.options.find((o) => o.id === id)!;
      return {
        outcome,
        score,
        headline: HEADLINE[outcome],
        didWell: right.map((id) => `${fb(id).text}: ${fb(id).feedback}`),
        missed: [
          ...wrong.map((id) => `You selected "${fb(id).text}". ${fb(id).feedback}`),
          ...missedIds.map((id) => `You didn't select "${fb(id).text}". ${fb(id).feedback}`),
        ],
        method: "answer_key",
      };
    }
    case "numeric": {
      if (answer.type !== "numeric") break;
      const v = answer.value;
      const diff = Math.abs(v - ex.answer);
      const unit = ex.unit ?? "";
      if (diff <= ex.tolerance) return { outcome: "strong", score: 1, headline: HEADLINE.strong, didWell: [`${v}${unit} is right. ${ex.working}`], missed: [], method: "answer_key" };
      const mistake = ex.mistakes?.find((m) => Math.abs(v - m.value) <= m.tolerance);
      const close = diff <= ex.tolerance * 4;
      return {
        outcome: close ? "partial" : "needs_work",
        score: close ? 0.5 : 0,
        headline: close ? "Very close" : HEADLINE.needs_work,
        didWell: close ? ["Your method looks right; check your rounding."] : [],
        missed: [mistake?.message ?? (close ? `The answer is ${ex.answer}${unit}.` : "That's not quite it. Check which two numbers you're comparing.")],
        method: "answer_key",
      };
    }
    case "text": {
      if (answer.type !== "text") break;
      return evaluateText(answer.text, ex.rubric, ex.minWords);
    }
    case "structured": {
      if (answer.type !== "structured") break;
      const parts = ex.fields.map((f) => ({ f, e: evaluateText(answer.fields[f.id] ?? "", f.rubric, ex.minWords) }));
      const criteria = parts.flatMap((p) => p.e.criteria ?? []);
      const met = criteria.filter((c) => c.met).length;
      const score = criteria.length ? met / criteria.length : 0;
      const tooShort = parts.filter((p) => wordCount(answer.fields[p.f.id] ?? "") < ex.minWords).map((p) => p.f.label);
      const outcome = tooShort.length ? "unclear" : score >= 0.75 ? "strong" : score >= 0.4 ? "partial" : "needs_work";
      return {
        outcome,
        score,
        headline: tooShort.length ? "Add a little more detail" : HEADLINE[outcome],
        criteria,
        didWell: criteria.filter((c) => c.met).map((c) => c.label),
        missed: criteria.filter((c) => !c.met).map((c) => c.label),
        method: "rubric",
        limitation: tooShort.length ? `Add more to: ${tooShort.join(", ")}. ${RUBRIC_NOTE}` : RUBRIC_NOTE,
      };
    }
  }
  return { outcome: "unclear", score: 0, headline: HEADLINE.unclear, didWell: [], missed: [], method: "answer_key", limitation: "That answer doesn't match this question type." };
}

/** Evaluate one project step from its saved answers. */
export function evaluateStep(prompts: ProjectPrompt[], answers: Record<string, string>, selfCheck: string[]): Evaluation {
  const criteria: { id: string; label: string; met: boolean }[] = [];
  const didWell: string[] = [];
  const missed: string[] = [];
  let written = 0;
  let assessable = 0;
  for (const p of prompts) {
    const a = (answers[p.id] ?? "").trim();
    if (p.kind === "number" && p.expected) {
      const v = Number(a.replace(/[%,\s]/g, ""));
      const ok = a !== "" && Number.isFinite(v) && Math.abs(v - p.expected.value) <= p.expected.tolerance;
      criteria.push({ id: p.id, label: p.label, met: ok });
      (ok ? didWell : missed).push(ok ? `${p.label}: ${a}${p.expected.unit ?? ""} is right.` : `${p.label}: check your calculation.`);
      assessable++;
    } else if (p.kind === "choice" && p.best) {
      const ok = a === p.best;
      criteria.push({ id: p.id, label: p.label, met: ok });
      (ok ? didWell : missed).push(ok ? `${p.label}: "${a}" is the best choice.` : `${p.label}: look again at the data before choosing.`);
      assessable++;
    } else if (p.rubric?.length) {
      const e = evaluateText(a, p.rubric, p.minWords ?? 10);
      (e.criteria ?? []).forEach((c) => criteria.push({ id: `${p.id}:${c.id}`, label: c.label, met: c.met }));
      didWell.push(...e.didWell);
      missed.push(...e.missed);
      written++;
      assessable++;
    } else {
      written++;
    }
  }
  if (!assessable) {
    const checks = selfCheck.map((label, i) => ({ id: `self-${i}`, label, met: false }));
    return {
      outcome: "unclear",
      score: 0,
      headline: "Review your own work",
      criteria: checks,
      didWell: [],
      missed: [],
      method: "rubric",
      limitation: "There's no automated check for this step yet. Use the completion criteria as a checklist.",
    };
  }
  const score = criteria.length ? criteria.filter((c) => c.met).length / criteria.length : 0;
  const outcome = score >= 0.75 ? "strong" : score >= 0.4 ? "partial" : "needs_work";
  return {
    outcome,
    score,
    headline: HEADLINE[outcome],
    criteria,
    didWell,
    missed,
    method: written ? "rubric" : "answer_key",
    limitation: written ? RUBRIC_NOTE : undefined,
  };
}
