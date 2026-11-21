import { handleAI } from "@/server/ai/http";
import { ReviewRequestIn } from "@/server/ai/schemas";
import { reviewProject } from "@/server/ai/orchestrators/review";

export async function POST(req: Request) {
  return handleAI(req, ReviewRequestIn, (rt, input, signal) => reviewProject(rt, input, signal));
}
