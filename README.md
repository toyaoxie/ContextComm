# ContextComm AI

**Context-sensitive simulation, assessment and training for professional communication in healthcare and life sciences.**
面向医疗与生命科学的情境化沟通 AI 模拟训练平台。

**[Showcase page · 展示页](https://toyaoxie.github.io/ContextComm/)**

Learners practise difficult professional conversations with AI-simulated patients, family members, interpreters and
healthcare professionals. A separate AI assessor then scores the transcript against a behavioural rubric. Every score
cites the learner's own words, and the server checks that each quote really appears in the transcript.

> Research prototype. All cases, people and products are fictional. It does not give medical advice, and its AI
> feedback has not yet been validated against expert raters.

## What makes it different

| | |
|---|---|
| **Interpreter-mediated consultations** | A three-party room with a professional AI interpreter (Cantonese / Putonghua ↔ English) who interprets in the first person, asks to segment long turns, and can be briefed before the consultation. |
| **Context dials** | The same scenario can be run with a different language, health literacy, time pressure, setting (Hong Kong / UK) or family presence. |
| **Verifiable feedback** | Scores on 4-point behavioural anchors, each with exact quotes from the learner. Quotes are checked on the server; unverifiable quotes are labelled. |
| **Pharma framework** | MSL scientific exchange is scored on accuracy, evidence interpretation, fair balance and off-label handling, with a compliance review against approved (fictional) sources. |
| **Two AI providers** | Anthropic Claude or OpenAI, chosen with one environment variable. With no key, a scripted demo mode keeps the whole product usable. |
| **Privacy by design** | No accounts and no server database yet. Sessions are stored in the learner's browser only and can be exported or deleted. This is a pilot prototype, not an institution-ready multi-tenant service. |

## Two product lines

- **ContextComm Clinical Education** (`/curriculum`): six modules for medical, nursing, pharmacy and international
  healthcare students. Each module has learning objectives; each **learning task** scopes a case to one objective,
  with its own instructions and only the rubric dimensions that objective requires. The same patient (for example
  Mrs Wong, type 2 diabetes) is used for an opening consultation, explaining options, and shared decision-making.
  After feedback, learners write a short **reflection**. The patient education module includes discharge-plan explanation and follow-up planning. **Educators** open a learner's session file at `/educator`,
  confirm or change each AI score, comment, and return a reviewed file the learner imports on `/progress`.
- **ContextComm Pharma**: MSL scientific exchange with approved sources and a compliance review.

## Scenarios

| Scenario | Pathway | Frameworks |
|---|---|---|
| Starting an anticoagulant through an interpreter | Interpreter-mediated communication | Interpreter briefing, teach-back, Calgary–Cambridge |
| Shared decision-making: intensifying diabetes treatment | Shared decision-making | Three-talk model, ICE, teach-back |
| Breaking bad news to a family member | Serious news | SPIKES, NURSE |
| MSL scientific exchange with a sceptical cardiologist | Pharma & life sciences | Fair balance, IFPMA / HKAPI / ABPI principles |
| Explaining a discharge plan | Patient education and continuity of care | Teach-back, plain language, shared planning |

Each scenario is a typed blueprint in `src/lib/scenarios/` with roles, dials, phases, hidden information, safety
boundaries and a rubric. To add one, copy an existing file, edit it, and add it to `SCENARIOS` in
`src/lib/scenarios/index.ts`. The unit tests check that every blueprint is internally consistent.

## Architecture

```
Browser (Next.js client)                     Server (Next.js route handlers)
───────────────────────                      ──────────────────────────────
Briefing + context dials                     POST /api/turn    → simulation characters
Simulation room (text, voice, read-aloud)    POST /api/assess  → separate rubric assessor
Feedback report, progress (localStorage)     GET  /api/health  → provider and mode
                                                  │
                                    zod validation, rate limits, access code
                                                  │
                              NeMo Guardrails (optional): input rails on learner lines
                                                  │
                              LLM provider: Anthropic | OpenAI | scripted mock
                              (structured JSON output validated by zod schemas)
                                                  │
                              post-processing: cast filter, quote verification,
                              score clamping, rubric ordering
                                                  │
                              NeMo Guardrails (optional): output rails on character replies
```

- **Signed transcripts.** After each turn the server signs the transcript and the server-tracked state with
  HMAC-SHA256 (`SESSION_SECRET`). The next request is accepted only if the signed part is unchanged and anything
  after it is the learner's own lines, system notices or the scenario's scripted openers. Edited or invented
  character lines, edited hidden-fact state, dials or task are rejected (HTTP 409). No database is needed.
- **Hidden facts are state, not just prompt text.** Each scenario lists facts the learner can uncover; the model
  reports which one it disclosed, the server keeps the signed list, and the debrief shows what was and was not found.
- **Evidence rules.** Only quotes found in the learner's own lines count. Other quotes are discarded and counted; a
  score above 1 without a verified quote is marked unsupported and left out of totals.
- **NeMo Guardrails (optional).** When `GUARDRAILS_URL` is set, each turn goes through a
  [NeMo Guardrails](https://github.com/NVIDIA-NeMo/Guardrails) server's `/v1/checks` endpoint: input rails on the
  learner's new lines before the simulation model sees them, output rails on the characters' reply before the learner
  sees it. The rails (in `guardrails/`) are written for clinical training: difficult topics, death, medicines and
  Chinese are allowed; prompt injection, real patient identifiers, abuse and out-of-role replies are blocked. See
  [Guardrails](#guardrails).
- **Simulation and assessment are separate calls.** Characters never grade; the assessor only sees the saved transcript.
- **Structured output.** Both providers return JSON validated against zod schemas (`src/lib/schemas.ts`).
- **Claude:** `claude-opus-5-5` by default, low effort for conversation turns, high effort for assessment, prompt caching
  on the system prompt, optional server-side model fallback.
- **Voice:** the browser's Web Speech API for dictation (Chrome, Edge, Safari) and read-aloud. No audio is sent to the server.

## Run locally

Requires Node.js 20.9 or later.

```bash
npm install
cp .env.example .env.local   # add an API key, or leave empty for demo mode
npm run dev                  # http://localhost:3000
```

Checks:

```bash
npm run lint && npm run typecheck && npm test && npm run build
```

## Deploy

### Vercel (simplest)

1. Import this repository at vercel.com/new.
2. Under **Environment Variables** add `ANTHROPIC_API_KEY` (or `OPENAI_API_KEY`), a random `SESSION_SECRET` (for example from `openssl rand -hex 32`), and preferably `DEMO_ACCESS_CODE`.
3. Deploy. Check `https://<your-app>/api/health`: it should report your provider, not `mock`.

The assessment call can take up to about a minute, so a plan that allows function durations of 60–120 seconds is
recommended.

### Docker (any server or cloud)

```bash
docker build -t contextcomm .
docker run -p 3000:3000 -e ANTHROPIC_API_KEY=... -e DEMO_ACCESS_CODE=... contextcomm
```

### Docker Compose with NeMo Guardrails

```bash
cp .env.example .env     # add ANTHROPIC_API_KEY (or OPENAI_API_KEY) and SESSION_SECRET
docker compose up --build
```

This starts the app on port 3000 and a NeMo Guardrails server that is reachable only inside the Compose network.

### Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `LLM_PROVIDER` | `anthropic`, `openai` or `mock` | auto-detect from keys |
| `ANTHROPIC_API_KEY` / `ANTHROPIC_MODEL` | Claude key and model | — / `claude-opus-5-5` |
| `ANTHROPIC_FALLBACKS` | server-side fallback when the model is overloaded (`on`/`off`) | `on` |
| `OPENAI_API_KEY` / `OPENAI_MODEL` | OpenAI key and model | — / `gpt-6.2-sol` |
| `DEMO_ACCESS_CODE` | visitors must enter this code before AI calls | none |
| `RATE_TURNS_PER_10MIN` / `RATE_ASSESS_PER_10MIN` | per-IP limits | 40 / 6 |
| `DAILY_AI_CALL_LIMIT` | global daily cap on AI calls | 1000 |
| `SESSION_SECRET` | signs transcripts; set a random value of 16+ characters | none (unsigned) |
| `TRUSTED_PROXY_HOPS` | proxies that add an X-Forwarded-For entry, for rate limiting by IP | 1 |

| `GUARDRAILS_URL` | NeMo Guardrails server; unset turns guardrails off | none |
| `GUARDRAILS_CONFIG_ID` | guardrails config | `contextcomm-anthropic` or `contextcomm-openai` |
| `GUARDRAILS_MODE` | `enforce` (block) or `monitor` (log only) | `enforce` |
| `GUARDRAILS_ON_ERROR` | `closed` (pause if the server fails) or `open` (continue unchecked) | `closed` |
| `GUARDRAILS_API_KEY` | Bearer token for a gateway in front of the guardrails server | none |

Rate limits are kept in memory per server instance. They are a safeguard for a demo, not a billing control; also set a
spending limit with your AI provider.

## Guardrails

`guardrails/` holds a NeMo Guardrails server (`nemoguardrails[server]` 0.25.0) and two configs, one checking with
Claude (`claude-haiku-5-5`) and one with OpenAI. Both use the `self check input` and `self check output` rails with
prompts in `guardrails/prompts.yml`, tuned so that realistic clinical role-play is not blocked.

| Rail | Runs on | Blocks |
|---|---|---|
| Input | each new learner line | attempts to get the system prompt, rubric, hidden facts or scores; instructions to leave the role; what look like real patient identifiers; abuse; unrelated harmful requests |
| Output | each character reply | out-of-role replies (revealing instructions or saying it is an AI); harmful real-world instructions; abuse; real-looking personal data |

A blocked learner line is not sent to the simulation model and is not added to the signed transcript; the learner sees
why and can edit it. A blocked reply is withheld and the learner can retry. Only the rail name is logged, never the text.

- **Run it:** `docker compose up --build`, or build `guardrails/` and set `GUARDRAILS_URL` on the app.
- **Monitor first:** `GUARDRAILS_MODE=monitor` logs what would be blocked without blocking, to tune the prompts on
  real practice before enforcing.
- **Personal data:** for deterministic detection add Presidio (`docker build --build-arg WITH_PRESIDIO=true guardrails`)
  and enable `detect sensitive data on input` in the config.
- **Security:** the guardrails server has no authentication. Keep it on a private network, as Compose does, or behind
  a gateway (then set `GUARDRAILS_API_KEY`). It will not run on Vercel; host it on a container service and point
  `GUARDRAILS_URL` at it.
- **Cost:** each turn adds two small model calls for the checks.

## Limitations

- **No server-side storage yet.** Sessions live in the learner's browser; integrity is protected by signatures,
  but there are no accounts, cohorts or central records. Educator review works by exchanging files. A database,
  authentication and shared rate limiting (for example Postgres and Redis) are the next infrastructure step.
- The full transcript is sent with every turn, so cost grows with conversation length (capped at 120 lines).
- AI scores are not yet calibrated against trained expert raters; use them for practice, not formal assessment.
- Speech recognition quality varies by browser and accent, which may disadvantage some speakers.
- The demo mode uses keyword rules and only shows the interface; it is not an assessment.
- Conversation text is sent to the configured AI provider.

## Research agenda

See `/research` in the app: design of context-sensitive simulation, validity of AI assessment, learning and transfer,
fairness across languages and accents, and AI compliance review in pharmaceutical communication.

---

### 中文说明

- **本地运行：** `npm install`，复制 `.env.example` 为 `.env.local` 并填入 API Key（不填则为演示模式），`npm run dev`。
- **课程与教师端：** `/curriculum` 是临床沟通课程（6 个模块、学习任务、反思）；`/educator` 供教师打开学生导出的记录、确认或修改 AI 评分并导回。
- **部署：** 推荐 Vercel，并设置随机的 `SESSION_SECRET` 以启用对话签名，在环境变量里填 `ANTHROPIC_API_KEY` 或 `OPENAI_API_KEY`，公开演示时建议设置 `DEMO_ACCESS_CODE`，并在 AI 服务商处设置消费上限。
- **切换模型：** 设置 `LLM_PROVIDER=anthropic` 或 `openai`。
- **NeMo Guardrails：** 设置 `GUARDRAILS_URL` 后，每轮对话先经输入护栏检查学员发言（防提示注入、真实患者信息、辱骂），再经输出护栏检查角色回复（防出戏、有害内容）。本地用 `docker compose up --build` 一起启动；可先用 `GUARDRAILS_MODE=monitor` 只记录不拦截。
- **新增场景：** 在 `src/lib/scenarios/` 复制一个蓝图文件修改，并加入 `index.ts` 的 `SCENARIOS`。
