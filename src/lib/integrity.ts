/**
 * Transcript integrity without a database.
 *
 * After every simulation turn the server signs the whole transcript (plus the
 * server-tracked state) with HMAC-SHA256 and returns the signature. The client
 * keeps the transcript and sends it back with the signature. The server then
 * accepts only: the signed prefix unchanged, followed by new learner lines,
 * system notices and the scenario's own scripted opener lines. Any edited or
 * invented character line, or edited revealed-facts state, is rejected.
 *
 * Learner lines are the learner's own words, so the learner can always write
 * them; what the signature protects is everything the simulation said.
 *
 * Requires SESSION_SECRET. Without it, integrity is reported as "unsigned".
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import type { Scenario, SessionState, Turn } from "./types";
import type { Dials } from "./scenarios";

const secret = () => process.env.SESSION_SECRET || "";
export const signingEnabled = () => secret().length >= 16;

function canonical(scenarioId: string, taskId: string, dials: Dials, log: Turn[], revealed: string[]): string {
  const d = Object.keys(dials).sort().map((k) => [k, dials[k]]);
  const l = log.map((t) => [t.who, t.phase, t.text, t.gloss ?? ""]);
  return JSON.stringify([scenarioId, taskId, d, l, [...revealed].sort()]);
}

export function sign(scenarioId: string, taskId: string, dials: Dials, log: Turn[], revealed: string[]): SessionState | null {
  if (!signingEnabled()) return null;
  const sig = createHmac("sha256", secret()).update(canonical(scenarioId, taskId, dials, log, revealed)).digest("base64url");
  return { signedLen: log.length, revealed: [...revealed].sort(), sig };
}

export type Verdict =
  | { ok: true; integrity: "verified" | "unsigned"; revealed: string[] }
  | { ok: false; reason: string };

/** Check a request's transcript against its signed state. */
export function verify(s: Scenario, taskId: string, dials: Dials, log: Turn[], state: SessionState | undefined): Verdict {
  const known = new Set(s.hiddenInfo.map((h) => h.id));
  if (!signingEnabled()) {
    return { ok: true, integrity: "unsigned", revealed: (state?.revealed ?? []).filter((r) => known.has(r)) };
  }
  const signedLen = state?.signedLen ?? 0;
  const revealed = state?.revealed ?? [];
  if (signedLen > log.length) return { ok: false, reason: "signed prefix is longer than the transcript" };
  if (signedLen > 0) {
    const expected = createHmac("sha256", secret()).update(canonical(s.id, taskId, dials, log.slice(0, signedLen), revealed)).digest();
    let given: Buffer;
    try {
      given = Buffer.from(state!.sig, "base64url");
    } catch {
      return { ok: false, reason: "bad signature" };
    }
    if (given.length !== expected.length || !timingSafeEqual(given, expected)) return { ok: false, reason: "signature mismatch" };
  }
  // The unsigned tail may only hold learner lines, system notices and scripted openers.
  const openers = new Set(s.phases.flatMap((p) => (p.opener ?? []).map((o) => `${p.id}|${o.who}|${o.text}`)));
  for (const t of log.slice(signedLen)) {
    if (t.who === "learner" || t.who === "system") continue;
    if (openers.has(`${t.phase}|${t.who}|${t.text}`)) continue;
    return { ok: false, reason: "unsigned character line" };
  }
  return { ok: true, integrity: "verified", revealed: revealed.filter((r) => known.has(r)) };
}
