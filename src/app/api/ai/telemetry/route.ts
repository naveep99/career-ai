import { connection } from "next/server";
import { getAIRuntime } from "@/server/ai";

/**
 * Aggregated AI usage (requests, tokens, latency, estimated cost) — no prompts or replies.
 * Off in production unless CAREERAI_TELEMETRY_ENDPOINT=1.
 */
export async function GET() {
  await connection();
  if (process.env.NODE_ENV === "production" && process.env.CAREERAI_TELEMETRY_ENDPOINT !== "1") return new Response("Not found", { status: 404 });
  const rt = getAIRuntime();
  return Response.json({ mode: rt.config.mode, ...(rt.memory?.summary() ?? { events: 0, byPurpose: {}, actions: [] }) }, { headers: { "cache-control": "no-store" } });
}
