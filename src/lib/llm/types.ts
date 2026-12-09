import type { z } from "zod";
import type { Prompt } from "../prompts";

export type CallKind = "turn" | "assess";

export interface LLMProvider {
  /** Shown in the UI and in /api/health. */
  name: "anthropic" | "openai" | "mock";
  model: string;
  json<T>(prompt: Prompt, schema: z.ZodType<T>, kind: CallKind): Promise<T>;
}

export class LLMError extends Error {
  constructor(
    public code: "refusal" | "truncated" | "rate_limited" | "auth" | "unavailable" | "bad_output",
    message: string,
  ) {
    super(message);
  }
}
