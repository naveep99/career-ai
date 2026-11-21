/**
 * AI request telemetry: counts, tokens, latency, cost estimate. Never raw prompts or replies.
 */
import type { AIPurpose, Pricing } from "./config";
import type { AIUsage } from "./provider";

export interface AIRequestEvent {
  id: string;
  at: string;
  purpose: AIPurpose;
  mode: "openai" | "mock";
  model: string;
  ok: boolean;
  errorKind?: string;
  durationMs: number;
  usage: AIUsage | null;
  /** null when pricing for the model isn't configured — never guessed */
  estimatedCostUsd: number | null;
  contextChars: number;
  /** Context sections dropped or shortened to fit the budget */
  truncated: string[];
  /** Structured outcomes, e.g. "proposal:setHours", "action_rejected:unknown_milestone", "dedupe_hit" */
  notes: string[];
}

export interface TelemetrySink {
  record(e: AIRequestEvent): void;
}

export function estimateCost(usage: AIUsage | null, pricing: Pricing | undefined): number | null {
  if (!usage || !pricing) return null;
  const cached = Math.min(usage.cachedInputTokens, usage.inputTokens);
  const fresh = usage.inputTokens - cached;
  const cachedRate = pricing.cachedInput ?? pricing.input;
  const usd = (fresh * pricing.input + cached * cachedRate + usage.outputTokens * pricing.output) / 1_000_000;
  return Math.round(usd * 1e6) / 1e6;
}

const MAX_EVENTS = 500;

export class MemoryTelemetry implements TelemetrySink {
  events: AIRequestEvent[] = [];
  constructor(private alsoLog = false) {}
  record(e: AIRequestEvent) {
    this.events.push(e);
    if (this.events.length > MAX_EVENTS) this.events.shift();
    if (this.alsoLog) console.info(`[careerai-ai] ${JSON.stringify(e)}`);
  }
  summary() {
    const byPurpose: Record<string, { requests: number; failures: number; inputTokens: number; outputTokens: number; avgMs: number; costUsd: number | null; avgContextChars: number }> = {};
    for (const e of this.events) {
      const b = (byPurpose[e.purpose] ??= { requests: 0, failures: 0, inputTokens: 0, outputTokens: 0, avgMs: 0, costUsd: 0, avgContextChars: 0 });
      b.requests += 1;
      if (!e.ok) b.failures += 1;
      b.inputTokens += e.usage?.inputTokens ?? 0;
      b.outputTokens += e.usage?.outputTokens ?? 0;
      b.avgMs += (e.durationMs - b.avgMs) / b.requests;
      b.avgContextChars += (e.contextChars - b.avgContextChars) / b.requests;
      // A successful request without configured pricing makes the total unknown rather than understated.
      // Failed requests returned no usage, so they add nothing.
      const unknown = e.mode === "openai" && e.ok && e.estimatedCostUsd === null;
      b.costUsd = b.costUsd === null || unknown ? null : b.costUsd + (e.estimatedCostUsd ?? 0);
    }
    for (const b of Object.values(byPurpose)) {
      b.avgMs = Math.round(b.avgMs);
      b.avgContextChars = Math.round(b.avgContextChars);
    }
    return { events: this.events.length, byPurpose, actions: this.events.flatMap((e) => e.notes.filter((n) => n.startsWith("proposal:") || n.startsWith("action_rejected:"))) };
  }
}

export const noopTelemetry: TelemetrySink = { record() {} };
