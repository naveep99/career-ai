"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import type { CoachContextKey, ProjectContent } from "@/domain/types";
import { useAppStore } from "@/store";
import { useHydrated } from "@/store/hydration";
import { projectStats, projectSteps, type StepView } from "@/domain/selectors";
import { PageHeader, Screen, ScrollBody, StickyFooter } from "@/components/ui/Screen";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Tag } from "@/components/ui/Badges";
import { ProgressBar } from "@/components/ui/Progress";
import { Disclosure } from "@/components/ui/Disclosure";
import { Sheet } from "@/components/ui/Sheet";
import { CoachSheet } from "@/components/chat/CoachSheet";
import { CheckIcon, ChevronDownIcon } from "@/components/icons";
import { DataBlocks } from "@/features/practice/DataBlocks";
import { FeedbackPanel } from "@/features/practice/FeedbackPanel";
import { cn } from "@/lib/cn";
import { lowerMid } from "@/lib/text";

const subscribeHash = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** Prototype 14 — a guided analytical working environment for a simulated project. */
export function ProjectWorkspace({ content }: { content: ProjectContent }) {
  const prog = useAppStore((s) => s.projects[content.id]);
  const evidence = useAppStore((s) => s.evidence.find((e) => e.kind === "project" && e.refId === content.id));
  const startProject = useAppStore((s) => s.startProject);
  const submitProject = useAppStore((s) => s.submitProject);
  const hydrated = useHydrated();
  const views = projectSteps(content, prog);
  const stats = projectStats(content, prog);
  const started = !!prog && prog.status !== "recommended" && prog.status !== "queued";
  const [openChoice, setOpen] = useState<string | null | undefined>(undefined);
  const [coachStep, setCoachStep] = useState<number | null>(null);
  const [confirm, setConfirm] = useState(false);
  // Open by default only before the project starts (derived at render, after saved data loads).
  const [aboutChoice, setAbout] = useState<boolean | undefined>(undefined);
  const current = stats.currentIndex >= 0 ? views[stats.currentIndex] : undefined;
  // Deep links from weekly tasks: /projects/x#step-<id> open (and scroll to) that step.
  const hash = useSyncExternalStore(subscribeHash, () => window.location.hash, () => "");
  const linked = hash.match(/^#step-(.+)$/)?.[1];
  const linkedStep = linked && content.steps.some((s) => s.id === linked) ? linked : null;
  const open = openChoice === undefined ? (linkedStep ?? (started ? (current?.def.id ?? null) : null)) : openChoice;

  useEffect(() => {
    if (hydrated && linkedStep) requestAnimationFrame(() => document.getElementById(`step-${linkedStep}`)?.scrollIntoView({ block: "start" }));
  }, [hydrated, linkedStep]);

  const focusStep = (id: string) => {
    setOpen(id);
    requestAnimationFrame(() => document.getElementById(`step-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  const coachKey: CoachContextKey = `project:${content.id}:${coachStep ?? Math.max(0, stats.currentIndex)}`;
  const coachView = views[coachStep ?? Math.max(0, stats.currentIndex)];
  const last = content.steps[content.steps.length - 1];
  const lastAnswers = prog?.steps[last.id]?.answers ?? {};

  return (
    <Screen label={content.title}>
      <PageHeader title="Project" backHref="/projects" backLabel="Back to Projects" />
      <ScrollBody className="px-5 pt-1 pb-6">
        <div className="flex flex-wrap gap-2">
          <Tag tone="muted">Simulated project · fictional data</Tag>
          <Tag tone="info">{content.level}</Tag>
        </div>
        <h1 className="mx-1 mt-2.5 mb-0 font-display text-[26px] leading-[1.15] font-extrabold tracking-[-0.025em]">{content.title}</h1>
        <p className="mx-1 mt-2 mb-0 text-[15px] leading-[1.5] text-sub">{content.shortBrief}</p>
        <ul className="mx-1 mt-3 mb-0 flex list-none flex-wrap gap-1.5 p-0" aria-label="Skills">
          {content.skills.map((k) => (
            <li key={k} className="rounded-full bg-info-soft px-2.5 py-1 text-[12.5px] font-medium text-navy">
              {k}
            </li>
          ))}
        </ul>
        <div className="mx-1 mt-3 flex items-center gap-3">
          <ProgressBar value={stats.fraction} label={`${stats.done} of ${stats.total} steps done`} className="flex-1" />
          <span className="flex-none text-[12.5px] text-sub">
            <strong className="font-semibold text-ink">
              {stats.done} of {stats.total} steps done
            </strong>{" "}
            · {content.duration}
          </span>
        </div>

        {prog?.submission && (
          <section aria-label="Your submitted summary" className="mt-5 flex flex-col gap-3 rounded-[20px] border-2 border-good bg-surface p-[18px]">
            <div className="flex items-center gap-2">
              <CheckIcon size={18} strokeWidth={2.6} className="text-good" />
              <h2 className="m-0 font-display text-[18px] font-bold">Submitted</h2>
            </div>
            <p className="m-0 text-[13px] text-sub">
              Saved as evidence of practice{evidence ? ` (${evidence.detail})` : ""}. This is a simulated project with fictional data, not professional experience; say so if you share it.
            </p>
            <dl className="m-0 flex flex-col gap-2.5">
              {last.prompts.map((p) => (
                <div key={p.id}>
                  <dt className="caps text-[11.5px] text-sub">{p.label}</dt>
                  <dd className="m-0 mt-0.5 text-[14px] leading-[1.5] whitespace-pre-line">{lastAnswers[p.id]}</dd>
                </div>
              ))}
            </dl>
            <FeedbackPanel evaluation={prog.submission.review} title="Review of your project" />
            <ButtonLink href={`/projects/${content.id}/review`} variant={prog.aiReview ? "outline" : "primary"} size="md">
              {prog.aiReview ? "See your coach review" : "Get a coach review"}
            </ButtonLink>
          </section>
        )}

        <Disclosure
          className="mt-5"
          open={aboutChoice ?? !started}
          onToggle={() => setAbout(!(aboutChoice ?? !started))}
          summary={<span className="text-[15px] font-semibold">About this project</span>}
          buttonClassName="min-h-11 rounded-2xl bg-surface px-4"
        >
          <dl className="m-0 mt-2 flex flex-col gap-3 rounded-2xl bg-surface p-4">
            {[
              ["Scenario", content.scenario],
              ["Business context", content.businessContext],
              ["Your objective", content.objective],
              ["Expected outcome", content.expectedOutcome],
            ].map(([k, v]) => (
              <div key={k}>
                <dt className="caps text-[11.5px] text-sub">{k}</dt>
                <dd className="m-0 mt-0.5 text-[14.5px] leading-[1.5]">{v}</dd>
              </div>
            ))}
            <div>
              <dt className="caps text-[11.5px] text-sub">Done when</dt>
              <dd className="m-0 mt-0.5">
                <ul className="m-0 flex flex-col gap-1 pl-4 text-[14px] leading-[1.45]">
                  {content.completionCriteria.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </Disclosure>

        {content.data.length > 0 && (
          <Disclosure className="mt-2.5" summary={<span className="text-[15px] font-semibold">The data ({content.data.length})</span>} buttonClassName="min-h-11 rounded-2xl bg-surface px-4">
            <div className="mt-2">
              <DataBlocks blocks={content.data} />
            </div>
          </Disclosure>
        )}

        <h2 className="mx-1 mt-6 mb-2 font-display text-[18px] font-bold">Steps</h2>
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {views.map((v) => (
            <StepCard
              key={v.def.id}
              content={content}
              view={v}
              views={views}
              open={open === v.def.id}
              started={started}
              onToggle={() => setOpen(open === v.def.id ? null : v.def.id)}
              onCoach={() => setCoachStep(v.index)}
            />
          ))}
        </ol>
      </ScrollBody>

      <StickyFooter className="flex-row gap-2.5">
        <Button variant="outline" className="flex-none border-navy px-4! whitespace-nowrap" onClick={() => setCoachStep(Math.max(0, stats.currentIndex))}>
          Ask my coach
        </Button>
        {!started ? (
          <Button
            className="flex-1 px-4! whitespace-nowrap"
            onClick={() => {
              startProject(content.id);
              setOpen(content.steps[0].id);
            }}
          >
            Start project
          </Button>
        ) : stats.complete ? (
          <Button className="flex-1 px-4! whitespace-nowrap" onClick={() => setConfirm(true)}>
            {prog?.submission ? "Resubmit" : "Submit project"}
          </Button>
        ) : current ? (
          <Button className="flex-1 px-4! whitespace-nowrap" onClick={() => focusStep(current.def.id)}>
            {current.state === "draft" ? "Resume" : "Go to"} step {current.index + 1}
          </Button>
        ) : (
          <Button className="flex-1" disabled>
            Finish earlier steps
          </Button>
        )}
      </StickyFooter>

      {coachStep !== null && coachView && (
        <CoachSheet
          open
          onClose={() => setCoachStep(null)}
          context={coachKey}
          topic={`step ${coachView.index + 1}, ${lowerMid(coachView.def.title)}`}
          greeting={`I know this project and where you are. Want help with step ${coachView.index + 1}, ${lowerMid(coachView.def.title)}? I'll help you think it through rather than hand you the answer.`}
          withComposer
          composerPlaceholder="Ask about this step..."
        />
      )}

      <Sheet open={confirm} onClose={() => setConfirm(false)} labelledBy="submit-title">
        <div className="flex flex-col gap-3 px-5 pt-5 pb-6">
          <h2 id="submit-title" className="m-0 font-display text-[20px] font-bold">
            Submit your project?
          </h2>
          <p className="m-0 text-[14px] leading-[1.5]">
            Your step-{content.steps.length} summary becomes your project write-up, and the project is saved as evidence of practice for {content.skills.join(", ")}.
          </p>
          <p className="m-0 rounded-xl bg-canvas px-3 py-2.5 text-[13px] leading-[1.45] text-sub">
            It&apos;s a simulated project with fictional data, so it&apos;s recorded as practice, not as professional experience or a verified skill.
          </p>
          <Button
            block
            onClick={() => {
              submitProject(content.id);
              setConfirm(false);
            }}
          >
            Submit project
          </Button>
          <Button variant="text" size="md" block onClick={() => setConfirm(false)}>
            Not yet
          </Button>
        </div>
      </Sheet>
    </Screen>
  );
}

function StepCard({
  content,
  view,
  views,
  open,
  started,
  onToggle,
  onCoach,
}: {
  content: ProjectContent;
  view: StepView;
  views: StepView[];
  open: boolean;
  started: boolean;
  onToggle: () => void;
  onCoach: () => void;
}) {
  const { def, state, progress } = view;
  const save = useAppStore((s) => s.saveStepAnswers);
  const complete = useAppStore((s) => s.completeStep);
  const reopen = useAppStore((s) => s.reopenStep);
  const hint = useAppStore((s) => s.takeStepHint);
  const startProject = useAppStore((s) => s.startProject);
  // Only unsaved edits live here; saved answers always come from the store (so a draft is never
  // blanked by a card that mounted before saved data loaded).
  const [edits, setEdits] = useState<Record<string, string>>({});
  const baseId = useId();
  const saved = progress?.answers ?? {};
  const draft: Record<string, string> = { ...saved, ...edits };
  const setDraft = (next: Record<string, string>) => setEdits(Object.fromEntries(Object.entries(next).filter(([k, v]) => v !== (saved[k] ?? ""))));
  const dirty = Object.keys(edits).length > 0;
  const filled = def.prompts.every((p) => (draft[p.id] ?? "").trim());
  const hintsUsed = progress?.hintsUsed ?? 0;
  const blockers = (def.requires ?? []).map((r) => views.find((v) => v.def.id === r)!).filter((v) => v.state !== "complete");
  const data = content.data.filter((d) => def.dataIds?.includes(d.id));

  const STATE = { locked: "Locked", not_started: "Not started", draft: "In progress", complete: "Done" } as const;
  const doSave = () => {
    if (!started) startProject(content.id);
    save(content.id, def.id, draft);
    setEdits({});
  };

  return (
    <li id={`step-${def.id}`} className={cn("scroll-mt-3 overflow-hidden rounded-[16px] bg-surface", open && state !== "complete" && "ring-2 ring-clay")}>
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex w-full items-center gap-3 bg-transparent p-3.5 text-left">
        <span
          aria-hidden="true"
          className={cn(
            "flex h-7 w-7 flex-none items-center justify-center rounded-full text-[13px] font-bold",
            state === "complete" && "bg-good text-white",
            state === "draft" && "bg-clay-ink text-white",
            state === "not_started" && "border-2 border-line-strong text-sub",
            state === "locked" && "bg-muted text-sub",
          )}
        >
          {state === "complete" ? <CheckIcon size={13} strokeWidth={3} /> : view.index + 1}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cn("text-[15px]", state === "complete" ? "text-sub" : "font-semibold")}>{def.title}</span>
          <span className="text-[12.5px] text-sub">
            Step {view.index + 1} · {STATE[state]} · ~{def.minutes} min
          </span>
        </span>
        <ChevronDownIcon size={18} className={cn("flex-none transition-transform duration-200", open && "rotate-180")} />
      </button>

      {open && (
        <div className="flex flex-col gap-3.5 px-4 pb-4 animate-rise">
          <p className="m-0 text-[14.5px] leading-[1.5]">
            <strong className="font-semibold">Objective:</strong> {def.objective}
          </p>

          {state === "locked" ? (
            <p className="m-0 rounded-xl bg-canvas px-3 py-2.5 text-[14px] leading-[1.5] text-sub">
              This step builds on {blockers.map((b) => `step ${b.index + 1} (${lowerMid(b.def.title)})`).join(" and ")}. Finish {blockers.length === 1 ? "that" : "those"} first.
            </p>
          ) : (
            <>
              <div>
                <div className="caps mb-1 text-[11.5px] text-sub">How to do it</div>
                <ol className="m-0 flex flex-col gap-1 pl-5 text-[14px] leading-[1.45]">
                  {def.instructions.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
              </div>
              {data.length > 0 && <DataBlocks blocks={data} />}
              <p className="m-0 text-[13.5px] leading-[1.45] text-sub">
                <strong className="font-semibold text-ink">Deliverable:</strong> {def.deliverable}
              </p>

              {state === "complete" ? (
                <>
                  <dl className="m-0 flex flex-col gap-2 rounded-xl bg-canvas px-3 py-2.5">
                    {def.prompts.map((p) => (
                      <div key={p.id}>
                        <dt className="text-[12.5px] font-semibold">{p.label}</dt>
                        <dd className="m-0 text-[14px] leading-[1.5] whitespace-pre-line">{saved[p.id]}</dd>
                      </div>
                    ))}
                  </dl>
                  {progress?.review && <FeedbackPanel evaluation={progress.review} title={`Review of step ${view.index + 1}`} />}
                  <Button variant="outline" size="md" onClick={() => reopen(content.id, def.id)}>
                    Edit this step
                  </Button>
                </>
              ) : (
                <>
                  <div className="flex flex-col gap-3">
                    {def.prompts.map((p) => {
                      const id = `${baseId}-${p.id}`;
                      return (
                        <div key={p.id} className="flex flex-col gap-1">
                          <label htmlFor={id} className="text-[13.5px] font-semibold">
                            {p.label}
                          </label>
                          {p.kind === "choice" ? (
                            <select
                              id={id}
                              value={draft[p.id] ?? ""}
                              onChange={(e) => setDraft({ ...draft, [p.id]: e.target.value })}
                              onBlur={() => dirty && doSave()}
                              className="h-12 rounded-xl border border-line-strong bg-surface px-3 text-[15px]"
                            >
                              <option value="">Choose…</option>
                              {p.options!.map((o) => (
                                <option key={o} value={o}>
                                  {o}
                                </option>
                              ))}
                            </select>
                          ) : p.kind === "number" ? (
                            <div className="flex items-center gap-2">
                              <input
                                id={id}
                                inputMode="decimal"
                                value={draft[p.id] ?? ""}
                                onChange={(e) => setDraft({ ...draft, [p.id]: e.target.value })}
                                onBlur={() => dirty && doSave()}
                                className="h-12 w-36 rounded-xl border border-line-strong bg-surface px-3 text-[15px] tabular-nums"
                              />
                              {p.expected?.unit && <span className="text-sub">{p.expected.unit}</span>}
                            </div>
                          ) : (
                            <textarea
                              id={id}
                              rows={3}
                              value={draft[p.id] ?? ""}
                              placeholder={p.placeholder}
                              onChange={(e) => setDraft({ ...draft, [p.id]: e.target.value })}
                              onBlur={() => dirty && doSave()}
                              className="rounded-xl border border-line-strong bg-surface px-3 py-2.5 text-[15px] leading-[1.5]"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="m-0 text-[12.5px] text-sub" aria-live="polite">
                    {dirty ? "Unsaved changes" : progress?.savedAt ? "Saved" : "Your work saves as a draft when you leave a field."}
                  </p>
                </>
              )}

              {def.guidance.length > 0 && (
                <Disclosure summary={<span className="text-[14px] font-semibold text-navy">Guidance</span>} buttonClassName="min-h-11">
                  <ul className="m-0 mt-1 flex flex-col gap-1 pl-5 text-[14px] leading-[1.45]">
                    {def.guidance.map((g) => (
                      <li key={g}>{g}</li>
                    ))}
                  </ul>
                </Disclosure>
              )}

              {state !== "complete" && def.hints.length > 0 && (
                <div className="flex flex-col gap-2">
                  {def.hints.slice(0, hintsUsed).map((h, i) => (
                    <p key={h} className="m-0 rounded-[14px] bg-warn-soft px-3.5 py-3 text-[14px] leading-[1.5] text-warn-ink">
                      <strong className="font-semibold">Hint {i + 1}.</strong> {h}
                    </p>
                  ))}
                  {hintsUsed < def.hints.length && (
                    <button
                      type="button"
                      onClick={() => {
                        if (!started) startProject(content.id);
                        hint(content.id, def.id);
                      }}
                      className="h-11 self-start rounded-xl border border-line-strong bg-surface px-3.5 text-[14px] font-semibold text-navy"
                    >
                      {hintsUsed === 0 ? "Get a hint" : "Another hint"} ({hintsUsed + 1} of {def.hints.length})
                    </button>
                  )}
                </div>
              )}

              <div>
                <div className="caps mb-1 text-[11.5px] text-sub">Done when</div>
                <ul className="m-0 flex flex-col gap-1 pl-5 text-[13.5px] leading-[1.45] text-sub">
                  {def.criteria.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-2">
                {state !== "complete" && (
                  <>
                    <Button size="md" disabled={!filled} onClick={() => { doSave(); complete(content.id, def.id); }}>
                      Complete step
                    </Button>
                    <Button size="md" variant="outline" disabled={!dirty} onClick={doSave}>
                      Save draft
                    </Button>
                  </>
                )}
                <Button size="md" variant="text" onClick={onCoach}>
                  Ask the coach
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </li>
  );
}
