import { handleAI } from "@/server/ai/http";
import { EvaluateRequestIn } from "@/server/ai/schemas";
import { evaluateWritten } from "@/server/ai/orchestrators/evaluate";

export async function POST(req: Request) {
  return handleAI(req, EvaluateRequestIn, (rt, input, signal) => evaluateWritten(rt, input, signal));
}
