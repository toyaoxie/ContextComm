"use client";
import type { Assessment, Scenario, Turn } from "@/lib/types";

export function Feedback({ scenario: s, assessment: a, onAgain }: { scenario: Scenario; assessment: Assessment; log: Turn[]; onAgain?: () => void }) {
  const total = a.scores.reduce((n, x) => n + x.score, 0);
  const max = a.scores.length * 4;
  const verified = a.scores.flatMap((x) => x.evidence).filter((e) => e.verified).length;
  const quotes = a.scores.flatMap((x) => x.evidence).length;
  return (
    <section className="band" aria-label="Feedback">
      <div className="wrap">
        <h2>Feedback</h2>
        <div className="kpis" style={{ margin: "12px 0 18px" }}>
          <div><b>{total} / {max}</b><span>Total across {a.scores.length} dimensions</span></div>
          <div><b>{a.scores.filter((x) => x.score >= 3).length}</b><span>Dimensions at 3 or 4</span></div>
          <div><b>{verified} / {quotes}</b><span>Quotes verified in your transcript</span></div>
          {s.compliance?.length ? <div><b>{a.complianceFlags.length}</b><span>Compliance flags</span></div> : null}
        </div>
        <p className="lead">{a.summary}</p>
        {a.strengths.length ? (
          <p><b>Strengths: </b>{a.strengths.join("; ")}</p>
        ) : null}
        {a.next ? <div className="notice" style={{ margin: "12px 0" }}><b>Practise next: </b>{a.next}</div> : null}

        {s.compliance?.length ? (
          <>
            <h3 style={{ marginTop: 22 }}>Compliance review</h3>
            {a.complianceFlags.length === 0 ? (
              <p className="muted">No compliance issues were flagged.</p>
            ) : (
              a.complianceFlags.map((f, i) => (
                <div key={i} className={`flag ${f.severity}`}>
                  <b>{f.severity === "high" ? "High" : f.severity === "medium" ? "Medium" : "Low"}:</b> {f.issue}
                  <span className="quote">“{f.quote}”<em className={f.verified ? "ok" : "no"}>{f.verified ? `L${f.line} · verified` : "quote not found in transcript"}</em></span>
                </div>
              ))
            )}
          </>
        ) : null}

        <div className="scores">
          {a.scores.map((x) => {
            const r = s.rubric.find((d) => d.id === x.id)!;
            return (
              <div className="sc" key={x.id}>
                <div className="hd">
                  <div><b>{r.label}</b><div className="zh small">{r.zh}</div></div>
                  <div style={{ textAlign: "right", fontSize: 13 }}>
                    <div className="bar" aria-label={`${x.score} out of 4`}>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= x.score ? "f" : ""} />)}</div>
                    {x.score} / 4
                  </div>
                </div>
                <p className="small muted" style={{ margin: "6px 0 0" }}>Level {x.score}: {r.anchors[x.score - 1]}</p>
                {x.evidence.map((e, i) => (
                  <span className="quote" key={i}>
                    “{e.quote}”
                    <em className={e.verified ? "ok" : "no"}>{e.verified ? <a href={`#L${e.line}`}>L{e.line} · verified</a> : "quote not found in transcript"}</em>
                  </span>
                ))}
                <p className="small" style={{ margin: "6px 0 0" }}>{x.comment}</p>
                {x.tryInstead ? <div className="try"><b>Try: </b>{x.tryInstead}</div> : null}
              </div>
            );
          })}
        </div>
        <p className="small muted" style={{ marginTop: 16, maxWidth: "80ch" }}>
          AI scores are for practice. They have not yet been calibrated against expert raters, and formal assessment
          should include human review. Quote verification only checks that each quoted phrase appears in your own lines.
        </p>
        <div className="row no-print" style={{ marginTop: 12 }}>
          {onAgain ? <button className="btn pri" onClick={onAgain}>Practise again</button> : null}
          <button className="btn" onClick={() => window.print()}>Print or save as PDF</button>
        </div>
      </div>
    </section>
  );
}
