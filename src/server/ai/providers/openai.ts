/**
 * OpenAI implementation of AIProvider: Responses API + Structured Outputs (zodTextFormat),
 * parsed with `responses.parse` and re-validated with the same Zod schema.
 * `store: false` — CareerAI doesn't ask OpenAI to keep responses for later retrieval.
 */
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { AIConfig } from "../config";
import { AIError } from "../errors";
import type { AIGenerateRequest, AIGenerateResult, AIProvider } from "../provider";

export function toAIError(e: unknown): AIError {
  if (e instanceof AIError) return e;
  if (e instanceof OpenAI.APIConnectionTimeoutError) return new AIError("timeout", e.message);
  if (e instanceof OpenAI.APIUserAbortError) return new AIError("aborted");
  if (e instanceof OpenAI.APIConnectionError) return new AIError("network", e.message);
  if (e instanceof OpenAI.RateLimitError) return new AIError("rate_limited", e.message);
  if (e instanceof OpenAI.AuthenticationError || e instanceof OpenAI.PermissionDeniedError) return new AIError("not_configured", `auth ${e.status}`);
  if (e instanceof OpenAI.BadRequestError) {
    const code = (e as { code?: string | null }).code ?? "";
    return new AIError(/context_length|too_large|max_tokens/i.test(`${code} ${e.message}`) ? "too_large" : "provider", `400 ${code}`);
  }
  if (e instanceof OpenAI.APIError) return new AIError("provider", `status ${e.status}`);
  if (e instanceof Error && e.name === "AbortError") return new AIError("aborted");
  // Parse failures from the SDK's structured-output helper
  if (e instanceof SyntaxError || (e instanceof Error && /parse|schema|zod/i.test(e.message))) return new AIError("invalid_output", e.message);
  return new AIError("provider", e instanceof Error ? e.message : String(e));
}

export function createOpenAIProvider(cfg: AIConfig, client?: OpenAI): AIProvider {
  const openai =
    client ??
    new OpenAI({
      apiKey: cfg.apiKey ?? undefined,
      baseURL: cfg.baseURL ?? undefined,
      maxRetries: cfg.maxRetries,
      // Never let the SDK run in a browser bundle with the key.
      dangerouslyAllowBrowser: false,
    });

  return {
    name: "openai",
    async generate<T>(req: AIGenerateRequest<T>): Promise<AIGenerateResult<T>> {
      const p = cfg.purposes[req.purpose];
      try {
        const res = await openai.responses.parse(
          {
            model: p.model,
            instructions: req.instructions,
            input: req.input,
            text: { format: zodTextFormat(req.schema, req.schemaName) },
            ...(p.effort ? { reasoning: { effort: p.effort } } : {}),
            max_output_tokens: p.maxOutputTokens,
            store: false,
            // Same static prefix per purpose → better prompt-cache hits.
            prompt_cache_key: `careerai:${req.purpose}`,
          },
          { signal: req.signal, timeout: p.timeoutMs },
        );
        if (res.status === "incomplete") throw new AIError("invalid_output", `incomplete: ${res.incomplete_details?.reason ?? "unknown"}`);
        const refused = res.output.some((o) => o.type === "message" && o.content.some((c) => c.type === "refusal"));
        if (refused) throw new AIError("refused", "model refusal");
        if (res.output_parsed == null) throw new AIError("invalid_output", "no parsed output");
        // Structured Outputs enforces the JSON shape; re-validate so refinements and limits hold too.
        const checked = req.schema.safeParse(res.output_parsed);
        if (!checked.success) throw new AIError("invalid_output", checked.error.message.slice(0, 300));
        const u = res.usage;
        return {
          data: checked.data,
          model: res.model || p.model,
          usage: {
            inputTokens: u?.input_tokens ?? 0,
            cachedInputTokens: u?.input_tokens_details?.cached_tokens ?? 0,
            outputTokens: u?.output_tokens ?? 0,
            reasoningTokens: u?.output_tokens_details?.reasoning_tokens ?? 0,
          },
        };
      } catch (e) {
        throw toAIError(e);
      }
    },
  };
}
