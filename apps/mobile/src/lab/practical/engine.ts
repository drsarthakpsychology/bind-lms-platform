/**
 * The trial runner for Lab practicals, the website's src/lib/lab/trials.ts
 * runStep. Pure: the screen feeds it events with times it read from
 * performance.now(). The clock for a trial starts only when the screen says
 * the stimulus is drawn ("shown"); a press before that is never timed. The
 * server works the summary out again from the rows.
 */
import { digitSequence, shuffle, spanCorrect, spanShouldStop } from "../scoring";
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

/* ------------------------------------------------------------------ */
/* Digit span and change detection (the website's                      */
/* src/lib/lab/practicals/digit.ts and change.ts, kept the same)        */
/* ------------------------------------------------------------------ */

/** One finished digit span try. Only the digits typed count, in order; at most 12 are kept. */
export function spanRow(t: Planned, typed: string): TrialRow {
  const shown = t.stim.t === "digits" ? t.stim.digits : [];
  const row: TrialRow = { c: t.c, b: t.b, ok: spanCorrect(shown, typed, t.c === "backward"), s: shown.join(""), r: typed.replace(/\D/g, "").slice(0, 12) };
  if (t.p) row.p = true;
  return row;
}

/**
 * Which try comes next after the try at `at` (rows include it). Both tries at one
 * length wrong: that part stops and the next part starts. plan.length when the run is over.
 */
export function spanNext(plan: readonly Planned[], rows: readonly TrialRow[], at: number): number {
  const t = plan[at];
  if (!t) return plan.length;
  const tries = rows.filter((r) => !r.p && r.c === t.c).map((r) => ({ length: r.b, correct: r.ok === true }));
  if (!t.p && spanShouldStop(tries, t.b)) {
    const next = plan.findIndex((x, i) => i > at && x.c !== t.c);
    return next < 0 ? plan.length : next;
  }
  return at + 1;
}

/** A pause screen before a part starts, or when practice ends. */
export function spanPause(plan: readonly Planned[], i: number): { title: string; body: string; go: string } | null {
  const t = plan[i];
  if (!t) return null;
  const prev = plan[i - 1];
  if (!prev || prev.c !== t.c)
    return t.c === "backward"
      ? { title: "Part 2: backwards", body: "Now type the digits back in reverse order. 4 7 2 becomes 2 7 4. One practice try first.", go: "Start part 2" }
      : { title: "Part 1: forwards", body: "Type the digits back in the same order. One practice try first.", go: "Start part 1" };
  if (prev.p && !t.p) return { title: "Practice over", body: "The next tries count. Two tries at each length.", go: "Go on" };
  return null;
}

/** New digits for a try that had to start again (the app left the screen while they showed). */
export const freshDigits = (n: number, rand: () => number = Math.random): number[] => digitSequence(n, rand);

/** One answered change detection display. */
export function changeRow(t: Planned, said: "same" | "changed"): TrialRow {
  const changed = t.stim.t === "squares" && t.stim.changed;
  const row: TrialRow = { c: t.c, b: t.b, ok: said === t.answer, s: `${t.stim.t === "squares" && t.stim.probe ? "one-" : ""}${changed ? "change" : "same"}`, r: said };
  if (t.p) row.p = true;
  return row;
}

export function changePause(plan: readonly Planned[], i: number): { title: string; body: string; go: string } | null {
  const t = plan[i];
  if (!t) return null;
  if (i === 0) return { title: "Practice first", body: t.stim.t === "squares" && t.stim.probe ? "Look at the squares. After a blank, one comes back in its old place. Same colour, or changed?" : "Look at the squares. After a blank they come back: same, or did one square change colour?", go: "Start" };
  if (plan[i - 1]?.p && !t.p) return { title: "Practice over", body: "The next displays count. Guess when you are not sure.", go: "Go on" };
  return null;
}

/** The same display with the squares in new places and the colours in a new order, for one cut off by leaving the app. */
export function freshSquares(stim: Planned["stim"], rand: () => number = Math.random): Planned["stim"] {
  if (stim.t !== "squares") return stim;
  const n = stim.cells.length;
  const cells = shuffle(Array.from({ length: 24 }, (_, i) => i), rand).slice(0, n);
  const order = shuffle(Array.from({ length: n }, (_, i) => i), rand);
  return { ...stim, cells, colours: order.map((k) => stim.colours[k]!), names: order.map((k) => stim.names[k]!), changeAt: Math.floor(rand() * n) };
}
