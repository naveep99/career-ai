/**
 * Browser → CareerAI API. The browser never talks to an AI provider and never sees a key;
 * it calls our own routes and gets back either a result or a plain-language error.
 */
export type AIMode = "openai" | "mock" | "unavailable";

export class AIRequestError extends Error {
  constructor(
    message: string,
    public kind: string,
    public retryable: boolean,
  ) {
    super(message);
    this.name = "AIRequestError";
  }
}

const OFFLINE = "I couldn't reach CareerAI. Check your connection and try again.";

export async function postAI<T>(path: string, body: unknown, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), signal });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new AIRequestError(OFFLINE, "network", true);
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    // fall through: treated as a server error below
  }
  if (!res.ok) {
    const err = (data as { error?: { message?: string; kind?: string; retryable?: boolean } } | null)?.error;
    throw new AIRequestError(err?.message ?? "Something went wrong on our side. Try again in a moment.", err?.kind ?? "provider", err?.retryable ?? res.status >= 500);
  }
  return data as T;
}

let status: Promise<AIMode> | null = null;

/** The server's AI mode, fetched once per page load. */
export function aiMode(): Promise<AIMode> {
  status ??= fetch("/api/ai/status")
    .then((r) => r.json())
    .then((d: { mode?: AIMode }) => d.mode ?? "unavailable")
    .catch(() => {
      status = null;
      return "unavailable" as AIMode;
    });
  return status;
}
