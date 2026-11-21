import { planFingerprint } from "@/features/plan/actions";
import { postAI } from "@/services/ai/client";
import { resolve, type CoachReply, type CoachService } from "./types";
import { SCRIPTS } from "./scripts";

/** History sent with each turn; the server keeps an even smaller window for the model. */
const MAX_HISTORY = 30;

/**
 * The coach the UI uses: every turn goes to /api/ai/coach (AI, or the scripted coach in demo
 * mode — the server decides and says which). Suggestion chips stay local and instant.
 */
export function createRemoteCoach(): CoachService {
  return {
    async reply(req, signal) {
      const history = req.history
        .filter((m) => m.text.trim())
        .slice(-MAX_HISTORY - 1, -1) // the last one is the message being sent
        .map((m) => ({ role: m.role, text: m.text.slice(0, 4000) }));
      const res = await postAI<{ mode: string; reply: CoachReply }>(
        "/api/ai/coach",
        { context: req.context, text: req.text, history, basis: planFingerprint(req.user.plan), user: req.user },
        signal,
      );
      return res.reply;
    },
    defaultChips(context, used, user) {
      const script = SCRIPTS.find((s) => s.matches(context));
      if (!script) return [];
      return resolve(script.defaults, user, context).filter((c) => !used.includes(c)).slice(0, 3);
    },
  };
}
