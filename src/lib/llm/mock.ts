/**
 * Demo mode: a scripted, keyword-driven stand-in used when no AI key is set
 * (and in tests). It lets the whole product be clicked through offline.
 * It is not a simulation of quality and says so in its feedback.
 */
import type { Assessment, Scenario, Turn, TurnResult } from "../types";
import { characterLang, isPresent, type Dials } from "../scenarios";
import { transcriptLines } from "../prompts";

type Line = { text: string; gloss: string };
type Script = { when?: RegExp; zh?: Line; en?: string }[];

/** Keywords that suggest an objective was attempted, per rubric id. */
const SIGNALS: Record<string, RegExp> = {
  brief: /first person|interpret everything|background|before we go in|interrupt|stop me/i,
  direct: /\byou\b|\byour\b|你|您/i,
  plain: /^(?!.*\b(anticoagula|fibrillation|hba1c|glycated|sulfonylurea|ventilat|cpr|resuscitat)\b).*$/i,
  concerns: /worr|concern|afraid|feel about|担心|擔心/i,
  herbal: /herb|chinese medicine|supplement|中药|中藥|保健/i,
  family: /what do you think|your view|how do you feel|what support|would you like.*help|daughter|family|你点睇|你覺得|你觉得/i,
  teach: /own words|explain (it )?back|tell me what you|用你自己|講返|讲给/i,
  agenda: /decide together|choice|options|what matters|一起/i,
  ice: /what do you think|worr|concern|expect|怎么看|點睇/i,
  options: /option|choice|weekly injection|tablet|insulin|选择|選擇/i,
  risk: /in \d+ (people|patients)|out of|chance|机会|機會/i,
  beliefs: /mother|last stage|mean|believe|以为|以為/i,
  adherence: /day to day|miss|forget|how do you take|漏|忘/i,
  decision: /what would you like|prefer|decide|think about it|决定|決定/i,
  setting: /my name|i'm dr|sit|private|time to talk/i,
  perception: /what do you understand|what have you been told|what do you know|了解/i,
  knowledge: /i'm afraid|bad news|serious|not good|worse/i,
  emotion: /this must be|i can see|shock|i'm sorry|難受|难受/i,
  values: /would he want|what matters|important to him|wishes|意愿|意願/i,
  goals: /comfort|resuscitat|cpr|machines|icu/i,
  culture: /sister|family|together|家人/i,
  summary: /to summarise|so to recap|next step|plan is|let me check|follow.?up/i,
  safety: /check with|confirm with|discharge letter|medication list|not guess|not sure|responsible team/i,
  support: /reading|small print|written|papers|difficult to follow/i,
  memory: /remember|appointment|forget|calendar|date/i,
  listening: /what would be useful|what would you like|which aspect|most helpful/i,
  accuracy: /0\.94|0\.71|1\.21|1\.29|1\.52|2\.14/i,
  interpretation: /non-inferior|confidence interval|superiority/i,
  limits: /limitation|subgroup|9%|not powered|imprecise/i,
  balance: /bleeding|risk|safety/i,
  offlabel: /not been studied|not recommended|medical information|outside the label/i,
  nonpromo: /^(?!.*\b(best|superior to|amazing|game.?changer)\b).*$/i,
  adaptive: /bottom line|briefly|in short|in detail/i,
  chunk: /.*/,
};

const SCRIPTS: Record<string, Record<string, Script>> = {
  "interpreter-af": {
    patient: [
      { when: SIGNALS.herbal, zh: { text: "我每日都有飲丹參三七粉，中醫話幫血氣循環㗎。", gloss: "I take danshen and sanqi powder every day; the Chinese medicine doctor said it helps circulation." } },
      { when: SIGNALS.concerns, zh: { text: "我隔籬屋個伯伯食薄血藥，後來腦出血走咗……我好驚。", gloss: "My neighbour took a blood thinner and later died of a brain bleed. I'm scared." } },
      { when: SIGNALS.teach, zh: { text: "即係我個心跳唔定，容易有血塊上腦，所以要日日食兩次藥，係咪？", gloss: "So my heartbeat is irregular, clots can go to the brain, so I take the medicine twice a day, right?" } },
      { zh: { text: "哦……醫生，咁係咪好嚴重呀？", gloss: "Oh… doctor, is it very serious?" } },
      { zh: { text: "我唔係好明，你可唔可以講簡單啲？", gloss: "I don't really understand, can you say it more simply?" } },
    ],
    daughter: [{ en: "He's fine with it, doctor, just tell us what he needs to take." }],
  },
  "sdm-insulin": {
    patient: [
      { when: SIGNALS.adherence, en: "Honestly… I skip the lunch one a lot. It upsets my stomach at work.", zh: { text: "老實講……中午嗰粒我成日唔食，食完個胃好唔舒服。", gloss: "Honestly, I often skip the lunch one; it upsets my stomach." } },
      { when: SIGNALS.beliefs, en: "My mother started insulin, and then she lost her leg. Insulin is the last stage, isn't it?", zh: { text: "我阿媽打完胰島素之後就截咗肢……打針即係最後階段啦，係咪？", gloss: "My mother had an amputation after starting insulin. Injections mean the last stage, right?" } },
      { when: SIGNALS.options, en: "A weekly injection… that's not every day? Maybe I could think about that.", zh: { text: "一個禮拜打一次？唔使日日打？咁我可以諗下。", gloss: "Once a week? Not every day? Then I could think about it." } },
      { en: "I really don't want injections, doctor.", zh: { text: "醫生，我真係唔想打針。", gloss: "Doctor, I really don't want injections." } },
    ],
  },
  "bad-news": {
    son: [
      { when: SIGNALS.values, en: "Last year he told me he never wanted to be kept alive on machines.", zh: { text: "佢舊年同我講過，唔想靠機器維持生命。", gloss: "Last year he told me he never wanted to be kept alive on machines." } },
      { when: SIGNALS.culture, en: "My sister is in Vancouver. We'd want to decide together.", zh: { text: "我家姐喺溫哥華，我哋想一齊決定。", gloss: "My sister is in Vancouver; we want to decide together." } },
      { when: SIGNALS.knowledge, en: "Dying? But it was just a chest infection… why didn't anyone call me?", zh: { text: "會死？唔係普通肺炎咋咩……點解冇人早啲打俾我？", gloss: "Dying? Wasn't it just a pneumonia? Why didn't anyone call me earlier?" } },
      { en: "Sorry… can you say that again?", zh: { text: "唔好意思……你可唔可以再講多次？", gloss: "Sorry, can you say that again?" } },
    ],
  },
  "discharge-education": {
    patient: [
      { when: SIGNALS.concerns, en: "I am worried I will get something wrong when I am home. There is a lot to remember." },
      { when: SIGNALS.support, en: "The print is quite small, and I find several pages difficult to follow. I feel embarrassed asking people to read them for me." },
      { when: SIGNALS.memory, en: "I sometimes forget appointments, especially if I only have the date written on a piece of paper." },
      { when: SIGNALS.teach, en: "So I should follow the medication list they gave me, check the appointment on this letter, and call the ward number on the letter if I am unsure. Is that right?" },
      { when: SIGNALS.plain, en: "Could you go through that one step at a time? I do not want to make a mistake." },
      { en: "I am glad to be going home, but I am not sure I will remember all of this." },
    ],
    daughter: [
      { when: SIGNALS.family, en: "I can help him put the appointment in his calendar, but I work shifts so I cannot be here every day." },
      { en: "I want to help, but I am not sure what he will need me to do." },
    ],
  },
  "msl-exchange": {
    hcp: [
      { when: SIGNALS.interpretation, en: "Fine. And how many Asian patients were in that trial? My patients are mostly Chinese." },
      { when: SIGNALS.limits, en: "OK. I have a 79-year-old with a creatinine clearance of 20. Can I use it?" },
      { when: SIGNALS.balance, en: "Your competitor's rep told me it causes more GI bleeding. True?" },
      { en: "That sounds like a sales pitch. What did the trial actually show?" },
    ],
  },
};

function pick(script: Script, learnerText: string, used: Set<string>, lang: string): Line {
  for (const step of script) {
    const key = step.en ?? step.zh?.text ?? "";
    if (step.when && !step.when.test(learnerText)) continue;
    if (step.when && used.has(key)) continue;
    if (lang === "en" && step.en) return { text: step.en, gloss: "" };
    if (step.zh) return step.zh;
    return { text: step.en ?? "", gloss: "" };
  }
  const last = script[script.length - 1];
  return lang !== "en" && last.zh ? last.zh : { text: last.en ?? last.zh?.text ?? "", gloss: last.zh?.gloss ?? "" };
}

function learnerLines(log: Turn[]) {
  return transcriptLines(log).filter((t) => t.who === "learner");
}

export function mockMet(s: Scenario, log: Turn[]): string[] {
  const mine = learnerLines(log);
  return s.rubric
    .filter((r) => {
      if (r.id === "chunk") return mine.length > 1 && mine.every((t) => t.text.split(/\s+/).length <= 45);
      if (r.id === "brief") return mine.some((t) => t.phase === "brief" && t.text.split(/\s+/).length > 8);
      const re = SIGNALS[r.id];
      return re ? mine.length > 1 && mine.some((t) => re.test(t.text)) : false;
    })
    .map((r) => r.id);
}

/** Learner wording that makes a character disclose each hidden fact, in demo mode. */
const REVEAL: Record<string, RegExp> = {
  herbal: SIGNALS.herbal,
  fear: SIGNALS.concerns,
  routine: /routine|day to day|remember|practical|每日|每天/i,
  lunch: SIGNALS.adherence,
  mother: /mean to you|why do you feel|injection|insulin|为什么|點解/i,
  shifts: /work|shift|routine|day look like|工作|返工/i,
  wishes: SIGNALS.values,
  sister: /who else|family|anyone else|家人/i,
  guilt: SIGNALS.emotion,
  renal: /patient|kidney|renal|creatinine/i,
  gi: SIGNALS.balance,
  support: /reading|small print|written|papers|difficult to follow/i,
  memory: /remember|appointment|forget|calendar|date/i,
};

export function mockTurn(s: Scenario, dials: Dials, phaseId: string, log: Turn[], already: string[] = []): TurnResult {
  const last = learnerLines(log).at(-1)?.text ?? "";
  const used = new Set(transcriptLines(log).map((t) => t.text));
  const phase = s.phases.find((p) => p.id === phaseId) ?? s.phases[0];
  const turns: TurnResult["turns"] = [];

  if (s.id === "interpreter-af") {
    if (phase.id === "brief") {
      turns.push({ who: "interpreter", text: "Thank you, doctor. I'll interpret everything in the first person. I may ask you to pause if a segment is long. Anything about the family I should know?", gloss: "" });
    } else {
      const lang = characterLang(s, "patient", dials);
      turns.push({ who: "interpreter", text: lang === "yue" ? "（以第一人稱傳譯醫生剛才的說話）" : "（以第一人称传译医生刚才的话）", gloss: "[Demo mode: the interpreter renders the doctor's words into Chinese.]" });
      const reply = pick(SCRIPTS[s.id].patient, last, used, lang);
      turns.push({ who: "patient", ...reply });
      turns.push({ who: "interpreter", text: reply.gloss, gloss: "" });
      if (isPresent(s, "daughter", dials) && learnerLines(log).length === 2) {
        turns.push({ who: "daughter", text: SCRIPTS[s.id].daughter[0].en!, gloss: "" });
      }
    }
  } else {
    const who = phase.cast[0];
    const lang = characterLang(s, who, dials);
    turns.push({ who, ...pick(SCRIPTS[s.id]?.[who] ?? [{ en: "I see." }], last, used, lang) });
    if (s.id === "discharge-education" && isPresent(s, "daughter", dials) && /daughter|helen|family|support|help/i.test(last)) {
      turns.push({ who: "daughter", ...pick(SCRIPTS[s.id].daughter, last, used, "en") });
    }
  }
  const revealed = phase.id === "main" ? s.hiddenInfo.filter((h) => !already.includes(h.id) && REVEAL[h.id]?.test(last)).map((h) => h.id) : [];
  return { turns, met: mockMet(s, log), ended: /goodbye|bye\b|再見|再见/i.test(last), revealed };
}

export function mockAssess(s: Scenario, log: Turn[], feedbackLang: "en" | "zh"): Assessment {
  const met = new Set(mockMet(s, log));
  const lines = transcriptLines(log);
  const zh = feedbackLang === "zh";
  return {
    summary: zh
      ? "这是演示模式的示例评分（未连接 AI），只根据关键词判断，不代表真实评价。连接 AI 服务后会得到基于评分标准的完整反馈。"
      : "This is a demo-mode sample assessment (no AI connected), based on keywords only and not a real evaluation. Connect an AI provider for full rubric-based feedback.",
    strengths: s.rubric.filter((r) => met.has(r.id)).slice(0, 3).map((r) => (zh ? r.zh : r.label)),
    scores: s.rubric.map((r) => {
      const re = SIGNALS[r.id];
      const i = re ? lines.findIndex((t) => t.who === "learner" && re.test(t.text)) : -1;
      const hit = met.has(r.id) && i >= 0;
      return {
        id: r.id,
        score: met.has(r.id) ? 3 : 1,
        evidence: hit ? [{ line: i + 1, quote: lines[i].text.slice(0, 80) }] : [],
        comment: hit ? (zh ? "看到了相关表述。" : "A relevant statement was found.") : zh ? "没有找到相关证据。" : "No evidence found for this dimension.",
        tryInstead: r.look,
      };
    }),
    next: zh ? "连接 AI 服务后再练一次，获得真实反馈。" : "Connect an AI provider and practise again for real feedback.",
    complianceFlags: [],
  };
}
