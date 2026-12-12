/**
 * NeMo Guardrails integration.
 *
 * The guardrails server (see guardrails/) runs as a separate service. We call its
 * POST /v1/checks endpoint, which runs only the configured rails and returns
 * { status: "passed" | "modified" | "blocked", content, rail?, reason? }:
 *   - input rails on the learner's new lines, before the simulation model sees them;
 *   - output rails on the characters' reply, before the learner sees it.
 *
 * Settings:
 *   GUARDRAILS_URL        base URL of the guardrails server; unset = guardrails off
 *   GUARDRAILS_CONFIG_ID  config to use (default: contextcomm-anthropic or -openai, by provider)
 *   GUARDRAILS_MODE       enforce (default) blocks; monitor only logs
 *   GUARDRAILS_ON_ERROR   closed (default) refuses the turn when the server fails; open lets it through
 *   GUARDRAILS_API_KEY    sent as a Bearer token, for a gateway in front of the server
 *   GUARDRAILS_TIMEOUT_MS default 10000
 */
import { providerName } from "./llm";

export type RailType = "input" | "output";
export type CheckStatus = "passed" | "modified" | "blocked";

export interface CheckResult {
  status: CheckStatus;
  rail?: string;
  reason?: string;
}

export type Verdict =
  | { ok: true; checked: boolean; results: CheckResult[] }
  | { ok: false; kind: "blocked"; rail: RailType; detail?: string }
  | { ok: false; kind: "unavailable"; detail: string };

type Message = { role: "user" | "assistant"; content: string };

export function guardrailsConfig() {
  const url = (process.env.GUARDRAILS_URL || "").replace(/\/+$/, "");
  const configId = process.env.GUARDRAILS_CONFIG_ID || (providerName() === "openai" ? "contextcomm-openai" : "contextcomm-anthropic");
  return {
    enabled: !!url,
    url,
    configId,
    mode: process.env.GUARDRAILS_MODE === "monitor" ? ("monitor" as const) : ("enforce" as const),
    failOpen: process.env.GUARDRAILS_ON_ERROR === "open",
    timeoutMs: Number(process.env.GUARDRAILS_TIMEOUT_MS || 10000),
  };
}

async function postCheck(messages: Message[], rail: RailType): Promise<CheckResult> {
  const c = guardrailsConfig();
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (process.env.GUARDRAILS_API_KEY) headers.Authorization = `Bearer ${process.env.GUARDRAILS_API_KEY}`;
  const res = await fetch(`${c.url}/v1/checks`, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: process.env.GUARDRAILS_MODEL || "contextcomm-guard",
      messages,
      guardrails: { config_id: c.configId, rail_types: [rail] },
    }),
    signal: AbortSignal.timeout(c.timeoutMs),
  });
  if (!res.ok) throw new Error(`guardrails HTTP ${res.status}`);
  const data = (await res.json()) as Partial<CheckResult>;
  if (data.status !== "passed" && data.status !== "modified" && data.status !== "blocked") throw new Error("guardrails: unexpected response");
  return { status: data.status, rail: data.rail, reason: data.reason };
}

async function run(checks: { messages: Message[]; rail: RailType }[]): Promise<Verdict> {
  const c = guardrailsConfig();
  if (!c.enabled || checks.length === 0) return { ok: true, checked: false, results: [] };
  let results: CheckResult[];
  try {
    results = await Promise.all(checks.map((x) => postCheck(x.messages, x.rail)));
  } catch (e) {
    const detail = (e as Error).message;
    console.error("[guardrails] check failed:", detail);
    if (c.failOpen || c.mode === "monitor") return { ok: true, checked: false, results: [] };
    return { ok: false, kind: "unavailable", detail };
  }
  const i = results.findIndex((r) => r.status === "blocked");
  if (i < 0) return { ok: true, checked: true, results };
  const hit = results[i];
  // Log the rail and status only; never the learner's text.
  console.warn(`[guardrails] ${c.mode === "monitor" ? "would block" : "blocked"} ${checks[i].rail}: rail=${hit.rail ?? "?"}`);
  if (c.mode === "monitor") return { ok: true, checked: true, results };
  return { ok: false, kind: "blocked", rail: checks[i].rail, detail: hit.rail };
}

/** Input rails on the learner's new lines (each checked on its own). */
export function checkInput(lines: string[]): Promise<Verdict> {
  return run(lines.filter((t) => t.trim()).map((t) => ({ rail: "input" as const, messages: [{ role: "user" as const, content: t }] })));
}

/** Output rails on the characters' reply, with the learner's last line as context. */
export function checkOutput(learnerLine: string, reply: string): Promise<Verdict> {
  if (!reply.trim()) return Promise.resolve({ ok: true, checked: false, results: [] });
  return run([{ rail: "output", messages: [{ role: "user", content: learnerLine }, { role: "assistant", content: reply }] }]);
}

/** For /api/health: is the server reachable and is our config loaded? */
export async function guardrailsHealth() {
  const c = guardrailsConfig();
  if (!c.enabled) return { enabled: false as const };
  try {
    const res = await fetch(`${c.url}/v1/rails/configs`, {
      headers: process.env.GUARDRAILS_API_KEY ? { Authorization: `Bearer ${process.env.GUARDRAILS_API_KEY}` } : {},
      signal: AbortSignal.timeout(3000),
    });
    const list = res.ok ? ((await res.json()) as { id?: string }[]) : [];
    return { enabled: true as const, mode: c.mode, configId: c.configId, reachable: res.ok, configLoaded: Array.isArray(list) && list.some((x) => x?.id === c.configId) };
  } catch {
    return { enabled: true as const, mode: c.mode, configId: c.configId, reachable: false, configLoaded: false };
  }
}
