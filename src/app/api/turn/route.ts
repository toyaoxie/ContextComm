import { NextResponse } from "next/server";
import { parseSession, errorResponse } from "@/lib/session";
import { getProvider } from "@/lib/llm";
import { mockTurn } from "@/lib/llm/mock";
import { buildTurnPrompt } from "@/lib/prompts";
import { TurnResultSchema } from "@/lib/schemas";
import { sanitiseTurnResult } from "@/lib/evidence";
import { sign } from "@/lib/integrity";
import { checkInput, checkOutput, type Verdict } from "@/lib/guardrails";
import type { Turn } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request) {
  const p = await parseSession(req, "turn");
  if (p instanceof NextResponse) return p;
  const { scenario, taskId, dials, log, revealed, req: body } = p;
  if (!log.some((t) => t.who === "learner")) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    // Input rails on learner lines not yet checked. With a verified signature, everything before
    // signedLen was checked on an earlier turn; without one, the client could move that mark, so check all.
    const from = p.integrity === "verified" ? (body.state?.signedLen ?? 0) : 0;
    const fresh = log.slice(from).filter((t) => t.who === "learner");
    const lastLearner = [...log].reverse().find((t) => t.who === "learner")?.text ?? "";
    const inCheck = await checkInput(fresh.map((t) => t.text));
    if (!inCheck.ok) return guardResponse(inCheck);

    const provider = getProvider();
    const raw = provider
      ? await provider.json(buildTurnPrompt(scenario, dials, body.phase, log, revealed), TurnResultSchema, "turn")
      : mockTurn(scenario, dials, body.phase, log, revealed);
    const result = sanitiseTurnResult(scenario, dials, body.phase, raw);

    // Output rails: the characters' reply, before the learner sees it.
    const reply = result.turns.map((t) => [t.text, t.gloss].filter(Boolean).join("\n")).join("\n\n");
    const outCheck = await checkOutput(lastLearner, reply);
    if (!outCheck.ok) return guardResponse(outCheck);
    // The client must append these turns exactly as returned; the signature covers the new transcript.
    const added: Turn[] = result.turns.map((t) => ({ who: t.who, text: t.text, gloss: t.gloss || undefined, phase: body.phase }));
    const allRevealed = Array.from(new Set([...revealed, ...result.revealed]));
    const state = sign(scenario.id, taskId, dials, [...log, ...added], allRevealed);
    const guarded = inCheck.checked || outCheck.checked;
    return NextResponse.json({ ...result, guarded, revealedCount: allRevealed.length, factCount: scenario.hiddenInfo.length, state });
  } catch (e) {
    return errorResponse(e);
  }
}

function guardResponse(v: Exclude<Verdict, { ok: true }>) {
  if (v.kind === "unavailable") return NextResponse.json({ error: "guardrails_unavailable" }, { status: 503 });
  return NextResponse.json({ error: v.rail === "input" ? "guardrail_input" : "guardrail_output" }, { status: 422 });
}
