"use client";

import type { HoursPerWeek } from "@/domain/types";
import { useAppStore } from "@/store";
import { usePlanState } from "@/store/hooks";
import { totalWeeks } from "@/domain/selectors";
import { SegmentedControl } from "@/components/ui/Choice";

const NOTES: Record<HoursPerWeek, string> = {
  3: "Gentler pace. Same milestones, more breathing room. Nothing you've done is lost.",
  5: "Steady enough to see progress every week.",
  8: "Faster, with less slack for busy weeks at work.",
};

/** Weekly hours (3/5/8). Re-paces the roadmap; completed work is never changed. */
export function PaceControl({ id = "pace" }: { id?: string }) {
  const plan = usePlanState();
  const setHours = useAppStore((s) => s.setHours);
  const weeksAt = (h: HoursPerWeek) => totalWeeks({ ...plan, hoursPerWeek: h });
  return (
    <div className="flex flex-col gap-2">
      <div id={`${id}-label`} className="text-[13px] text-sub">
        Time you can give each week
      </div>
      <SegmentedControl
        labelledBy={`${id}-label`}
        options={[3, 5, 8].map((h) => ({ value: h as HoursPerWeek, label: `${h} hrs` }))}
        value={plan.hoursPerWeek}
        onChange={setHours}
      />
      <p className="m-0 text-[13px] leading-[1.45] text-sub" aria-live="polite">
        {NOTES[plan.hoursPerWeek]} Estimated finish: week {weeksAt(plan.hoursPerWeek)}.
      </p>
    </div>
  );
}
