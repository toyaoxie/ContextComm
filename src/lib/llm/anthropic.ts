import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { z } from "zod";
import type { Prompt } from "../prompts";
import { LLMError, type CallKind, type LLMProvider } from "./types";

/**
 * Claude via the official Anthropic SDK.
 * Structured outputs guarantee JSON that matches the zod schema.
 * Server-side fallbacks re-run a declined request on a fallback model (ANTHROPIC_FALLBACKS=off to disable).
 */
export function anthropicProvider(): LLMProvider {
  const client = new Anthropic(); // reads ANTHROPIC_API_KEY
  const model = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";
  const useFallbacks = (process.env.ANTHROPIC_FALLBACKS ?? "on") !== "off";

  return {
    name: "anthropic",
    model,
    async json<T>(prompt: Prompt, schema: z.ZodType<T>, kind: CallKind): Promise<T> {
      try {
        const res = await client.beta.messages.parse({
          model,
          max_tokens: kind === "turn" ? 4000 : 16000,
          ...(useFallbacks ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
          system: [{ type: "text", text: prompt.system, cache_control: { type: "ephemeral" } }],
          messages: [{ role: "user", content: prompt.user }],
          output_config: {
            format: betaZodOutputFormat(schema),
            // Conversation turns need speed; assessment needs care.
            effort: kind === "turn" ? "low" : "high",
          },
        });
        if (res.stop_reason === "refusal") throw new LLMError("refusal", "The model declined this request.");
        if (res.stop_reason === "max_tokens") throw new LLMError("truncated", "The response was cut off.");
        if (res.parsed_output == null) throw new LLMError("bad_output", "The response could not be parsed.");
        return res.parsed_output as T;
      } catch (e) {
        if (e instanceof LLMError) throw e;
        if (e instanceof Anthropic.RateLimitError) throw new LLMError("rate_limited", "Claude rate limit reached.");
        if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError)
          throw new LLMError("auth", "Claude API key is missing or invalid.");
        if (e instanceof Anthropic.APIError) throw new LLMError("unavailable", `Claude API error: ${e.message}`);
        throw e;
      }
    },
  };
}
