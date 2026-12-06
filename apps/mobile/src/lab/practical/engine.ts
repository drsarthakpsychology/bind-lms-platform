/**
 * The trial runner for Lab practicals, the website's src/lib/lab/trials.ts
 * runStep. Pure: the screen feeds it events with times it read from
 * performance.now(). The clock for a trial starts only when the screen says
 * the stimulus is drawn ("shown"); a press before that is never timed. The
 * server works the summary out again from the rows.
 */
import type { Planned, TrialRow } from "./types";

export type Phase = "idle" | "wait" | "stim" | "gap" | "done";
export type RunState = { at: number; phase: Phase; shownAt: number | null; rows: TrialRow[]; falseStarts: number; via: Record<string, number>; last: boolean | null };
export type RunEvent =
  | { type: "begin" }
  | { type: "present" }
  | { type: "shown"; t: number }
  | { type: "answer"; pad: string; t: number; via?: string }
  | { type: "timeout" }
  | { type: "reset" }
  | { type: "next" };

export const RUN_START: RunState = { at: 0, phase: "idle", shownAt: null, rows: [], falseStarts: 0, via: {}, last: null };

const stimLabel = (p: Planned): string => {
  const s = p.stim;
  switch (s.t) {
    case "word":
      return `${s.text}/${s.inkName}`;
    case "shape":
      return `${s.text}/${s.shape}`;
    case "lamp":
      return `${s.lit + 1}of${s.of}`;
    case "rings":
      return s.target >= 0 ? "target" : "none";
    default:
      return "";
  }
};

/** One step of a choice or detect run. Never mutates; returns the same state when the event does not apply. */
export function runStep(state: RunState, plan: readonly Planned[], ev: RunEvent): RunState {
  const trial = plan[state.at];
  switch (ev.type) {
    case "begin":
      return state.phase === "idle" && plan.length ? { ...state, phase: "wait" } : state;
    case "present":
      return state.phase === "wait" ? { ...state, phase: "stim", shownAt: null } : state;
    case "shown":
      return state.phase === "stim" && state.shownAt === null ? { ...state, shownAt: ev.t } : state;
    case "answer": {
      if (state.phase === "wait") return { ...state, falseStarts: state.falseStarts + 1 };
      if (state.phase !== "stim" || state.shownAt === null || !trial) return state;
      if (!trial.pads.includes(ev.pad)) return state;
      const ok = ev.pad === trial.answer;
      const row: TrialRow = { c: trial.c, b: trial.b, rt: Math.max(0, Math.round(ev.t - state.shownAt)), ok, s: stimLabel(trial), r: ev.pad };
      if (trial.p) row.p = true;
      const via = ev.via ? { ...state.via, [ev.via]: (state.via[ev.via] ?? 0) + 1 } : state.via;
      return { ...state, phase: "gap", rows: [...state.rows, row], via, last: ok };
    }
    case "timeout": {
      if (state.phase !== "stim" || state.shownAt === null || !trial) return state;
      const row: TrialRow = { c: trial.c, b: trial.b, ok: false, miss: true, s: stimLabel(trial) };
      if (trial.p) row.p = true;
      return { ...state, phase: "gap", rows: [...state.rows, row], last: false };
    }
    case "reset":
      return state.phase === "stim" || state.phase === "wait" ? { ...state, phase: "wait", shownAt: null } : state;
    case "next": {
      if (state.phase !== "gap") return state;
      const at = state.at + 1;
      return at >= plan.length ? { ...state, at, phase: "done", shownAt: null } : { ...state, at, phase: "wait", shownAt: null };
    }
  }
}

/** A stop between parts of the run: before a new block of lamps, and when practice ends. */
export function pauseBefore(plan: readonly Planned[], i: number): { title: string; body: string; go: string } | null {
  const t = plan[i];
  if (!t) return null;
  const prev = plan[i - 1];
  const lamps = t.stim.t === "lamp" ? t.stim.of : 0;
  if (lamps && (!prev || prev.b !== t.b)) return { title: lamps === 1 ? "One lamp" : `${lamps} lamps`, body: lamps === 1 ? "Press the lamp the moment it lights. A few practice presses come first." : "Press the lamp that lights, as fast as you can. A few practice presses come first.", go: "Start this block" };
  if (prev && prev.p && !t.p) return { title: "Practice over", body: "The next trials count. Fast, but right.", go: "Go on" };
  return null;
}

/** A run id the server accepts (a version 4 UUID), made on the phone so saving twice never makes two runs. */
export function newRunId(rand: () => number = Math.random): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (ch) => {
    const r = Math.floor(rand() * 16);
    return (ch === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/** One digit per list position: "1010110011". */
export const positionsToText = (hit: readonly boolean[]): string => hit.map((h) => (h ? "1" : "0")).join("");

/** Leaving out practice rows first, the run stays small (the server caps it again). */
export function capRows(rows: readonly TrialRow[]): TrialRow[] {
  return rows.slice(0, 400);
}
