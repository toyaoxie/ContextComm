import type { Metadata } from "next";
import Link from "next/link";
import { MODULES, getTask } from "@/lib/curriculum";
import { getScenario } from "@/lib/scenarios";

export const metadata: Metadata = { title: "Clinical communication curriculum" };

export default function CurriculumPage() {
  return (
    <main>
      <section className="band">
        <div className="wrap">
          <span className="tag healthcare">ContextComm Clinical Education</span>
          <h1 style={{ marginTop: 12 }}>Clinical communication curriculum</h1>
          <p className="lead" style={{ marginTop: 14 }}>
            Six modules for medical, nursing, pharmacy and international healthcare students. Each module sets
            learning objectives; each task scopes a clinical case to one objective and is assessed only on the
            behaviours that objective requires.
          </p>
          <ol className="steps" style={{ marginTop: 20 }}>
            <li><h3>Objective</h3><p className="small muted">What the learner should be able to do.</p></li>
            <li><h3>Case</h3><p className="small muted">A patient, with context you can change.</p></li>
            <li><h3>Simulate</h3><p className="small muted">Talk to the AI patient, family or interpreter.</p></li>
            <li><h3>Assess</h3><p className="small muted">Scores on the task&apos;s dimensions, with verified quotes.</p></li>
            <li><h3>Reflect and repeat</h3><p className="small muted">Then try the same task in a new context.</p></li>
          </ol>
        </div>
      </section>

      {MODULES.map((m) => (
        <section className="band" key={m.id} aria-labelledby={`m-${m.id}`}>
          <div className="wrap" style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 22em), 1fr))" }}>
            <div>
              <p className="muted small" style={{ margin: 0 }}>Module {m.n}{m.status === "planned" ? " · planned" : ""}</p>
              <h2 id={`m-${m.id}`}>{m.title}</h2>
              <p className="zh">{m.zh}</p>
              <h3 style={{ marginTop: 16 }}>Learning objectives</h3>
              <ul className="small">{m.objectives.map((o) => <li key={o}>{o}</li>)}</ul>
              <p className="small muted">Frameworks: {m.frameworks.join(" · ")}</p>
            </div>
            <div style={{ display: "grid", gap: 12, alignContent: "start" }}>
              {m.tasks.length === 0 ? (
                <div className="card"><p className="small muted" style={{ margin: 0 }}>Cases for this module are in development: medication counselling at discharge and self-management support.</p></div>
              ) : (
                m.tasks.map((id) => {
                  const t = getTask(id)!;
                  const s = getScenario(t.scenarioId)!;
                  return (
                    <Link className="card" key={id} href={`/scenarios/${s.id}?task=${t.id}`}>
                      <span className="tag">Case: {s.title}</span>
                      <h3>{t.title}</h3>
                      <p className="small muted" style={{ margin: 0 }}>{t.objective}</p>
                      <p className="small" style={{ margin: 0 }}>
                        Assessed on: {t.focus.map((f) => s.rubric.find((r) => r.id === f)?.label).join(", ")} · about {t.minutes} min
                      </p>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </section>
      ))}

      <section className="band">
        <div className="wrap">
          <h2>For educators</h2>
          <p className="muted" style={{ maxWidth: "70ch" }}>
            Learners can download a finished session and send it to you. In the <Link href="/educator">Educator workspace</Link> you
            open the file, read the transcript and the AI&apos;s evidence, confirm or change each score, add comments, and
            return a reviewed file the learner imports into their progress page. Nothing is uploaded to a server.
          </p>
        </div>
      </section>
    </main>
  );
}
