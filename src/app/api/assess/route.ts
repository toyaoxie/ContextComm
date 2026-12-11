import { NextResponse } from "next/server";
import { parseSession, errorResponse } from "@/lib/session";
import { getProvider } from "@/lib/llm";
import { mockAssess } from "@/lib/llm/mock";
import { buildAssessPrompt } from "@/lib/prompts";
import { AssessmentSchema } from "@/lib/schemas";
import { finaliseAssessment } from "@/lib/evidence";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(req: Request) {
  const p = await parseSession(req, "assess");
  if (p instanceof NextResponse) return p;
  const { scenario, taskId, dials, log, integrity, revealed, req: body } = p;
  if (log.filter((t) => t.who === "learner").length < 2) return NextResponse.json({ error: "too_short" }, { status: 400 });
  try {
    const provider = getProvider();
    const raw = provider
      ? await provider.json(buildAssessPrompt(scenario, dials, log, body.feedbackLang), AssessmentSchema, "assess")
      : mockAssess(scenario, log, body.feedbackLang);
    return NextResponse.json({ ...finaliseAssessment(scenario, log, raw), revealed, integrity, taskId: taskId || undefined });
  } catch (e) {
    return errorResponse(e);
  }
}
