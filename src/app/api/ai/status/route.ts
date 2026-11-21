import { connection } from "next/server";
import { getAIRuntime } from "@/server/ai";

/** Which AI mode the server runs in. No model names, keys or configuration details. */
export async function GET() {
  await connection();
  return Response.json({ mode: getAIRuntime().config.mode }, { headers: { "cache-control": "no-store" } });
}
