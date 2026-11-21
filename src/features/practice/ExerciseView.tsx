"use client";

import { useId, useState } from "react";
import type { AnswerValue, Attempt, Exercise, ExerciseProgress } from "@/domain/types";
import { useAppStore } from "@/store";
import { exerciseDone } from "@/domain/selectors";
import { Tag } from "@/components/ui/Badges";
import { Button } from "@/components/ui/Button";
import { Disclosure } from "@/components/ui/Disclosure";
import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/cn";
import { DataBlocks } from "./DataBlocks";
import { FeedbackPanel, OUTCOME } from "./FeedbackPanel";

type Draft = { choice: string; multi: string[]; num: string; text: string; fields: Record<string, string> };
const emptyDraft = (): Draft => ({ choice: "", multi: [], num: "", text: "", fields: {} });

function draftFrom(a: AnswerValue | undefined): Draft {
  const d = emptyDraft();
  if (a?.type === "text") d.text = a.text;
  if (a?.type === "structured") d.fields = { ...a.fields };
  return d; // choices are cleared on retry so the user rethinks
}

function answerSummary(ex: Exercise, a: AnswerValue): string {
  if (a.type === "single" && "options" in ex) return ex.options.find((o) => o.id === a.id)?.text ?? "";
  if (a.type === "multi" && "options" in ex) return a.ids.map((id) => ex.options.find((o) => o.id === id)?.text).join("; ");
  if (a.type === "numeric") return `${a.value}${ex.type === "numeric" ? (ex.unit ?? "") : ""}`;
  if (a.type === "text") return a.text;
  if (a.type === "structured") return Object.values(a.fields).join(" · ");
  return "";
}

/**
 * One exercise: scenario, data, question, the right input for its type, progressive hints,
 * submission with feedback, retry (keeping every attempt) and a reviewed state.
 */
export function ExerciseView({ setId, exercise: ex, progress }: { setId: string; exercise: Exercise; progress?: ExerciseProgress }) {
  const submit = useAppStore((s) => s.submitPracticeAnswer);
  const hint = useAppStore((s) => s.takePracticeHint);
  const selfReview = useAppStore((s) => s.selfReviewExercise);
  const aiKey = `practice:${setId}:${ex.id}`;
  const reviewing = useAppStore((s) => !!s.aiPending[aiKey]);
  const aiError = useAppStore((s) => s.aiErrors[aiKey]);
  const attempts = progress?.attempts ?? [];
  const last: Attempt | undefined = attempts[attempts.length - 1];
  const [retrying, setRetrying] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => draftFrom(last?.answer));
  const [explain, setExplain] = useState(false);
  const [checked, setChecked] = useState<string[]>([]);
  const qid = useId();

  const showingFeedback = !!last && !retrying;
  const hintsUsed = progress?.hintsUsed ?? 0;
  const done = exerciseDone(progress);
  const strong = last?.evaluation.outcome === "strong";

  const answer = (): AnswerValue | null => {
    switch (ex.type) {
      case "single":
        return draft.choice ? { type: "single", id: draft.choice } : null;
      case "multi":
        return draft.multi.length ? { type: "multi", ids: draft.multi } : null;
      case "numeric": {
        const v = Number(draft.num.replace(/[%,\s]/g, ""));
        return draft.num.trim() && Number.isFinite(v) ? { type: "numeric", value: v } : null;
      }
      case "text":
        return draft.text.trim() ? { type: "text", text: draft.text.trim() } : null;
      case "structured":
        return ex.fields.every((f) => (draft.fields[f.id] ?? "").trim()) ? { type: "structured", fields: draft.fields } : null;
    }
  };
  const a = answer();

  const doSubmit = async () => {
    if (!a || reviewing) return;
    // Written answers are reviewed on the server: keep the form (and the draft) until the result arrives.
    await submit(setId, ex.id, a);
    if (useAppStore.getState().aiErrors[aiKey]) return;
    setRetrying(false);
    setExplain(false);
  };

  const improvement = (() => {
    if (attempts.length < 2) return null;
    const rank = { needs_work: 0, unclear: 1, partial: 2, strong: 3 } as const;
    const prev = attempts[attempts.length - 2].evaluation.outcome;
    const now = attempts[attempts.length - 1].evaluation.outcome;
    if (rank[now] > rank[prev]) return `Improved from "${OUTCOME[prev].label}" to "${OUTCOME[now].label}".`;
    if (rank[now] < rank[prev]) return `Your earlier attempt scored higher ("${OUTCOME[prev].label}"). Compare the two.`;
    return null;
  })();

  return (
    <article aria-labelledby={qid} className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Tag tone="muted">{ex.level}</Tag>
        <Tag tone="info">{ex.skill}</Tag>
        <span className="text-[12.5px] text-sub">{ex.context}</span>
        {done && (
          <span className="ml-auto flex items-center gap-1 text-[12.5px] font-semibold text-good">
            <CheckIcon size={13} strokeWidth={3} />
            Done
          </span>
        )}
      </div>
      <h2 className="m-0 font-display text-[22px] leading-[1.2] font-bold">{ex.title}</h2>
      <p className="m-0 text-[15px] leading-[1.55]">{ex.scenario}</p>
      {ex.data && <DataBlocks blocks={ex.data} />}
      <p id={qid} className="m-0 text-[16px] leading-[1.45] font-semibold">
        {ex.question}
      </p>

      {/* Input */}
      <fieldset disabled={showingFeedback} className="m-0 border-0 p-0">
        <legend className="sr-only">Your answer</legend>
        {ex.type === "single" && (
          <div role="radiogroup" aria-labelledby={qid} className="flex flex-col gap-2">
            {ex.options.map((o, i) => {
              const sel = (showingFeedback && last?.answer.type === "single" ? last.answer.id : draft.choice) === o.id;
              return (
                <button
                  key={o.id}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  onClick={() => setDraft({ ...draft, choice: o.id })}
                  className={cn(
                    "flex min-h-[52px] items-center gap-3 rounded-[14px] bg-surface px-3.5 py-2 text-left text-[15px] disabled:cursor-default",
                    sel ? "border-2 border-navy" : "m-px border border-line-2",
                  )}
                >
                  <span aria-hidden="true" className={cn("flex h-[26px] w-[26px] flex-none items-center justify-center rounded-lg text-[13px] font-bold", sel ? "bg-navy text-white" : "bg-muted text-sub")}>
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className={/^SELECT /.test(o.text) ? "font-mono text-[13px] break-all" : ""}>{o.text}</span>
                </button>
              );
            })}
          </div>
        )}
        {ex.type === "multi" && (
          <div role="group" aria-labelledby={qid} className="flex flex-col gap-2">
            <p className="m-0 mb-0.5 text-[13px] text-sub">Select all that apply.</p>
            {ex.options.map((o) => {
              const ids = showingFeedback && last?.answer.type === "multi" ? last.answer.ids : draft.multi;
              const sel = ids.includes(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  role="checkbox"
                  aria-checked={sel}
                  onClick={() => setDraft({ ...draft, multi: sel ? draft.multi.filter((x) => x !== o.id) : [...draft.multi, o.id] })}
                  className={cn(
                    "flex min-h-[52px] items-center gap-3 rounded-[14px] bg-surface px-3.5 py-2 text-left text-[15px] disabled:cursor-default",
                    sel ? "border-2 border-navy" : "m-px border border-line-2",
                  )}
                >
                  <span aria-hidden="true" className={cn("flex h-[22px] w-[22px] flex-none items-center justify-center rounded-[7px]", sel ? "bg-navy" : "border-2 border-line-strong")}>
                    {sel && <CheckIcon size={12} strokeWidth={3} className="text-white" />}
                  </span>
                  {o.text}
                </button>
              );
            })}
          </div>
        )}
        {ex.type === "numeric" && (
          <div className="flex items-center gap-2">
            <label htmlFor={`${qid}-num`} className="sr-only">
              Your answer{ex.unit ? ` in ${ex.unit}` : ""}
            </label>
            <input
              id={`${qid}-num`}
              inputMode="decimal"
              value={showingFeedback && last?.answer.type === "numeric" ? String(last.answer.value) : draft.num}
              onChange={(e) => setDraft({ ...draft, num: e.target.value })}
              placeholder="e.g. 12.5"
              className="h-12 w-40 rounded-xl border border-line-strong bg-surface px-3 text-[16px] tabular-nums"
            />
            {ex.unit && <span className="text-[16px] text-sub">{ex.unit}</span>}
          </div>
        )}
        {ex.type === "text" && (
          <div className="flex flex-col gap-1">
            <label htmlFor={`${qid}-text`} className="sr-only">
              Your answer
            </label>
            <textarea
              id={`${qid}-text`}
              rows={5}
              value={showingFeedback && last?.answer.type === "text" ? last.answer.text : draft.text}
              onChange={(e) => setDraft({ ...draft, text: e.target.value })}
              placeholder={ex.placeholder}
              className="rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-[15px] leading-[1.5]"
            />
            <span className="text-[12px] text-sub">At least {ex.minWords} words helps me check it properly.</span>
          </div>
        )}
        {ex.type === "structured" && (
          <div className="flex flex-col gap-3">
            {ex.fields.map((f) => (
              <div key={f.id} className="flex flex-col gap-1">
                <label htmlFor={`${qid}-${f.id}`} className="text-[13px] font-semibold">
                  {f.label}
                </label>
                <textarea
                  id={`${qid}-${f.id}`}
                  rows={2}
                  value={showingFeedback && last?.answer.type === "structured" ? (last.answer.fields[f.id] ?? "") : (draft.fields[f.id] ?? "")}
                  onChange={(e) => setDraft({ ...draft, fields: { ...draft.fields, [f.id]: e.target.value } })}
                  placeholder={f.placeholder}
                  className="rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-[15px] leading-[1.5]"
                />
              </div>
            ))}
          </div>
        )}
      </fieldset>

      {/* Hints: progressive, never penalised */}
      {ex.hints.length > 0 && (
        <div className="flex flex-col gap-2">
          {ex.hints.slice(0, hintsUsed).map((h, i) => (
            <p key={h} className="m-0 rounded-[14px] bg-warn-soft px-3.5 py-3 text-[14px] leading-[1.5] text-warn-ink">
              <strong className="font-semibold">Hint {i + 1}.</strong> {h}
            </p>
          ))}
          {!showingFeedback && hintsUsed < ex.hints.length && (
            <button type="button" onClick={() => hint(setId, ex.id)} className="h-11 self-start rounded-xl border border-line-strong bg-surface px-3.5 text-[14px] font-semibold text-navy">
              {hintsUsed === 0 ? "Get a hint" : "Another hint"} ({hintsUsed + 1} of {ex.hints.length})
            </button>
          )}
          {hintsUsed > 0 && <span className="text-[12px] text-sub">Hints don&apos;t affect your progress.</span>}
        </div>
      )}

      {!showingFeedback && aiError && !reviewing && (
        <p role="alert" className="m-0 rounded-xl bg-clay-soft px-3.5 py-2.5 text-[14px] leading-[1.45] text-clay-deep">
          {aiError}
        </p>
      )}
      {!showingFeedback && (
        <Button block onClick={doSubmit} disabled={!a || reviewing} aria-describedby={reviewing ? `${qid}-reviewing` : undefined}>
          {reviewing ? "Reviewing your answer…" : aiError ? "Try checking again" : "Check my answer"}
        </Button>
      )}
      {reviewing && (
        <p id={`${qid}-reviewing`} role="status" className="m-0 text-center text-[13px] text-sub">
          Reading your reasoning. This takes a few seconds.
        </p>
      )}

      {showingFeedback && last && (
        <>
          <FeedbackPanel evaluation={last.evaluation} />
          {improvement && (
            <p role="status" className="m-0 rounded-xl bg-good-soft px-3.5 py-2.5 text-[13.5px] text-good-ink">
              {improvement}
            </p>
          )}

          {/* Self-review when the automated check isn't reliable */}
          {(ex.type === "text" || ex.type === "structured") && (last.evaluation.outcome === "unclear" || explain) && !progress?.selfReviewed && (
            <section aria-label="Self-review" className="flex flex-col gap-2.5 rounded-[18px] border border-line-2 p-4">
              <h3 className="m-0 text-[15px] font-semibold">Compare with a model answer</h3>
              <ModelAnswer ex={ex} />
              <p className="m-0 text-[13px] text-sub">Tick what your answer covered, then confirm.</p>
              {(ex.type === "text" ? ex.rubric : ex.fields.flatMap((f) => f.rubric)).map((c) => (
                <label key={c.id} className="flex min-h-11 items-center gap-2.5 text-[14px]">
                  <input type="checkbox" checked={checked.includes(c.id)} onChange={(e) => setChecked(e.target.checked ? [...checked, c.id] : checked.filter((x) => x !== c.id))} className="h-5 w-5 accent-[#263C50]" />
                  {c.label}
                </label>
              ))}
              <Button size="md" variant="outline" onClick={() => selfReview(setId, ex.id, checked)}>
                Confirm my self-review
              </Button>
            </section>
          )}

          {/* Full explanation: shown once it's right, or on request */}
          {(strong || explain) && (
            <section aria-label="Explanation" className="flex flex-col gap-2.5 rounded-[18px] bg-info-soft p-4 animate-rise">
              {ex.type === "numeric" && <Explain label="Working">{ex.working}</Explain>}
              <Explain label="Why">{ex.explanation}</Explain>
              <Explain label="A better way to think about it">{ex.betterThinking}</Explain>
              <Explain label="In the real world">{ex.realWorld}</Explain>
              <Explain label="Next">{ex.nextStep}</Explain>
              {(ex.type === "text" || ex.type === "structured") && strong && <ModelAnswer ex={ex} />}
            </section>
          )}

          <div className="flex flex-wrap gap-2">
            {!strong && (
              <Button
                size="md"
                onClick={() => {
                  setRetrying(true);
                  setDraft(draftFrom(last.answer));
                }}
              >
                Try again
              </Button>
            )}
            {!strong && !explain && (
              <Button size="md" variant="outline" onClick={() => setExplain(true)}>
                Show the explanation
              </Button>
            )}
            {explain && !done && (ex.type !== "text" && ex.type !== "structured") && (
              <Button size="md" variant="outline" onClick={() => selfReview(setId, ex.id, [])}>
                I&apos;ve reviewed this
              </Button>
            )}
          </div>

          {attempts.length > 1 && (
            <Disclosure summary={<span className="text-[14px] font-semibold text-navy">Your attempts ({attempts.length})</span>} buttonClassName="min-h-11">
              <ol className="m-0 mt-1 flex list-none flex-col gap-2 p-0" aria-label="Previous attempts">
                {attempts.map((t, i) => (
                  <li key={t.at + i} className="rounded-xl bg-surface px-3 py-2.5 text-[13.5px]">
                    <span className="font-semibold">Attempt {i + 1}</span> · {OUTCOME[t.evaluation.outcome].label}
                    {t.hintsUsed ? ` · ${t.hintsUsed} hint${t.hintsUsed === 1 ? "" : "s"}` : ""}
                    <span className="mt-1 block text-sub">{answerSummary(ex, t.answer)}</span>
                  </li>
                ))}
              </ol>
            </Disclosure>
          )}
        </>
      )}
    </article>
  );
}

function Explain({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="caps text-[11.5px] text-navy">{label}</div>
      <p className="m-0 mt-0.5 text-[14px] leading-[1.5]">{children}</p>
    </div>
  );
}

function ModelAnswer({ ex }: { ex: Exercise }) {
  if (ex.type === "text") return <p className="m-0 rounded-xl bg-surface px-3 py-2.5 text-[14px] leading-[1.5]">{ex.modelAnswer}</p>;
  if (ex.type === "structured")
    return (
      <dl className="m-0 flex flex-col gap-2 rounded-xl bg-surface px-3 py-2.5">
        {ex.fields.map((f) => (
          <div key={f.id}>
            <dt className="text-[12.5px] font-semibold">{f.label}</dt>
            <dd className="m-0 text-[14px] leading-[1.5]">{ex.modelAnswer[f.id]}</dd>
          </div>
        ))}
      </dl>
    );
  return null;
}
