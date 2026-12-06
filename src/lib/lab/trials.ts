/**
 * The trial runner for Lab practicals. Pure: no DOM, no timers, no clock of
 * its own. The screen feeds it events with times it read from
 * performance.now(), and it decides what counts.
 *
 * Timing rule (the old Stroop got this wrong): the clock for a trial starts
 * only when the screen says the stimulus is visible ("shown", sent from a
 * requestAnimationFrame callback after the stimulus is in the page). A press
 * before that is never timed.
 */
import type { ConditionSummary, Cutoffs, InputType, Planned, TrialRow } from "./practical";

/** Small seeded generator (mulberry32). Same seed, same trials. */
export function seeded(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffled<T>(items: readonly T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const pick = <T>(items: readonly T[], rand: () => number): T => items[Math.floor(rand() * items.length)];

/** A whole number from lo to hi, both included. */
export const between = (lo: number, hi: number, rand: () => number): number => lo + Math.floor(rand() * (hi - lo + 1));

/**
 * A shuffled order in which the same key never comes more than `maxRun` times
 * in a row (so a student cannot settle into "clash, clash, clash"). Reshuffles
 * until the order passes (a few tries for 20 and 20), then repairs by swapping
 * as a last resort.
 */
export function balancedOrder<T>(items: readonly T[], key: (x: T) => string, rand: () => number, maxRun = 3): T[] {
  const runOk = (a: readonly T[]) => {
    let run = 1;
    for (let i = 1; i < a.length; i++) {
      run = key(a[i]) === key(a[i - 1]) ? run + 1 : 1;
      if (run > maxRun) return i;
    }
    return -1;
  };
  let a = shuffled(items, rand);
  for (let tries = 0; tries < 400 && runOk(a) >= 0; tries++) a = shuffled(items, rand);
  for (let guard = 0; guard < items.length * 4; guard++) {
    const bad = runOk(a);
    if (bad < 0) break;
    const swap = a.findIndex((x, j) => j > bad && key(x) !== key(a[bad]));
    if (swap < 0) break;
    [a[bad], a[swap]] = [a[swap], a[bad]];
  }
  return a;
}

/* ------------------------------------------------------------------ */
/* The runner                                                          */
/* ------------------------------------------------------------------ */

/**
 * wait: fixation, before the stimulus.   stim: stimulus in the page.
 * gap: answered, short pause.            done: no trials left.
 */
export type Phase = "idle" | "wait" | "stim" | "gap" | "done";

export type RunState = {
  at: number;
  phase: Phase;
  /** performance.now() when the stimulus was visible; null until the screen says so. */
  shownAt: number | null;
  rows: TrialRow[];
  /** Presses before the stimulus appeared. */
  falseStarts: number;
  /** How answers were given, counted, to name the input type. */
  via: Record<string, number>;
  /** Was the last answer right (for the small right or wrong mark). */
  last: boolean | null;
};

export type RunEvent =
  | { type: "begin" }
  /** The stimulus has been put in the page (not yet timed). */
  | { type: "present" }
  /** The stimulus is visible: start the clock. `t` is performance.now(). */
  | { type: "shown"; t: number }
  | { type: "answer"; pad: string; t: number; via?: string }
  | { type: "timeout" }
  /** The page was hidden: drop the trial in progress, unrecorded, and show it afresh later. */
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
      // In the page but not yet painted: nothing to time, so the press is ignored.
      if (state.phase !== "stim" || state.shownAt === null || !trial) return state;
      if (!trial.pads.includes(ev.pad)) return state;
      const ok = ev.pad === trial.answer;
      const row: TrialRow = { c: trial.c, b: trial.b, rt: Math.max(0, Math.round(ev.t - state.shownAt)), ok, s: stimLabel(trial), r: ev.pad };
      if (trial.p) row.p = true;
      const via = ev.via ? { ...state.via, [ev.via]: (state.via[ev.via] ?? 0) + 1 } : state.via;
      return { ...state, phase: "gap", rows: [...state.rows, row], via, last: ok };
    }
    case "timeout": {
      if (state.phase !== "stim" || !trial) return state;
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

/** Name how the answers were given. */
export function inputType(via: Record<string, number>): InputType {
  const kinds = Object.entries(via).filter(([, n]) => n > 0);
  if (!kinds.length) return "none";
  const total = kinds.reduce((a, [, n]) => a + n, 0);
  const [top, n] = kinds.sort((a, b) => b[1] - a[1])[0];
  if (n / total < 0.8) return "mixed";
  return top === "touch" || top === "mouse" || top === "pen" || top === "keyboard" ? top : "mixed";
}

/* ------------------------------------------------------------------ */
/* Cut-offs                                                            */
/* ------------------------------------------------------------------ */

export type Verdict = "practice" | "kept" | "error" | "fast" | "slow";

/**
 * What happens to one timed trial. Order matters: practice first, then wrong
 * answers, then the clock. A missed trial (no answer in time) counts as slow.
 */
export function classify(row: TrialRow, cut: Cutoffs): Verdict {
  if (row.p) return "practice";
  if (row.miss) return "slow";
  if (row.ok === false) return "error";
  if (row.rt === undefined) return "slow";
  if (row.rt < cut.fastMs) return "fast";
  if (row.rt > cut.slowMs) return "slow";
  return "kept";
}

const avg = (xs: readonly number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const spreadOf = (xs: readonly number[]) => {
  if (xs.length < 2) return 0;
  const m = avg(xs);
  return Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (xs.length - 1));
};

/** Mean and SD of the kept reaction times per condition, with what was left out. */
export function conditionStats(rows: readonly TrialRow[], conditions: readonly { id: string; label: string }[], cut: Cutoffs): ConditionSummary[] {
  return conditions.map(({ id, label }) => {
    const mine = rows.filter((r) => r.c === id && !r.p);
    const verdicts = mine.map((r) => classify(r, cut));
    const kept = mine.filter((_, i) => verdicts[i] === "kept").map((r) => r.rt as number);
    const count = (v: Verdict) => verdicts.filter((x) => x === v).length;
    return { id, label, n: mine.length, kept: kept.length, errors: count("error"), tooFast: count("fast"), tooSlow: count("slow"), mean: Math.round(avg(kept)), sd: Math.round(spreadOf(kept)) };
  });
}

/** A condition can be trusted when at least half its trials, and at least five, were kept. */
export function enoughKept(c: ConditionSummary, min = 5): boolean {
  return c.kept >= min && c.kept * 2 >= c.n;
}

/* ------------------------------------------------------------------ */
/* Storage size                                                        */
/* ------------------------------------------------------------------ */

export const MAX_TRIAL_BYTES = 24_000;

/**
 * Keep a run's trials under the storage cap. Practice rows go first, then the
 * stimulus and answer labels, then the tail. Real runs are far below the cap
 * (a 46-trial Stroop is about 3 KB); this only guards the database.
 */
export function capTrials(rows: readonly TrialRow[], maxBytes = MAX_TRIAL_BYTES): TrialRow[] {
  const size = (r: readonly TrialRow[]) => JSON.stringify(r).length;
  let out = rows.slice(0, 400);
  if (size(out) <= maxBytes) return out;
  out = out.filter((r) => !r.p);
  if (size(out) <= maxBytes) return out;
  out = out.map((row) => {
    const rest = { ...row };
    delete rest.s;
    delete rest.r;
    return rest;
  });
  while (out.length > 1 && size(out) > maxBytes) out = out.slice(0, Math.floor(out.length * 0.8));
  return out;
}
