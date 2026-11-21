import type { OnboardingState, Profile } from "@/domain/types";
import { respond, type OnboardingInput, type OnboardingTurn } from "@/features/onboarding/engine";
import { MOCK_REPLY_DELAY_MS } from "@/services/coach/mockCoach";
import { postAI } from "@/services/ai/client";

/**
 * Seam between the onboarding UI and whatever drives the conversation.
 * The remote service asks /api/ai/onboarding (the AI, or the scripted engine in demo mode);
 * both return the same OnboardingTurn shape (coach messages, the structured ProfilePatch for the
 * answer, next question, suggestions), so the chat screen doesn't know which one answered.
 */
export interface OnboardingService {
  respond(state: OnboardingState, profile: Profile, skills: string[], input: OnboardingInput): Promise<OnboardingTurn>;
}

/** Local scripted engine (tests and offline fallback). */
export function createMockOnboarding(delayMs = MOCK_REPLY_DELAY_MS): OnboardingService {
  return {
    async respond(state, profile, skills, input) {
      if (input.kind !== "start") await new Promise((r) => setTimeout(r, delayMs));
      return respond(state, profile, skills, input);
    },
  };
}

/** Conversation sent with each turn: enough for tone and context, small enough to stay cheap. */
const HISTORY = 12;

export function createRemoteOnboarding(): OnboardingService {
  return {
    async respond(state, profile, skills, input) {
      try {
        const res = await postAI<{ mode: string; turn: OnboardingTurn }>("/api/ai/onboarding", {
          situation: state.situation ?? "explore",
          input,
          currentSlot: state.currentSlot,
          clarified: state.clarified,
          answers: state.answers.map((a) => ({ slot: a.slot, text: a.text.slice(0, 2000), skipped: a.skipped, carried: !!a.carried })),
          profile,
          skills,
          history: state.messages
            .filter((m) => m.text.trim())
            .slice(-HISTORY)
            .map((m) => ({ role: m.role, text: m.text.slice(0, 4000) })),
        });
        return res.turn;
      } catch (e) {
        if ((e as Error).name === "AbortError") throw e;
        // Couldn't reach CareerAI: keep the conversation going with the scripted engine.
        return respond(state, profile, skills, input);
      }
    },
  };
}

export const onboardingCoach: OnboardingService = createRemoteOnboarding();
export type { OnboardingInput, OnboardingTurn };
