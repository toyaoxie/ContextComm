import { NextResponse } from "next/server";
import { parseSession, errorResponse } from "@/lib/session";
import { getProvider } from "@/lib/llm";
import { mockTurn } from "@/lib/llm/mock";
import { buildTurnPrompt } from "@/lib/prompts";
import { TurnResultSchema } from "@/lib/schemas";
import { sanitiseTurnResult } from "@/lib/evidence";
import { sign } from "@/lib/integrity";
import type { Turn } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const p = await parseSession(req, "turn");
  if (p instanceof NextResponse) return p;
  const { scenario, taskId, dials, log, revealed, req: body } = p;
  if (!log.some((t) => t.who === "learner")) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const provider = getProvider();
    const raw = provider
      ? await provider.json(buildTurnPrompt(scenario, dials, body.phase, log, revealed), TurnResultSchema, "turn")
      : mockTurn(scenario, dials, body.phase, log, revealed);
    const result = sanitiseTurnResult(scenario, dials, body.phase, raw);
    // The client must append these turns exactly as returned; the signature covers the new transcript.
    const added: Turn[] = result.turns.map((t) => ({ who: t.who, text: t.text, gloss: t.gloss || undefined, phase: body.phase }));
    const allRevealed = Array.from(new Set([...revealed, ...result.revealed]));
    const state = sign(scenario.id, taskId, dials, [...log, ...added], allRevealed);
    return NextResponse.json({ ...result, revealedCount: allRevealed.length, factCount: scenario.hiddenInfo.length, state });
  } catch (e) {
    return errorResponse(e);
  }
}
