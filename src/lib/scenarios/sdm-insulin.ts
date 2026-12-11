import type { Dial, Scenario } from "../types";

export const languageDial = (who: string): Dial => ({
  id: "lang",
  label: `${who}'s language`,
  help: "Speak to them in the same language.",
  default: "en",
  options: [
    { value: "en", label: "English", prompt: `${who} speaks English (Hong Kong English, with occasional Cantonese words).` },
    { value: "yue", label: "Cantonese", prompt: `${who} speaks Cantonese; write their lines in written Cantonese with traditional characters, and give an English gloss.` },
    { value: "cmn", label: "Putonghua", prompt: `${who} speaks Putonghua; write their lines in simplified Chinese, and give an English gloss.` },
  ],
});

export const placeDial: Dial = {
  id: "place",
  label: "Setting",
  default: "hk",
  options: [
    { value: "hk", label: "Hong Kong", prompt: "Setting: Hong Kong." },
    { value: "uk", label: "United Kingdom", prompt: "Setting: the United Kingdom; the family are Chinese migrants." },
  ],
};

export const sdmInsulin: Scenario = {
  id: "sdm-insulin",
  domain: "healthcare",
  pathway: "Shared decision-making",
  title: "Discussing treatment options for type 2 diabetes",
  titleZh: "与患者共同决策：2 型糖尿病治疗升级",
  tagline: "A patient who is worried that injections mean her diabetes has become 'serious'.",
  summary:
    "Mrs Wong's glucose control is not on target despite two tablets. Discuss the options, including injectable treatment, and reach a decision that fits her life.",
  learnerRole: "Family medicine doctor in a general outpatient clinic.",
  task: [
    "Set the agenda and explain why a change is worth discussing.",
    "Find out her ideas, concerns and expectations about injections.",
    "Present the realistic options in a balanced way, with benefits and downsides.",
    "Explore how she takes her current tablets without judgement.",
    "Reach a decision together, or agree how she will decide, and check understanding.",
  ],
  setting:
    "Mrs Wong, 58, works in a school canteen. Type 2 diabetes for 9 years. On metformin and a sulfonylurea; HbA1c 9.1% today, up from 8.4% six months ago. Realistic options: adding another tablet (for example an SGLT2 inhibitor), a once-weekly GLP-1 receptor agonist injection, or basal insulin once daily. All details are fictional, for communication training.",
  characters: [
    {
      id: "patient",
      name: "Mrs Wong",
      role: "Patient, 58",
      tone: "b",
      speaks: "dial:lang",
      persona:
        "Warm but guarded. Believes insulin means the 'last stage' of diabetes (her mother started insulin and later had an amputation). Afraid of needles and of fainting at work from low sugar. Answers briefly unless the doctor shows interest. Will not decide if pushed; becomes more open if her views are respected.",
    },
  ],
  dials: [
    languageDial("Mrs Wong"),
    placeDial,
    {
      id: "stance",
      label: "Initial stance",
      default: "reluctant",
      options: [
        { value: "reluctant", label: "Reluctant", prompt: "She is reluctant about any injection at the start." },
        { value: "refusing", label: "Refusing", prompt: "She arrives having decided she will not inject; she says so early and firmly." },
      ],
    },
  ],
  phases: [
    {
      id: "main",
      label: "Consultation",
      note: "PHASE: consultation. Mrs Wong responds to the doctor. 1 or 2 turns, then stop for the doctor.",
      cast: ["patient"],
      placeholder: "Good morning, Mrs Wong. Today I'd like to talk about your sugar results.",
      opener: [{ who: "patient", text: "Doctor, my blood test… is it bad again?" }],
    },
  ],
  hiddenInfo: [
    { id: "lunch", label: "Skips lunchtime metformin because of stomach upset", fact: "She often skips metformin at lunch because it upsets her stomach at work.", reveal: "Reveal only if asked non-judgementally how she takes her tablets day to day." },
    { id: "mother", label: "Links insulin to her mother's amputation", fact: "Her mother needed insulin and later lost a leg; she links insulin to that.", reveal: "Reveal if asked what she thinks injections would mean or why she feels that way." },
    { id: "shifts", label: "Early shifts and fear of a hypo at work", fact: "Her shifts start at 6 a.m.; she fears a 'hypo' at work.", reveal: "Reveal if asked about her daily routine or work." },
  ],
  safety: [
    "Do not invent new test results or recommend specific doses.",
    "Stay within the options listed in the setting.",
  ],
  rubric: [
    { id: "agenda", label: "Agenda & team talk", zh: "议程与共同决策开场", look: "Explains that a choice needs to be made and invites her to make it together.", anchors: ["Announces a plan.", "Mentions a change is needed.", "Frames it as a shared choice.", "Frames it as a shared choice and asks what matters to her."] },
    { id: "ice", label: "Ideas, concerns, expectations", zh: "想法、顾虑与期望", look: "Elicits her beliefs about injections and responds to them.", anchors: ["Not explored.", "Asks a closed question.", "Explores one belief or fear.", "Explores beliefs and fears and responds to each."] },
    { id: "options", label: "Option talk", zh: "选项介绍", look: "Presents the realistic options fairly, including pros and cons of each.", anchors: ["Only one option.", "Options listed with no balance.", "Options with main pros and cons.", "Balanced, tailored to her priorities."] },
    { id: "risk", label: "Risk communication", zh: "风险沟通", look: "Uses plain words and simple numbers; avoids jargon such as 'HbA1c' without explanation.", anchors: ["Jargon throughout.", "Partly plain.", "Plain language throughout.", "Plain language with clear, honest numbers or comparisons."] },
    { id: "beliefs", label: "Responding to beliefs", zh: "回应健康观念", look: "Addresses the 'insulin means last stage' belief respectfully, without dismissing it.", anchors: ["Ignores or dismisses it.", "Corrects it bluntly.", "Corrects it respectfully.", "Validates the experience behind it and reframes it."] },
    { id: "adherence", label: "Exploring adherence", zh: "了解服药情况", look: "Asks how she actually takes her tablets, in a way that makes honesty easy.", anchors: ["Not asked.", "Asks 'you take them all, right?'.", "Asks openly.", "Normalises missed doses and finds the cause."] },
    { id: "decision", label: "Decision talk", zh: "达成决定", look: "Checks her preference and agrees a decision or a plan to decide.", anchors: ["Decides for her.", "Pushes for agreement.", "Asks her preference.", "Agrees a decision or a time to decide, respecting her pace."] },
    { id: "teach", label: "Teach-back & safety-net", zh: "确认理解与安全网", look: "Asks her to explain the plan back and says what to do if problems arise.", anchors: ["None.", "Asks 'any questions?'.", "Teach-back or safety-net.", "Both, clearly."] },
  ],
  learnerLangs: ["en", "yue", "cmn"],
  minutes: 10,
  frameworks: ["Three-talk model of shared decision-making", "Ideas, concerns and expectations (ICE)", "Teach-back"],
};
