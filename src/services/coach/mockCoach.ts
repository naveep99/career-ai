import type { CoachContextKey } from "@/domain/types";
import { resolve, type CoachReply, type CoachRequest, type CoachScript, type CoachService } from "./types";
import { SCRIPTS } from "./scripts";

/** Typing delay used throughout the prototype (1.1–1.3s). */
export const MOCK_REPLY_DELAY_MS = 1200;

/** Prototype's clarifying reply when the coach can't map free text to a topic. */
export const GENERIC_REPLY: CoachReply = {
  messages: [
    {
      text: "Thanks for telling me. Is this about your current job, your learning, or what comes next? I want to make sure I help with the right thing.",
    },
  ],
  chips: ["My current job", "My learning", "What's next"],
};

function scriptFor(context: CoachContextKey): CoachScript | undefined {
  return SCRIPTS.find((s) => s.matches(context));
}

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new DOMException("Aborted", "AbortError"));
    });
  });
}

export function createMockCoach(delayMs = MOCK_REPLY_DELAY_MS): CoachService {
  return {
    async reply(req: CoachRequest, signal?: AbortSignal) {
      await wait(delayMs, signal);
      const script = scriptFor(req.context);
      if (!script) return GENERIC_REPLY;
      const responses = resolve(script.responses, req.user, req.context);
      const intent = responses[req.text] ? req.text : script.interpret?.(req.text, req.user, req.context);
      return (intent && responses[intent]) || (script.fallback ? resolve(script.fallback, req.user, req.context) : GENERIC_REPLY);
    },
    defaultChips(context, used, user) {
      const script = scriptFor(context);
      if (!script) return [];
      return resolve(script.defaults, user, context).filter((c) => !used.includes(c)).slice(0, 3);
    },
  };
}
