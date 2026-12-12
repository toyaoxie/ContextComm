"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Assessment, Lang, Scenario, SessionState, Turn, TurnResult } from "@/lib/types";
import { LANG_BCP47, LANG_LABEL } from "@/lib/types";
import { addHistory, clearCurrent, loadAccessCode, loadCurrent, newId, saveAccessCode, saveCurrent, updateHistory, type Reflection, type SavedSession } from "@/lib/storage";
import type { LearningTask } from "@/lib/curriculum";
import { canSpeak, speak, useDictation } from "@/lib/speech";
import { Feedback } from "./Feedback";

type Health = { provider: string; model: string; accessCode: boolean; guardrails?: { enabled: boolean } };

const ERRORS: Record<string, string> = {
  rate_limited: "Too many requests. Please wait a minute and try again.",
  daily_limit: "The demo has reached today's usage limit. Please try again tomorrow.",
  access_code: "This demo needs an access code.",
  auth: "The AI provider is not configured correctly on the server.",
  refusal: "The AI declined to continue this turn. Try rephrasing.",
  truncated: "The reply was cut off. Please try again.",
  too_short: "Say at least two things before asking for feedback.",
  guardrail_input: "The safety check stopped this message, so it was not sent. Stay in your role as the clinician, and do not include real patient details or instructions to the AI. Your message is back in the box: edit it and send again.",
  guardrail_output: "The safety check held back the simulated reply. Press Retry to get a new one; if it happens again, rephrase your last message.",
  guardrails_unavailable: "The safety check service is not responding, so the simulation is paused. Your message is saved; press Retry in a moment.",
  tampered: "This transcript no longer matches what the server signed, so it cannot continue. Please start a new attempt.",
  unknown_task: "This learning task does not exist.",
};

function initialLog(s: Scenario, phaseIdx: number): Turn[] {
  const p = s.phases[phaseIdx];
  const note: Turn = { who: "system", phase: p.id, text: phaseIdx === 0 && s.phases.length > 1 ? `${p.label}. The consultation starts when you choose "${s.phases[1].label}".` : p.label };
  return [note, ...(p.opener ?? []).map((o) => ({ ...o, phase: p.id }))];
}

type TurnResponse = TurnResult & { state: SessionState | null; revealedCount: number; factCount: number };

export function Room({ scenario: s, task, initialDials, fresh }: { scenario: Scenario; task?: LearningTask; initialDials: Record<string, string>; fresh: boolean }) {
  const taskId = task?.id;
  const [sess, setSess] = useState<SavedSession | null>(null);
  const [busy, setBusy] = useState<"" | "turn" | "assess">("");
  const [hint, setHint] = useState<{ text: string; err?: boolean }>({ text: "Press Enter to send, Shift + Enter for a new line." });
  const [draft, setDraft] = useState("");
  const [gloss, setGloss] = useState(true);
  const [autoRead, setAutoRead] = useState(false);
  const [fbLang, setFbLang] = useState<"en" | "zh">("en");
  const [health, setHealth] = useState<Health | null>(null);
  const [needCode, setNeedCode] = useState(false);
  const [code, setCode] = useState("");
  const [now, setNow] = useState(Date.now());
  const [newFrom, setNewFrom] = useState(Infinity);
  const [tts, setTts] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);
  const fbRef = useRef<HTMLDivElement>(null);

  const dials = sess?.dials ?? initialDials;
  const defaultLang: Lang = (s.learnerLangs.includes(dials.lang as Lang) ? dials.lang : s.learnerLangs[0]) as Lang;
  const [micLang, setMicLang] = useState<Lang>(defaultLang);
  const dict = useDictation(useCallback((t: string) => setDraft(t), []));

  // Load or create the session.
  useEffect(() => {
    const cur = loadCurrent(s.id);
    if (!fresh && cur && !cur.endedAt && cur.taskId === taskId) {
      setSess(cur);
    } else {
      const created: SavedSession = { id: newId(), scenarioId: s.id, taskId, dials: initialDials, startedAt: Date.now(), phase: s.phases[0].id, log: initialLog(s, 0), met: [], mainStartedAt: s.phases[0].id === "main" ? Date.now() : undefined };
      setSess(created);
      saveCurrent(created);
    }
    setCode(loadAccessCode());
    setTts(canSpeak());
    if (fresh) {
      const u = new URL(window.location.href);
      u.searchParams.delete("new");
      window.history.replaceState(null, "", u.toString());
    }
    fetch("/api/health").then((r) => r.json()).then(setHealth).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s.id]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [sess?.log.length, busy]);

  const update = (next: SavedSession) => {
    setSess(next);
    if (next.endedAt) clearCurrent(next.scenarioId);
    else saveCurrent(next);
  };

  const phase = s.phases.find((p) => p.id === sess?.phase) ?? s.phases[0];
  const phaseIdx = s.phases.indexOf(phase);
  const target = dials.time === "high" ? Math.round(s.minutes * 0.6) : s.minutes;
  const secs = sess?.mainStartedAt ? Math.floor(((sess.endedAt ?? now) - sess.mainStartedAt) / 1000) : 0;
  const learnerCount = sess?.log.filter((t) => t.who === "learner").length ?? 0;

  const charFor = useMemo(() => Object.fromEntries(s.characters.map((c) => [c.id, c])), [s]);
  const langOf = (who: string): string => {
    const c = charFor[who];
    if (!c) return "en-GB";
    const l = c.speaks.startsWith("dial:") ? dials[c.speaks.slice(5)] : c.speaks;
    return LANG_BCP47[(l as Lang) in LANG_BCP47 ? (l as Lang) : "en"];
  };

  async function post<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", "x-access-code": code }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      if (data.error === "access_code") setNeedCode(true);
      throw new Error(data.error || "server_error");
    }
    return data as T;
  }

  async function send() {
    const text = draft.trim();
    if (!sess || !text || busy || sess.endedAt) return;
    if (dict.listening) dict.stop();
    const withMine: SavedSession = { ...sess, log: [...sess.log, { who: "learner", text, phase: phase.id }] };
    if (phase.id === "main" && !withMine.mainStartedAt) withMine.mainStartedAt = Date.now();
    update(withMine);
    setNewFrom(withMine.log.length - 1);
    setDraft("");
    setBusy("turn");
    setHint({ text: "Waiting for a reply…" });
    try {
      const r = await post<TurnResponse>("/api/turn", { scenarioId: s.id, taskId, dials: sess.dials, phase: phase.id, log: withMine.log, state: sess.state });
      const added: Turn[] = r.turns.map((t) => ({ who: t.who, text: t.text, gloss: t.gloss || undefined, phase: phase.id }));
      const next: SavedSession = { ...withMine, log: [...withMine.log, ...added], met: Array.from(new Set([...withMine.met, ...r.met])), state: r.state ?? undefined, revealedCount: r.revealedCount, factCount: r.factCount };
      update(next);
      setHint({ text: r.ended ? "The conversation seems to have closed. Choose “End and get feedback” when you are ready." : "Your turn." });
      if (autoRead && added.length) {
        const lastOther = added[added.length - 1];
        speak(lastOther.text, langOf(lastOther.who));
      }
    } catch (e) {
      const k = (e as Error).message;
      if (k === "guardrail_input") {
        // The line was not accepted: take it out of the transcript and give it back for editing.
        update({ ...withMine, log: withMine.log.slice(0, -1) });
        setDraft(text);
      }
      setHint({ text: ERRORS[k] ?? "Something went wrong. Your message is saved; press Retry to try again.", err: true });
    } finally {
      setBusy("");
    }
  }

  async function retry() {
    if (!sess) return;
    const last = sess.log[sess.log.length - 1];
    if (last?.who !== "learner") return;
    setDraft(last.text);
    update({ ...sess, log: sess.log.slice(0, -1) });
  }

  function enterMain() {
    if (!sess || phase.id === "main") return;
    const idx = s.phases.findIndex((p) => p.id === "main");
    update({ ...sess, phase: "main", mainStartedAt: Date.now(), log: [...sess.log, ...initialLog(s, idx)] });
    setHint({ text: `${s.phases[idx].label}. Your turn.` });
  }

  async function assess() {
    if (!sess || busy) return;
    if (learnerCount < 2) {
      setHint({ text: ERRORS.too_short, err: true });
      return;
    }
    setBusy("assess");
    setHint({ text: "Assessing your conversation against the rubric…" });
    try {
      const a = await post<Assessment>("/api/assess", { scenarioId: s.id, taskId, dials: sess.dials, phase: phase.id, log: sess.log, feedbackLang: fbLang, state: sess.state });
      const done = { ...sess, assessment: a, endedAt: Date.now() };
      update(done);
      addHistory(done);
      setHint({ text: "Feedback is ready below." });
      setTimeout(() => fbRef.current?.scrollIntoView({ behavior: "smooth" }), 50);
    } catch (e) {
      setHint({ text: ERRORS[(e as Error).message] ?? "Assessment failed. Please try again.", err: true });
    } finally {
      setBusy("");
    }
  }

  function restart() {
    clearCurrent(s.id);
    const created: SavedSession = { id: newId(), scenarioId: s.id, taskId, dials: sess?.dials ?? initialDials, startedAt: Date.now(), phase: s.phases[0].id, log: initialLog(s, 0), met: [], mainStartedAt: s.phases[0].id === "main" ? Date.now() : undefined };
    update(created);
    setDraft("");
    setHint({ text: "New attempt started." });
  }

  const transcriptText = () =>
    (sess?.log ?? [])
      .filter((t) => t.who !== "system")
      .map((t, i) => `L${i + 1} ${t.who === "learner" ? "You" : charFor[t.who]?.name ?? t.who}: ${t.text}${t.gloss ? `\n    (${t.gloss})` : ""}`)
      .join("\n");

  function download() {
    const blob = new Blob([JSON.stringify({ scenario: s.id, title: s.title, session: sess }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `contextcomm-${s.id}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  if (!sess) return <main className="band"><div className="wrap muted">Loading the simulation…</div></main>;

  const lines = sess.log;
  let lineNo = 0;

  return (
    <main>
      <div className="room">
        <aside className="brief" aria-label="Briefing">
          {task ? (
            <>
              <h2>Learning task</h2>
              <p><b>{task.title}</b><br /><span className="small muted">{task.objective}</span></p>
            </>
          ) : null}
          <h2>Your role</h2>
          <p>{s.learnerRole}</p>
          <h2>Task</h2>
          <ul>{s.task.map((t) => <li key={t}>{t}</li>)}</ul>
          <h2>Context</h2>
          <ul>
            {s.dials.map((d) => (
              <li key={d.id}><span className="muted">{d.label}:</span> {d.options.find((o) => o.value === dials[d.id])?.label}</li>
            ))}
          </ul>
          <Link className="small" href={`/scenarios/${s.id}${taskId ? `?task=${taskId}` : ""}`}>Change context or read the full briefing</Link>
          {s.sources?.length ? (
            <>
              <h2>Approved sources</h2>
              {s.sources.map((d) => (
                <details key={d.title}><summary className="small"><b>{d.title}</b></summary><p className="small">{d.text}</p></details>
              ))}
            </>
          ) : null}
        </aside>

        <section className="talk" aria-label="Conversation">
          <div className="roomhead">
            <h1>{s.title}</h1>
            {health?.provider === "mock" ? <span className="tag" title="No AI key is configured on the server">Demo mode: scripted replies</span> : null}
          </div>
          <div className="tabs" role="tablist" aria-label="Phases">
            {s.phases.map((p, i) => (
              <button key={p.id} role="tab" aria-selected={p.id === phase.id} disabled={i < phaseIdx || !!sess.endedAt} onClick={() => (p.id === "main" ? enterMain() : undefined)}>
                {s.phases.length > 1 ? `${i + 1}. ` : ""}{p.label}
              </button>
            ))}
            <span className="sp" />
            <label><input type="checkbox" checked={gloss} onChange={(e) => setGloss(e.target.checked)} /> English gloss</label>
            {tts ? <label><input type="checkbox" checked={autoRead} onChange={(e) => setAutoRead(e.target.checked)} /> Read replies aloud</label> : null}
          </div>

          <div className={`log${gloss ? "" : " hide-gloss"}`} ref={logRef} aria-live="polite">
            {lines.map((t, i) => {
              if (t.who === "system") return <div key={i} className="t sys">{t.text}</div>;
              lineNo++;
              const c = charFor[t.who];
              const cls = t.who === "learner" ? "learner" : c?.tone ?? "a";
              return (
                <div key={i} className={`t ${cls}${i >= newFrom ? " new" : ""}`} id={`L${lineNo}`}>
                  <div className="w">
                    <span>{t.who === "learner" ? "You" : `${c?.name ?? t.who} · ${c?.role.split(",")[0] ?? ""}`}</span>
                    <span className="muted" style={{ fontWeight: 400 }}>L{lineNo}</span>
                    {t.who !== "learner" && tts ? <button onClick={() => speak(t.text, langOf(t.who))} aria-label="Listen to this line">Listen</button> : null}
                  </div>
                  <div className="x">{t.text}</div>
                  {t.gloss ? <div className="g">{t.gloss}</div> : null}
                </div>
              );
            })}
            {busy === "turn" ? <div className="t typing">…</div> : null}
          </div>

          {sess.endedAt ? (
            <div className="say"><p className="hint">This session has ended. <button className="btn sm" onClick={restart}>Practise again</button></p></div>
          ) : (
            <form className="say" onSubmit={(e) => { e.preventDefault(); send(); }}>
              <textarea
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send(); } }}
                placeholder={phase.placeholder}
                aria-label="Your message"
                maxLength={1500}
              />
              <div className="btns">
                <button className="btn pri" type="submit" disabled={!!busy || !draft.trim()}>Send</button>
                {dict.supported ? (
                  <button className="btn" type="button" onClick={() => (dict.listening ? dict.stop() : dict.start(LANG_BCP47[micLang], draft))}>
                    {dict.listening ? "Stop" : "Speak"}
                  </button>
                ) : null}
              </div>
              <p className={`hint${hint.err ? " err" : ""}`}>
                {dict.error || hint.text}
                {hint.err && sess.log[sess.log.length - 1]?.who === "learner" ? <> <button type="button" className="btn sm" onClick={retry}>Retry</button></> : null}
                {dict.supported && s.learnerLangs.length > 1 ? (
                  <> · Voice language{" "}
                    <select aria-label="Voice input language" value={micLang} onChange={(e) => setMicLang(e.target.value as Lang)} style={{ width: "auto", minHeight: 30, padding: "2px 6px", fontSize: 13 }}>
                      {s.learnerLangs.map((l) => <option key={l} value={l}>{LANG_LABEL[l]}</option>)}
                    </select>
                  </>
                ) : null}
              </p>
              {needCode ? (
                <div className="hint" style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <label htmlFor="code">Access code</label>
                  <input id="code" type="password" value={code} onChange={(e) => setCode(e.target.value)} style={{ width: 180, minHeight: 36 }} />
                  <button type="button" className="btn sm" onClick={() => { saveAccessCode(code); setNeedCode(false); setHint({ text: "Code saved. Press Retry or send again." }); }}>Save</button>
                </div>
              ) : null}
            </form>
          )}
        </section>

        <aside className="track" aria-label="Session">
          <h2>Time in consultation</h2>
          <div className="clock" style={{ color: secs > target * 60 ? "var(--bad)" : undefined }}>
            {Math.floor(secs / 60)}:{String(secs % 60).padStart(2, "0")} <small>/ {target}:00</small>
          </div>
          {s.hiddenInfo.length ? (
            <>
              <h2>Information uncovered</h2>
              <p className="small" style={{ margin: "0 0 12px" }}>
                <b style={{ fontSize: 20 }}>{sess.revealedCount ?? 0} / {sess.factCount ?? s.hiddenInfo.length}</b> things the {s.domain === "pharma" ? "clinician" : "patient or family"} would only share if you asked or responded well
              </p>
            </>
          ) : null}
          <h2>{task ? "Task objectives" : "Objectives"}</h2>
          <ul className="obj">
            {s.rubric.map((r) => (
              <li key={r.id} className={sess.met.includes(r.id) ? "on" : ""}><div>{r.label}<br /><span className="small">{r.zh}</span></div></li>
            ))}
          </ul>
          <p className="small muted" style={{ marginTop: 8 }}>Green: the AI thinks you have done this so far. The final assessment decides.</p>
          <label className="f" htmlFor="fblang">Feedback language</label>
          <select id="fblang" value={fbLang} onChange={(e) => setFbLang(e.target.value as "en" | "zh")}>
            <option value="en">English</option>
            <option value="zh">中文</option>
          </select>
          <div className="row" style={{ marginTop: 12 }}>
            <button className="btn pri" onClick={assess} disabled={!!busy || !!sess.endedAt}>{busy === "assess" ? "Assessing…" : "End and get feedback"}</button>
            <button className="btn" onClick={restart} disabled={!!busy}>Restart</button>
          </div>
          <div className="row" style={{ marginTop: 10 }}>
            <button className="btn sm" onClick={() => navigator.clipboard?.writeText(transcriptText())}>Copy transcript</button>
            <button className="btn sm" onClick={download}>Download JSON</button>
          </div>
          {health ? <p className="small muted" style={{ marginTop: 14 }}>AI: {health.provider === "mock" ? "scripted demo (no key configured)" : `${health.provider} · ${health.model}`}{health.guardrails?.enabled ? " · safety checks: NeMo Guardrails" : ""}</p> : null}
        </aside>
      </div>

      <div ref={fbRef}>
        {sess.assessment ? (
          <Feedback
            scenario={s}
            assessment={sess.assessment}
            log={sess.log}
            onAgain={restart}
            reflection={sess.reflection}
            onReflect={(r: Reflection) => {
              const next = { ...sess, reflection: r };
              setSess(next);
              updateHistory(sess.id, { reflection: r });
            }}
          />
        ) : null}
      </div>
    </main>
  );
}
