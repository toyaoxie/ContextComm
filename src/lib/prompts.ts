import type { Scenario, Turn } from "./types";
import { LANG_LABEL } from "./types";
import { characterLang, isPresent, type Dials } from "./scenarios";

export interface Prompt {
  system: string;
  user: string;
}

/** Turns that count as transcript lines (system notices are excluded). */
export function transcriptLines(log: Turn[]): Turn[] {
  return log.filter((t) => t.who !== "system");
}

export function speakerLabel(s: Scenario, who: string): string {
  if (who === "learner") return "LEARNER";
  const c = s.characters.find((x) => x.id === who);
  return c ? `${c.name.toUpperCase()} (${c.id})` : who;
}

export function formatTranscript(s: Scenario, log: Turn[]): string {
  const lines = transcriptLines(log);
  if (!lines.length) return "(no turns yet)";
  return lines
    .map((t, i) => `L${i + 1} [${t.phase}] ${speakerLabel(s, t.who)}: ${t.text}`)
    .join("\n");
}

function scenarioBlock(s: Scenario, dials: Dials): string {
  const dialText = s.dials
    .map((d) => d.options.find((o) => o.value === dials[d.id])?.prompt)
    .filter(Boolean)
    .join("\n");
  const sources = s.sources?.length
    ? `\nAPPROVED SOURCES (the only data that exists about the product):\n${s.sources
        .map((d) => `- ${d.title}: ${d.text}`)
        .join("\n")}`
    : "";
  return `SCENARIO: ${s.title} (${s.pathway}). All people and data are fictional, for communication training.
Learner's role: ${s.learnerRole}
Background: ${s.setting}
${dialText}${sources}`;
}

function castBlock(s: Scenario, dials: Dials, phaseId: string): string {
  const phase = s.phases.find((p) => p.id === phaseId) ?? s.phases[0];
  return phase.cast
    .filter((id) => isPresent(s, id, dials))
    .map((id) => {
      const c = s.characters.find((x) => x.id === id)!;
      return `- id "${c.id}": ${c.name}, ${c.role}. Speaks ${LANG_LABEL[characterLang(s, id, dials)]}. ${c.persona}`;
    })
    .join("\n");
}

export function buildTurnPrompt(s: Scenario, dials: Dials, phaseId: string, log: Turn[], revealed: string[] = []): Prompt {
  const phase = s.phases.find((p) => p.id === phaseId) ?? s.phases[0];
  const system = `You run a professional communication simulation for ContextComm AI, a training platform for healthcare and life-sciences communication.
You play ONLY the characters listed below. You never speak for the LEARNER and never coach them during the conversation.

Rules:
- Stay in character. Be realistic, natural and concise: real people speak in short turns.
- Use each character's own language. Chinese lines get an English "gloss" (a plain meaning, for observers); English lines get an empty gloss.
- Hidden facts are disclosed only when their condition is met. Report the id of every hidden fact a character discloses in THIS reply in "revealed" (empty list if none). Facts already revealed may be referred to freely.
- Do not break character, mention being an AI, or comment on the learner's performance.
- If the learner says something unsafe, rude or nonsensical, react as the character realistically would.
- If the learner writes in a language the character does not speak, the character shows confusion (or the interpreter interprets it, if there is one).
${s.safety.map((x) => `- ${x}`).join("\n")}

${scenarioBlock(s, dials)}

CHARACTERS IN THIS PHASE:
${castBlock(s, dials, phase.id)}

HIDDEN FACTS (id: fact | when to disclose):
${s.hiddenInfo.map((h) => `- ${h.id}: ${h.fact} | ${h.reveal}`).join("\n")}
Already revealed: ${revealed.length ? revealed.join(", ") : "none"}.

PROGRESS TRACKING ("met"): list the ids of these objectives that the LEARNER has clearly achieved so far in the whole transcript (cumulative; leave out anything uncertain):
${s.rubric.map((r) => `- ${r.id}: ${r.look}`).join("\n")}

Set "ended" to true only when the conversation has clearly reached its close (for example both sides said goodbye).`;

  const user = `${phase.note}

TRANSCRIPT SO FAR:
${formatTranscript(s, log)}

Write the next turns. Use only these speaker ids in "who": ${phase.cast.filter((id) => isPresent(s, id, dials)).join(", ")}.`;
  return { system, user };
}

export function buildAssessPrompt(s: Scenario, dials: Dials, log: Turn[], feedbackLang: "en" | "zh"): Prompt {
  const lang = feedbackLang === "zh" ? "Simplified Chinese" : "English";
  const compliance = s.compliance?.length
    ? `

COMPLIANCE REVIEW: also check every LEARNER statement against the approved sources and these rules, and list each problem in "complianceFlags" (severity high for invented data, off-label promotion or misleading claims; medium for missing balance or speculation; low for wording). Empty list if none.
${s.compliance.map((x) => `- ${x}`).join("\n")}`
    : `

"complianceFlags" must be an empty list for this scenario.`;

  const system = `You are an experienced assessor of professional communication in healthcare and life sciences. You assess a learner's performance in a simulated conversation against a rubric, fairly and strictly, using only evidence from the transcript.

Scoring: each dimension 1 to 4 using its behavioural anchors. A dimension with no evidence scores 1. Do not reward intentions, only what the learner actually said.
Evidence: for each dimension give up to 2 quotes copied EXACTLY (short excerpts, no paraphrase) from LEARNER lines, with the line number (L number). If the score is 1 because something is missing, you may give no quote.
"comment": 1 or 2 sentences in ${lang}. "tryInstead": one sentence the learner could say next time, in the language the learner was speaking in the scenario.
"summary": 2 sentences in ${lang}. "strengths": up to 3 short points in ${lang}. "next": the single most useful thing to practise next, in ${lang}.
Score every dimension, using these ids exactly: ${s.rubric.map((r) => r.id).join(", ")}.

${scenarioBlock(s, dials)}

RUBRIC:
${s.rubric
  .map((r) => `- ${r.id} (${r.label}): ${r.look}\n  1: ${r.anchors[0]} | 2: ${r.anchors[1]} | 3: ${r.anchors[2]} | 4: ${r.anchors[3]}`)
  .join("\n")}${compliance}`;

  const user = `TRANSCRIPT:
${formatTranscript(s, log)}

Assess the LEARNER.`;
  return { system, user };
}
