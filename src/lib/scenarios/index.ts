import type { Lang, Scenario } from "../types";
import { interpreterAF } from "./interpreter-af";
import { sdmInsulin } from "./sdm-insulin";
import { badNews } from "./bad-news";
import { mslExchange } from "./msl-exchange";
import { dischargeEducation } from "./discharge-education";

export const SCENARIOS: Scenario[] = [interpreterAF, sdmInsulin, badNews, mslExchange, dischargeEducation];

export function getScenario(id: string): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}

export type Dials = Record<string, string>;

/** Fill in defaults and drop unknown dials or values. */
export function normaliseDials(s: Scenario, input: Record<string, unknown> = {}): Dials {
  const out: Dials = {};
  for (const d of s.dials) {
    const v = input[d.id];
    out[d.id] = typeof v === "string" && d.options.some((o) => o.value === v) ? v : d.default;
  }
  return out;
}

export function characterLang(s: Scenario, charId: string, dials: Dials): Lang {
  const c = s.characters.find((x) => x.id === charId);
  if (!c) return "en";
  if (c.speaks.startsWith("dial:")) {
    const v = dials[c.speaks.slice(5)];
    return v === "yue" || v === "cmn" ? v : "en";
  }
  return c.speaks as Lang;
}

export function isPresent(s: Scenario, charId: string, dials: Dials): boolean {
  const c = s.characters.find((x) => x.id === charId);
  if (!c) return false;
  return !c.presentWhen || dials[c.presentWhen.dial] === c.presentWhen.value;
}
