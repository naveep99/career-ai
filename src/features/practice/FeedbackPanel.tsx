"use client";

import type { Evaluation } from "@/domain/types";
import { Tag, type Tone } from "@/components/ui/Badges";
import { CheckIcon, CloseIcon } from "@/components/icons";

export const OUTCOME: Record<Evaluation["outcome"], { label: string; tone: Tone }> = {
  strong: { label: "Strong", tone: "good" },
  partial: { label: "Partly there", tone: "warn" },
  needs_work: { label: "Needs another look", tone: "attention" },
  unclear: { label: "Check it yourself", tone: "info" },
};

/** What went well, what was missed, rubric checks and any honest limitation. */
export function FeedbackPanel({ evaluation, title = "Feedback" }: { evaluation: Evaluation; title?: string }) {
  const o = OUTCOME[evaluation.outcome];
  return (
    <section aria-label={title} aria-live="polite" className="flex flex-col gap-3 rounded-[18px] bg-surface p-4 animate-rise">
      <div className="flex flex-wrap items-center gap-2">
        <Tag tone={o.tone}>{o.label}</Tag>
        <h3 className="m-0 text-[16px] font-semibold">{evaluation.headline}</h3>
        {evaluation.method === "ai" && <span className="ml-auto text-[12px] text-sub">AI feedback</span>}
      </div>
      {evaluation.didWell.length > 0 && (
        <div>
          <h4 className="caps m-0 mb-1 text-[11.5px] text-sub">What you did well</h4>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {evaluation.didWell.map((t) => (
              <li key={t} className="flex gap-2 text-[14px] leading-[1.45]">
                <CheckIcon size={15} strokeWidth={2.6} className="mt-0.5 flex-none text-good" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      {evaluation.missed.length > 0 && (
        <div>
          <h4 className="caps m-0 mb-1 text-[11.5px] text-sub">{evaluation.outcome === "strong" ? "To make it even stronger" : "What you missed"}</h4>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {evaluation.missed.map((t) => (
              <li key={t} className="flex gap-2 text-[14px] leading-[1.45]">
                <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 flex-none rounded-full bg-clay" />
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      {evaluation.criteria && evaluation.method === "rubric" && evaluation.criteria.length > 0 && (
        <div>
          <h4 className="caps m-0 mb-1 text-[11.5px] text-sub">Key ideas I looked for</h4>
          <ul className="m-0 flex list-none flex-col gap-1 p-0" aria-label="Rubric">
            {evaluation.criteria.map((c) => (
              <li key={c.id} className="flex gap-2 text-[13.5px] leading-[1.4]">
                {c.met ? (
                  <CheckIcon size={14} strokeWidth={2.6} className="mt-0.5 flex-none text-good" />
                ) : (
                  <CloseIcon size={14} strokeWidth={2.4} className="mt-0.5 flex-none text-sub" />
                )}
                <span className={c.met ? "" : "text-sub"}>
                  <span className="sr-only">{c.met ? "Found: " : "Not found: "}</span>
                  {c.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {evaluation.ai && <AiSections ai={evaluation.ai} />}
      {evaluation.limitation && <p className="m-0 rounded-xl bg-canvas px-3 py-2.5 text-[12.5px] leading-[1.45] text-sub">{evaluation.limitation}</p>}
    </section>
  );
}

const ASSESS = {
  met: { label: "Covered", icon: "check" },
  partly: { label: "Partly", icon: "dot" },
  missing: { label: "Not yet", icon: "close" },
} as const;

function Note({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="caps m-0 mb-1 text-[11.5px] text-sub">{label}</h4>
      <p className="m-0 text-[14px] leading-[1.5]">{children}</p>
    </div>
  );
}

/** What only an AI reviewer adds: per-criterion notes, why it matters, the next improvement. */
function AiSections({ ai }: { ai: NonNullable<Evaluation["ai"]> }) {
  return (
    <>
      {ai.criteria.length > 0 && (
        <div>
          <h4 className="caps m-0 mb-1 text-[11.5px] text-sub">Against this exercise&apos;s rubric</h4>
          <ul className="m-0 flex list-none flex-col gap-1.5 p-0" aria-label="Rubric">
            {ai.criteria.map((c) => (
              <li key={c.id} className="flex gap-2 text-[13.5px] leading-[1.4]">
                {ASSESS[c.assessment].icon === "check" ? (
                  <CheckIcon size={14} strokeWidth={2.6} className="mt-0.5 flex-none text-good" />
                ) : ASSESS[c.assessment].icon === "close" ? (
                  <CloseIcon size={14} strokeWidth={2.4} className="mt-0.5 flex-none text-sub" />
                ) : (
                  <span aria-hidden="true" className="mt-[5px] h-2 w-2 flex-none rounded-full bg-warn-ink" />
                )}
                <span>
                  <span className="font-medium">{c.label}</span>
                  <span className="text-sub"> · {ASSESS[c.assessment].label}. {c.note}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {ai.alternativeView && <Note label="Another valid angle">{ai.alternativeView}</Note>}
      {ai.whyItMatters && <Note label="Why it matters">{ai.whyItMatters}</Note>}
      {ai.improvement && <Note label="How to improve it">{ai.improvement}</Note>}
      {ai.nextStep && <Note label="Next step">{ai.nextStep}</Note>}
    </>
  );
}
