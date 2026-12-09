"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { Scenario } from "@/lib/types";
import { loadCurrent } from "@/lib/storage";

export function StartPanel({ scenario: s }: { scenario: Scenario }) {
  const router = useRouter();
  const [dials, setDials] = useState<Record<string, string>>(() => Object.fromEntries(s.dials.map((d) => [d.id, d.default])));
  const [agree, setAgree] = useState(false);
  const [resume, setResume] = useState(false);

  useEffect(() => {
    const cur = loadCurrent(s.id);
    if (cur && !cur.endedAt && cur.log.some((t) => t.who === "learner")) setResume(true);
  }, [s.id]);

  const start = (fresh: boolean) => {
    const q = new URLSearchParams(dials);
    if (fresh) q.set("new", "1");
    router.push(`/simulate/${s.id}?${q.toString()}`);
  };

  return (
    <aside className="card" style={{ position: "sticky", top: 80 }} aria-label="Start the simulation">
      <h2 style={{ fontSize: 20, margin: 0 }}>Set the context</h2>
      <p className="small muted" style={{ margin: 0 }}>Practise the same scenario in different contexts.</p>
      {s.dials.map((d) => (
        <div key={d.id}>
          <label className="f" htmlFor={`dial-${d.id}`}>{d.label}</label>
          <select id={`dial-${d.id}`} value={dials[d.id]} onChange={(e) => setDials({ ...dials, [d.id]: e.target.value })}>
            {d.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          {d.help ? <p className="small muted" style={{ margin: "4px 0 0" }}>{d.help}</p> : null}
        </div>
      ))}
      <label className="check">
        <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
        <span className="small">
          I understand this is a training simulation with fictional people. What I type or say is sent to an AI
          provider to generate replies and feedback, and is kept only in this browser. I will not enter real patient
          information.
        </span>
      </label>
      <button className="btn pri" disabled={!agree} onClick={() => start(true)}>Start simulation</button>
      {resume ? (
        <button className="btn" disabled={!agree} onClick={() => start(false)}>Resume unfinished session</button>
      ) : null}
      <p className="small muted" style={{ margin: 0 }}>About {s.minutes} minutes. Voice input works in Chrome and Edge.</p>
    </aside>
  );
}
