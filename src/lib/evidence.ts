import type { Assessment, Scenario, Turn, TurnResult } from "./types";
import { transcriptLines } from "./prompts";
import { isPresent, type Dials } from "./scenarios";

/** Lower-case, unify quotes, drop punctuation and collapse spaces, for quote matching. */
export function norm(s: string): string {
  return s
    .toLowerCase()
    .replace(/[‘’“”"'`]/g, "")
    .replace(/[.,!?;:()\-–—…，。！？；：、（）「」『』]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Check one quote against the learner's own lines.
 * Returns the corrected line number if the quote exists in a learner line, else null.
 */
export function locateQuote(log: Turn[], line: number, quote: string): number | null {
  const q = norm(quote);
  if (q.length < 3) return null;
  const lines = transcriptLines(log);
  const at = lines[line - 1];
  if (at && at.who === "learner" && norm(at.text).includes(q)) return line;
  const i = lines.findIndex((t) => t.who === "learner" && norm(t.text).includes(q));
  return i >= 0 ? i + 1 : null;
}

/**
 * Clamp scores, keep only rubric ids in rubric order, and verify every quote.
 * Only quotes found in the learner's own lines count as evidence; the others are
 * kept apart as "unverified" and never shown as support. A score above 1 with no
 * verified evidence is marked unsupported.
 */
export function finaliseAssessment(s: Scenario, log: Turn[], raw: Assessment): Assessment {
  const scores = s.rubric.map((r) => {
    const found = raw.scores.find((x) => x.id === r.id);
    const checked = (found?.evidence ?? []).slice(0, 3).map((e) => {
      const at = locateQuote(log, e.line, e.quote);
      return { line: at ?? e.line, quote: e.quote, verified: at !== null };
    });
    const score = Math.max(1, Math.min(4, Math.round(Number(found?.score) || 1)));
    const evidence = checked.filter((e) => e.verified).slice(0, 2);
    return {
      id: r.id,
      score,
      evidence,
      unverified: checked.filter((e) => !e.verified),
      supported: score === 1 || evidence.length > 0,
      comment: found?.comment ?? "",
      tryInstead: found?.tryInstead ?? "",
    };
  });
  const complianceFlags = s.compliance?.length
    ? raw.complianceFlags.slice(0, 12).map((f) => {
        const at = locateQuote(log, f.line, f.quote);
        return { ...f, line: at ?? f.line, verified: at !== null };
      })
    : [];
  return {
    summary: raw.summary,
    strengths: raw.strengths.slice(0, 3),
    scores,
    next: raw.next,
    complianceFlags,
  };
}

/** Keep only characters who may speak in this phase, and only known objective ids. */
export function sanitiseTurnResult(s: Scenario, dials: Dials, phaseId: string, raw: TurnResult): TurnResult {
  const phase = s.phases.find((p) => p.id === phaseId) ?? s.phases[0];
  const allowed = new Set(phase.cast.filter((id) => isPresent(s, id, dials)));
  const ids = new Set(s.rubric.map((r) => r.id));
  const facts = new Set(s.hiddenInfo.map((h) => h.id));
  return {
    turns: raw.turns
      .filter((t) => allowed.has(t.who) && t.text.trim())
      .slice(0, 6)
      .map((t) => ({ who: t.who, text: t.text.trim(), gloss: (t.gloss ?? "").trim() })),
    met: raw.met.filter((m) => ids.has(m)),
    ended: !!raw.ended,
    revealed: (raw.revealed ?? []).filter((r) => facts.has(r)),
  };
}
