"use client";

import { useEffect, useMemo, useRef } from "react";
import { useAppStore } from "@/store";
import { applyInsights, pathsKey, recommendPaths, type PersonalPath } from "./personalize";

/**
 * The Explore cards for the current profile: numbers computed by code, order / tag / "why it may fit"
 * from the AI (rule-based in demo mode). While the AI answers, `loading` is true; if it can't,
 * the rule-based cards are returned unchanged.
 */
export function usePersonalPaths(): { paths: PersonalPath[]; loading: boolean } {
  const profile = useAppStore((s) => s.profile);
  const skills = useAppStore((s) => s.skills);
  const hours = useAppStore((s) => s.hoursPerWeek);
  const insight = useAppStore((s) => s.pathInsights);
  const pending = useAppStore((s) => !!s.aiPending.paths);
  const failed = useAppStore((s) => !!s.aiErrors.paths);
  const request = useAppStore((s) => s.requestPathInsights);

  const base = useMemo(() => recommendPaths(profile, skills, hours), [profile, skills, hours]);
  const key = useMemo(() => pathsKey(profile, skills, hours), [profile, skills, hours]);
  const fresh = insight?.key === key;

  // Ask once per set of inputs (a failure doesn't retry in a loop).
  const asked = useRef<string | null>(null);
  useEffect(() => {
    if (fresh || asked.current === key) return;
    asked.current = key;
    void request(key);
  }, [fresh, key, request]);

  const paths = useMemo(() => (fresh && insight ? applyInsights(base, insight.paths) : base), [fresh, insight, base]);
  const loading = !fresh && (pending || !failed);
  return { paths, loading };
}
