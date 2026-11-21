/** AI failures, mapped to what the user can understand and whether retrying could help. */
export type AIErrorKind =
  | "not_configured"
  | "bad_request"
  | "too_large"
  | "rate_limited"
  | "timeout"
  | "network"
  | "provider"
  | "invalid_output"
  | "refused"
  | "aborted"
  | "context";

const USER_MESSAGE: Record<AIErrorKind, string> = {
  not_configured: "The AI coach isn't set up on this server yet, so I can't reply right now.",
  bad_request: "Something about that request didn't look right, so I didn't send it.",
  too_large: "That's more than I can take in at once. Try a shorter message.",
  rate_limited: "Lots of requests right now. Give it a moment, then try again.",
  timeout: "That took too long, so I stopped waiting. Try again in a moment.",
  network: "I couldn't reach the AI service. Check your connection and try again.",
  provider: "The AI service had a problem. Try again in a moment.",
  invalid_output: "I got a reply I couldn't trust, so I didn't use it. Try again.",
  refused: "I can't help with that one, but I'm happy to help with your career or learning.",
  aborted: "Stopped.",
  context: "I couldn't put together the context for that. Try again.",
};

const RETRYABLE: AIErrorKind[] = ["rate_limited", "timeout", "network", "provider", "invalid_output", "context"];

const STATUS: Record<AIErrorKind, number> = {
  not_configured: 503,
  bad_request: 400,
  too_large: 413,
  rate_limited: 429,
  timeout: 504,
  network: 502,
  provider: 502,
  invalid_output: 502,
  refused: 422,
  aborted: 499,
  context: 500,
};

export class AIError extends Error {
  constructor(
    public kind: AIErrorKind,
    /** Internal detail for logs; never sent to the browser */
    public detail = "",
  ) {
    super(USER_MESSAGE[kind]);
    this.name = "AIError";
  }
  get retryable() {
    return RETRYABLE.includes(this.kind);
  }
  get status() {
    return STATUS[this.kind];
  }
  /** The only error shape that leaves the server */
  toPublic() {
    return { error: { kind: this.kind, message: this.message, retryable: this.retryable } };
  }
}

export function asAIError(e: unknown): AIError {
  if (e instanceof AIError) return e;
  if (e instanceof Error && e.name === "AbortError") return new AIError("aborted");
  return new AIError("provider", e instanceof Error ? e.message : String(e));
}
