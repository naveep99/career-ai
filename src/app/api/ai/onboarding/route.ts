import { handleAI } from "@/server/ai/http";
import { OnboardingRequestIn } from "@/server/ai/schemas";
import { onboardingTurn } from "@/server/ai/orchestrators/onboarding";
import type { Profile } from "@/domain/types";

export async function POST(req: Request) {
  return handleAI(req, OnboardingRequestIn, (rt, input, signal) => onboardingTurn(rt, { ...input, profile: input.profile as unknown as Profile }, signal));
}
