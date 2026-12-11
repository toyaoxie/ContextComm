import { NextResponse } from "next/server";
import { providerInfo } from "@/lib/llm";
import { signingEnabled } from "@/lib/integrity";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ ok: true, ...providerInfo(), accessCode: !!process.env.DEMO_ACCESS_CODE, signing: signingEnabled() });
}
