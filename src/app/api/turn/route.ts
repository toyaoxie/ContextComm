import { NextResponse } from "next/server";
import { parseSession, errorResponse } from "@/lib/session";
import { getProvider } from "@/lib/llm";
import { mockTurn } from "@/lib/llm/mock";
import { buildTurnPrompt } from "@/lib/prompts";
import { TurnResultSchema } from "@/lib/schemas";
import { sanitiseTurnResult } from "@/lib/evidence";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const p = await parseSession(req, "turn");
  if (p instanceof NextResponse) return p;
  const { scenario, dials, log, req: body } = p;
  if (!log.some((t) => t.who === "learner")) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const provider = getProvider();
    const raw = provider
      ? await provider.json(buildTurnPrompt(scenario, dials, body.phase, log), TurnResultSchema, "turn")
      : mockTurn(scenario, dials, body.phase, log);
    return NextResponse.json(sanitiseTurnResult(scenario, dials, body.phase, raw));
  } catch (e) {
    return errorResponse(e);
  }
}
