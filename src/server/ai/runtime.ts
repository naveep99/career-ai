/**
 * Runtime: config + provider + telemetry + safeguards, and the single `runModel` path every
 * AI call takes (so every call is timed, costed and recorded the same way).
 */
import type { AIConfig, AIPurpose } from "./config";
import { AIError, asAIError } from "./errors";
import type { AIProvider } from "./provider";
import { Deduper, RateLimiter } from "./guard";
import { estimateCost, type TelemetrySink } from "./telemetry";
import type { ZodType } from "zod";
import { uid } from "@/lib/id";

export interface AIRuntime {
  config: AIConfig;
  /** null unless mode is "openai" */
  provider: AIProvider | null;
  telemetry: TelemetrySink;
  limiter: RateLimiter;
  /** In-flight sharing for chat turns */
  inflight: Deduper;
  /** In-flight sharing + short reuse for evaluations and reviews */
  cache: Deduper;
}

export interface ModelCall<T> {
  purpose: AIPurpose;
  instructions: string;
  input: string;
  schema: ZodType<T>;
  schemaName: string;
  contextChars: number;
  truncated: string[];
  signal?: AbortSignal;
}

export async function runModel<T>(rt: AIRuntime, call: ModelCall<T>, notes: string[] = []): Promise<{ data: T; model: string }> {
  if (!rt.provider) throw new AIError("not_configured", "no provider");
  const started = Date.now();
  const model = rt.config.purposes[call.purpose].model;
  // Hard ceiling on what we send, whatever the builder did.
  if (call.input.length + call.instructions.length > rt.config.maxContextChars * 3) {
    throw new AIError("too_large", `input ${call.input.length}`);
  }
  try {
    const res = await rt.provider.generate({ purpose: call.purpose, instructions: call.instructions, input: call.input, schema: call.schema, schemaName: call.schemaName, signal: call.signal });
    rt.telemetry.record({
      id: uid(),
      at: new Date().toISOString(),
      purpose: call.purpose,
      mode: "openai",
      model: res.model,
      ok: true,
      durationMs: Date.now() - started,
      usage: res.usage,
      estimatedCostUsd: estimateCost(res.usage, rt.config.pricing[res.model] ?? rt.config.pricing[model]),
      contextChars: call.input.length,
      truncated: call.truncated,
      notes,
    });
    return { data: res.data, model: res.model };
  } catch (e) {
    const err = asAIError(e);
    rt.telemetry.record({
      id: uid(),
      at: new Date().toISOString(),
      purpose: call.purpose,
      mode: "openai",
      model,
      ok: false,
      errorKind: err.kind,
      durationMs: Date.now() - started,
      usage: null,
      estimatedCostUsd: null,
      contextChars: call.input.length,
      truncated: call.truncated,
      notes,
    });
    throw err;
  }
}

/** Telemetry for demo-mode (scripted) calls: counted, never costed. */
export function recordMock(rt: AIRuntime, purpose: AIPurpose, startedAt: number, notes: string[] = []) {
  rt.telemetry.record({
    id: uid(),
    at: new Date().toISOString(),
    purpose,
    mode: "mock",
    model: "scripted",
    ok: true,
    durationMs: Date.now() - startedAt,
    usage: null,
    estimatedCostUsd: 0,
    contextChars: 0,
    truncated: [],
    notes,
  });
}
