import "server-only";
/**
 * The server's AI runtime (one per server instance). The only module that reads the API key
 * and constructs the OpenAI client. Route handlers import this; client code never can.
 */
import { loadAIConfig } from "./config";
import { Deduper, RateLimiter } from "./guard";
import { createOpenAIProvider } from "./providers/openai";
import { MemoryTelemetry, noopTelemetry } from "./telemetry";
import type { AIRuntime } from "./runtime";

let runtime: (AIRuntime & { memory: MemoryTelemetry | null }) | null = null;

export function getAIRuntime() {
  if (runtime) return runtime;
  const config = loadAIConfig();
  const memory = config.telemetry === "off" ? null : new MemoryTelemetry(config.telemetry === "console");
  runtime = {
    config,
    provider: config.mode === "openai" ? createOpenAIProvider(config) : null,
    telemetry: memory ?? noopTelemetry,
    memory,
    limiter: new RateLimiter(config.rateLimitPerMinute),
    inflight: new Deduper(0),
    cache: new Deduper(60_000),
  };
  if (config.mode !== "openai") console.info(`[careerai-ai] mode=${config.mode} (${config.modeReason})`);
  return runtime;
}
