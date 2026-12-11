"use client";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { Scenario } from "@/lib/types";
import { loadCurrent } from "@/lib/storage";
import { tasksFor } from "@/lib/curriculum";

export function StartPanel({ scenario: s }: { scenario: Scenario }) {
  const router = useRouter();
  const [dials, setDials] = useState<Record<string, string>>(() => Object.fromEntries(s.dials.map((d) => [d.id, d.default])));
  const [agree, setAgree] = useState(false);
  const [resume, setResume] = useState(false);
  const tasks = tasksFor(s.id);
  const params = useSearchParams();
  const fromUrl = params.get("task") ?? "";
  const [task, setTask] = useState(tasks.some((x) => x.id === fromUrl) ? fromUrl : "");

  useEffect(() => {
    if (tasks.some((x) => x.id === fromUrl)) setTask(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromUrl]);

  useEffect(() => {
    const cur = loadCurrent(s.id);
    setResume(!!(cur && !cur.endedAt && cur.log.some((t) => t.who === "learner") && (cur.taskId ?? "") === task));
  }, [s.id, task]);

  const start = (fresh: boolean) => {
    const q = new URLSearchParams(dials);
    if (task) q.set("task", task);
    if (fresh) q.set("new", "1");
    router.push(`/simulate/${s.id}?${q.toString()}`);
  };

  return (
    <aside className="card" style={{ position: "sticky", top: 80 }} aria-label="Start the simulation">
      <h2 style={{ fontSize: 20, margin: 0 }}>Set the context</h2>
      <p className="small muted" style={{ margin: 0 }}>Practise the same scenario in different contexts.</p>
      {tasks.length ? (
        <div>
          <label className="f" htmlFor="task">Learning task</label>
          <select id="task" value={task} onChange={(e) => setTask(e.target.value)}>
            <option value="">Full scenario (all {s.rubric.length} dimensions)</option>
            {tasks.map((t) => <option key={t.id} value={t.id}>{t.title} ({t.focus.length} dimension{t.focus.length > 1 ? "s" : ""})</option>)}
          </select>
          <p className="small muted" style={{ margin: "4px 0 0" }}>{tasks.find((t) => t.id === task)?.objective ?? "The whole consultation, assessed on every dimension."}</p>
        </div>
      ) : null}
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
