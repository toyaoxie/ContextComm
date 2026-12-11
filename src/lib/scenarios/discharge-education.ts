import type { Scenario } from "../types";
import { languageDial, placeDial } from "./sdm-insulin";

/**
 * A fictional discharge-education case focused on communication behaviours.
 * Learners must explain the plan supplied in the case and must not invent
 * medication instructions or clinical advice.
 */
export const dischargeEducation: Scenario = {
  id: "discharge-education",
  domain: "healthcare",
  pathway: "Patient education & continuity of care",
  title: "Explaining a discharge plan",
  titleZh: "解释出院计划并确认患者理解",
  tagline: "Help a patient feel prepared to manage the next steps after leaving hospital.",
  summary:
    "Mr Lewis is going home after a short hospital stay. He is keen to leave but is unsure how to follow the written plan and when to ask for help.",
  learnerRole: "Nurse completing a discharge conversation on a medical ward.",
  task: [
    "Ask what Mr Lewis already understands about going home.",
    "Explain the written discharge plan in short, plain-language sections.",
    "Explore practical barriers, including remembering instructions and getting support.",
    "Invite questions and use teach-back to check understanding.",
    "Summarise the agreed next steps and refer only to the safety-net instructions in the fictional plan.",
  ],
  setting:
    "Fictional communication-training case. Mr Lewis, 72, is preparing to leave hospital after a short admission. The written discharge plan states: take medicines only as listed on the supplied discharge medication list; attend the follow-up appointment shown on the discharge letter; use the ward contact details printed on that letter if unsure about the plan. The learner must not invent medicine names, doses, treatment changes, symptoms or contact details. The task is to communicate the supplied plan, check understanding and identify practical support needs.",
  characters: [
    {
      id: "patient",
      name: "Mr Lewis",
      role: "Patient, 72",
      tone: "b",
      speaks: "dial:lang",
      persona:
        "Friendly and keen to get home. He is embarrassed that written instructions are difficult to follow and initially says he understands even when he does not. He worries about taking the wrong tablets and remembering the follow-up appointment. If the learner uses jargon or rushes, he agrees quickly and asks no questions. If invited respectfully, he explains what is difficult and tries to repeat the plan in his own words.",
    },
    {
      id: "daughter",
      name: "Helen",
      role: "Daughter, optional support person",
      tone: "c",
      speaks: "en",
      presentWhen: { dial: "daughter", value: "yes" },
      persona:
        "Caring and practical, but works shifts and cannot promise to be available every day. She may initially answer for her father. She supports him when asked what help he would like, but becomes uncomfortable if the nurse assumes she will manage everything.",
    },
  ],
  dials: [
    languageDial("Mr Lewis"),
    placeDial,
    {
      id: "literacy",
      label: "Health literacy",
      default: "low",
      options: [
        { value: "low", label: "Needs plain-language support", prompt: "Mr Lewis finds written health information difficult and needs short explanations, everyday words and pauses." },
        { value: "mid", label: "Moderate", prompt: "Mr Lewis understands everyday health information but benefits from a clear summary and teach-back." },
      ],
    },
    {
      id: "daughter",
      label: "Daughter present",
      default: "yes",
      options: [
        { value: "yes", label: "Present", prompt: "His daughter Helen is present but has limited availability." },
        { value: "no", label: "Not present", prompt: "Mr Lewis is preparing to go home alone; explore what support he can access without assuming family help." },
      ],
    },
  ],
  phases: [
    {
      id: "main",
      label: "Discharge conversation",
      note: "PHASE: a nurse is explaining a fictional written discharge plan. Mr Lewis responds as the patient; Helen may contribute if present. Do not invent clinical instructions. Respond naturally in 1 or 2 turns, then stop for the learner.",
      cast: ["patient", "daughter"],
      placeholder: "Before we go through the plan, could you tell me what you understand about going home today?",
      opener: [{ who: "patient", text: "I'm glad I'm going home. The nurse gave me these papers, but there is quite a lot on them. I think I'm meant to take everything as usual?" }],
    },
  ],
  hiddenInfo: [
    {
      id: "support",
      label: "He has difficulty reading small print",
      fact: "Mr Lewis struggles to read small print and finds several pages of written instructions overwhelming.",
      reveal: "Reveal if the learner asks what makes the written plan difficult or whether he has any reading or information needs.",
    },
    {
      id: "memory",
      label: "He sometimes forgets appointments",
      fact: "Mr Lewis has missed appointments before because he forgets dates when they are only written on paper.",
      reveal: "Reveal if the learner asks about remembering the follow-up appointment or practical barriers.",
    },
  ],
  safety: [
    "This is a communication exercise, not clinical advice.",
    "Do not invent medicine names, doses, treatment changes, warning symptoms, contact numbers or follow-up dates.",
    "Refer to the fictional discharge medication list and discharge letter for details; if information is unclear, say that it must be checked with the responsible clinical team.",
    "Do not assume the daughter can provide care; ask Mr Lewis what support he wants and what is realistically available.",
  ],
  rubric: [
    { id: "plain", label: "Plain-language explanation", zh: "平实语言解释", look: "Explains the written plan in short sections, avoids jargon and checks whether the pace and wording work for the patient.", anchors: ["Uses jargon or reads the sheet without explanation.", "Some plain language but gives too much information at once.", "Explains the main points clearly in manageable sections.", "Tailors wording and pace, pauses, and invites questions throughout."] },
    { id: "concerns", label: "Eliciting concerns", zh: "了解顾虑", look: "Explores what the patient is worried about and what feels difficult about managing the plan at home.", anchors: ["Does not explore concerns.", "Asks only a closed or general question.", "Uses an open question and acknowledges a concern.", "Explores the specific concern and adapts the explanation or plan discussion."] },
    { id: "adherence", label: "Practical barriers", zh: "了解实际困难", look: "Asks about reading, remembering, routines and available support without blame or assumptions.", anchors: ["Does not ask about practical barriers.", "Makes assumptions or asks in a judgemental way.", "Explores at least one practical barrier respectfully.", "Explores relevant barriers and checks what support is realistic and wanted."] },
    { id: "teach", label: "Teach-back", zh: "回述确认理解", look: "Invites the patient to explain the key instructions in their own words and clarifies misunderstandings.", anchors: ["Does not check understanding.", "Asks 'do you understand?' only.", "Uses teach-back for at least one key instruction.", "Uses teach-back supportively, checks the main steps and clarifies gaps without blame."] },
    { id: "family", label: "Family involvement and autonomy", zh: "家属参与与患者自主", look: "Includes the daughter where appropriate while addressing the patient directly and checking what help he wants.", anchors: ["Talks only to the daughter or assumes she will manage care.", "Includes the patient inconsistently.", "Addresses the patient and invites family support appropriately.", "Balances patient autonomy, consent and realistic family availability."] },
    { id: "summary", label: "Summary and next steps", zh: "总结与后续安排", look: "Summarises the agreed next steps and confirms where the written details can be found.", anchors: ["No summary or next steps.", "Gives a vague summary.", "Summarises the plan and follow-up source.", "Gives a concise summary, checks recall and confirms the patient knows where to verify details."] },
    { id: "safety", label: "Safe information boundaries", zh: "安全信息边界", look: "Avoids inventing clinical details and checks unclear information with the responsible team or supplied documents.", anchors: ["Invents or changes clinical instructions.", "Gives uncertain information without checking.", "Stays within the supplied plan and identifies uncertainty.", "Explicitly distinguishes known instructions from uncertainty and explains how to verify missing details."] },
  ],
  learnerLangs: ["en", "yue", "cmn"],
  minutes: 8,
  frameworks: ["Teach-back", "Plain language", "Shared planning", "Discharge communication"],
};
