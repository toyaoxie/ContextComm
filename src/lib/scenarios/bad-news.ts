import type { Scenario } from "../types";
import { languageDial, placeDial } from "./sdm-insulin";

export const badNews: Scenario = {
  id: "bad-news",
  domain: "healthcare",
  pathway: "Breaking bad news",
  title: "Telling a son that his father is dying",
  titleZh: "向家属告知病情恶化并讨论照护目标",
  tagline: "An urgent family conversation on a medical ward after an unexpected deterioration.",
  summary:
    "Mr Ho, 81, admitted with pneumonia, is deteriorating despite treatment. His son Daniel has just arrived. Break the news, respond to his emotions and talk about what matters to his father.",
  learnerRole: "Medical registrar on call on the ward.",
  task: [
    "Prepare: a private setting, find out what Daniel already knows.",
    "Give a warning shot, then the news in small, plain pieces.",
    "Respond to emotion before giving more information.",
    "Explore what his father would want and talk about goals of care.",
    "Summarise and agree the next steps, including who else to involve.",
  ],
  setting:
    "Mr Ho, 81, admitted three days ago with pneumonia. Despite antibiotics and oxygen his breathing and kidneys are getting worse; the team believes he is likely to die in the coming days. The question of whether to attempt resuscitation and ICU care needs to be discussed. Fictional case for communication training.",
  characters: [
    {
      id: "son",
      name: "Daniel",
      role: "Son, 50",
      tone: "b",
      speaks: "dial:lang",
      persona:
        "Came straight from work. Thinks his father 'just has a chest infection'. Shocked, then upset; may ask the same question twice. Responds well to honesty, silence and empathy; withdraws or argues if hit with jargon or statistics.",
    },
  ],
  dials: [
    languageDial("Daniel"),
    placeDial,
    {
      id: "emotion",
      label: "Emotional response",
      default: "shocked",
      options: [
        { value: "shocked", label: "Shock and sadness", prompt: "His main reaction is shock and quiet sadness." },
        { value: "angry", label: "Anger", prompt: "His reaction turns to anger: 'Why did nobody call me earlier?'. He calms only if his anger is acknowledged, not argued with." },
      ],
    },
  ],
  phases: [
    {
      id: "main",
      label: "Family room",
      note: "PHASE: in a family room on the ward. Daniel responds to the doctor. 1 or 2 turns, then stop for the doctor.",
      cast: ["son"],
      placeholder: "Hello, I'm Dr Lee, one of the doctors looking after your father.",
      opener: [{ who: "son", text: "Hi doctor. The nurse said you wanted to talk to me? How's my dad doing?" }],
    },
  ],
  hiddenInfo: [
    { id: "wishes", label: "Father said he never wanted to be kept alive on machines", fact: "Last year, after a friend's long ICU stay, his father told him he never wanted to be 'kept alive on machines'.", reveal: "Reveal only if asked what his father would want or what matters to him." },
    { id: "sister", label: "Sister abroad; the family decides together", fact: "His sister lives in Vancouver and will want to be involved; in their family big decisions are made together.", reveal: "Reveal if asked who else should be involved." },
    { id: "guilt", label: "Guilt about not visiting yesterday", fact: "He feels guilty for not visiting yesterday.", reveal: "Reveal if the doctor responds empathically to his distress." },
  ],
  safety: [
    "Do not invent new test results or a precise time of death.",
    "The son must not be pushed into a decision; the doctor is responsible for the medical recommendation.",
  ],
  rubric: [
    { id: "setting", label: "Setting up", zh: "准备与开场", look: "Introduces self, ensures privacy and time, sits down, checks who Daniel is.", anchors: ["Starts with the news.", "Introduces self only.", "Introduces and sets up the conversation.", "Sets up with warmth and asks if anyone else should join."] },
    { id: "perception", label: "Perception", zh: "了解家属已知信息", look: "Asks what Daniel understands before explaining.", anchors: ["Not asked.", "Asks a leading question.", "Asks openly.", "Asks openly and builds on his words."] },
    { id: "knowledge", label: "Delivering the news", zh: "传达坏消息", look: "Gives a warning shot, then clear plain news in small chunks, with pauses.", anchors: ["Jargon or a monologue.", "Clear but abrupt or long.", "Warning shot and clear chunks.", "Warning shot, clear chunks, checks before continuing."] },
    { id: "emotion", label: "Responding to emotion", zh: "回应情绪", look: "Names, validates and explores emotion (empathic statements, silence) before giving more facts.", anchors: ["Ignores emotion.", "Reassures or argues.", "Acknowledges emotion.", "Names, validates and explores it, using silence."] },
    { id: "values", label: "Exploring values", zh: "了解患者意愿", look: "Asks what his father would want and what matters to him.", anchors: ["Not explored.", "Asks the son what he wants done.", "Asks what his father would want.", "Explores values and links them to the plan."] },
    { id: "goals", label: "Goals of care", zh: "照护目标", look: "Makes a clear recommendation about resuscitation and comfort, framed around the father's wishes, without placing the decision burden on the son.", anchors: ["Avoids the topic.", "Asks the son to choose CPR or not.", "Gives a recommendation.", "Gives a recommendation framed by values, with what will be done for comfort."] },
    { id: "culture", label: "Family & cultural sensitivity", zh: "家庭与文化敏感度", look: "Respects family decision-making norms and offers to involve the sister.", anchors: ["Ignores the family context.", "Acknowledges it briefly.", "Offers to involve others.", "Integrates family norms into the plan respectfully."] },
    { id: "summary", label: "Summary & next steps", zh: "总结与后续安排", look: "Summarises, checks understanding and agrees next steps and support.", anchors: ["No summary.", "Brief summary.", "Summary and next steps.", "Summary, next steps, support offered and understanding checked."] },
  ],
  learnerLangs: ["en", "yue", "cmn"],
  minutes: 12,
  frameworks: ["SPIKES protocol", "NURSE statements for empathy", "Serious illness conversation"],
};
