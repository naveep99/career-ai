import { handleAI } from "@/server/ai/http";
import { PathsRequestIn } from "@/server/ai/schemas";
import { pathInsights } from "@/server/ai/orchestrators/paths";
import type { Profile, Skill } from "@/domain/types";

export async function POST(req: Request) {
  return handleAI(req, PathsRequestIn, (rt, input, signal) =>
    pathInsights(rt, { profile: input.profile as unknown as Profile, skills: input.skills as unknown as Skill[], hours: input.hours }, signal),
  );
}
