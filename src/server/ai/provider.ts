import type { ZodType } from "zod";
import type { AIPurpose } from "./config";

export interface AIUsage {
  inputTokens: number;
  cachedInputTokens: number;
  outputTokens: number;
  reasoningTokens: number;
}

export interface AIGenerateRequest<T> {
  purpose: AIPurpose;
  /** System/developer instructions (policy + task) */
  instructions: string;
  /** The assembled context and the user's turn */
  input: string;
  schema: ZodType<T>;
  schemaName: string;
  signal?: AbortSignal;
}

export interface AIGenerateResult<T> {
  data: T;
  usage: AIUsage;
  model: string;
}

/**
 * The provider seam. Product logic (context, validation, actions) never depends on a vendor SDK;
 * swapping providers means implementing this one method.
 */
export interface AIProvider {
  readonly name: string;
  generate<T>(req: AIGenerateRequest<T>): Promise<AIGenerateResult<T>>;
}
