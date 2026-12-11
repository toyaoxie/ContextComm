import { NextResponse } from "next/server";
import { SessionRequestSchema, type SessionRequest } from "./schemas";
import { getScenario, normaliseDials, type Dials } from "./scenarios";
import { checkRequest } from "./guard";
import { applyTask, getTask } from "./curriculum";
import { verify } from "./integrity";
import { LLMError } from "./llm/types";
import type { Scenario, Turn } from "./types";

export type Parsed = {
  req: SessionRequest;
  /** The scenario scoped to the learning task, if one was chosen. */
  scenario: Scenario;
  taskId: string;
  dials: Dials;
  log: Turn[];
  integrity: "verified" | "unsigned";
  revealed: string[];
};

/** Validate a session request; returns a ready NextResponse on failure. */
export async function parseSession(req: Request, kind: "turn" | "assess"): Promise<Parsed | NextResponse> {
  const guard = checkRequest(req, kind);
  if (!guard.ok) return NextResponse.json({ error: guard.error }, { status: guard.status });
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "bad_request" }, { status: 400 });
  }
  const parsed = SessionRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const base = getScenario(parsed.data.scenarioId);
  if (!base) return NextResponse.json({ error: "unknown_scenario" }, { status: 404 });
  const task = getTask(parsed.data.taskId);
  if (parsed.data.taskId && task?.scenarioId !== base.id) return NextResponse.json({ error: "unknown_task" }, { status: 404 });
  const scenario = applyTask(base, task?.id);
  const taskId = task?.id ?? "";
  const dials = normaliseDials(scenario, parsed.data.dials);
  const log = parsed.data.log as Turn[];
  const v = verify(scenario, taskId, dials, log, parsed.data.state);
  if (!v.ok) return NextResponse.json({ error: "tampered", message: v.reason }, { status: 409 });
  return { req: parsed.data, scenario, taskId, dials, log, integrity: v.integrity, revealed: v.revealed };
}

export function errorResponse(e: unknown): NextResponse {
  if (e instanceof LLMError) {
    const status = e.code === "rate_limited" ? 429 : e.code === "auth" ? 503 : 502;
    return NextResponse.json({ error: e.code, message: e.message }, { status });
  }
  console.error(e);
  return NextResponse.json({ error: "server_error" }, { status: 500 });
}
