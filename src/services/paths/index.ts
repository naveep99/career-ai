import type { HoursPerWeek, Profile, Skill } from "@/domain/types";
import type { PathInsight } from "@/features/exploration/personalize";
import { postAI } from "@/services/ai/client";

/** Explore screen insights from /api/ai/paths: AI ranking, tags and "why it may fit" (rule-based in demo mode). */
export async function fetchPathInsights(req: { profile: Profile; skills: Skill[]; hours: HoursPerWeek }, signal?: AbortSignal) {
  return postAI<{ mode: string; key: string; paths: PathInsight[] }>("/api/ai/paths", req, signal);
}
