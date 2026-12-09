import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { z } from "zod";
import type { Prompt } from "../prompts";
import { LLMError, type CallKind, type LLMProvider } from "./types";

/** OpenAI via the official SDK's Responses API with structured outputs. */
export function openaiProvider(): LLMProvider {
  const client = new OpenAI(); // reads OPENAI_API_KEY
  const model = process.env.OPENAI_MODEL || "gpt-6.2-sol";

  return {
    name: "openai",
    model,
    async json<T>(prompt: Prompt, schema: z.ZodType<T>, kind: CallKind): Promise<T> {
      try {
        const res = await client.responses.parse({
          model,
          instructions: prompt.system,
          input: prompt.user,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          text: { format: zodTextFormat(schema as any, kind === "turn" ? "simulation_turn" : "assessment") },
        });
        if (res.output_parsed == null) throw new LLMError("bad_output", "The response could not be parsed.");
        return res.output_parsed as T;
      } catch (e) {
        if (e instanceof LLMError) throw e;
        if (e instanceof OpenAI.RateLimitError) throw new LLMError("rate_limited", "OpenAI rate limit reached.");
        if (e instanceof OpenAI.AuthenticationError || e instanceof OpenAI.PermissionDeniedError)
          throw new LLMError("auth", "OpenAI API key is missing or invalid.");
        if (e instanceof OpenAI.APIError) throw new LLMError("unavailable", `OpenAI API error: ${e.message}`);
        throw e;
      }
    },
  };
}
