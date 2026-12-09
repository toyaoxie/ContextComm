"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SCENARIOS } from "@/lib/scenarios";
import { clearHistory, loadHistory, type SavedSession } from "@/lib/storage";

export default function ProgressPage() {
  const [hist, setHist] = useState<SavedSession[] | null>(null);
  const [confirm, setConfirm] = useState(false);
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
          const avg = (id: string) => mine.reduce((n, h) => n + (h.assessment!.scores.find((x) => x.id === id)?.score ?? 0), 0) / mine.length;
          const latest = mine[mine.length - 1].assessment!;
          return (
            <section key={s.id} style={{ marginTop: 36 }}>
              <h2>{s.title}</h2>
              <p className="muted small">{mine.length} attempt{mine.length > 1 ? "s" : ""} · <Link href={`/scenarios/${s.id}`}>Practise again</Link></p>
              <div style={{ display: "grid", gap: 24, gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 24em), 1fr))", marginTop: 12 }}>
                <div>
                  <h3>Latest attempt vs your average</h3>
                  {s.rubric.map((r) => {
                    const v = latest.scores.find((x) => x.id === r.id)?.score ?? 0;
                    return (
                      <div className="hbar" key={r.id} title={`Average ${avg(r.id).toFixed(1)}`}>
                        <span>{r.label}</span>
                        <span className="track"><span className="fill" style={{ display: "block", width: `${(v / 4) * 100}%` }} /></span>
                        <span className="v">{v} <span className="muted">({avg(r.id).toFixed(1)})</span></span>
                      </div>
                    );
                  })}
                  <p className="small muted">Bars: latest score out of 4. In brackets: average of all attempts.</p>
                </div>
                <div className="scroll">
                  <table>
                    <thead><tr><th>Date</th><th>Context</th><th style={{ textAlign: "right" }}>Total</th></tr></thead>
                    <tbody>
                      {mine.slice().reverse().map((h) => {
                        const tot = h.assessment!.scores.reduce((n, x) => n + x.score, 0);
                        return (
                          <tr key={h.id}>
                            <td style={{ whiteSpace: "nowrap" }}>{fmt(h.startedAt)}</td>
                            <td className="small">{s.dials.map((d) => d.options.find((o) => o.value === h.dials[d.id])?.label).filter(Boolean).join(" · ")}</td>
                            <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>{tot} / {h.assessment!.scores.length * 4}</td>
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

        {hist.length ? (
          <div className="row" style={{ marginTop: 36 }}>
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
