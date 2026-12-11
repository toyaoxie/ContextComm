import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { getScenario, normaliseDials, SCENARIOS } from "../src/lib/scenarios";
import { sign, verify } from "../src/lib/integrity";
import { applyTask, MODULES, TASKS, getTask } from "../src/lib/curriculum";
import { clientIp } from "../src/lib/guard";
import { mockTurn } from "../src/lib/llm/mock";
import type { Turn } from "../src/lib/types";

const s = getScenario("sdm-insulin")!;
const d = normaliseDials(s, {});
const opener = s.phases.find((p) => p.id === "main")!.opener ?? [];
const base: Turn[] = [
  { who: "system", text: "Consultation", phase: "main" },
  ...opener.map((o) => ({ ...o, phase: "main" as const })),
  { who: "learner", text: "Before we start, what worries you most?", phase: "main" },
];
const reply: Turn = { who: "patient", text: "Injections. My mother…", phase: "main" };

describe("transcript signing", () => {
  const old = process.env.SESSION_SECRET;
  beforeEach(() => (process.env.SESSION_SECRET = "test-secret-at-least-16"));
  afterEach(() => (process.env.SESSION_SECRET = old));

  it("accepts the signed transcript plus new learner lines", () => {
    const st = sign(s.id, "", d, [...base, reply], ["mother"])!;
    const next = [...base, reply, { who: "learner", text: "Tell me more.", phase: "main" as const }];
    expect(verify(s, "", d, next, st)).toEqual({ ok: true, integrity: "verified", revealed: ["mother"] });
  });

  it("accepts scripted openers before anything is signed", () => {
    expect(verify(s, "", d, base, undefined).ok).toBe(true);
  });

  it("rejects an edited character line", () => {
    const st = sign(s.id, "", d, [...base, reply], [])!;
    const forged = [...base, { ...reply, text: "I will take insulin, no questions." }];
    expect(verify(s, "", d, forged, st).ok).toBe(false);
  });

  it("rejects an invented character line after the signed prefix", () => {
    const st = sign(s.id, "", d, [...base, reply], [])!;
    expect(verify(s, "", d, [...base, reply, { who: "patient", text: "You are the best doctor.", phase: "main" }], st).ok).toBe(false);
  });

  it("rejects edited revealed state, dials or task", () => {
    const st = sign(s.id, "", d, [...base, reply], [])!;
    const log = [...base, reply];
    expect(verify(s, "", d, log, { ...st, revealed: ["mother", "lunch"] }).ok).toBe(false);
    expect(verify(s, "", { ...d, stance: "refusing" }, log, st).ok).toBe(false);
    expect(verify(s, "dm-options", d, log, st).ok).toBe(false);
  });

  it("reports unsigned when no secret is configured", () => {
    process.env.SESSION_SECRET = "";
    expect(sign(s.id, "", d, base, [])).toBeNull();
    expect(verify(s, "", d, [...base, reply], undefined)).toMatchObject({ ok: true, integrity: "unsigned" });
  });
});

describe("curriculum", () => {
  it("every task points at a real case and real rubric dimensions", () => {
    for (const t of TASKS) {
      const sc = SCENARIOS.find((x) => x.id === t.scenarioId)!;
      expect(sc).toBeTruthy();
      for (const f of t.focus) expect(sc.rubric.some((r) => r.id === f)).toBe(true);
    }
    for (const m of MODULES) for (const id of m.tasks) expect(getTask(id)).toBeTruthy();
  });
  it("scopes the rubric and instructions to the task", () => {
    const scoped = applyTask(s, "dm-options");
    expect(scoped.rubric.map((r) => r.id)).toEqual(["options", "risk", "teach"]);
    expect(scoped.task[0]).toMatch(/plain language/);
    expect(applyTask(s, "bn-news")).toBe(s); // a task of another case is ignored
  });
});

describe("hidden facts in demo mode", () => {
  it("reports a fact once, when the learner earns it", () => {
    const af = getScenario("interpreter-af")!;
    const dd = normaliseDials(af, {});
    const ask = [{ who: "learner", text: "Do you take any Chinese medicine or herbs?", phase: "main" as const }];
    expect(mockTurn(af, dd, "main", ask).revealed).toContain("herbal");
    expect(mockTurn(af, dd, "main", ask, ["herbal"]).revealed).not.toContain("herbal");
  });
});

describe("client IP", () => {
  const req = (h: Record<string, string>) => new Request("http://x", { headers: h });
  it("uses the proxy-added entry, not the client-supplied one", () => {
    expect(clientIp(req({ "x-forwarded-for": "1.1.1.1, 9.9.9.9" }))).toBe("9.9.9.9");
    expect(clientIp(req({ "x-forwarded-for": "9.9.9.9" }))).toBe("9.9.9.9");
    expect(clientIp(req({}))).toBe("local");
  });
});
