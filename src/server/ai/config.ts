/**
 * Server-side AI configuration, read from environment variables only.
 * Never import this from client code: it can see OPENAI_API_KEY.
 */
export type AIPurpose = "coach" | "milestone_coach" | "project_coach" | "practice_eval" | "project_review" | "onboarding" | "path_insights";
export type AIMode = "openai" | "mock" | "unavailable";
export type ReasoningEffort = "none" | "low" | "medium" | "high" | "xhigh" | "max";

export interface PurposeConfig {
  model: string;
  effort: ReasoningEffort | null;
  /** Includes reasoning tokens */
  maxOutputTokens: number;
  timeoutMs: number;
}

export interface Pricing {
  /** USD per 1M tokens */
  input: number;
  cachedInput?: number;
  output: number;
}

export interface AIConfig {
  mode: AIMode;
  /** Why the mode was chosen (shown in logs, never to users) */
  modeReason: string;
  apiKey: string | null;
  baseURL: string | null;
  maxRetries: number;
  maxContextChars: number;
  rateLimitPerMinute: number;
  mockDelayMs: number;
  telemetry: "memory" | "console" | "off";
  pricing: Record<string, Pricing>;
  purposes: Record<AIPurpose, PurposeConfig>;
}

/** A sensible current default (Nov 2026): balanced cost/quality, supports Structured Outputs on the Responses API. */
export const DEFAULT_MODEL = "gpt-6.2-sol";

const EFFORTS: ReasoningEffort[] = ["none", "low", "medium", "high", "xhigh", "max"];

function int(v: string | undefined, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const n = v === undefined || v === "" ? NaN : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : fallback;
}

function effort(v: string | undefined, fallback: ReasoningEffort | null): ReasoningEffort | null {
  if (v === "default") return null;
  return EFFORTS.includes(v as ReasoningEffort) ? (v as ReasoningEffort) : fallback;
}

/** Pricing is configuration, never hardcoded: unknown models report cost as unavailable. */
export function parsePricing(raw: string | undefined): Record<string, Pricing> {
  if (!raw) return {};
  try {
    const obj = JSON.parse(raw) as Record<string, Pricing>;
    const out: Record<string, Pricing> = {};
    for (const [model, p] of Object.entries(obj)) {
      if (p && Number.isFinite(p.input) && Number.isFinite(p.output) && p.input >= 0 && p.output >= 0) {
        out[model] = { input: p.input, output: p.output, cachedInput: Number.isFinite(p.cachedInput) ? p.cachedInput : undefined };
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function loadAIConfig(env: Record<string, string | undefined> = process.env): AIConfig {
  const apiKey = env.OPENAI_API_KEY?.trim() || null;
  const requested = env.CAREERAI_AI_MODE?.trim().toLowerCase();
  let mode: AIMode;
  let modeReason: string;
  if (requested === "mock") {
    mode = "mock";
    modeReason = "CAREERAI_AI_MODE=mock";
  } else if (requested === "openai" || (!requested && apiKey)) {
    mode = apiKey ? "openai" : "unavailable";
    modeReason = apiKey ? "OPENAI_API_KEY set" : "CAREERAI_AI_MODE=openai but OPENAI_API_KEY is missing";
  } else if (!requested && env.NODE_ENV !== "production") {
    // Development without a key: the scripted coach, clearly labelled as demo mode in the UI.
    mode = "mock";
    modeReason = "development without OPENAI_API_KEY";
  } else {
    // Production without a key: never fall back to the scripted coach silently.
    mode = "unavailable";
    modeReason = "no OPENAI_API_KEY in production";
  }

  const model = env.CAREERAI_MODEL?.trim() || DEFAULT_MODEL;
  const timeout = int(env.CAREERAI_REQUEST_TIMEOUT_MS, 45_000, 1_000, 300_000);
  const maxOut = int(env.CAREERAI_MAX_OUTPUT_TOKENS, 4_000, 256, 128_000);
  const coachEffort = effort(env.CAREERAI_COACH_EFFORT, "low");
  const coach: PurposeConfig = { model, effort: coachEffort, maxOutputTokens: maxOut, timeoutMs: timeout };
  return {
    mode,
    modeReason,
    apiKey,
    baseURL: env.OPENAI_BASE_URL?.trim() || null,
    maxRetries: int(env.CAREERAI_MAX_RETRIES, 1, 0, 3),
    maxContextChars: int(env.CAREERAI_MAX_CONTEXT_CHARS, 24_000, 4_000, 200_000),
    rateLimitPerMinute: int(env.CAREERAI_RATE_LIMIT_PER_MINUTE, 30, 1, 100_000),
    mockDelayMs: int(env.CAREERAI_MOCK_DELAY_MS, 1_200, 0, 10_000),
    telemetry: env.CAREERAI_TELEMETRY === "console" || env.CAREERAI_TELEMETRY === "off" ? env.CAREERAI_TELEMETRY : "memory",
    pricing: parsePricing(env.CAREERAI_PRICING),
    purposes: {
      coach,
      milestone_coach: coach,
      project_coach: coach,
      // Short, structured replies: one question at a time, a few tappable options.
      onboarding: { ...coach, maxOutputTokens: int(env.CAREERAI_ONBOARDING_MAX_OUTPUT_TOKENS, 2_000, 256, 128_000) },
      path_insights: { ...coach, maxOutputTokens: int(env.CAREERAI_ONBOARDING_MAX_OUTPUT_TOKENS, 2_000, 256, 128_000) },
      practice_eval: {
        model: env.CAREERAI_EVAL_MODEL?.trim() || model,
        effort: effort(env.CAREERAI_EVAL_EFFORT, "low"),
        maxOutputTokens: maxOut,
        timeoutMs: timeout,
      },
      project_review: {
        model: env.CAREERAI_REVIEW_MODEL?.trim() || model,
        effort: effort(env.CAREERAI_REVIEW_EFFORT, "medium"),
        maxOutputTokens: int(env.CAREERAI_REVIEW_MAX_OUTPUT_TOKENS, 10_000, 512, 128_000),
        timeoutMs: int(env.CAREERAI_REVIEW_TIMEOUT_MS, 120_000, 1_000, 600_000),
      },
    },
  };
}
