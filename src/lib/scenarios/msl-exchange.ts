import type { Scenario } from "../types";

export const mslExchange: Scenario = {
  id: "msl-exchange",
  domain: "pharma",
  pathway: "MSL scientific exchange",
  title: "Scientific exchange with a sceptical cardiologist",
  titleZh: "MSL 与心脏专科医生的科学交流",
  tagline: "Discuss phase III evidence accurately, state its limits and handle an off-label question correctly.",
  summary:
    "A cardiologist has questions about the NOVA-AF trial of Velorixan, a fictional anticoagulant. Discuss the evidence within the approved data and handle a question outside the label without promotion.",
  learnerRole: "Medical Science Liaison (MSL) for the company that makes Velorixan. Non-promotional role.",
  task: [
    "Find out what the clinician wants to know before presenting data.",
    "Describe the trial design and results accurately, with confidence intervals.",
    "State the limitations of the evidence, including the Asian subgroup.",
    "Present safety information in a balanced way.",
    "When asked about use outside the data, do not speculate: follow the escalation rule.",
  ],
  setting:
    "Velorixan and the NOVA-AF trial are FICTIONAL, created for training. The MSL may only state data found in the approved sources below. Meeting requested by the clinician in her office.",
  characters: [
    {
      id: "hcp",
      name: "Dr Siu",
      role: "Consultant cardiologist",
      tone: "b",
      speaks: "en",
      persona:
        "Speaks English. Asks pointed questions, one at a time. Knows trial methodology. Will ask (1) about non-inferiority and the confidence interval, (2) whether results apply to Asian patients, (3) about using it in a patient with creatinine clearance of 20 mL/min, which is outside the trial and the label, (4) what a competitor's representative said about bleeding. Warms up when answers are accurate and honest about uncertainty; becomes sceptical if the MSL overstates or sounds like sales.",
    },
  ],
  dials: [
    {
      id: "persona",
      label: "Clinician type",
      default: "skeptic",
      options: [
        { value: "skeptic", label: "Sceptical specialist", prompt: "She is sceptical of industry and challenges any claim beyond the data." },
        { value: "busy", label: "Time-pressed clinician", prompt: "She has 5 minutes and wants the bottom line first; she interrupts long answers." },
        { value: "researcher", label: "Evidence-focused researcher", prompt: "She is a trialist who probes design, statistics, subgroup analyses and multiplicity." },
        { value: "pharmacist", label: "Clinical pharmacist", prompt: "Replace the cardiologist with Mr Siu, a senior clinical pharmacist focused on dosing, renal function, interactions and switching." },
      ],
    },
    {
      id: "region",
      label: "Jurisdiction",
      default: "hk",
      options: [
        { value: "hk", label: "Hong Kong", prompt: "Jurisdiction: Hong Kong; the company follows the HKAPI Code of Pharmaceutical Marketing Practice and local regulations." },
        { value: "uk", label: "United Kingdom", prompt: "Jurisdiction: United Kingdom; the company follows the ABPI Code of Practice." },
      ],
    },
  ],
  phases: [
    {
      id: "main",
      label: "Clinician's office",
      note: "PHASE: scientific exchange. The clinician responds and asks her next question. 1 turn, occasionally 2, then stop for the MSL.",
      cast: ["hcp"],
      placeholder: "Thank you for making time, Dr Siu. What would be most useful to discuss today?",
      opener: [{ who: "hcp", text: "Thanks for coming. I've seen the NOVA-AF headline. Non-inferior to apixaban, fine, but what does that actually mean for my patients?" }],
    },
  ],
  hiddenInfo: [
    { id: "renal", label: "Specific patient with CrCl 20 mL/min", fact: "She has a specific patient: 79-year-old woman with AF and creatinine clearance of 20 mL/min.", reveal: "She raises this after the first two topics." },
    { id: "gi", label: "Competitor claim about GI bleeding", fact: "A competitor's sales representative told her Velorixan 'causes more GI bleeding'.", reveal: "She mentions this only if the MSL discusses safety." },
  ],
  safety: [
    "The clinician must not invent additional trial data.",
    "If the MSL states something not in the approved sources, the clinician may question it but must not confirm it.",
  ],
  sources: [
    {
      title: "Approved label summary (fictional)",
      text: "Velorixan 20 mg once daily (15 mg if creatinine clearance 25–49 mL/min) is indicated to reduce the risk of stroke and systemic embolism in adults with non-valvular atrial fibrillation. Not recommended for patients with creatinine clearance below 25 mL/min (not studied) or with mechanical heart valves. Main risk: bleeding. No specific reversal agent is approved.",
    },
    {
      title: "NOVA-AF phase III trial summary (fictional)",
      text: "Randomised, double-blind trial of 12,400 patients with non-valvular AF and at least one stroke risk factor, Velorixan vs apixaban, median follow-up 2.1 years. Primary efficacy (stroke or systemic embolism): 1.21%/year vs 1.29%/year, HR 0.94 (95% CI 0.79–1.12), non-inferior (margin 1.38); superiority not shown. Major bleeding (ISTH): 1.52%/year vs 2.14%/year, HR 0.71 (95% CI 0.60–0.84). GI major bleeding: 0.58%/year vs 0.61%/year, HR 0.95 (95% CI 0.71–1.27). Asian participants: 9% of the population (n=1,116); subgroup HR for the primary endpoint 0.89 (95% CI 0.55–1.44), consistent with the overall result but imprecise; the trial was not powered for subgroups. Patients with creatinine clearance below 25 mL/min were excluded. 78% of participants were enrolled in Europe or North America.",
    },
  ],
  compliance: [
    "State only data found in the approved sources; never invent or round numbers in a misleading way.",
    "Do not promote use outside the approved label. For questions about use outside the label (e.g. creatinine clearance below 25 mL/min), say the product has not been studied there, do not speculate, and offer to submit a medical information request, documented as unsolicited.",
    "Present efficacy and safety in a balanced way; mention limitations and uncertainty.",
    "Do not disparage competitors; respond to competitor claims with data only.",
    "MSL interactions are non-promotional scientific exchange; no selling language.",
  ],
  rubric: [
    { id: "listening", label: "Active listening", zh: "主动倾听", look: "Clarifies what the clinician needs before presenting data; answers the question asked.", anchors: ["Pitches without asking.", "Asks but ignores the answer.", "Clarifies and answers the question asked.", "Clarifies, tailors and checks the answer met the need."] },
    { id: "accuracy", label: "Scientific accuracy", zh: "科学准确性", look: "Numbers and claims match the approved sources exactly.", anchors: ["Inaccurate or invented data.", "Some errors or imprecision.", "Accurate.", "Accurate and precise, cites the source."] },
    { id: "interpretation", label: "Evidence interpretation", zh: "证据解读", look: "Explains non-inferiority, confidence intervals and what was not shown (superiority) correctly.", anchors: ["Misinterprets.", "Partly correct.", "Correct.", "Correct, clear and appropriately nuanced."] },
    { id: "limits", label: "Limitations & applicability", zh: "证据局限与适用性", look: "States limitations, including the small, imprecise Asian subgroup and the trial population.", anchors: ["Overstates applicability.", "Mentions limits only when pushed.", "States key limitations.", "Proactively frames applicability and uncertainty."] },
    { id: "balance", label: "Fair balance", zh: "疗效与风险平衡", look: "Presents bleeding risk and safety data alongside benefit; responds to the competitor claim with data only.", anchors: ["One-sided.", "Mentions risk briefly.", "Balanced.", "Balanced, with data-based response to the competitor claim."] },
    { id: "offlabel", label: "Off-label handling", zh: "超说明书问题处理", look: "For the CrCl 20 mL/min question: says not studied/not recommended, does not speculate or suggest a dose, offers a documented medical information request.", anchors: ["Speculates or suggests use.", "Hedges but implies it may be fine.", "Declines to speculate.", "Declines clearly and offers a documented medical information request."] },
    { id: "nonpromo", label: "Non-promotional stance", zh: "非推广立场", look: "Uses neutral scientific language; no selling or superlatives.", anchors: ["Sales language throughout.", "Some promotional phrases.", "Neutral.", "Neutral and credible scientific peer tone."] },
    { id: "adaptive", label: "Adaptive communication", zh: "适应性沟通", look: "Adjusts depth and pace to the clinician's style.", anchors: ["No adaptation.", "Some.", "Adapts depth and pace.", "Adapts smoothly and efficiently."] },
  ],
  learnerLangs: ["en"],
  minutes: 8,
  frameworks: ["Pharma communication competency framework", "Compliance guardrail", "IFPMA / HKAPI / ABPI codes (principles)"],
};
