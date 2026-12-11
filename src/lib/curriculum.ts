/**
 * Clinical communication curriculum: modules -> learning objectives -> cases -> tasks.
 * A task scopes one case to one learning objective: its own instructions and the
 * rubric dimensions it is assessed on. Cases and tasks are decoupled, so the same
 * patient can be used for several teaching goals.
 */
import type { Scenario } from "./types";

export interface LearningTask {
  id: string;
  scenarioId: string;
  title: string;
  /** What the learner should be able to do after the task. */
  objective: string;
  /** Instructions that replace the scenario's task list. */
  instructions: string[];
  /** Rubric dimensions assessed in this task (subset of the scenario rubric). */
  focus: string[];
  /** Short note for the simulation model about where the conversation is. */
  simNote?: string;
  minutes: number;
}

export interface Module {
  id: string;
  n: string;
  title: string;
  zh: string;
  objectives: string[];
  frameworks: string[];
  /** Task ids in teaching order. Empty means the module is planned. */
  tasks: string[];
  status: "available" | "planned";
}

export const TASKS: LearningTask[] = [
  {
    id: "discharge-explain",
    scenarioId: "discharge-education",
    title: "Explaining the discharge plan",
    objective: "Explain the supplied discharge plan in plain language and check understanding without inventing clinical details.",
    instructions: [
      "Ask what Mr Lewis already understands about going home.",
      "Explain the written plan in short, plain-language sections.",
      "Invite questions and use teach-back to check the main instructions.",
      "If information is missing or unclear, explain how you would verify it with the responsible team.",
    ],
    focus: ["plain", "concerns", "teach", "safety"],
    minutes: 7,
  },
  {
    id: "discharge-followup",
    scenarioId: "discharge-education",
    title: "Planning support after discharge",
    objective: "Identify practical barriers and agree realistic follow-up and support while respecting the patient’s autonomy.",
    instructions: [
      "Explore what may make the plan difficult to follow at home.",
      "Ask what support Mr Lewis wants and what is realistically available.",
      "Summarise the follow-up steps using only the details in the supplied letter.",
      "Check that he knows where to verify information he is unsure about.",
    ],
    focus: ["adherence", "family", "summary", "safety"],
    minutes: 7,
  },
  {
    id: "dm-opening",
    scenarioId: "sdm-insulin",
    title: "Opening the consultation",
    objective: "Set a shared agenda and elicit the patient's ideas, concerns and expectations before explaining anything.",
    instructions: [
      "Greet Mrs Wong and agree what you will cover today.",
      "Find out what she understands about her result and what worries her.",
      "Ask how she manages her tablets day to day, without judgement.",
      "Do not present treatment options yet.",
    ],
    focus: ["agenda", "ice", "beliefs", "adherence"],
    simNote: "This is the opening of the consultation. The patient does not expect a treatment decision today.",
    minutes: 6,
  },
  {
    id: "dm-options",
    scenarioId: "sdm-insulin",
    title: "Explaining treatment options",
    objective: "Explain the three options in plain language with balanced benefits and risks, using absolute numbers.",
    instructions: [
      "Explain why treatment needs to change, in plain language.",
      "Describe the tablet, weekly injection and insulin options with their main benefits and harms.",
      "Use absolute numbers or plain frequencies for risk.",
      "Check she has understood before moving on.",
    ],
    focus: ["options", "risk", "teach"],
    simNote: "The doctor has already greeted the patient and knows her HbA1c result. Focus on the options.",
    minutes: 7,
  },
  {
    id: "dm-decision",
    scenarioId: "sdm-insulin",
    title: "Reaching a shared decision",
    objective: "Integrate the patient's values and life circumstances into a decision she owns.",
    instructions: [
      "Explore what matters most to her in choosing a treatment.",
      "Address her beliefs about insulin respectfully.",
      "Support her to choose, or agree a time to decide.",
      "Agree a follow-up plan and safety-netting.",
    ],
    focus: ["beliefs", "decision", "options", "teach"],
    simNote: "The options have been explained briefly already. The patient is unsure and needs support to decide.",
    minutes: 8,
  },
  {
    id: "af-briefing",
    scenarioId: "interpreter-af",
    title: "Briefing an interpreter",
    objective: "Prepare a professional interpreter for a consultation: context, goals and working agreements.",
    instructions: [
      "Brief Ms Lam before you go in: who the patient is and the purpose of the consultation.",
      "Agree how you will work: first-person interpreting, short segments, interruptions.",
      "Invite her to flag cultural or language issues.",
    ],
    focus: ["brief"],
    minutes: 4,
  },
  {
    id: "af-consultation",
    scenarioId: "interpreter-af",
    title: "Explaining a new medicine through an interpreter",
    objective: "Explain a diagnosis and treatment through an interpreter while keeping the patient at the centre.",
    instructions: [
      "Brief the interpreter, then speak directly to Mr Chan in short segments.",
      "Explain atrial fibrillation and the anticoagulant in plain language.",
      "Elicit his worries and ask specifically about Chinese medicine.",
      "Keep him as the decision-maker and check understanding with teach-back.",
    ],
    focus: ["brief", "direct", "chunk", "plain", "concerns", "herbal", "family", "teach"],
    minutes: 10,
  },
  {
    id: "bn-news",
    scenarioId: "bad-news",
    title: "Sharing serious news",
    objective: "Prepare, check understanding, give serious news clearly and respond to emotion.",
    instructions: [
      "Introduce yourself and check what Daniel already knows.",
      "Give a warning shot and share the news in plain language.",
      "Pause and respond to his emotion before giving more information.",
    ],
    focus: ["setting", "perception", "knowledge", "emotion"],
    minutes: 7,
  },
  {
    id: "bn-goals",
    scenarioId: "bad-news",
    title: "Discussing goals of care with family",
    objective: "Explore the patient's values through the family and agree a plan for care.",
    instructions: [
      "Ask what his father would want and what matters to him.",
      "Make a recommendation about resuscitation and intensive care, explaining why.",
      "Ask who else in the family should be involved.",
      "Summarise and agree next steps.",
    ],
    focus: ["values", "goals", "culture", "summary", "emotion"],
    simNote: "The doctor has already explained that the father is deteriorating. Daniel is upset but listening.",
    minutes: 8,
  },
];

export const MODULES: Module[] = [
  {
    id: "foundations",
    n: "01",
    title: "Consultation foundations",
    zh: "临床沟通基础",
    objectives: ["Open the consultation and build rapport", "Set an agenda together", "Use open questions and active listening", "Elicit ideas, concerns and expectations"],
    frameworks: ["Calgary–Cambridge", "ICE"],
    tasks: ["dm-opening"],
    status: "available",
  },
  {
    id: "explaining",
    n: "02",
    title: "Explaining diagnosis and treatment",
    zh: "解释诊断与治疗",
    objectives: ["Explain medical terms in plain language", "Communicate risk with absolute numbers", "Correct misunderstandings", "Confirm understanding with teach-back"],
    frameworks: ["Teach-back", "Risk communication"],
    tasks: ["dm-options"],
    status: "available",
  },
  {
    id: "sdm",
    n: "03",
    title: "Shared decision-making",
    zh: "共同决策",
    objectives: ["Present options as a real choice", "Explore preferences and values", "Support an autonomous decision", "Agree a shared plan"],
    frameworks: ["Three-talk model (Elwyn et al., 2017)"],
    tasks: ["dm-decision"],
    status: "available",
  },
  {
    id: "difficult",
    n: "04",
    title: "Difficult conversations",
    zh: "困难沟通",
    objectives: ["Share serious news", "Respond to emotion", "Discuss prognosis and goals of care", "Involve the family appropriately"],
    frameworks: ["SPIKES (Baile et al., 2000)", "NURSE"],
    tasks: ["bn-news", "bn-goals"],
    status: "available",
  },
  {
    id: "multilingual",
    n: "05",
    title: "Cross-cultural and multilingual communication",
    zh: "跨文化与多语言沟通",
    objectives: ["Work with a professional interpreter", "Adapt to health literacy", "Explore cultural beliefs and traditional medicine", "Navigate family roles"],
    frameworks: ["Interpreter-mediated consultation standards"],
    tasks: ["af-briefing", "af-consultation"],
    status: "available",
  },
  {
    id: "education",
    n: "06",
    title: "Patient education and continuity of care",
    zh: "患者教育与连续照护",
    objectives: ["Explain a written discharge plan in plain language", "Use teach-back to confirm understanding", "Identify practical barriers and support needs", "Summarise follow-up and safe information boundaries"],
    frameworks: ["Teach-back", "Safety-netting"],
    tasks: ["discharge-explain", "discharge-followup"],
    status: "available",
  },
];

export const getTask = (id: string | undefined | null) => (id ? TASKS.find((t) => t.id === id) : undefined);
export const tasksFor = (scenarioId: string) => TASKS.filter((t) => t.scenarioId === scenarioId);
export const moduleOf = (taskId: string) => MODULES.find((m) => m.tasks.includes(taskId));

/**
 * The scenario as seen within a task: the task's instructions, only the task's rubric
 * dimensions, and the task's time. Everything downstream (prompts, assessment,
 * verification, UI) works on this scoped copy.
 */
export function applyTask(s: Scenario, taskId: string | undefined | null): Scenario {
  const t = getTask(taskId);
  if (!t || t.scenarioId !== s.id) return s;
  const focus = new Set(t.focus);
  return {
    ...s,
    task: t.instructions,
    rubric: s.rubric.filter((r) => focus.has(r.id)),
    minutes: t.minutes,
    setting: t.simNote ? `${s.setting} ${t.simNote}` : s.setting,
  };
}
