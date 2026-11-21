"use client";

import type { PlanAction } from "@/domain/types";
import { useAppStore } from "@/store";
import { usePlanState } from "@/store/hooks";
import { previewAction } from "@/features/plan/actions";
import { allMilestones } from "@/domain/selectors";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";

/**
 * Confirmation before skipping a phase or milestone: what it covers, the impact,
 * and what stays safe. Uses the same preview as coach proposals.
 */
export function SkipConfirm({ action, onClose }: { action: Extract<PlanAction, { type: "skipPhase" } | { type: "skipMilestone" }> | null; onClose: () => void }) {
  const plan = usePlanState();
  const apply = useAppStore((s) => s.applyPlanAction);
  if (!action) return null;
  const preview = previewAction(plan, action);
  if (!preview.ok) return null;

  const covers =
    action.type === "skipPhase"
      ? (plan.roadmap?.phases.find((p) => p.id === action.phaseId)?.milestones ?? []).filter((m) => plan.milestoneStatus[m.id] !== "done")
      : allMilestones(plan).filter((x) => x.milestone.id === action.milestoneId).map((x) => x.milestone);

  return (
    <Sheet open onClose={onClose} labelledBy="skip-title">
      <div className="flex flex-col gap-4 px-5 pt-5 pb-6">
        <h2 id="skip-title" className="m-0 font-display text-[20px] font-bold">
          {preview.title}?
        </h2>
        <div>
          <h3 className="caps mt-0 mb-1.5 text-[12px] text-sub">What it covers</h3>
          <ul className="m-0 flex list-none flex-col gap-1 p-0">
            {covers.map((m) => (
              <li key={m.id} className="flex justify-between gap-3 text-[14px]">
                <span>{m.title}</span>
                <span className="flex-none text-sub">~{m.hours} hrs</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="caps mt-0 mb-1.5 text-[12px] text-sub">If you skip it</h3>
          <p className="m-0 text-[14px] leading-[1.5]">{preview.summary}</p>
          <dl className="m-0 mt-2.5 flex flex-col gap-1.5 rounded-xl bg-surface px-3 py-2.5">
            {preview.changes.map((c) => (
              <div key={c.label} className="flex justify-between gap-3 text-[13px]">
                <dt className="text-sub">{c.label}</dt>
                <dd className="m-0 font-medium">
                  {c.before} → {c.after}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col gap-1">
          <Button
            block
            onClick={() => {
              apply(action);
              onClose();
            }}
          >
            {action.type === "skipPhase" ? "Skip this phase" : "Skip this milestone"}
          </Button>
          <Button variant="text" size="md" block onClick={onClose}>
            Keep it
          </Button>
        </div>
      </div>
    </Sheet>
  );
}
