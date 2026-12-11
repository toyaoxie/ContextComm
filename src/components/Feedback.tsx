"use client";
import { useState } from "react";
import type { Assessment, Scenario, Turn } from "@/lib/types";
import type { Reflection, Review } from "@/lib/storage";

const EMPTY: Reflection = { well: "", differently: "", phrase: "" };

export function Feedback({
  scenario: s,
  assessment: a,
  onAgain,
  reflection,
  onReflect,
  review,
}: {
  scenario: Scenario;
  assessment: Assessment;
  log: Turn[];
  onAgain?: () => void;
  reflection?: Reflection;
  onReflect?: (r: Reflection) => void;
  review?: Review;
}) {
  const supported = a.scores.filter((x) => x.supported !== false);
  const total = supported.reduce((n, x) => n + x.score, 0);
  const unsupported = a.scores.length - supported.length;
  const revealed = new Set(a.revealed ?? []);
  return (
    <section className="band" aria-label="Feedback">
      <div className="wrap">
        <h2>Feedback</h2>
        <div className="kpis" style={{ margin: "12px 0 18px" }}>
          <div><b>{total} / {supported.length * 4}</b><span>Total on {supported.length} evidence-supported dimension{supported.length === 1 ? "" : "s"}</span></div>
          <div><b>{a.scores.filter((x) => x.score >= 3 && x.supported !== false).length}</b><span>Dimensions at 3 or 4</span></div>
          {s.hiddenInfo.length && a.revealed ? <div><b>{revealed.size} / {s.hiddenInfo.length}</b><span>Hidden information uncovered</span></div> : null}
          {s.compliance?.length ? <div><b>{a.complianceFlags.length}</b><span>Compliance flags</span></div> : null}
        </div>
        <p className="small muted" style={{ margin: "0 0 12px" }}>
          {a.integrity === "verified"
            ? "Transcript integrity: verified. Every simulated line carries the server's signature."
            : "Transcript integrity: not signed (the server has no SESSION_SECRET configured)."}
          {unsupported ? ` ${unsupported} dimension${unsupported > 1 ? "s" : ""} scored above 1 without a verified quote ${unsupported > 1 ? "are" : "is"} excluded from the total.` : ""}
        </p>
        {review ? (
          <div className="notice" style={{ margin: "12px 0" }}>
            <b>Educator review by {review.reviewer || "an educator"}: </b>{review.overall || "Scores confirmed."}
          </div>
        ) : null}
        <p className="lead">{a.summary}</p>
        {a.strengths.length ? <p><b>Strengths: </b>{a.strengths.join("; ")}</p> : null}
        {a.next ? <div className="notice" style={{ margin: "12px 0" }}><b>Practise next: </b>{a.next}</div> : null}

        {s.hiddenInfo.length && a.revealed ? (
          <>
            <h3 style={{ marginTop: 22 }}>What there was to find out</h3>
            <p className="small muted">Information the {s.domain === "pharma" ? "clinician" : "patient or family"} would share only if you asked or responded in the right way.</p>
            <ul className="obj" style={{ maxWidth: "70ch" }}>
              {s.hiddenInfo.map((h) => (
                <li key={h.id} className={revealed.has(h.id) ? "on" : ""}>
                  <div>{h.label}<br /><span className="small">{revealed.has(h.id) ? "Uncovered" : `Not uncovered. ${h.reveal.replace(/^Reveal(ed)? /, "Disclosed ")}`}</span></div>
                </li>
              ))}
            </ul>
          </>
        ) : null}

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
            const r = s.rubric.find((d) => d.id === x.id);
            if (!r) return null;
            const changed = review && review.scores[x.id] !== undefined && review.scores[x.id] !== x.score;
            const shown = review?.scores[x.id] ?? x.score;
            return (
              <div className="sc" key={x.id}>
                <div className="hd">
                  <div><b>{r.label}</b><div className="zh small">{r.zh}</div></div>
                  <div style={{ textAlign: "right", fontSize: 13 }}>
                    <div className="bar" aria-label={`${shown} out of 4`}>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= shown ? "f" : ""} />)}</div>
                    {shown} / 4{changed ? <span className="muted"> (AI: {x.score})</span> : null}
                  </div>
                </div>
                {x.supported === false ? <p className="small" style={{ margin: "6px 0 0", color: "var(--bad)" }}>No verified quote supports this score, so it is not counted.</p> : null}
                <p className="small muted" style={{ margin: "6px 0 0" }}>Level {x.score}: {r.anchors[x.score - 1]}</p>
                {x.evidence.map((e, i) => (
                  <span className="quote" key={i}>
                    “{e.quote}”<em className="ok"><a href={`#L${e.line}`}>L{e.line} · verified</a></em>
                  </span>
                ))}
                {x.unverified?.length ? <p className="small muted" style={{ margin: "4px 0 0" }}>{x.unverified.length} quote{x.unverified.length > 1 ? "s" : ""} from the AI could not be found in your lines and {x.unverified.length > 1 ? "were" : "was"} discarded.</p> : null}
                <p className="small" style={{ margin: "6px 0 0" }}>{x.comment}</p>
                {x.tryInstead ? <div className="try"><b>Try: </b>{x.tryInstead}</div> : null}
                {review?.notes[x.id] ? <div className="try"><b>Educator: </b>{review.notes[x.id]}</div> : null}
              </div>
            );
          })}
        </div>
        <p className="small muted" style={{ marginTop: 16, maxWidth: "80ch" }}>
          AI scores are formative feedback for practice. They have not yet been calibrated against expert raters, and
          formal assessment should include educator review. Quote verification checks that each quote appears in your
          own lines; it does not prove that the quote justifies the score.
        </p>

        {onReflect ? <ReflectionForm initial={reflection} onSave={onReflect} /> : reflection ? <ReflectionView r={reflection} /> : null}

        <div className="row no-print" style={{ marginTop: 12 }}>
          {onAgain ? <button className="btn pri" onClick={onAgain}>Practise again</button> : null}
          <button className="btn" onClick={() => window.print()}>Print or save as PDF</button>
        </div>
      </div>
    </section>
  );
}

const QUESTIONS: [keyof Reflection, string][] = [
  ["well", "What went well, and why?"],
  ["differently", "What would you do differently next time?"],
  ["phrase", "Write one sentence you will use in your next attempt."],
];

function ReflectionForm({ initial, onSave }: { initial?: Reflection; onSave: (r: Reflection) => void }) {
  const [r, setR] = useState<Reflection>(initial ?? EMPTY);
  const [saved, setSaved] = useState(!!initial);
  return (
    <div className="card" style={{ marginTop: 24, maxWidth: "70ch" }}>
      <h3>Reflect before you practise again</h3>
      <p className="small muted" style={{ margin: 0 }}>Saved with this session in your browser, and included if you share it with an educator.</p>
      {QUESTIONS.map(([k, q]) => (
        <div key={k}>
          <label className="f" htmlFor={`rf-${k}`}>{q}</label>
          <textarea id={`rf-${k}`} value={r[k]} maxLength={1000} style={{ minHeight: 64 }} onChange={(e) => { setR({ ...r, [k]: e.target.value }); setSaved(false); }} />
        </div>
      ))}
      <div className="row">
        <button className="btn" disabled={saved || !Object.values(r).some((v) => v.trim())} onClick={() => { onSave(r); setSaved(true); }}>
          {saved ? "Reflection saved" : "Save reflection"}
        </button>
      </div>
    </div>
  );
}

export function ReflectionView({ r }: { r: Reflection }) {
  return (
    <div className="card" style={{ marginTop: 24, maxWidth: "70ch" }}>
      <h3>Learner reflection</h3>
      {QUESTIONS.map(([k, q]) => (r[k] ? <p key={k} className="small" style={{ margin: 0 }}><b>{q}</b><br />{r[k]}</p> : null))}
    </div>
  );
}
