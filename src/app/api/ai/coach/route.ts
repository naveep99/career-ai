import { handleAI } from "@/server/ai/http";
import { CoachRequestIn } from "@/server/ai/schemas";
import { coachTurn } from "@/server/ai/orchestrators/coach";
import type { CoachContextKey } from "@/domain/types";
import type { CoachUserContext } from "@/services/coach/types";

export async function POST(req: Request) {
  return handleAI(req, CoachRequestIn, (rt, input, signal) =>
    coachTurn(rt, { context: input.context as CoachContextKey, text: input.text, history: input.history, basis: input.basis, user: input.user as unknown as CoachUserContext }, signal),
  );
}
