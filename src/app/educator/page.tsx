"use client";
import { useMemo, useState } from "react";
import { getScenario } from "@/lib/scenarios";
import { applyTask, getTask } from "@/lib/curriculum";
import type { Review, SavedSession } from "@/lib/storage";
import { ReflectionView } from "@/components/Feedback";

/** Accepts a single session export ({session}) or a progress export (array of sessions). */
function parseFile(text: string): SavedSession[] {
  const data = JSON.parse(text);
  const list: unknown[] = Array.isArray(data) ? data : data?.session ? [data.session] : [data];
  return list.filter((x): x is SavedSession => !!x && typeof x === "object" && "scenarioId" in x && "log" in x && "assessment" in x);
}

export default function EducatorPage() {
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [idx, setIdx] = useState(0);
  const [error, setError] = useState("");
  const [reviewer, setReviewer] = useState("");
  const [drafts, setDrafts] = useState<Record<string, Review>>({});

  const sess = sessions[idx];
  const base = sess ? getScenario(sess.scenarioId) : undefined;
  const task = sess ? getTask(sess.taskId) : undefined;
  const s = base ? applyTask(base, sess?.taskId) : undefined;
  const a = sess?.assessment;

  const review: Review | undefined = useMemo(() => {
    if (!sess || !a) return undefined;
    return (
      drafts[sess.id] ??
      sess.review ?? { reviewer, reviewedAt: 0, scores: Object.fromEntries(a.scores.map((x) => [x.id, x.score])), notes: {}, overall: "" }
    );
  }, [sess, a, drafts, reviewer]);

  const setReview = (r: Review) => sess && setDrafts({ ...drafts, [sess.id]: r });

  async function load(file: File) {
    setError("");
    try {
      const list = parseFile(await file.text());
      if (!list.length) throw new Error("no sessions");
      const unknown = list.filter((x) => !getScenario(x.scenarioId));
      if (unknown.length === list.length) throw new Error("unknown scenario");
      setSessions(list.filter((x) => getScenario(x.scenarioId)));
      setIdx(0);
      setDrafts({});
    } catch {
      setError("This file is not a ContextComm session export with feedback.");
    }
  }

  function exportReviewed() {
    const out = sessions.map((x) => (drafts[x.id] ? { ...x, review: { ...drafts[x.id], reviewer: reviewer || drafts[x.id].reviewer, reviewedAt: Date.now() } } : x));
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
    const el = document.createElement("a");
    el.href = URL.createObjectURL(blob);
    el.download = `contextcomm-reviewed-${new Date().toISOString().slice(0, 10)}.json`;
    el.click();
    URL.revokeObjectURL(el.href);
  }

  let lineNo = 0;
  return (
    <main className="band">
      <div className="wrap">
        <h1>Educator review</h1>
        <p className="lead muted" style={{ marginTop: 12, maxWidth: "70ch" }}>
          Review AI feedback before it counts. Open a session file a learner sent you, check the transcript and evidence,
          confirm or change each score, and send back a reviewed file. Files are read in this browser only.
        </p>

        <div className="row" style={{ marginTop: 16, alignItems: "end" }}>
          <div>
            <label className="f" htmlFor="file">Session file (.json)</label>
            <input id="file" type="file" accept="application/json,.json" onChange={(e) => e.target.files?.[0] && load(e.target.files[0])} />
          </div>
          <div>
            <label className="f" htmlFor="reviewer">Your name</label>
            <input id="reviewer" value={reviewer} maxLength={80} onChange={(e) => setReviewer(e.target.value)} style={{ width: 220 }} />
          </div>
          {sessions.length ? <button className="btn pri" onClick={exportReviewed}>Download reviewed file</button> : null}
        </div>
        {error ? <p className="hint err" role="alert">{error}</p> : null}
        {!sessions.length && !error ? (
          <div className="notice" style={{ marginTop: 20, maxWidth: "70ch" }}>
            Learners create the file with <b>Download JSON</b> in the simulation room, or <b>Export all sessions</b> on their progress page.
          </div>
        ) : null}

        {sessions.length > 1 ? (
          <div style={{ marginTop: 16 }}>
            <label className="f" htmlFor="pick">Session</label>
            <select id="pick" value={idx} onChange={(e) => setIdx(Number(e.target.value))} style={{ maxWidth: 520 }}>
              {sessions.map((x, i) => (
                <option key={x.id} value={i}>
                  {new Date(x.startedAt).toLocaleString()} · {getScenario(x.scenarioId)?.title}{x.taskId ? ` · ${getTask(x.taskId)?.title}` : ""}{drafts[x.id] || x.review ? " · reviewed" : ""}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {sess && s && a && review ? (
          <div style={{ display: "grid", gap: 32, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 26em), 1fr))", marginTop: 24, alignItems: "start" }}>
            <div>
              <h2>{s.title}</h2>
              <p className="small muted">
                {task ? `Task: ${task.title} · ` : "Full scenario · "}
                {new Date(sess.startedAt).toLocaleString()} · Transcript {a.integrity === "verified" ? "signature verified when assessed" : "not signed"}
              </p>
              <div className="log" style={{ maxHeight: "70vh", border: "1px solid var(--line)", borderRadius: 8 }}>
                {sess.log.map((t, i) => {
                  if (t.who === "system") return <div key={i} className="t sys">{t.text}</div>;
                  lineNo++;
                  const c = s.characters.find((x) => x.id === t.who);
                  return (
                    <div key={i} className={`t ${t.who === "learner" ? "learner" : c?.tone ?? "a"}`}>
                      <div className="w"><span>{t.who === "learner" ? "Learner" : c?.name ?? t.who}</span><span className="muted" style={{ fontWeight: 400 }}>L{lineNo}</span></div>
                      <div className="x">{t.text}</div>
                      {t.gloss ? <div className="g">{t.gloss}</div> : null}
                    </div>
                  );
                })}
              </div>
              {sess.reflection ? <ReflectionView r={sess.reflection} /> : null}
            </div>

            <div>
              <h2>Scores</h2>
              <p className="small muted">{a.summary}</p>
              {a.scores.map((x) => {
                const r = s.rubric.find((d) => d.id === x.id);
                if (!r) return null;
                return (
                  <div className="sc" key={x.id} style={{ marginBottom: 12 }}>
                    <div className="hd">
                      <div><b>{r.label}</b><div className="small muted">AI score {x.score}{x.supported === false ? " · no verified evidence" : ""}</div></div>
                      <select aria-label={`Confirmed score for ${r.label}`} value={review.scores[x.id] ?? x.score} onChange={(e) => setReview({ ...review, scores: { ...review.scores, [x.id]: Number(e.target.value) } })} style={{ width: "auto" }}>
                        {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}{n === x.score ? " (AI)" : ""}</option>)}
                      </select>
                    </div>
                    <p className="small muted" style={{ margin: "6px 0 0" }}>{r.anchors.map((t, i) => `${i + 1}: ${t}`).join("  ·  ")}</p>
                    {x.evidence.map((e, i) => <span className="quote" key={i}>“{e.quote}”<em className="ok">L{e.line} · verified</em></span>)}
                    <p className="small" style={{ margin: "6px 0" }}>{x.comment}</p>
                    <textarea aria-label={`Comment on ${r.label}`} placeholder="Comment for the learner (optional)" value={review.notes[x.id] ?? ""} maxLength={600} style={{ minHeight: 48 }} onChange={(e) => setReview({ ...review, notes: { ...review.notes, [x.id]: e.target.value } })} />
                  </div>
                );
              })}
              <label className="f" htmlFor="overall">Overall comment</label>
              <textarea id="overall" value={review.overall} maxLength={1500} onChange={(e) => setReview({ ...review, overall: e.target.value })} />
              <p className="small muted">Changes are kept for each session until you download the reviewed file.</p>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
