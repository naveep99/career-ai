"use client";

import { buttonClass } from "@/components/ui/Button";
import Link from "next/link";
import { usePlanState } from "@/store/hooks";
import { milestoneProgress, nextAction } from "@/domain/selectors";
import { ProgressBar } from "@/components/ui/Progress";
import { cn } from "@/lib/cn";

/** Today's recommended action, with progress through its milestone. */
export function NextActionCard({ className, variant = "plain" }: { className?: string; variant?: "plain" | "clay" }) {
  const plan = usePlanState();
  const next = nextAction(plan);
  if (!next) return null;
  const mp = next.milestoneId ? milestoneProgress(plan, next.milestoneId) : null;
  return (
    <section
      aria-label="Today's focus"
      className={cn("flex flex-col gap-2 rounded-[14px] p-3.5", variant === "clay" ? "bg-clay-soft" : "bg-canvas", className)}
    >
      <div className="caps text-[11px] text-clay-deep">Today&apos;s focus</div>
      <div className="flex items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="text-[15px] leading-[1.3] font-semibold">{next.title}</span>
          <span className={cn("text-[13px] leading-[1.4]", variant === "clay" ? "text-clay-brown" : "text-sub")}>{next.detail}</span>
        </div>
        <Link href={next.href} className={buttonClass({ size: "sm", className: "flex-none" })}>
          {next.actionLabel}
        </Link>
      </div>
      {mp && mp.total > 0 && (
        <div className="flex items-center gap-2.5">
          <ProgressBar value={mp.fraction} label={`Milestone checks: ${mp.done} of ${mp.total}`} className="flex-1" />
          <span className={cn("flex-none text-[12px]", variant === "clay" ? "text-clay-brown" : "text-sub")}>
            {mp.done} of {mp.total} checks
          </span>
        </div>
      )}
    </section>
  );
}
