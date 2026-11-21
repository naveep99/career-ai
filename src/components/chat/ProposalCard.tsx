"use client";

import type { ActionProposal } from "@/domain/types";
import { Button } from "@/components/ui/Button";
import { CheckIcon } from "@/components/icons";
import { cn } from "@/lib/cn";

const STATE: Record<ActionProposal["status"], { kicker: string; tone: string }> = {
  pending: { kicker: "Suggested change", tone: "text-clay-ink" },
  applied: { kicker: "Plan updated", tone: "text-good" },
  cancelled: { kicker: "Not applied", tone: "text-sub" },
  expired: { kicker: "No longer applies", tone: "text-sub" },
};

/**
 * A plan change the coach proposes. Nothing changes until the user taps "Apply change".
 * Shows exactly what will change (before → after) so the decision is informed.
 */
export function ProposalCard({ proposal, onDecide }: { proposal: ActionProposal; onDecide?: (d: "apply" | "cancel") => void }) {
  const s = STATE[proposal.status];
  const pending = proposal.status === "pending";
  return (
    <section
      aria-label={`${s.kicker}: ${proposal.title}`}
      className={cn("flex flex-col gap-3 rounded-2xl border bg-surface p-3.5", pending ? "border-clay" : "border-line")}
    >
      <div className="flex flex-col gap-0.5">
        <span className={cn("caps flex items-center gap-1.5 text-[11px]", s.tone)}>
          {proposal.status === "applied" && <CheckIcon size={12} strokeWidth={3} />}
          {s.kicker}
        </span>
        <span className="text-[15px] leading-[1.3] font-semibold text-ink">{proposal.title}</span>
        {pending && <span className="text-[13px] leading-[1.45] text-sub">{proposal.summary}</span>}
      </div>
      <dl className="m-0 flex flex-col gap-1.5 rounded-xl bg-canvas px-3 py-2.5">
        {proposal.changes.map((c) => (
          <div key={c.label} className="flex flex-wrap items-baseline justify-between gap-x-3 text-[13px]">
            <dt className="text-sub">{c.label}</dt>
            <dd className="m-0 font-medium text-ink">
              <span className={cn(proposal.status === "applied" ? "text-sub line-through" : "text-sub")}>{c.before}</span>
              <span aria-hidden="true"> → </span>
              <span className="sr-only"> changes to </span>
              {c.after}
            </dd>
          </div>
        ))}
      </dl>
      {pending && onDecide && (
        <div className="flex gap-2">
          <Button size="sm" className="flex-1" onClick={() => onDecide("apply")}>
            Apply change
          </Button>
          <Button size="sm" variant="outline" className="flex-1" onClick={() => onDecide("cancel")}>
            Not now
          </Button>
        </div>
      )}
    </section>
  );
}
