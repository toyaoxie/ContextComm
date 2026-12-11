import Link from "next/link";
import { SCENARIOS } from "@/lib/scenarios";
import { ScenarioCard } from "@/components/ScenarioCard";

const DIFFERENT = [
  {
    title: "Context-sensitive cases",
    description: "Vary language, health literacy, time pressure, family involvement and setting to practise the same communication objective in different circumstances.",
  },
  {
    title: "Multi-party interaction",
    description: "Practise conversations involving patients, family members, interpreters and healthcare professionals rather than a single generic chatbot.",
  },
  {
    title: "Evidence-linked formative feedback",
    description: "Review feedback against behavioural rubrics with references to the learner's own transcript. Quote matching is checked; it is not a substitute for expert judgement.",
  },
  {
    title: "Separate domain frameworks",
    description: "Clinical Education and Pharma use shared simulation infrastructure but retain distinct learning objectives, assessment rubrics and knowledge boundaries.",
  },
];

export default function Home() {
  const clinical = SCENARIOS.filter((s) => s.domain === "healthcare");
  const pharma = SCENARIOS.filter((s) => s.domain === "pharma");

  return (
    <main>
      <section className="hero">
        <div className="wrap">
          <div>
            <span className="tag" style={{ background: "#ffffff22", color: "#fff" }}>Professional communication training</span>
            <h1 style={{ marginTop: 14 }}>Practise the conversations that matter.</h1>
            <p style={{ marginTop: 16 }}>
              ContextComm helps healthcare learners and life-sciences teams practise complex professional conversations
              through context-sensitive AI simulation and evidence-linked formative feedback.
            </p>
            <div className="row" style={{ marginTop: 22 }}>
              <Link className="btn pri" href="/curriculum">Explore Clinical Education</Link>
              <Link className="btn" href="/scenarios/msl-exchange">Explore Pharma training</Link>
            </div>
          </div>
          <div className="shot" aria-label="Example of an interpreter-mediated simulated consultation">
            <div className="t learner" style={{ marginLeft: "auto" }}>
              <div className="w">You · clinician</div>
              <div className="x">Mr Chan, what worries you most about taking this medicine?</div>
            </div>
            <div className="t a" style={{ marginTop: 8 }}>
              <div className="w">Ms Lam · interpreter</div>
              <div className="x">陳先生，您最擔心服用這種藥物的哪一方面？</div>
            </div>
            <div className="t b" style={{ marginTop: 8 }}>
              <div className="w">Mr Chan · patient</div>
              <div className="x">我隔籬屋個伯伯食薄血藥，後來腦出血走咗……</div>
              <div className="g">My neighbour took a blood thinner and later died of a brain bleed…</div>
            </div>
            <p className="small muted" style={{ margin: "10px 0 0" }}>Illustrative dialogue from a fictional training case.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Two focused products. One shared platform.</h2>
          <p className="lead muted">A common simulation and assessment foundation, configured for different professional training needs.</p>
          <div className="grid" style={{ marginTop: 18 }}>
            <Link className="card" href="/curriculum">
              <span className="tag healthcare">Clinical Education</span>
              <h3>Clinical communication curriculum</h3>
              <p className="small muted">
                For medical, nursing, pharmacy and international healthcare learners. Practise consultation foundations,
                explaining treatment, shared decisions, discharge communication, difficult conversations and multilingual care.
              </p>
              <p className="small" style={{ margin: "auto 0 0" }}>Explore learning modules →</p>
            </Link>
            <Link className="card" href="/scenarios/msl-exchange">
              <span className="tag pharma">Pharma &amp; life sciences</span>
              <h3>Scientific exchange training</h3>
              <p className="small muted">
                For Medical Affairs and MSL teams. Practise evidence interpretation, balanced scientific exchange and
                responses to challenging healthcare professional questions using fictional or customer-approved materials.
              </p>
              <p className="small" style={{ margin: "auto 0 0" }}>Explore the MSL scenario →</p>
            </Link>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Designed for professional practice</h2>
          <div className="grid" style={{ marginTop: 16 }}>
            {DIFFERENT.map((item) => (
              <div className="card" key={item.title}>
                <h3>{item.title}</h3>
                <p className="small muted" style={{ margin: 0 }}>{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Clinical Education · Available cases</h2>
          <p className="muted">Structured practice tasks map each case to specific learning objectives and behavioural criteria.</p>
          <div className="grid" style={{ marginTop: 16 }}>
            {clinical.map((s) => <ScenarioCard key={s.id} s={s} />)}
          </div>
          <p style={{ marginTop: 16 }}><Link href="/curriculum">View the full clinical communication curriculum →</Link></p>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Pharma &amp; life sciences</h2>
          <div className="grid" style={{ marginTop: 16 }}>
            {pharma.map((s) => <ScenarioCard key={s.id} s={s} />)}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>How a learning cycle works</h2>
          <ol className="steps" style={{ marginTop: 16 }}>
            <li><h3>Set an objective</h3><p className="small muted">Choose the communication behaviour to practise.</p></li>
            <li><h3>Enter the case</h3><p className="small muted">Review the role, patient context and task.</p></li>
            <li><h3>Practise</h3><p className="small muted">Interact with AI characters in a changing context.</p></li>
            <li><h3>Review evidence</h3><p className="small muted">Inspect formative feedback and transcript references.</p></li>
            <li><h3>Reflect and repeat</h3><p className="small muted">Record a reflection and try the same objective again.</p></li>
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Product status</h2>
          <div className="grid" style={{ marginTop: 16 }}>
            <div className="card status-col">
              <h3><span className="dot" style={{ background: "var(--ok)" }} />Available in the prototype</h3>
              <ul className="small">
                <li>Five fictional scenarios across healthcare and Pharma</li>
                <li>Task-scoped clinical learning objectives and rubrics</li>
                <li>Multi-party interpreter-mediated simulation</li>
                <li>Context controls for language and patient circumstances</li>
                <li>Transcript-linked formative feedback</li>
                <li>Learner reflection and browser-local progress</li>
                <li>File-based educator review and score confirmation</li>
              </ul>
            </div>
            <div className="card status-col">
              <h3><span className="dot" style={{ background: "var(--warn)" }} />Required for institutional pilots</h3>
              <ul className="small">
                <li>Server-side accounts and persistent sessions</li>
                <li>Course, cohort and assignment management</li>
                <li>Expert calibration and assessment quality reporting</li>
                <li>Institutional privacy, security and deployment controls</li>
                <li>Customer-approved Pharma content workflow</li>
              </ul>
            </div>
            <div className="card status-col">
              <h3><span className="dot" style={{ background: "var(--co-ink)" }} />Validation boundaries</h3>
              <ul className="small">
                <li>AI feedback is formative, not a validated competency grade</li>
                <li>Quote matching does not establish that a score is justified</li>
                <li>Learning transfer to clinical practice has not been established</li>
                <li>Do not enter real patient-identifiable information</li>
              </ul>
              <Link href="/research" className="small">Read the research and validation agenda</Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
