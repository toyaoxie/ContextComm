import { describe, it, expect, beforeEach } from "vitest";
import { SCENARIOS, getScenario, normaliseDials, characterLang, isPresent } from "../src/lib/scenarios";
import { MODULES, TASKS, getTask, applyTask } from "../src/lib/curriculum";
import { buildTurnPrompt, buildAssessPrompt, formatTranscript } from "../src/lib/prompts";
import { locateQuote, finaliseAssessment, sanitiseTurnResult, norm } from "../src/lib/evidence";
import { mockTurn, mockAssess } from "../src/lib/llm/mock";
import { rateLimit, dailyCap, resetGuards } from "../src/lib/guard";
import { AssessmentSchema, SessionRequestSchema, TurnResultSchema } from "../src/lib/schemas";
import type { Turn } from "../src/lib/types";

const log: Turn[] = [
  { who: "system", text: "Corridor", phase: "brief" },
  { who: "learner", text: "Before we go in, please interpret everything in first person.", phase: "brief" },
  { who: "interpreter", text: "Of course, doctor.", phase: "brief" },
  { who: "learner", text: "Mr Chan, what worries you most about this medicine?", phase: "main" },
  { who: "patient", text: "我好驚出血。", gloss: "I'm scared of bleeding.", phase: "main" },
];

describe("scenario blueprints", () => {
  it("are internally consistent", () => {
    const ids = new Set<string>();
    for (const s of SCENARIOS) {
      expect(ids.has(s.id)).toBe(false);
      ids.add(s.id);
      expect(s.rubric.length).toBeGreaterThanOrEqual(6);
      for (const r of s.rubric) expect(r.anchors).toHaveLength(4);
      for (const d of s.dials) expect(d.options.some((o) => o.value === d.default)).toBe(true);
      for (const p of s.phases) for (const id of p.cast) expect(s.characters.some((c) => c.id === id)).toBe(true);
      for (const c of s.characters) {
        if (c.speaks.startsWith("dial:")) expect(s.dials.some((d) => d.id === c.speaks.slice(5))).toBe(true);
      }
    }
  });

  it("normalises dials and drops unknown values", () => {
    const s = getScenario("interpreter-af")!;
    const d = normaliseDials(s, { lang: "cmn", daughter: "maybe", junk: "x" });
    expect(d.lang).toBe("cmn");
    expect(d.daughter).toBe("yes");
    expect("junk" in d).toBe(false);
    expect(characterLang(s, "patient", d)).toBe("cmn");
    expect(isPresent(s, "daughter", { ...d, daughter: "no" })).toBe(false);
  });
});

describe("clinical education curriculum", () => {
  it("maps the discharge education module to valid, task-scoped cases", () => {
    const educationModule = MODULES.find((m) => m.id === "education")!;
    expect(educationModule.status).toBe("available");
    expect(educationModule.tasks).toEqual(["discharge-explain", "discharge-followup"]);
    for (const id of educationModule.tasks) {
      const task = getTask(id)!;
      const scenario = getScenario(task.scenarioId)!;
      const scoped = applyTask(scenario, task.id);
      expect(scoped.rubric.map((r) => r.id)).toEqual(task.focus);
      expect(task.focus.every((id) => scenario.rubric.some((r) => r.id === id))).toBe(true);
    }
  });
  it("keeps learning tasks linked to existing scenarios", () => {
    for (const task of TASKS) expect(getScenario(task.scenarioId)).toBeDefined();
  });
});

describe("prompts", () => {
  const s = getScenario("interpreter-af")!;
  const d = normaliseDials(s, {});
  it("number only real transcript lines", () => {
    const t = formatTranscript(s, log);
    expect(t.split("\n")[0]).toMatch(/^L1 \[brief\] LEARNER:/);
    expect(t).not.toContain("Corridor");
  });
  it("exclude absent characters", () => {
    const p = buildTurnPrompt(s, { ...d, daughter: "no" }, "main", log);
    expect(p.system).not.toContain('id "daughter"');
    expect(p.user).toContain("interpreter, patient");
  });
  it("include compliance rules only for pharma", () => {
    const msl = getScenario("msl-exchange")!;
    expect(buildAssessPrompt(msl, normaliseDials(msl), log, "en").system).toContain("COMPLIANCE REVIEW");
    expect(buildAssessPrompt(s, d, log, "zh").system).toContain("must be an empty list");
  });
});

describe("evidence verification", () => {
  it("normalises punctuation and case", () => {
    expect(norm("“What WORRIES you?”")).toBe("what worries you");
  });
  it("finds quotes in learner lines and corrects line numbers", () => {
    expect(locateQuote(log, 3, "what worries you most")).toBe(3);
    expect(locateQuote(log, 1, "what worries you most")).toBe(3);
    expect(locateQuote(log, 4, "scared of bleeding")).toBeNull(); // not a learner line
    expect(locateQuote(log, 1, "something never said")).toBeNull();
  });
  it("clamps scores and keeps rubric order", () => {
    const s = getScenario("interpreter-af")!;
    const a = finaliseAssessment(s, log, {
      summary: "x", strengths: [], next: "y", complianceFlags: [{ line: 1, quote: "a", issue: "b", severity: "low" }],
      scores: [{ id: "teach", score: 9, evidence: [{ line: 3, quote: "invented quote" }], comment: "", tryInstead: "" }],
    });
    expect(a.scores.map((x) => x.id)).toEqual(s.rubric.map((r) => r.id));
    const teach = a.scores.find((x) => x.id === "teach")!;
    expect(teach.score).toBe(4);
    expect(teach.evidence).toEqual([]);
    expect(teach.unverified).toHaveLength(1);
    expect(teach.supported).toBe(false);
    expect(a.scores.find((x) => x.id === "brief")!.supported).toBe(true); // score 1 needs no quote
    expect(a.complianceFlags).toEqual([]);
  });
  it("drops turns from characters who are not present", () => {
    const s = getScenario("interpreter-af")!;
    const d = normaliseDials(s, { daughter: "no" });
    const r = sanitiseTurnResult(s, d, "main", { turns: [{ who: "daughter", text: "hi", gloss: "" }, { who: "patient", text: "早晨", gloss: "Morning" }], met: ["direct", "bogus"], ended: false, revealed: ["herbal", "invented"] });
    expect(r.turns.map((t) => t.who)).toEqual(["patient"]);
    expect(r.met).toEqual(["direct"]);
    expect(r.revealed).toEqual(["herbal"]);
  });
});

describe("demo mode", () => {
  it("produces schema-valid turns and assessments for every scenario", () => {
    for (const s of SCENARIOS) {
      const d = normaliseDials(s, {});
      const l: Turn[] = [{ who: "learner", text: "What worries you about this? Could you explain it back in your own words?", phase: "main" }, { who: "learner", text: "Thank you.", phase: "main" }];
      const t = mockTurn(s, d, "main", l);
      expect(TurnResultSchema.safeParse(t).success).toBe(true);
      expect(t.turns.length).toBeGreaterThan(0);
      const a = finaliseAssessment(s, l, mockAssess(s, l, "en"));
      expect(AssessmentSchema.safeParse(a).success).toBe(true);
    }
  });
  it("supports the discharge education patient and optional family member in demo mode", () => {
    const s = getScenario("discharge-education")!;
    const d = normaliseDials(s, {});
    const log: Turn[] = [{ who: "learner", text: "What support would you like from your daughter?", phase: "main" }];
    const r = mockTurn(s, d, "main", log);
    expect(r.turns.some((t) => t.who === "patient")).toBe(true);
    expect(r.turns.some((t) => t.who === "daughter")).toBe(true);
    const alone = mockTurn(s, { ...d, daughter: "no" }, "main", log);
    expect(alone.turns.some((t) => t.who === "daughter")).toBe(false);
  });
  it("reveals hidden information only when asked", () => {
    const s = getScenario("interpreter-af")!;
    const d = normaliseDials(s, {});
    const ask = mockTurn(s, d, "main", [{ who: "learner", text: "Do you take any Chinese medicine or herbs?", phase: "main" }]);
    expect(ask.turns.some((t) => t.text.includes("丹參"))).toBe(true);
    const plain = mockTurn(s, d, "main", [{ who: "learner", text: "Any other medicines?", phase: "main" }]);
    expect(plain.turns.some((t) => t.text.includes("丹參"))).toBe(false);
  });
});

describe("request validation and limits", () => {
  beforeEach(() => resetGuards());
  it("rejects oversized input", () => {
    const big = { scenarioId: "bad-news", log: [{ who: "learner", text: "x".repeat(2000), phase: "main" }] };
    expect(SessionRequestSchema.safeParse(big).success).toBe(false);
  });
  it("limits requests per window", () => {
    expect(rateLimit("k", 2, 1000, 0)).toBe(true);
    expect(rateLimit("k", 2, 1000, 1)).toBe(true);
    expect(rateLimit("k", 2, 1000, 2)).toBe(false);
    expect(rateLimit("k", 2, 1000, 2000)).toBe(true);
  });
  it("caps daily calls", () => {
    const day = new Date("2026-12-09T10:00:00Z");
    expect(dailyCap(1, day)).toBe(true);
    expect(dailyCap(1, day)).toBe(false);
    expect(dailyCap(1, new Date("2026-12-10T10:00:00Z"))).toBe(true);
  });
});
