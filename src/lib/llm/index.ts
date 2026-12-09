import { anthropicProvider } from "./anthropic";
import { openaiProvider } from "./openai";
import type { LLMProvider } from "./types";

export type ProviderName = LLMProvider["name"];

/**
 * LLM_PROVIDER = anthropic | openai | mock.
 * If unset: Anthropic when ANTHROPIC_API_KEY is set, else OpenAI when OPENAI_API_KEY is set, else demo mode.
 */
export function providerName(): ProviderName {
  const v = (process.env.LLM_PROVIDER || "").toLowerCase();
  if (v === "anthropic" || v === "openai" || v === "mock") return v;
  if (process.env.ANTHROPIC_API_KEY) return "anthropic";
  if (process.env.OPENAI_API_KEY) return "openai";
  return "mock";
}

let cached: LLMProvider | null = null;

/** Returns null in demo mode; routes then use the scripted mock. */
export function getProvider(): LLMProvider | null {
  const name = providerName();
  if (name === "mock") return null;
  if (!cached || cached.name !== name) cached = name === "anthropic" ? anthropicProvider() : openaiProvider();
  return cached;
}

export function providerInfo() {
  const name = providerName();
  const p = name === "mock" ? null : getProvider();
  return { provider: name, model: p?.model ?? "scripted demo" };
}
