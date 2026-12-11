/**
 * Scenario Blueprint: a scenario is a structured object, not a prompt.
 * The prompt builder (lib/prompts.ts) turns it into instructions for the model.
 */

export type Domain = "healthcare" | "pharma";

/** Spoken languages a character or learner can use. */
export type Lang = "en" | "yue" | "cmn";

export const LANG_LABEL: Record<Lang, string> = {
  en: "English",
  yue: "Cantonese 粵語",
  cmn: "Putonghua 普通话",
};

/** BCP-47 tags used by the browser's speech APIs. */
export const LANG_BCP47: Record<Lang, string> = {
  en: "en-GB",
  yue: "zh-HK",
  cmn: "zh-CN",
};

export type Tone = "learner" | "a" | "b" | "c";

export interface Character {
  id: string;
  name: string;
  role: string;
  /** Colour slot used in the transcript. */
  tone: Exclude<Tone, "learner">;
  /** Behaviour instructions for the model. */
  persona: string;
  /**
   * Language the character speaks. "dial:<id>" means the value of that dial
   * (which must be a Lang), so one scenario can run in several languages.
   */
  speaks: Lang | `dial:${string}`;
  /** If set, the character only appears when this dial has this value. */
  presentWhen?: { dial: string; value: string };
}

export interface DialOption {
  value: string;
  label: string;
  /** Sentence added to the model's scenario description. */
  prompt: string;
}

export interface Dial {
  id: string;
  label: string;
  help?: string;
  options: DialOption[];
  default: string;
}

export interface RubricDimension {
  id: string;
  label: string;
  zh: string;
  /** What the assessor looks for. */
  look: string;
  /** Behavioural anchors for scores 1 to 4. */
  anchors: [string, string, string, string];
}

export interface Phase {
  id: "brief" | "main";
  label: string;
  /** Instruction to the model about who takes part in this phase. */
  note: string;
  /** Characters present in this phase. */
  cast: string[];
  /** Placeholder for the learner input. */
  placeholder: string;
  /** Turns shown when the phase begins (before the learner speaks). */
  opener?: { who: string; text: string; gloss?: string }[];
}

/** A fact the learner can uncover; the server tracks which ones were revealed. */
export interface HiddenFact {
  id: string;
  /** Short label shown in the debrief. */
  label: string;
  /** The fact itself, for the model. */
  fact: string;
  /** When the character discloses it. */
  reveal: string;
}

export interface SourceDoc {
  title: string;
  text: string;
}

export interface Scenario {
  id: string;
  domain: Domain;
  pathway: string;
  title: string;
  titleZh: string;
  tagline: string;
  /** Short paragraph for cards. */
  summary: string;
  learnerRole: string;
  /** What the learner must achieve, shown in the briefing. */
  task: string[];
  setting: string;
  characters: Character[];
  dials: Dial[];
  phases: Phase[];
  hiddenInfo: HiddenFact[];
  safety: string[];
  rubric: RubricDimension[];
  /** Languages the learner may use; the first is the default. */
  learnerLangs: Lang[];
  minutes: number;
  frameworks: string[];
  /** Pharma only. */
  sources?: SourceDoc[];
  compliance?: string[];
}

export interface Turn {
  who: string; // "learner" | "system" | character id
  text: string;
  gloss?: string;
  phase: "brief" | "main";
}

export interface Evidence {
  line: number;
  quote: string;
  verified?: boolean;
}

export interface ScoreItem {
  id: string;
  score: number;
  /** Quotes found in the learner's own lines. */
  evidence: Evidence[];
  /** Quotes the model gave that are not in the transcript; never used as evidence. */
  unverified?: Evidence[];
  /** A score of 1 needs no quote; scores 2 to 4 need at least one verified quote. */
  supported?: boolean;
  comment: string;
  tryInstead: string;
}

export interface ComplianceFlag {
  line: number;
  quote: string;
  verified?: boolean;
  issue: string;
  severity: "high" | "medium" | "low";
}

export interface Assessment {
  summary: string;
  strengths: string[];
  scores: ScoreItem[];
  next: string;
  complianceFlags: ComplianceFlag[];
  /** Hidden facts uncovered during the conversation (server-tracked). */
  revealed?: string[];
  /** "verified": the transcript carries a valid server signature. "unsigned": signing is not configured. */
  integrity?: "verified" | "unsigned";
  /** Learning task the assessment was scoped to, if any. */
  taskId?: string;
}

/** Signed session state returned by /api/turn and sent back with the next request. */
export interface SessionState {
  /** Number of log entries covered by the signature. */
  signedLen: number;
  revealed: string[];
  sig: string;
}

export interface TurnResult {
  turns: { who: string; text: string; gloss: string }[];
  met: string[];
  ended: boolean;
  /** Hidden fact ids disclosed in this reply. */
  revealed: string[];
}
