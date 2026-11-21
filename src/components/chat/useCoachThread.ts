"use client";

import { useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import type { CoachContextKey, CoachEffect, CoachMessage } from "@/domain/types";
import { useAppStore } from "@/store";
import { coach } from "@/services/coach";
import { SECTION_ROUTES } from "@/lib/navigation";
import { totalWeeks } from "@/domain/selectors";
import { usePlanState } from "@/store/hooks";

const EMPTY: CoachMessage[] = [];

/**
 * One coach conversation bound to a context (home, a milestone, a project step…).
 * Messages live in the store, so a thread survives navigation and reloads.
 */
export function useCoachThread(key: CoachContextKey, opts: { title?: string; greeting?: string } = {}) {
  const router = useRouter();
  const thread = useAppStore((s) => s.threads[key]);
  const typing = useAppStore((s) => !!s.pending[key]);
  const sendToCoach = useAppStore((s) => s.sendToCoach);
  // Context comes from hook selectors (not getState()) so it matches the server render during hydration.
  const profile = useAppStore((s) => s.profile);
  const selectedPathId = useAppStore((s) => s.selectedPathId);
  const plan = usePlanState();

  const stored = thread?.messages ?? EMPTY;
  const messages = useMemo<CoachMessage[]>(() => {
    if (stored.length || !opts.greeting) return stored;
    return [{ id: `${key}-greeting`, role: "coach", text: opts.greeting, at: "" }];
  }, [stored, opts.greeting, key]);

  const threadChips = thread?.chips ?? null;
  const chips = useMemo(() => {
    if (typing) return [];
    if (threadChips) return threadChips;
    const used = stored.filter((m) => m.role === "user").map((m) => m.text);
    const user = {
      profile,
      skills: plan.skills,
      goalPathId: plan.goal?.pathId ?? null,
      selectedPathId,
      hours: plan.hoursPerWeek,
      roadmapWeeks: totalWeeks(plan),
      plan,
    };
    return coach.defaultChips(key, used, user);
  }, [typing, threadChips, stored, key, profile, selectedPathId, plan]);

  const onEffect = useCallback(
    (e: CoachEffect) => {
      if (e.type === "openPanel") router.push(SECTION_ROUTES[e.view]);
    },
    [router],
  );

  const send = useCallback(
    (text: string) => sendToCoach(key, text, { title: opts.title, onEffect }),
    [sendToCoach, key, opts.title, onEffect],
  );

  const decideProposal = useAppStore((s) => s.decideProposal);
  const decide = useCallback((messageId: string, d: "apply" | "cancel") => decideProposal(key, messageId, d), [decideProposal, key]);

  const retryCoach = useAppStore((s) => s.retryCoach);
  const retry = useCallback(() => retryCoach(key), [retryCoach, key]);

  return { messages, typing, chips, send, decide, retry };
}
