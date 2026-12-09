import { NextResponse } from "next/server";
import { SessionRequestSchema, type SessionRequest } from "./schemas";
import { getScenario, normaliseDials, type Dials } from "./scenarios";
import { checkRequest } from "./guard";
import { LLMError } from "./llm/types";
import type { Scenario, Turn } from "./types";

export type Parsed = { req: SessionRequest; scenario: Scenario; dials: Dials; log: Turn[] };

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
  const scenario = getScenario(parsed.data.scenarioId);
  if (!scenario) return NextResponse.json({ error: "unknown_scenario" }, { status: 404 });
  return {
    req: parsed.data,
    scenario,
    dials: normaliseDials(scenario, parsed.data.dials),
    log: parsed.data.log as Turn[],
  };
}

export function errorResponse(e: unknown): NextResponse {
  if (e instanceof LLMError) {
    const status = e.code === "rate_limited" ? 429 : e.code === "auth" ? 503 : 502;
    return NextResponse.json({ error: e.code, message: e.message }, { status });
  }
  console.error(e);
  return NextResponse.json({ error: "server_error" }, { status: 500 });
}
