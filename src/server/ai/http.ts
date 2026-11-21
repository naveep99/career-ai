import "server-only";
import type { ZodType } from "zod";
import { AIError, asAIError } from "./errors";
import { clientKey, readJson } from "./guard";
import { getAIRuntime } from "./index";
import type { AIRuntime } from "./runtime";

const NO_STORE = { "cache-control": "no-store" };

/** Shared POST handling: rate limit, size limit, schema validation, safe error responses. */
export async function handleAI<I, O>(req: Request, schema: ZodType<I>, run: (rt: AIRuntime, input: I, signal: AbortSignal) => Promise<O>): Promise<Response> {
  const rt = getAIRuntime();
  try {
    rt.limiter.check(clientKey(req));
    const body = await readJson(req);
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new AIError("bad_request", parsed.error.issues.slice(0, 3).map((i) => `${i.path.join(".")}: ${i.message}`).join("; "));
    const out = await run(rt, parsed.data, req.signal);
    return Response.json(out, { headers: NO_STORE });
  } catch (e) {
    const err = asAIError(e);
    // Internal detail goes to server logs only; the browser gets a plain message.
    if (err.kind !== "aborted") console.warn(`[careerai-ai] ${req.url.split("/api/")[1]} ${err.kind}${err.detail ? `: ${err.detail}` : ""}`);
    return Response.json(err.toPublic(), { status: err.status, headers: NO_STORE });
  }
}
