import Link from "next/link";
import { SCENARIOS } from "@/lib/scenarios";
import { ScenarioCard } from "@/components/ScenarioCard";


const PRODUCTS = [
  {
    href: "/scenarios",
    title: "Clinical Education",
    description: "Help medical, nursing and pharmacy learners practise consultations, shared decisions, patient education and difficult conversations with evidence-linked formative feedback.",
    cta: "Explore clinical cases",
  },
  {
    href: "/scenarios",
    title: "Pharma & Life Sciences",
    description: "Support MSL scientific exchange practice, evidence interpretation, fair balance and compliant handling of unsolicited questions.",
    cta: "Explore pharma scenarios",
  },
];
\nconst DIFFERENT = [
  {
    t: "Interpreter-mediated consultations",
    d: "Train with a professional AI interpreter who interprets faithfully, in the first person, and stops you when you talk too long. Brief the interpreter first, as in real practice.",
  },
  {
    t: "Context you can turn up or down",
    d: "Change the patient's language, health literacy, time pressure or family presence, and practise the same scenario in a different context.",
  },
  {
    t: "Feedback you can check",
    d: "Every score cites your own words. The platform verifies that each quote really appears in your transcript before showing it.",
  },
  {
    t: "A separate framework for pharma",
    d: "MSL scientific exchange is scored on accuracy, evidence interpretation, fair balance and off-label handling, with a compliance review against approved sources.",
  },
];

export default function Home() {
  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <div>
            <h1>Practise the conversations that matter in healthcare, across languages</h1>
            <p style={{ marginTop: 16 }}>
              ContextComm AI simulates patients, families, interpreters and clinicians, then gives structured feedback
              linked to evidence from your own conversation.
            </p>
            <div className="row" style={{ marginTop: 22 }}>
              <Link className="btn pri" href="/curriculum">Explore the curriculum</Link>
              <Link className="btn" href="/scenarios/interpreter-af">Try the interpreter scenario</Link>
            </div>
          </div>
          <div className="shot" aria-label="Example of a simulated three-party consultation">
            <div className="t learner" style={{ marginLeft: "auto" }}>
              <div className="w">You (doctor)</div>
              <div className="x">Mr Chan, what worries you most about taking this medicine?</div>
            </div>
            <div className="t a" style={{ marginTop: 8 }}>
              <div className="w">Ms Lam · interpreter</div>
              <div className="x">陳生，你最擔心食呢隻藥嘅係乜嘢？</div>
            </div>
            <div className="t b" style={{ marginTop: 8 }}>
              <div className="w">Mr Chan · patient</div>
              <div className="x">我隔籬屋個伯伯食薄血藥，後來腦出血走咗……</div>
              <div className="g">My neighbour took a blood thinner and died of a brain bleed…</div>
            </div>
            <p className="small muted" style={{ margin: "10px 0 0" }}>Example exchange from a fictional scenario.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Two product lines, one engine</h2>
          <p className="muted">Shared simulation, assessment and context engines; different learning goals, rubrics and workflows.</p>
          <div className="grid" style={{ marginTop: 16 }}>
            <Link className="card" href="/curriculum">
              <span className="tag healthcare">Clinical Education</span>
              <h3>Clinical communication curriculum</h3>
              <p className="small muted" style={{ margin: 0 }}>
                Six modules for medical, nursing, pharmacy and international healthcare students: consultation skills,
                explaining treatment, shared decision-making, difficult conversations, multilingual consultations.
                Learning tasks, reflection and educator review.
              </p>
            </Link>
            <Link className="card" href="/scenarios/msl-exchange">
              <span className="tag pharma">Pharma &amp; life sciences</span>
              <h3>Scientific exchange and compliance</h3>
              <p className="small muted" style={{ margin: 0 }}>
                MSL training with AI healthcare professionals, approved-source data, and a compliance review of
                accuracy, fair balance and off-label handling.
              </p>
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Two focused products, one shared platform</h2>\n          <div className="grid" style={{ marginTop: 16 }}>\n            {PRODUCTS.map((p) => (\n              <div className="card" key={p.title}>\n                <h3>{p.title}</h3>\n                <p className="small muted">{p.description}</p>\n                <Link className="small" href={p.href}>{p.cta} →</Link>\n              </div>\n            ))}\n          </div>\n          <h2 style={{ marginTop: 32 }}>What is different about ContextComm</h2>
          <div className="grid" style={{ marginTop: 16 }}>
            {DIFFERENT.map((x) => (
              <div className="card" key={x.t}>
                <h3>{x.t}</h3>
                <p className="small muted" style={{ margin: 0 }}>{x.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Scenario library</h2>
          <p className="muted">Clinical Education and Pharma scenarios share the same simulation and evidence-linked assessment core, while retaining domain-specific learning objectives and rubrics.</p>
          <div className="grid" style={{ marginTop: 16 }}>
            {SCENARIOS.map((s) => <ScenarioCard key={s.id} s={s} />)}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>How a session works</h2>
          <ol className="steps" style={{ marginTop: 16 }}>
            <li><h3>Read the briefing</h3><p className="small muted">Your role, the task and who is in the room.</p></li>
            <li><h3>Set the context</h3><p className="small muted">Language, health literacy, time pressure and more.</p></li>
            <li><h3>Talk</h3><p className="small muted">Type or speak. The AI characters respond in their own languages.</p></li>
            <li><h3>Get feedback</h3><p className="small muted">Scores on each dimension, with verified quotes and better phrasings.</p></li>
            <li><h3>Practise again</h3><p className="small muted">Track progress across attempts and contexts.</p></li>
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Project status</h2>
          <p className="muted">ContextComm separates what is built from what is planned.</p>
          <div className="grid" style={{ marginTop: 16 }}>
            <div className="card status-col">
              <h3><span className="dot" style={{ background: "var(--ok)" }} />Built</h3>
              <ul className="small">
                <li>Four scenarios with behavioural rubrics</li>
                <li>Multi-party simulation with AI interpreter</li>
                <li>Context dials and Cantonese, Putonghua, English</li>
                <li>Evidence-linked feedback: only quotes verified in the transcript count</li>
                <li>Server-signed transcripts and server-tracked hidden information</li>
                <li>Clinical curriculum with learning tasks and reflection</li>
                <li>Educator review of AI scores (file-based)</li>
                <li>Compliance review for MSL exchange</li>
                <li>Voice input and read-aloud in supporting browsers</li>
                <li>Local progress tracking</li>\n                <li>Clinical Education and Pharma product pathways</li>
              </ul>
            </div>
            <div className="card status-col">
              <h3><span className="dot" style={{ background: "var(--warn)" }} />In development</h3>
              <ul className="small">
                <li>Server-side sessions, accounts and cohort analytics</li>
                <li>Educator course builder and assignments</li>
                <li>Module 06: patient education and continuity of care</li>
                <li>Expert calibration of rubric scores</li>
              </ul>
            </div>
            <div className="card status-col">
              <h3><span className="dot" style={{ background: "var(--co-ink)" }} />Research vision</h3>
              <ul className="small">
                <li>Validity of AI assessment against expert raters</li>
                <li>Fairness for second-language speakers and accents</li>
                <li>Transfer from simulation to clinical practice</li>
              </ul>
              <Link href="/research" className="small">Read the research agenda</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
