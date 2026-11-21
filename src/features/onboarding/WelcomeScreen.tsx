"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store";
import { hasJourney, resumeRoute } from "@/domain/selectors";
import { Button, ButtonLink } from "@/components/ui/Button";
import { CoachMark, Wordmark } from "@/components/ui/CoachMark";
import { ArrowRightIcon } from "@/components/icons";

/** Prototype 01. New users start the journey; returning users continue or start over. */
export function WelcomeScreen() {
  const router = useRouter();
  const returning = useAppStore((s) => hasJourney(s));
  const resume = useAppStore((s) => resumeRoute(s));
  const resetJourney = useAppStore((s) => s.resetJourney);
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <div className="flex h-full flex-col overflow-y-auto px-6 pt-7 pb-[max(30px,env(safe-area-inset-bottom))] scrollbar-none">
      <header className="flex items-center gap-2.5">
        <CoachMark size={28} />
        <Wordmark size={19} />
      </header>

      <JourneyIllustration />

      <div className="mt-auto flex flex-col gap-3.5 pt-6">
        <h1 className="m-0 font-display text-[34px] leading-[1.08] font-extrabold tracking-[-0.03em]">
          Your career is a journey. <span className="text-clay-ink">You don&apos;t have to figure it out alone.</span>
        </h1>
        <p className="m-0 text-[16px] leading-[1.5] text-sub">
          Talk through career confusion, discover where you could go and get help taking your next step.
        </p>
      </div>

      <div className="mt-7 flex flex-col gap-1.5">
        {!returning && (
          <ButtonLink href="/start" block>
            Start my career journey
            <ArrowRightIcon size={18} />
          </ButtonLink>
        )}

        {returning && !confirmReset && (
          <>
            <ButtonLink href={resume} block>
              Continue my journey
              <ArrowRightIcon size={18} />
            </ButtonLink>
            <Button variant="text" size="md" block onClick={() => setConfirmReset(true)}>
              Start a new journey
            </Button>
          </>
        )}

        {returning && confirmReset && (
          <div role="alertdialog" aria-labelledby="reset-title" aria-describedby="reset-desc" className="flex flex-col gap-2 rounded-[18px] bg-surface p-4 animate-rise">
            <h2 id="reset-title" className="m-0 text-[16px] font-semibold">
              Start a new journey?
            </h2>
            <p id="reset-desc" className="m-0 mb-1 text-[14px] leading-[1.5] text-sub">
              This clears your conversation, snapshot, goal and roadmap on this device. It can&apos;t be undone.
            </p>
            <Button
              size="md"
              block
              onClick={() => {
                resetJourney();
                router.push("/start");
              }}
            >
              Start over
            </Button>
            <Button variant="text" size="md" block onClick={() => setConfirmReset(false)} autoFocus>
              Keep my journey
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

/** Dotted path from "now" to a pulsing goal, with three thought bubbles (prototype 01). */
function JourneyIllustration() {
  const bubble = "absolute rounded-[14px_14px_14px_4px] border border-line bg-surface px-3 py-2 text-[13px] text-sub animate-rise";
  return (
    <div className="relative mx-auto mt-[18px] h-[300px] w-full max-w-[342px]" aria-hidden="true">
      <svg viewBox="0 0 342 318" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet">
        <path d="M22 292 C 130 292, 52 178, 168 172 S 262 84, 314 46" stroke="#CFC8BB" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeDasharray="1 9" />
        <circle cx="22" cy="292" r="6" fill="#263C50" />
        <circle cx="168" cy="172" r="7" fill="#F7F5F0" stroke="#263C50" strokeWidth="2.2" />
        <circle cx="314" cy="46" r="26" fill="#D97757" style={{ transformOrigin: "314px 46px", animation: "pulse-soft 4s ease-in-out infinite" }} />
        <circle cx="314" cy="46" r="11" fill="#D97757" />
      </svg>
      <div className={bubble} style={{ left: 2, top: "70%", animationDuration: ".6s" }}>
        Am I even growing here?
      </div>
      <div className={bubble} style={{ left: "28%", top: "35%", animationDuration: ".6s", animationDelay: ".25s" }}>
        What could I become?
      </div>
      <div
        className="absolute rounded-[14px_14px_4px_14px] bg-navy px-3 py-2 text-[13px] font-medium text-white animate-rise"
        style={{ right: 44, top: "23%", animationDuration: ".6s", animationDelay: ".5s" }}
      >
        Here&apos;s your next step.
      </div>
    </div>
  );
}
