/**
 * Request safeguards: body size, rate limits, duplicate suppression. In-memory, per server instance
 * (good enough for a single instance; a shared store would replace it when there's a backend).
 */
import { AIError } from "./errors";

export const MAX_BODY_BYTES = 200_000;
export const MAX_USER_TEXT = 2_000;

export async function readJson(req: Request, maxBytes = MAX_BODY_BYTES): Promise<unknown> {
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > maxBytes) throw new AIError("too_large", `content-length ${declared}`);
  const text = await req.text();
  if (text.length > maxBytes) throw new AIError("too_large", `body ${text.length}`);
  try {
    return JSON.parse(text);
  } catch {
    throw new AIError("bad_request", "invalid JSON");
  }
}

/** Sliding-window limiter keyed by client. */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  constructor(
    private perMinute: number,
    private now = () => Date.now(),
  ) {}
  check(key: string) {
    const t = this.now();
    const recent = (this.hits.get(key) ?? []).filter((x) => t - x < 60_000);
    if (recent.length >= this.perMinute) {
      this.hits.set(key, recent);
      throw new AIError("rate_limited", `local limit for ${key}`);
    }
    recent.push(t);
    this.hits.set(key, recent);
    if (this.hits.size > 5_000) this.hits.delete(this.hits.keys().next().value!);
  }
}

/**
 * Identical requests in flight share one call; finished results are reused for `ttlMs`
 * (evaluations and reviews only — a double click or refresh shouldn't pay twice).
 */
export class Deduper {
  private inflight = new Map<string, Promise<unknown>>();
  private done = new Map<string, { at: number; value: unknown }>();
  constructor(
    private ttlMs: number,
    private now = () => Date.now(),
  ) {}
  async run<T>(key: string, fn: () => Promise<T>): Promise<{ value: T; reused: boolean }> {
    const hit = this.done.get(key);
    if (hit && this.now() - hit.at < this.ttlMs) return { value: hit.value as T, reused: true };
    const pending = this.inflight.get(key);
    if (pending) return { value: (await pending) as T, reused: true };
    const p = fn();
    this.inflight.set(key, p);
    try {
      const value = await p;
      if (this.ttlMs > 0) {
        this.done.set(key, { at: this.now(), value });
        if (this.done.size > 500) this.done.delete(this.done.keys().next().value!);
      }
      return { value, reused: false };
    } finally {
      this.inflight.delete(key);
    }
  }
}

export function clientKey(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0].trim() || req.headers.get("x-real-ip") || "local";
}

/** Strip control characters (keep newlines/tabs) and cap length. */
export function cleanText(t: string, max: number): string {
  return t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, max);
}
