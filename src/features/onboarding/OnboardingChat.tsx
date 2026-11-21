"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/store";
import { useHydrated } from "@/store/hydration";
import { useBack } from "@/lib/navigation";
import { cn } from "@/lib/cn";
import { CoachMark } from "@/components/ui/CoachMark";
import { IconButton, buttonClass } from "@/components/ui/Button";
import { MessageBubble, TypingIndicator } from "@/components/chat/MessageList";
import { SuggestionChips } from "@/components/chat/SuggestionChips";
import { Composer } from "@/components/chat/Composer";
import { CheckIcon, ChevronLeftIcon, CareerNavIcon } from "@/components/icons";
import { FINISH_EARLY, SKIP } from "./engine";

/**
 * Prototype 03. One question at a time, adapted to the chosen situation.
 * Suggestions, free text, skip, "that's enough for now", change your last answer,
 * and the user can ask their own questions at any point.
 */
export function OnboardingChat() {
  const router = useRouter();
  const hydrated = useHydrated();
  const back = useBack("/start");
  const situation = useAppStore((s) => s.profile.situation);
  const ob = useAppStore((s) => s.onboarding);
  const pending = useAppStore((s) => s.onboardingPending);
  const startOnboarding = useAppStore((s) => s.startOnboarding);
  const answer = useAppStore((s) => s.answerOnboarding);
  const skip = useAppStore((s) => s.skipOnboardingQuestion);
  const undo = useAppStore((s) => s.undoOnboardingAnswer);
  const askAfter = useAppStore((s) => s.askAfterOnboarding);
  const scroller = useRef<HTMLDivElement>(null);

  // Arriving without a situation → choose one first. Otherwise make sure the
  // conversation matches the chosen situation (also covers "just talk" users opting in).
  useEffect(() => {
    if (!hydrated) return;
    if (!situation) router.replace("/start");
    else if (ob.status === "not_started" || ob.situation !== situation) startOnboarding();
  }, [hydrated, situation, ob.status, ob.situation, startOnboarding, router]);

  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [ob.messages.length, pending, ob.status]);

  const done = ob.status === "done";
  const facts = Array.from(new Set(ob.answers.flatMap((a) => a.facts)));
  const lastUndoable = [...ob.answers].reverse().find((a) => !a.carried);
  const choiceChips = ob.chips.filter((c) => c !== FINISH_EARLY);
  const canFinishEarly = ob.chips.includes(FINISH_EARLY);
  const showChips = !done && !pending && ob.currentSlot !== null;

  return (
    <section aria-label="Getting to know you" className="flex h-full min-h-0 flex-col overflow-hidden">
      <header className="flex flex-none items-center gap-1.5 border-b border-line px-3 pt-2.5 pb-2">
        <IconButton label="Back" onClick={back}>
          <ChevronLeftIcon />
        </IconButton>
        <CoachMark size={32} />
        <div className="ml-1 flex flex-col">
          <h1 className="m-0 font-display text-[16px] font-bold">Your career coach</h1>
          <span className="text-[12px] text-sub">Getting to know you · about 3 minutes</span>
        </div>
      </header>

      <div className="flex flex-none flex-col gap-2 bg-muted px-4 py-2.5">
        <h2 className="caps m-0 flex items-center gap-2 text-[12px] tracking-[.06em] text-sub">
          <CareerNavIcon size={14} strokeWidth={2} />
          Your profile so far
        </h2>
        {facts.length === 0 ? (
          <span className="text-[13px] text-sub">I&apos;ll note what matters as we talk. Nothing is final.</span>
        ) : (
          <ul className="m-0 flex max-h-[76px] list-none flex-wrap gap-1.5 overflow-y-auto p-0 scrollbar-none" aria-label="What I've noted">
            {facts.map((f) => (
              <li key={f} className="rounded-full bg-surface px-2.5 py-[5px] text-[12.5px] font-medium text-navy animate-rise">
                {f}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div ref={scroller} className="scrollbar-none flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-4 pt-[18px] pb-3" aria-live="polite">
        {ob.messages.map((m, i) => {
          if (m.role === "user") {
            const isLastAnswer = !!lastUndoable && lastUndoable.messageIndex === i && !done && !pending;
            return (
              <div key={m.id} className="my-1.5 flex flex-col items-end gap-1 animate-rise">
                <MessageBubble message={m} />
                {isLastAnswer && (
                  <button type="button" onClick={undo} className="min-h-9 px-1 text-[13px] font-medium text-navy underline underline-offset-2">
                    Change my answer
                  </button>
                )}
              </div>
            );
          }
          const lead = i === 0 || ob.messages[i - 1].role !== "coach";
          return (
            <div key={m.id} className={cn("flex items-start gap-2 animate-rise", lead && i > 0 && "mt-1.5")}>
              {lead ? <CoachMark size={26} /> : <span className="w-[26px] flex-none" />}
              <MessageBubble message={m} />
            </div>
          );
        })}
        {done && <SnapshotReadyCard />}
        {pending && <TypingIndicator />}
      </div>

      <div className="flex flex-none flex-col gap-2.5 px-4 pt-2 pb-[max(26px,env(safe-area-inset-bottom))]">
        {showChips && (
          <SuggestionChips
            chips={choiceChips}
            onPick={answer}
            variant="reply"
            secondary={{ label: canFinishEarly ? FINISH_EARLY : SKIP, onPick: () => (canFinishEarly ? answer(FINISH_EARLY) : skip()) }}
          />
        )}
        {showChips && canFinishEarly && (
          <button type="button" onClick={skip} className="-mt-1 min-h-9 self-end px-1 text-[13px] font-medium text-sub underline underline-offset-2">
            {SKIP}
          </button>
        )}
        <Composer
          onSend={done ? askAfter : answer}
          disabled={pending}
          placeholder={done ? "Ask me anything…" : "Type your answer, or tap a suggestion"}
          label="Message your coach"
        />
      </div>
    </section>
  );
}

function SnapshotReadyCard() {
  return (
    <div className="mt-2 mb-1 ml-[34px] flex flex-col gap-3 rounded-[18px] border border-line bg-surface p-4 animate-rise">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-good-soft text-good">
          <CheckIcon size={20} />
        </span>
        <div className="flex flex-col">
          <span className="text-[15px] font-semibold">Your career snapshot is ready</span>
          <span className="text-[13px] text-sub">Based on our conversation · editable</span>
        </div>
      </div>
      <Link href="/start/snapshot" className={buttonClass({ size: "md", block: true })}>
        See what I understood
      </Link>
    </div>
  );
}
