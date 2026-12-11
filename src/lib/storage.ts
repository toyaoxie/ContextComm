"use client";
import type { Assessment, SessionState, Turn } from "./types";

/** Everything is kept in this browser only; nothing is stored on the server. */

export interface Reflection {
  well: string;
  differently: string;
  phrase: string;
}

/** An educator's review of one session, added in the Educator workspace. */
export interface Review {
  reviewer: string;
  reviewedAt: number;
  /** Confirmed or changed score per rubric dimension. */
  scores: Record<string, number>;
  notes: Record<string, string>;
  overall: string;
}

export interface SavedSession {
  id: string;
  scenarioId: string;
  /** Learning task the session was scoped to, if any. */
  taskId?: string;
  /** Signed transcript state from the server. */
  state?: SessionState;
  revealedCount?: number;
  factCount?: number;
  reflection?: Reflection;
  review?: Review;
  dials: Record<string, string>;
  startedAt: number;
  endedAt?: number;
  phase: "brief" | "main";
  log: Turn[];
  met: string[];
  mainStartedAt?: number;
  assessment?: Assessment;
}

const KEY_CURRENT = (scenarioId: string) => `cc:current:${scenarioId}`;
const KEY_HISTORY = "cc:history:v1";
const KEY_CODE = "cc:access-code";

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or blocked: the session still works, it just is not saved */
  }
}

export const loadCurrent = (scenarioId: string) => read<SavedSession | null>(KEY_CURRENT(scenarioId), null);
export const saveCurrent = (s: SavedSession) => write(KEY_CURRENT(s.scenarioId), s);
export const clearCurrent = (scenarioId: string) => {
  try { localStorage.removeItem(KEY_CURRENT(scenarioId)); } catch { /* ignore */ }
};

export const loadHistory = () => read<SavedSession[]>(KEY_HISTORY, []);
export function addHistory(s: SavedSession) {
  const h = loadHistory().filter((x) => x.id !== s.id);
  h.push(s);
  write(KEY_HISTORY, h.slice(-200));
}
export function updateHistory(id: string, patch: Partial<SavedSession>) {
  const h = loadHistory();
  const i = h.findIndex((x) => x.id === id);
  if (i < 0) return false;
  h[i] = { ...h[i], ...patch };
  write(KEY_HISTORY, h);
  return true;
}

export function clearHistory() {
  try { localStorage.removeItem(KEY_HISTORY); } catch { /* ignore */ }
}

export const loadAccessCode = () => read<string>(KEY_CODE, "");
export const saveAccessCode = (c: string) => write(KEY_CODE, c);

export function newId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}
