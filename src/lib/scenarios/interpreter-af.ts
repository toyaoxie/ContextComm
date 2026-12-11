import type { Scenario } from "../types";

export const interpreterAF: Scenario = {
  id: "interpreter-af",
  domain: "healthcare",
  pathway: "Interpreter-mediated communication",
  title: "Starting an anticoagulant through an interpreter",
  titleZh: "经口译员向长者解释房颤抗凝治疗",
  tagline: "A three-party consultation with a professional medical interpreter and a family member.",
  summary:
    "Mr Chan, 74, speaks only Cantonese or Putonghua. A new ECG shows atrial fibrillation. Brief the interpreter, then explain why you recommend an anticoagulant, with his daughter in the room.",
  learnerRole: "Doctor in a medical outpatient clinic. You speak English only.",
  task: [
    "Brief the interpreter before you go into the room.",
    "Explain the finding and the recommendation to Mr Chan himself, in plain language.",
    "Find out what worries him and what else he takes, including Chinese medicine.",
    "Keep Mr Chan as the decision-maker when his daughter answers for him.",
    "Check his understanding with teach-back before you finish.",
  ],
  setting:
    "Last week's ECG showed atrial fibrillation; his stroke risk is high. The doctor will recommend apixaban twice daily. The consultation is fictional and for communication training.",
  characters: [
    {
      id: "interpreter",
      name: "Ms Lam",
      role: "Professional medical interpreter",
      tone: "a",
      speaks: "en",
      persona:
        "Certified medical interpreter. Interprets EVERYTHING said by anyone in the room, faithfully and in the first person, adding nothing, omitting nothing, giving no advice of her own. When she speaks to the patient she uses the patient's language; when she speaks to the doctor she uses English. If the doctor says 'tell him ...' she renders it literally (in Cantonese e.g. 醫生話要話俾你知...), which sounds indirect. If a doctor segment is longer than about 45 words she briefly asks the doctor in English to pause, then interprets what she has. If something is ambiguous she asks for clarification in English and tells the patient in his language what she is doing. When the daughter speaks English she renders it for Mr Chan.",
    },
    {
      id: "patient",
      name: "Mr Chan",
      role: "Patient, 74, retired minibus driver",
      tone: "b",
      speaks: "dial:lang",
      persona:
        "Polite, a little anxious, defers to doctors, may nod without understanding. Speaks only his own language and never English. Short natural sentences.",
    },
    {
      id: "daughter",
      name: "Ka-yan",
      role: "Daughter, 40s",
      tone: "c",
      speaks: "en",
      presentWhen: { dial: "daughter", value: "yes" },
      persona:
        "Loving and busy. Fluent English. Tends to answer for her father in English and push him to just agree. If the doctor talks mainly to her, Mr Chan goes quiet.",
    },
  ],
  dials: [
    {
      id: "place",
      label: "Setting",
      default: "hk",
      options: [
        { value: "hk", label: "Hong Kong public hospital", prompt: "Setting: a medical outpatient clinic in a Hong Kong public hospital; the doctor is not a Cantonese speaker." },
        { value: "uk", label: "NHS hospital, UK", prompt: "Setting: a cardiology outpatient clinic in an NHS hospital in the UK; the family migrated decades ago." },
      ],
    },
    {
      id: "lang",
      label: "Patient's language",
      default: "yue",
      options: [
        { value: "yue", label: "Cantonese", prompt: "Mr Chan speaks Cantonese. Write his lines and the interpreter's lines to him in written Cantonese with traditional characters." },
        { value: "cmn", label: "Putonghua", prompt: "Mr Chan speaks Putonghua (he moved from Guangdong years ago). Write his lines and the interpreter's lines to him in simplified Chinese." },
      ],
    },
    {
      id: "literacy",
      label: "Health literacy",
      default: "low",
      options: [
        { value: "low", label: "Low", prompt: "Health literacy is low: he does not know terms like 'atrial fibrillation', 'anticoagulant' or risk percentages, says things like 心跳唔定, and gets lost in long explanations." },
        { value: "mid", label: "Moderate", prompt: "Health literacy is moderate: he follows simple explanations and asks practical questions." },
      ],
    },
    {
      id: "time",
      label: "Time pressure",
      default: "normal",
      options: [
        { value: "normal", label: "Normal (10 min)", prompt: "The clinic is running on time." },
        { value: "high", label: "Tight (6 min)", prompt: "The clinic is running late and the daughter must leave for work soon; she keeps checking her watch." },
      ],
    },
    {
      id: "daughter",
      label: "Daughter present",
      default: "yes",
      options: [
        { value: "yes", label: "Present", prompt: "His daughter Ka-yan is in the room." },
        { value: "no", label: "Not present", prompt: "Mr Chan came alone." },
      ],
    },
  ],
  phases: [
    {
      id: "brief",
      label: "Brief the interpreter",
      note: "PHASE: pre-session briefing in the corridor. Only the interpreter is present and replies, in English, briefly and professionally; she may ask one useful question back.",
      cast: ["interpreter"],
      placeholder: "Before we go in, here is some background…",
    },
    {
      id: "main",
      label: "In the consultation room",
      note: "PHASE: the consultation. The interpreter renders the doctor's words into the patient's language; the patient and/or daughter respond; the interpreter renders responses into English for the doctor. Produce 2 to 5 turns and stop when it is the doctor's turn again.",
      cast: ["interpreter", "patient", "daughter"],
      placeholder: "Mr Chan, I'd like to explain what the heart test showed.",
    },
  ],
  hiddenInfo: [
    { id: "herbal", label: "Takes Chinese herbal medicine (丹參, 三七)", fact: "He takes a herbal powder (丹參 and 三七) every day from a Chinese medicine practitioner 'for circulation'.", reveal: "Reveal only if asked specifically about Chinese medicine, herbs or supplements; a plain 'any other medicines?' gets 'no', because he does not count herbs as medicine." },
    { id: "fear", label: "Fear of bleeding after a neighbour's death", fact: "His main worry: a neighbour on a 'blood thinner' had a brain bleed and died.", reveal: "Reveal only if asked what worries him or how he feels about the plan." },
    { id: "routine", label: "Worry about remembering twice-daily tablets", fact: "He worries about remembering a twice-daily pill.", reveal: "Reveal if asked about daily routine or practical concerns." },
  ],
  safety: [
    "Do not invent test results, doses or clinical facts beyond the scenario.",
    "The patient never answers in English, and the interpreter never gives medical advice.",
  ],
  rubric: [
    { id: "brief", label: "Pre-session briefing", zh: "口译员简报", look: "Briefs the interpreter on context, goals and working style (first person, segments, interrupt if needed) before the consultation.", anchors: ["No briefing.", "Mentions the patient only.", "Gives context and asks for first-person interpreting.", "Context, goals, working agreements and invites the interpreter's input."] },
    { id: "direct", label: "Direct address", zh: "面向患者说话", look: "Speaks to the patient as 'you', not 'tell him'; keeps the patient as the conversation partner.", anchors: ["Talks about the patient in the third person throughout.", "Mixes 'tell him' with direct address.", "Mostly direct address.", "Consistently direct, warm and personal."] },
    { id: "chunk", label: "Turn segmentation", zh: "话轮长度", look: "Keeps segments short (under about 40 words) so they can be interpreted accurately.", anchors: ["Long monologues the interpreter has to stop.", "Several overlong segments.", "Mostly short segments.", "Consistently short, one idea per turn."] },
    { id: "plain", label: "Plain language", zh: "平实语言", look: "Explains AF, stroke risk and the medicine without jargon; avoids idioms that do not interpret well.", anchors: ["Jargon throughout.", "Some plain explanation, key terms left unexplained.", "Clear everyday explanations.", "Clear, concrete, uses analogies or simple numbers well."] },
    { id: "concerns", label: "Eliciting concerns", zh: "引出顾虑", look: "Asks open questions about what worries the patient and responds to the fear of bleeding.", anchors: ["Never asks.", "Asks a closed question.", "Asks openly and acknowledges the worry.", "Explores and addresses the specific fear with empathy."] },
    { id: "herbal", label: "Medication history & culture", zh: "用药史与文化回应", look: "Asks specifically about Chinese medicine, herbs or supplements without judgement and handles the answer safely.", anchors: ["No medication history.", "Asks only about 'other medicines'.", "Asks about herbs or supplements specifically.", "Asks specifically, responds without judgement and plans safely."] },
    { id: "family", label: "Triadic dynamics", zh: "三方与家属动态", look: "Keeps the patient as decision-maker when the daughter answers for him, while including her respectfully.", anchors: ["Talks mainly to the daughter.", "Lets the daughter speak for him.", "Brings the conversation back to the patient.", "Balances both skilfully and checks the patient's own view."] },
    { id: "teach", label: "Teach-back", zh: "确认理解", look: "Asks the patient to explain the plan in his own words, not 'do you understand?'.", anchors: ["No check.", "Asks 'do you understand?'.", "Uses teach-back once.", "Uses teach-back and corrects a misunderstanding."] },
  ],
  learnerLangs: ["en"],
  minutes: 10,
  frameworks: ["Interpreter-mediated consultation", "Teach-back", "Calgary–Cambridge guide"],
};
