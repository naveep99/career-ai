"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ActionCard as ActionCardData } from "@/domain/types";
import { buttonClass } from "@/components/ui/Button";
import { SECTION_ROUTES } from "@/lib/navigation";

/** Coach suggestion inside an AI message: kicker · title · meta · CTA (prototype 03, 09, 19). */
export function ActionCard({ action }: { action: ActionCardData }) {
  const router = useRouter();
  const cta = buttonClass({ size: "sm", className: "flex-none" });

  // Action cards only navigate; plan changes go through confirmed proposals.
  const onEffect = () => {
    if (action.effect?.type === "openPanel") router.push(SECTION_ROUTES[action.effect.view]);
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5">
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="caps text-[11px] text-clay-ink">{action.kicker}</span>
        <span className="text-[15px] leading-[1.3] font-semibold text-ink">{action.title}</span>
        <span className="text-[13px] text-sub">{action.meta}</span>
      </span>
      {action.href ? (
        <Link href={action.href} onClick={onEffect} className={cta}>
          {action.cta}
        </Link>
      ) : (
        <button type="button" onClick={onEffect} className={cta}>
          {action.cta}
        </button>
      )}
    </div>
  );
}
