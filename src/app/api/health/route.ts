import { NextResponse } from "next/server";
import { providerInfo } from "@/lib/llm";
import { signingEnabled } from "@/lib/integrity";
import { guardrailsHealth } from "@/lib/guardrails";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ ok: true, ...providerInfo(), accessCode: !!process.env.DEMO_ACCESS_CODE, signing: signingEnabled(), guardrails: await guardrailsHealth() });
}
