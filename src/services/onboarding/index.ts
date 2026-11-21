import type { OnboardingState, Profile } from "@/domain/types";
import { respond, type OnboardingInput, type OnboardingTurn } from "@/features/onboarding/engine";
import { MOCK_REPLY_DELAY_MS } from "@/services/coach/mockCoach";

/**
 * Seam between the onboarding UI and whatever drives the conversation.
 * The mock uses the slot-filling engine; a live model returns the same OnboardingTurn shape
 * (coach messages, the structured ProfilePatch for the answer, next question, suggestions).
 */
export interface OnboardingService {
  respond(state: OnboardingState, profile: Profile, skills: string[], input: OnboardingInput): Promise<OnboardingTurn>;
}

export function createMockOnboarding(delayMs = MOCK_REPLY_DELAY_MS): OnboardingService {
  return {
    async respond(state, profile, skills, input) {
      if (input.kind !== "start") await new Promise((r) => setTimeout(r, delayMs));
      return respond(state, profile, skills, input);
    },
  };
}

export const onboardingCoach: OnboardingService = createMockOnboarding();
export type { OnboardingInput, OnboardingTurn };
