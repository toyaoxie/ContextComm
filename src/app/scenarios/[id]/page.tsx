import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SCENARIOS, getScenario } from "@/lib/scenarios";
import { LANG_LABEL } from "@/lib/types";
import { StartPanel } from "@/components/StartPanel";
import { moduleOf, tasksFor } from "@/lib/curriculum";
import Link from "next/link";
import { Suspense } from "react";

export function generateStaticParams() {
  return SCENARIOS.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = getScenario((await params).id);
  return { title: s?.title ?? "Scenario" };
}

export default async function Briefing({ params }: { params: Promise<{ id: string }> }) {
  const s = getScenario((await params).id);
  if (!s) notFound();
  return (
    <main className="band">
      <div className="wrap brief-layout">
        <div>
          <span className={`tag ${s.domain}`}>{s.domain === "pharma" ? "Pharma & life sciences" : "Healthcare"} · {s.pathway}</span>
          <h1 style={{ marginTop: 12 }}>{s.title}</h1>
          <p className="zh" style={{ marginTop: 6 }}>{s.titleZh}</p>
          <p className="lead" style={{ marginTop: 14 }}>{s.tagline}</p>

          <h2 style={{ marginTop: 28 }}>Your role</h2>
          <p>{s.learnerRole}</p>
          <p className="muted">{s.setting}</p>

          {tasksFor(s.id).length ? (
            <>
              <h2 style={{ marginTop: 24 }}>Learning tasks with this case</h2>
              <p className="small muted">The same case can be practised for different learning objectives. Each task is assessed only on its own dimensions.</p>
              <div className="grid">
                {tasksFor(s.id).map((t) => (
                  <Link className="card" key={t.id} href={`/scenarios/${s.id}?task=${t.id}`}>
                    <span className="tag">Module {moduleOf(t.id)?.n} · {moduleOf(t.id)?.title}</span>
                    <h3>{t.title}</h3>
                    <p className="small muted" style={{ margin: 0 }}>{t.objective}</p>
                    <p className="small" style={{ margin: "auto 0 0" }}>Assessed on: {t.focus.map((f) => s.rubric.find((r) => r.id === f)?.label).join(", ")} · about {t.minutes} min</p>
                  </Link>
                ))}
              </div>
            </>
          ) : null}

          <h2 style={{ marginTop: 24 }}>Your task (full scenario)</h2>
          <ul>{s.task.map((t) => <li key={t}>{t}</li>)}</ul>

          <h2 style={{ marginTop: 24 }}>Who you will talk to</h2>
          <div className="grid">
            {s.characters.map((c) => (
              <div className="card" key={c.id}>
                <h3>{c.name}</h3>
                <p className="small muted" style={{ margin: 0 }}>{c.role}</p>
                <p className="small" style={{ margin: 0 }}>
                  Speaks {c.speaks.startsWith("dial:") ? "the language you choose" : LANG_LABEL[c.speaks as keyof typeof LANG_LABEL]}
                  {c.presentWhen ? " · optional" : ""}
                </p>
              </div>
            ))}
          </div>

          {s.sources?.length ? (
            <>
              <h2 style={{ marginTop: 24 }}>Approved sources</h2>
              <p className="muted small">You may only state data found here. The product and trial are fictional.</p>
              {s.sources.map((d) => (
                <details key={d.title} open style={{ margin: "8px 0" }}>
                  <summary><b>{d.title}</b></summary>
                  <p className="small" style={{ marginTop: 8 }}>{d.text}</p>
                </details>
              ))}
            </>
          ) : null}

          <h2 style={{ marginTop: 24 }}>How you will be assessed</h2>
          <div className="scroll">
            <table>
              <thead><tr><th>Dimension</th><th>What the assessor looks for</th><th>Score 4 looks like</th></tr></thead>
              <tbody>
                {s.rubric.map((r) => (
                  <tr key={r.id}><td><b>{r.label}</b><div className="zh small">{r.zh}</div></td><td>{r.look}</td><td>{r.anchors[3]}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="small muted" style={{ marginTop: 10 }}>Frameworks: {s.frameworks.join(" · ")}</p>
        </div>
        <Suspense fallback={<aside className="card">Loading…</aside>}>
          <StartPanel scenario={s} />
        </Suspense>
      </div>
    </main>
  );
}
