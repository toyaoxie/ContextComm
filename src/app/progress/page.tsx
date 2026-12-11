"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SCENARIOS } from "@/lib/scenarios";
import { clearHistory, loadHistory, updateHistory, type SavedSession } from "@/lib/storage";
import { getTask } from "@/lib/curriculum";

export default function ProgressPage() {
  const [hist, setHist] = useState<SavedSession[] | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [msg, setMsg] = useState("");

  async function importReviewed(file: File) {
    try {
      const data = JSON.parse(await file.text());
      const list: SavedSession[] = Array.isArray(data) ? data : data?.session ? [data.session] : [];
      let n = 0;
      for (const x of list) if (x?.review && updateHistory(x.id, { review: x.review })) n++;
      setHist(loadHistory().filter((h) => h.assessment));
      setMsg(n ? `Added educator reviews to ${n} session${n > 1 ? "s" : ""}.` : "No reviews in this file match sessions saved in this browser.");
    } catch {
      setMsg("This file is not a ContextComm reviewed-session file.");
    }
  }
  useEffect(() => setHist(loadHistory().filter((h) => h.assessment)), []);

  if (hist === null) return <main className="band"><div className="wrap muted">Loading…</div></main>;

  const fmt = (t: number) => new Date(t).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });

  return (
    <main className="band">
      <div className="wrap">
        <h1>My progress</h1>
        <p className="lead muted" style={{ marginTop: 12 }}>
          Your completed sessions, stored only in this browser. Compare attempts to see which dimensions are improving.
        </p>
        {hist.length === 0 ? (
          <div className="notice" style={{ marginTop: 20 }}>
            No completed sessions yet. <Link href="/scenarios">Choose a scenario</Link> and finish it with “End and get feedback”.
          </div>
        ) : null}

        {SCENARIOS.map((s) => {
          const mine = hist.filter((h) => h.scenarioId === s.id).sort((a, b) => a.startedAt - b.startedAt);
          if (!mine.length) return null;
          const scoreOf = (h: SavedSession, id: string) => h.review?.scores[id] ?? h.assessment!.scores.find((x) => x.id === id && x.supported !== false)?.score;
          const avg = (id: string) => {
            const v = mine.map((h) => scoreOf(h, id)).filter((x): x is number => x !== undefined);
            return v.length ? v.reduce((a, b) => a + b, 0) / v.length : NaN;
          };
          return (
            <section key={s.id} style={{ marginTop: 36 }}>
              <h2>{s.title}</h2>
              <p className="muted small">{mine.length} attempt{mine.length > 1 ? "s" : ""} · <Link href={`/scenarios/${s.id}`}>Practise again</Link></p>
              <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 24em), 1fr))", marginTop: 12 }}>
                <div>
                  <h3>Latest attempt vs your average</h3>
                  {s.rubric.map((r) => {
                    const v = scoreOf(mine[mine.length - 1], r.id) ?? 0;
                    return (
                      <div className="hbar" key={r.id} title={Number.isNaN(avg(r.id)) ? "Not yet assessed" : `Average ${avg(r.id).toFixed(1)}`}>
                        <span>{r.label}</span>
                        <span className="track"><span className="fill" style={{ display: "block", width: `${(v / 4) * 100}%` }} /></span>
                        <span className="v">{v || "–"} <span className="muted">({Number.isNaN(avg(r.id)) ? "–" : avg(r.id).toFixed(1)})</span></span>
                      </div>
                    );
                  })}
                  <p className="small muted">Bars: latest score out of 4 (educator-confirmed where reviewed). In brackets: average of attempts that assessed that dimension. Learning tasks assess only some dimensions.</p>
                </div>
                <div className="scroll">
                  <table>
                    <thead><tr><th>Date</th><th>Task and context</th><th style={{ textAlign: "right" }}>Score</th></tr></thead>
                    <tbody>
                      {mine.slice().reverse().map((h) => {
                        const ids = h.assessment!.scores.map((x) => x.id).filter((id) => scoreOf(h, id) !== undefined);
                        const tot = ids.reduce((n, id) => n + (scoreOf(h, id) ?? 0), 0);
                        return (
                          <tr key={h.id}>
                            <td style={{ whiteSpace: "nowrap" }}>{fmt(h.startedAt)}</td>
                            <td className="small"><b>{getTask(h.taskId)?.title ?? "Full scenario"}</b>{h.review ? " · reviewed" : ""}<br />{s.dials.map((d) => d.options.find((o) => o.value === h.dials[d.id])?.label).filter(Boolean).join(" · ")}</td>
                            <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{tot} / {ids.length * 4}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          );
        })}

        <div style={{ marginTop: 36 }}>
          <label className="f" htmlFor="imp">Import an educator-reviewed file</label>
          <input id="imp" type="file" accept="application/json,.json" onChange={(e) => e.target.files?.[0] && importReviewed(e.target.files[0])} />
          {msg ? <p className="hint" role="status">{msg}</p> : null}
        </div>
        {hist.length ? (
          <div className="row" style={{ marginTop: 24 }}>
            <button
              className="btn sm"
              onClick={() => {
                const blob = new Blob([JSON.stringify(hist, null, 2)], { type: "application/json" });
                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "contextcomm-history.json";
                a.click();
              }}
            >
              Export all sessions
            </button>
            {confirm ? (
              <>
                <span className="small">Delete all saved sessions from this browser?</span>
                <button className="btn sm" onClick={() => { clearHistory(); setHist([]); setConfirm(false); }}>Yes, delete</button>
                <button className="btn sm" onClick={() => setConfirm(false)}>Cancel</button>
              </>
            ) : (
              <button className="btn sm" onClick={() => setConfirm(true)}>Delete my data</button>
            )}
          </div>
        ) : null}
      </div>
    </main>
  );
}
