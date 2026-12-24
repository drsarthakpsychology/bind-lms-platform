/**
 * Learn engine: the rules behind XP, levels, streaks, badges, chests and
 * spaced review. Pure functions (no I/O), so every rule is unit-tested and the
 * same maths runs on the phone and the server.
 *
 * Design logic (docs/GAMIFICATION.md):
 * - Retrieval practice + spacing: every lesson is questions, not reading; a
 *   missed question goes into a Leitner review queue that comes back after
 *   1, 3, 7, 14, 30 days.
 * - Immediate feedback + combo: each correct answer pays out at once; a run of
 *   correct answers pays more (momentum).
 * - Variable reward: finishing a lesson opens a chest with a random bonus, so
 *   the end of every lesson carries a little suspense.
 * - Goal gradient: a small daily goal ring that is easy to close, and levels
 *   that get gradually further apart.
 * - Loss aversion, kindly: a daily streak protected by earned freezes, so one
 *   missed day doesn't wipe weeks of effort.
 */

import { istToday } from "@/lib/practice/streaks";
import { daysInARow } from "@/lib/points/streak";
import type { CoachData } from "./adaptive";
import { cleanOpen, type OpenTests } from "@/lib/study/open-test";

export type LessonStats = { stars: 0 | 1 | 2 | 3; best: number; plays: number };
export type SrsCard = { box: number; due: string };

export type LearnState = {
  v: 1;
  xp: number;
  streak: { count: number; best: number; lastDay: string | null; freezes: number };
  daily: { day: string | null; xp: number; goalHit: boolean };
  dailyGoal: number;
  lessons: Record<string, LessonStats>;
  srs: Record<string, SrsCard>;
  badges: string[];
  bestCombo: number;
  answered: number;
  correct: number;
  chests: number;
  blitzBest: number;
  /** Coach: per-concept mastery and remembered confusions. */
  coach: CoachData;
  /** XP earned per day (last 90 days), for the progress chart. */
  history: Record<string, number>;
  /** Detective game best score. */
  detectiveBest: number;
  /** Notes opened: note id → day first read (YYYY-MM-DD, IST). */
  notesRead: Record<string, string>;
  /** The course (Study). */
  study: StudyProgress;
  /** Psychology Lab: experiment id → record. */
  lab: Record<string, LabRecord>;
  /**
   * Server-graded rounds already paid (the app's Smart practice): run id to
   * the time (ms) its token expires. Owned by the server: a browser save never
   * changes it (see writeLearnState).
   */
  usedRuns?: UsedMap;
  /** Server-graded checks already made (coach tickets, first checks of a lesson item): id to expiry (ms). */
  usedTickets?: UsedMap;
};

/** Used ids with the time each stops mattering (its token's expiry, in ms). */
export type UsedMap = Record<string, number>;
/** Hard ceilings. When full, new ones are refused; an entry is only ever dropped once it has expired. */
export const USED_RUNS_MAX = 200;
export const USED_TICKETS_MAX = 3000;
const USED_ID = /^[A-Za-z0-9:_-]{1,80}$/;

/** The entries that still matter at `now`. */
export function liveUsed(m: UsedMap | undefined, now: number): UsedMap {
  const out: UsedMap = {};
  for (const [k, v] of Object.entries(m ?? {})) if (v > now) out[k] = v;
  return out;
}

/** True when `id` is used and not yet expired. */
export const isUsed = (m: UsedMap | undefined, id: string, now: number): boolean => (m?.[id] ?? 0) > now;

/**
 * Mark `id` used until `expires`, dropping only expired entries. Null when the
 * list is full of live entries: the caller refuses instead of forgetting one.
 */
export function addUsed(m: UsedMap | undefined, id: string, expires: number, now: number, max: number): UsedMap | null {
  if (!USED_ID.test(id)) return null;
  const live = liveUsed(m, now);
  if (!(id in live) && Object.keys(live).length >= max) return null;
  live[id] = Math.max(live[id] ?? 0, expires);
  return live;
}

/** Two copies joined: every id, at its later expiry. */
export function joinUsed(a: UsedMap | undefined, b: UsedMap | undefined): UsedMap | undefined {
  if (!a && !b) return undefined;
  const out: UsedMap = { ...(a ?? {}) };
  for (const [k, v] of Object.entries(b ?? {})) out[k] = Math.max(out[k] ?? 0, v);
  return out;
}

function usedMap(x: unknown, max: number): UsedMap | undefined {
  if (!x || typeof x !== "object" || Array.isArray(x)) return undefined;
  // Valid entries only; past the ceiling (never reached through the server) the latest expiries are kept.
  const entries = Object.entries(x as Record<string, unknown>).filter((e): e is [string, number] => USED_ID.test(e[0]) && typeof e[1] === "number" && Number.isFinite(e[1]) && e[1] > 0);
  return Object.fromEntries(entries.sort((p, q) => q[1] - p[1]).slice(0, max));
}

/** One Psychology Lab experiment, for one student. */
export type LabRecord = {
  /** Times the experiment was completed. */
  runs: number;
  /** Day first completed and last completed (IST, YYYY-MM-DD). */
  first: string;
  last: string;
  /** Headline numbers from the latest run (e.g. { forward: 7, backward: 5 }). */
  result: Record<string, number>;
  /** Check-question score from the latest attempt and its size. */
  check: { right: number; total: number } | null;
  /** Spaced re-check: step (0 = not yet re-checked) and the day it is due. */
  recheck: { step: number; due: string };
  /** The student wrote a reflection at least once. */
  reflected: boolean;
  /**
   * The last day a run earned points; null when no run has earned any yet
   * (only sample data sets so far). Missing on records saved before this
   * existed: those runs were paid, so `last` stands in for it.
   */
  paidOn?: string | null;
  /**
   * Six-stage practicals only (src/lib/lab/practical.ts): the latest run's
   * summary and how far the student got. Optional, so records saved before
   * practicals existed, and records written by the app, load unchanged.
   */
  practical?: LabPractical;
};

/** The saved part of a practical: small numbers only, never the trial list. */
export type LabPractical = {
  mode: "timed" | "untimed" | "sample";
  variant?: string;
  input?: string;
  device?: string;
  /** The run this belongs to (matches lab_runs.id once that table exists). */
  runId?: string;
  conditions: { id: string; label: string; n: number; kept: number; errors: number; tooFast: number; tooSlow: number; mean: number; sd: number }[];
  measures: Record<string, number>;
  series?: Record<string, number[]>;
  /** The within-student difference score compared across the class. */
  diff: number | null;
  usable: boolean;
  design?: { right: number; total: number };
  stats?: { right: number; total: number; hints: number };
  report?: { met: number; total: number };
  /** Furthest stage reached, 0 to 6. */
  stage?: number;
  /**
   * Marking kept on the server for the app (src/lib/app-api/lab-practical.ts):
   * the first answer to each design part, and each statistics step's state.
   * The website keeps these in the page instead, so they are optional.
   */
  marks?: LabMarks;
};

export type LabStepMark = { done: boolean; shown: boolean; hints: number; missed?: boolean };
export type LabMarks = { design?: Record<string, boolean>; walk?: Record<string, LabStepMark> };

export type StudyProgress = {
  /** "module/section" → day the section was finished. */
  done: Record<string, string>;
  /** module → seconds of focused study time. */
  secs: Record<string, number>;
  /** module → best test score. */
  tests: Record<string, { best: number; total: number; day: string; tries: number; days?: number }>;
  /** module → day the written practice (pass 3) was ticked. */
  written: Record<string, string>;
  /** module → activity id → day first done. */
  acts: Record<string, Record<string, string>>;
  /** Where the student last was, for "Continue". */
  last: { module: string; section: string } | null;
  /** Tests started and not finished, to come back to (src/lib/study/open-test.ts). */
  open?: OpenTests;
};

export function emptyStudy(): StudyProgress {
  return { done: {}, secs: {}, tests: {}, written: {}, acts: {}, last: null };
}

export const DAILY_GOALS = [20, 40, 60] as const;
export const INTERVALS = [0, 1, 3, 7, 14, 30]; // days, indexed by Leitner box (1 to 5)
export const MAX_FREEZES = 2;

export function emptyState(): LearnState {
  return {
    v: 1,
    xp: 0,
    streak: { count: 0, best: 0, lastDay: null, freezes: 0 },
    daily: { day: null, xp: 0, goalHit: false },
    dailyGoal: 40,
    lessons: {},
    srs: {},
    badges: [],
    bestCombo: 0,
    answered: 0,
    correct: 0,
    chests: 0,
    blitzBest: 0,
    coach: { concepts: {}, confusions: {} },
    history: {},
    detectiveBest: 0,
    notesRead: {},
    study: emptyStudy(),
    lab: {},
  };
}

/** A finite, non-negative integer (anything else becomes `fallback`). */
function nat(x: unknown, fallback = 0): number {
  return typeof x === "number" && Number.isFinite(x) && x >= 0 ? Math.min(Math.floor(x), Number.MAX_SAFE_INTEGER) : fallback;
}
function obj(x: unknown): Record<string, unknown> {
  return x && typeof x === "object" && !Array.isArray(x) ? (x as Record<string, unknown>) : {};
}
function dayOrNull(x: unknown): string | null {
  return typeof x === "string" && DAY_RE.test(x) ? x : null;
}

/**
 * Accept anything (old/partial JSON from storage, or a client payload) and
 * return a valid state. Only known keys are kept, and every counter is coerced
 * to a finite non-negative integer, so junk can never reach the leaderboard
 * maths (NaN, negative, fractional or string XP).
 */
export function normalise(raw: unknown): LearnState {
  const base = emptyState();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  const streak = obj(r.streak);
  const daily = obj(r.daily);
  const coach = obj(r.coach);
  const lessons: Record<string, LessonStats> = {};
  for (const [id, v] of Object.entries(obj(r.lessons))) {
    const l = obj(v);
    if (!Object.keys(l).length) continue;
    lessons[id] = { stars: Math.min(3, nat(l.stars)) as LessonStats["stars"], best: nat(l.best), plays: nat(l.plays) };
  }
  const srs: Record<string, SrsCard> = {};
  for (const [id, v] of Object.entries(obj(r.srs))) {
    const c = obj(v);
    if (typeof c.due === "string") srs[id] = { box: nat(c.box), due: c.due };
  }
  const history: Record<string, number> = {};
  for (const [d, v] of Object.entries(obj(r.history))) if (DAY_RE.test(d)) history[d] = nat(v);
  const confusions: Record<string, number> = {};
  for (const [k, v] of Object.entries(obj(coach.confusions))) confusions[k] = nat(v);
  const goal = nat(r.dailyGoal);
  return {
    v: 1,
    xp: nat(r.xp),
    streak: { count: nat(streak.count), best: nat(streak.best), lastDay: dayOrNull(streak.lastDay), freezes: Math.min(MAX_FREEZES, nat(streak.freezes)) },
    daily: { day: dayOrNull(daily.day), xp: nat(daily.xp), goalHit: daily.goalHit === true },
    dailyGoal: goal > 0 && goal <= 1000 ? goal : base.dailyGoal,
    lessons,
    srs,
    badges: Array.isArray(r.badges) ? r.badges.filter((b): b is string => typeof b === "string") : [],
    bestCombo: nat(r.bestCombo),
    answered: nat(r.answered),
    correct: nat(r.correct),
    chests: nat(r.chests),
    blitzBest: nat(r.blitzBest),
    coach: {
      concepts: { ...(obj(coach.concepts) as CoachData["concepts"]) },
      confusions,
    },
    history,
    detectiveBest: nat(r.detectiveBest),
    study: normaliseStudy(r.study),
    lab: normaliseLab(r.lab),
    notesRead: Object.fromEntries(Object.entries(obj(r.notesRead)).filter(([, v]) => typeof v === "string")) as Record<string, string>,
    ...used(r),
  };
}

function used(r: Record<string, unknown>): Pick<LearnState, "usedRuns" | "usedTickets"> {
  const runs = usedMap(r.usedRuns, USED_RUNS_MAX);
  const tickets = usedMap(r.usedTickets, USED_TICKETS_MAX);
  return { ...(runs ? { usedRuns: runs } : {}), ...(tickets ? { usedTickets: tickets } : {}) };
}

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function normaliseLab(raw: unknown): Record<string, LabRecord> {
  if (!raw || typeof raw !== "object") return {};
  const out: Record<string, LabRecord> = {};
  for (const [id, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== "object" || !/^[a-z0-9-]{1,40}$/.test(id)) continue;
    const r = v as Partial<LabRecord>;
    if (typeof r.first !== "string" || !DAY_RE.test(r.first) || typeof r.last !== "string" || !DAY_RE.test(r.last)) continue;
    const result = Object.fromEntries(Object.entries(r.result ?? {}).filter(([k, n]) => k.length <= 40 && typeof n === "number" && Number.isFinite(n)).slice(0, 20));
    const check = r.check && typeof r.check.right === "number" && typeof r.check.total === "number" ? { right: r.check.right, total: r.check.total } : null;
    const recheck = r.recheck && typeof r.recheck.step === "number" && typeof r.recheck.due === "string" && DAY_RE.test(r.recheck.due) ? { step: r.recheck.step, due: r.recheck.due } : { step: 0, due: addDays(r.last, LAB_RECHECK_DAYS[0]) };
    out[id] = { runs: typeof r.runs === "number" && r.runs > 0 ? Math.floor(r.runs) : 1, first: r.first, last: r.last, result, check, recheck, reflected: r.reflected === true };
    if (r.paidOn === null || (typeof r.paidOn === "string" && DAY_RE.test(r.paidOn))) out[id].paidOn = r.paidOn;
    const practical = normalisePractical(r.practical);
    if (practical) out[id].practical = practical;
  }
  return out;
}

const fin = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const shortText = (x: unknown, max = 40): string | undefined => (typeof x === "string" && x.length > 0 && x.length <= max ? x : undefined);
const count = (x: unknown): number => (fin(x) && x >= 0 ? Math.floor(x) : 0);

/** Anything that is not a well-formed practical is dropped; the rest of the record still loads. */
function normalisePractical(raw: unknown): LabPractical | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const p = raw as Record<string, unknown>;
  if (p.mode !== "timed" && p.mode !== "untimed" && p.mode !== "sample") return undefined;
  const conditions = (Array.isArray(p.conditions) ? p.conditions : [])
    .filter((c): c is Record<string, unknown> => !!c && typeof c === "object" && !!shortText((c as Record<string, unknown>).id) && !!shortText((c as Record<string, unknown>).label))
    .slice(0, 6)
    .map((c) => ({ id: c.id as string, label: c.label as string, n: count(c.n), kept: count(c.kept), errors: count(c.errors), tooFast: count(c.tooFast), tooSlow: count(c.tooSlow), mean: fin(c.mean) ? c.mean : 0, sd: fin(c.sd) ? c.sd : 0 }));
  const measures = Object.fromEntries(Object.entries((p.measures && typeof p.measures === "object" ? p.measures : {}) as Record<string, unknown>).filter(([k, v]) => k.length <= 40 && fin(v)).slice(0, 24)) as Record<string, number>;
  const series = Object.fromEntries(
    Object.entries((p.series && typeof p.series === "object" ? p.series : {}) as Record<string, unknown>)
      .filter(([k, v]) => k.length <= 40 && Array.isArray(v))
      .slice(0, 4)
      .map(([k, v]) => [k, (v as unknown[]).filter(fin).slice(0, 16)]),
  ) as Record<string, number[]>;
  const out: LabPractical = { mode: p.mode, conditions, measures, diff: fin(p.diff) ? p.diff : null, usable: p.usable === true };
  if (Object.keys(series).length) out.series = series;
  for (const k of ["variant", "input", "device", "runId"] as const) {
    const v = shortText(p[k], 64);
    if (v) out[k] = v;
  }
  const score = (x: unknown) => (x && typeof x === "object" && fin((x as { total?: unknown }).total) ? (x as Record<string, unknown>) : null);
  const d = score(p.design);
  if (d) out.design = { right: count(d.right), total: count(d.total) };
  const st = score(p.stats);
  if (st) out.stats = { right: count(st.right), total: count(st.total), hints: count(st.hints) };
  const rep = score(p.report);
  if (rep) out.report = { met: count(rep.met), total: count(rep.total) };
  if (fin(p.stage)) out.stage = Math.max(0, Math.min(6, Math.floor(p.stage)));
  const marks = normaliseMarks(p.marks);
  if (marks) out.marks = marks;
  return out;
}

const MARK_KEY = /^[a-zA-Z0-9_-]{1,24}$/;

function normaliseMarks(raw: unknown): LabMarks | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const m = raw as Record<string, unknown>;
  const out: LabMarks = {};
  if (m.design && typeof m.design === "object") {
    const d = Object.entries(m.design as Record<string, unknown>).filter(([k, v]) => MARK_KEY.test(k) && typeof v === "boolean").slice(0, 8);
    if (d.length) out.design = Object.fromEntries(d) as Record<string, boolean>;
  }
  if (m.walk && typeof m.walk === "object") {
    const w = Object.entries(m.walk as Record<string, unknown>)
      .filter(([k, v]) => MARK_KEY.test(k) && !!v && typeof v === "object")
      .slice(0, 24)
      .map(([k, v]) => {
        const x = v as Record<string, unknown>;
        const mark: LabStepMark = { done: x.done === true, shown: x.shown === true, hints: Math.min(9, count(x.hints)) };
        if (x.missed === true) mark.missed = true;
        return [k, mark] as const;
      });
    if (w.length) out.walk = Object.fromEntries(w);
  }
  return out.design || out.walk ? out : undefined;
}

function strMap(x: unknown): Record<string, string> {
  if (!x || typeof x !== "object") return {};
  return Object.fromEntries(Object.entries(x).filter(([, v]) => typeof v === "string")) as Record<string, string>;
}

function normaliseStudy(raw: unknown): StudyProgress {
  const base = emptyStudy();
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Partial<StudyProgress>;
  const secs = Object.fromEntries(Object.entries(r.secs ?? {}).filter(([, v]) => typeof v === "number" && v >= 0)) as Record<string, number>;
  const tests = Object.fromEntries(
    Object.entries(r.tests ?? {}).filter(([, v]) => v && typeof v === "object" && typeof v.best === "number" && typeof v.total === "number"),
  ) as StudyProgress["tests"];
  const acts = Object.fromEntries(Object.entries(r.acts ?? {}).map(([k, v]) => [k, strMap(v)]));
  const last = r.last && typeof r.last.module === "string" && typeof r.last.section === "string" ? { module: r.last.module, section: r.last.section } : null;
  const open = cleanOpen(r.open, tests);
  return { done: strMap(r.done), secs, tests, written: strMap(r.written), acts, last, ...(open ? { open } : {}) };
}

/** Award XP outside a quiz (finishing a section, a test, a written task): daily goal, streak, history. */
export function gainXp(s: LearnState, amount: number, today: string): LearnState {
  if (amount <= 0) return s;
  const daily = s.daily.day === today ? { ...s.daily } : { day: today, xp: 0, goalHit: false };
  daily.xp += amount;
  let bonus = 0;
  if (!daily.goalHit && daily.xp >= s.dailyGoal) {
    daily.goalHit = true;
    bonus = XP.goal;
  }
  const total = amount + bonus;
  return {
    ...s,
    xp: s.xp + total,
    daily,
    streak: touchStreak(s.streak, today, s.history).streak,
    history: trimHistory({ ...s.history, [today]: (s.history[today] ?? 0) + total }, today),
  };
}

export const STUDY_XP = { section: 10, written: 20, testPerRight: 5, activity: 5 } as const;

export function studyKey(module: string, section: string): string {
  return `${module}/${section}`;
}

/** Finish a section (first time only earns XP). */
export function finishSection(s: LearnState, module: string, section: string, today: string): LearnState {
  const k = studyKey(module, section);
  const study = { ...s.study, last: { module, section } };
  if (s.study.done[k]) return { ...s, study };
  const next = { ...s, study: { ...study, done: { ...s.study.done, [k]: today } } };
  return gainXp(next, STUDY_XP.section, today);
}

/** Remember where the student is (for "Continue"). */
export function visitSection(s: LearnState, module: string, section: string): LearnState {
  const l = s.study.last;
  if (l && l.module === module && l.section === section) return s;
  return { ...s, study: { ...s.study, last: { module, section } } };
}

/** Add focused study seconds to a module (capped per call so a forgotten tab can't inflate it). */
export function addStudySeconds(s: LearnState, module: string, seconds: number): LearnState {
  const add = Math.max(0, Math.min(seconds, 120));
  if (!add) return s;
  return { ...s, study: { ...s.study, secs: { ...s.study.secs, [module]: (s.study.secs[module] ?? 0) + add } } };
}

/** Record a module test. XP is paid only for improvement on the best score. */
export function recordTest(s: LearnState, module: string, right: number, total: number, today: string): LearnState {
  const prev = s.study.tests[module];
  const r = Math.max(0, Math.min(Math.floor(right), Math.floor(total)));
  // Best and total always travel together: when a test changes size, the
  // better percentage wins, so a best of 18 can never sit over a total of 15
  // (which would read as more than 100% and pass the certificate rule).
  const keepOld = prev && prev.total > 0 && prev.best * total >= r * prev.total;
  const best = keepOld ? prev.best : r;
  const outOf = keepOld ? prev.total : total;
  const prevHere = !prev ? 0 : prev.total === total ? prev.best : Math.floor((prev.best * total) / Math.max(1, prev.total));
  const gained = Math.max(0, r - prevHere) * STUDY_XP.testPerRight;
  // Days tested on: a retry the same day is not a re-test (see testDays).
  const days = !prev ? 1 : testDays(prev) + (prev.day === today ? 0 : 1);
  const next = { ...s, study: { ...s.study, tests: { ...s.study.tests, [module]: { best, total: outOf, day: today, tries: (prev?.tries ?? 0) + 1, days } } } };
  return gainXp(next, gained, today);
}

/**
 * How many different days a test has been taken on. The re-tests after 3, 7
 * and 21 days count days, not attempts, so three tries on the first day still
 * leave the 3-day re-test next. Older records without `days` use the tries.
 */
export function testDays(t: { tries: number; days?: number }): number {
  return typeof t.days === "number" && t.days > 0 ? Math.min(t.days, t.tries) : t.tries;
}

/** Tick the on-paper practice for a module. */
export function markWritten(s: LearnState, module: string, today: string): LearnState {
  if (s.study.written[module]) return s;
  return gainXp({ ...s, study: { ...s.study, written: { ...s.study.written, [module]: today } } }, STUDY_XP.written, today);
}

/** Tick an activity inside a module (opening it counts; the activity pays its own XP). */
export function markActivity(s: LearnState, module: string, activity: string, today: string): LearnState {
  if (s.study.acts[module]?.[activity]) return s;
  return { ...s, study: { ...s.study, acts: { ...s.study.acts, [module]: { ...(s.study.acts[module] ?? {}), [activity]: today } } } };
}

/** Mark a note as read (keeps the first day it was read). Returns the same object if nothing changed. */
export function markNoteRead(s: LearnState, id: string, today: string): LearnState {
  if (s.notesRead[id]) return s;
  return { ...s, notesRead: { ...s.notesRead, [id]: today } };
}

/* ------------------------------------------------------------------ dates */
export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function daysBetween(a: string, b: string): number {
  return Math.round((new Date(`${b}T00:00:00Z`).getTime() - new Date(`${a}T00:00:00Z`).getTime()) / 86400000);
}
export { istToday };

/* ----------------------------------------------------------------- levels */
export const LEVELS = [
  { at: 0, title: "Curious Mind" },
  { at: 100, title: "Observer" },
  { at: 250, title: "Note-taker" },
  { at: 450, title: "Intern" },
  { at: 700, title: "Trainee" },
  { at: 1000, title: "Case Builder" },
  { at: 1400, title: "Formulator" },
  { at: 1900, title: "Junior Clinician" },
  { at: 2500, title: "Clinician" },
  { at: 3200, title: "Senior Clinician" },
  { at: 4000, title: "Supervisor" },
  { at: 5000, title: "Consultant" },
] as const;

export function levelFor(xp: number) {
  let i = 0;
  while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1].at) i++;
  const cur = LEVELS[i];
  const next = LEVELS[i + 1];
  const span = next ? next.at - cur.at : 1;
  return {
    level: i + 1,
    title: cur.title,
    nextTitle: next?.title ?? null,
    intoLevel: xp - cur.at,
    toNext: next ? next.at - xp : 0,
    pct: next ? Math.min(100, Math.round(((xp - cur.at) / span) * 100)) : 100,
  };
}

/* ----------------------------------------------------------------- streak */
/** The days in a row from the learn history alone: one missed day a week is forgiven by itself (src/lib/points/streak.ts). */
const historyRun = (history: Record<string, number> | undefined, today: string, alsoToday: boolean): number => {
  const done = new Set(Object.keys(history ?? {}).filter((d) => history![d] > 0 && d <= today));
  if (alsoToday) done.add(today);
  return daysInARow(done, today);
};

/**
 * Today's streak after showing up. One missed day a week is forgiven by itself
 * when `history` is given; past that, freezes cover missed days (earned every 7).
 */
export function touchStreak(s: LearnState["streak"], today: string, history?: Record<string, number>) {
  const out = { ...s };
  let extended = false;
  let usedFreeze = 0;
  if (s.lastDay === today) return { streak: out, extended, usedFreeze };
  const gap = s.lastDay ? daysBetween(s.lastDay, today) : Infinity;
  // 2 or more: the run reaches back past today, so a rest day covered the gap.
  const run = history ? historyRun(history, today, true) : 0;
  if (gap === 1 || (gap > 1 && run > 1)) out.count = Math.max(s.count + 1, run);
  else if (gap > 1 && gap - 1 <= s.freezes) {
    usedFreeze = gap - 1;
    out.freezes = s.freezes - usedFreeze;
    out.count = s.count + 1;
  } else out.count = 1;
  extended = true;
  out.lastDay = today;
  if (out.count > 0 && out.count % 7 === 0) out.freezes = Math.min(MAX_FREEZES, out.freezes + 1);
  out.best = Math.max(out.best, out.count);
  return { streak: out, extended, usedFreeze };
}

/** Streak as the user sees it today (0 if it has already lapsed). Class and OPD days are added on the server (src/lib/points/data.ts myStreak). */
export function liveStreak(s: LearnState["streak"], today: string, history?: Record<string, number>): number {
  if (!s.lastDay) return 0;
  const gap = daysBetween(s.lastDay, today);
  return gap <= 1 + s.freezes || historyRun(history, today, false) > 0 ? s.count : 0;
}

/* -------------------------------------------------------------------- srs */
export function dueItems(state: LearnState, today: string): string[] {
  return Object.entries(state.srs)
    .filter(([, c]) => c.due <= today)
    .sort((a, b) => a[1].box - b[1].box || a[1].due.localeCompare(b[1].due))
    .map(([id]) => id);
}

export function reviewCard(card: SrsCard | undefined, correct: boolean, today: string): SrsCard | null {
  if (!correct) return { box: 1, due: addDays(today, INTERVALS[1]) };
  if (!card) return null; // first-time correct answers don't need review
  const box = card.box + 1;
  if (box > 5) return null; // graduated
  return { box, due: addDays(today, INTERVALS[box]) };
}

/* -------------------------------------------------------------------- xp */
export const XP = { correct: 10, comboStep: 1, comboCap: 5, perfect: 15, firstClear: 10, goal: 10 } as const;

/** XP for one correct answer at a given combo (1 = first in a row). */
export function answerXp(combo: number): number {
  return XP.correct + Math.min(XP.comboCap, Math.max(0, combo - 2) * XP.comboStep);
}

export function starsFor(correct: number, total: number): 0 | 1 | 2 | 3 {
  if (total === 0) return 0;
  const pct = correct / total;
  return pct >= 1 ? 3 : pct >= 0.8 ? 2 : pct >= 0.5 ? 1 : 0;
}

/** Chest bonus: 5 to 25 XP, with an occasional jackpot. `roll` is 0..1. */
export function chestBonus(roll: number): { xp: number; jackpot: boolean } {
  if (roll > 0.92) return { xp: 50, jackpot: true };
  return { xp: 5 + Math.round(roll * 20), jackpot: false };
}

/* ----------------------------------------------------------------- badges */
export const BADGES: Record<string, { title: string; text: string; icon: string }> = {
  first_lesson: { title: "First steps", text: "Finished your first lesson", icon: "🐾" },
  perfect: { title: "Flawless", text: "A lesson with no mistakes", icon: "✦" },
  combo_8: { title: "On fire", text: "8 right in a row", icon: "🔥" },
  combo_15: { title: "Unstoppable", text: "15 right in a row", icon: "⚡" },
  streak_3: { title: "Habit forming", text: "3-day streak", icon: "③" },
  streak_7: { title: "One full week", text: "7-day streak", icon: "⑦" },
  streak_30: { title: "Clinician's discipline", text: "30-day streak", icon: "★" },
  goal_5: { title: "Goal getter", text: "Hit your daily goal 5 times", icon: "◎" },
  review_25: { title: "Memory builder", text: "25 review answers right", icon: "↻" },
  blitz_15: { title: "Quick thinker", text: "15 right in one Blitz round", icon: "⏱" },
  xp_1000: { title: "Four figures", text: "Your first big stretch of study", icon: "Ⅿ" },
  unit_master: { title: "Unit master", text: "3 stars on every lesson in a unit", icon: "♛" },
};

function addBadge(list: string[], id: string, fresh: string[]) {
  if (!list.includes(id)) {
    list.push(id);
    fresh.push(id);
  }
}

function trimHistory(h: Record<string, number>, today: string): Record<string, number> {
  const cutoff = addDays(today, -90);
  return Object.fromEntries(Object.entries(h).filter(([d]) => d >= cutoff));
}

/* ---------------------------------------------------------- finish lesson */
export type LessonResult = {
  lessonId: string;
  kind: "lesson" | "review" | "blitz" | "coach" | "detective";
  /** Bonus XP already earned inside the game (detective clue points). */
  bonusXp?: number;
  answers: { id: string; correct: boolean }[];
  maxCombo: number;
  /** Lesson ids of the unit this lesson belongs to (for unit_master). */
  unitLessons?: string[];
  reviewRight?: number;
};

export type Payout = {
  xp: number;
  lines: { label: string; xp: number }[];
  stars: 0 | 1 | 2 | 3;
  chest: { xp: number; jackpot: boolean } | null;
  newBadges: string[];
  levelUp: { from: number; to: number; title: string } | null;
  streak: { count: number; extended: boolean; usedFreeze: number };
  goalHit: boolean;
};

export function finishLesson(prev: LearnState, r: LessonResult, today: string, roll: number): { state: LearnState; payout: Payout } {
  const s = normalise(prev);
  const lines: Payout["lines"] = [];
  const fresh: string[] = [];
  const badges = [...s.badges];
  const right = r.answers.filter((a) => a.correct).length;
  const total = r.answers.length;

  // Answer XP (combo already reflected per answer by the player).
  let combo = 0;
  let answerSum = 0;
  for (const a of r.answers) {
    combo = a.correct ? combo + 1 : 0;
    if (a.correct) answerSum += answerXp(combo);
  }
  if (answerSum) lines.push({ label: `${right} correct`, xp: answerSum });
  if (r.bonusXp) lines.push({ label: "Detective points", xp: r.bonusXp });

  const stars = r.kind === "lesson" ? starsFor(right, total) : 0;
  const prevStats = s.lessons[r.lessonId];
  if (r.kind === "lesson" && total > 0 && right === total) lines.push({ label: "Perfect lesson", xp: XP.perfect });
  if (r.kind === "lesson" && !prevStats && stars > 0) lines.push({ label: "First clear", xp: XP.firstClear });

  const chest = (r.kind === "lesson" && stars > 0) || (r.kind === "coach" && right > 0) ? chestBonus(roll) : null;
  if (chest) lines.push({ label: chest.jackpot ? "Jackpot chest!" : "Chest", xp: chest.xp });

  // Daily goal (paid once per day).
  const daily = s.daily.day === today ? { ...s.daily } : { day: today, xp: 0, goalHit: false };
  const beforeGoal = lines.reduce((a, l) => a + l.xp, 0);
  daily.xp += beforeGoal;
  let goalHit = false;
  if (!daily.goalHit && daily.xp >= s.dailyGoal) {
    daily.goalHit = true;
    goalHit = true;
    lines.push({ label: "Daily goal", xp: XP.goal });
  }

  const gained = lines.reduce((a, l) => a + l.xp, 0);
  const before = levelFor(s.xp);
  const xp = s.xp + gained;
  const after = levelFor(xp);

  const st = total > 0 ? touchStreak(s.streak, today, s.history) : { streak: s.streak, extended: false, usedFreeze: 0 };

  // Spaced review.
  const srs = { ...s.srs };
  for (const a of r.answers) {
    const next = reviewCard(srs[a.id], a.correct, today);
    if (next) srs[a.id] = next;
    else delete srs[a.id];
  }

  const lessons = { ...s.lessons };
  if (r.kind === "lesson") {
    lessons[r.lessonId] = {
      stars: Math.max(stars, prevStats?.stars ?? 0) as 0 | 1 | 2 | 3,
      best: Math.max(right, prevStats?.best ?? 0),
      plays: (prevStats?.plays ?? 0) + 1,
    };
  }

  const next: LearnState = {
    ...s,
    xp,
    streak: st.streak,
    daily,
    lessons,
    srs,
    bestCombo: Math.max(s.bestCombo, r.maxCombo),
    answered: s.answered + total,
    correct: s.correct + right,
    chests: s.chests + (chest ? 1 : 0),
    blitzBest: r.kind === "blitz" ? Math.max(s.blitzBest, right) : s.blitzBest,
    detectiveBest: r.kind === "detective" ? Math.max(s.detectiveBest, r.bonusXp ?? 0) : s.detectiveBest,
    badges,
    history: trimHistory({ ...s.history, [today]: (s.history[today] ?? 0) + gained }, today),
  };

  // Badges.
  if (r.kind === "lesson" && stars > 0) addBadge(badges, "first_lesson", fresh);
  if (r.kind === "lesson" && total > 0 && right === total) addBadge(badges, "perfect", fresh);
  if (next.bestCombo >= 8) addBadge(badges, "combo_8", fresh);
  if (next.bestCombo >= 15) addBadge(badges, "combo_15", fresh);
  if (next.streak.count >= 3) addBadge(badges, "streak_3", fresh);
  if (next.streak.count >= 7) addBadge(badges, "streak_7", fresh);
  if (next.streak.count >= 30) addBadge(badges, "streak_30", fresh);
  if (r.kind === "blitz" && right >= 15) addBadge(badges, "blitz_15", fresh);
  if (next.xp >= 1000) addBadge(badges, "xp_1000", fresh);
  if (r.kind === "review" && (r.reviewRight ?? right) >= 25) addBadge(badges, "review_25", fresh);
  if (r.unitLessons?.length && r.unitLessons.every((id) => lessons[id]?.stars === 3)) addBadge(badges, "unit_master", fresh);
  const goalDays = (s.badges.filter((b) => b === "goal_tick").length || 0) + (goalHit ? 1 : 0);
  if (goalDays >= 5) addBadge(badges, "goal_5", fresh);
  if (goalHit) badges.push("goal_tick"); // hidden counter, not shown as a badge

  return {
    state: next,
    payout: {
      xp: gained,
      lines,
      stars,
      chest,
      newBadges: fresh,
      levelUp: after.level > before.level ? { from: before.level, to: after.level, title: after.title } : null,
      streak: { count: st.streak.count, extended: st.extended, usedFreeze: st.usedFreeze },
      goalHit,
    },
  };
}

/* ------------------------------------------------------------------ */
/* Psychology Lab                                                      */
/* ------------------------------------------------------------------ */

/** Days after a run (then after each re-check) that the check questions come back. */
export const LAB_RECHECK_DAYS = [3, 10, 30] as const;
export const LAB_XP = { firstRun: 20, rerun: 5, checkPerRight: 3, reflect: 5 } as const;

/**
 * Record a finished experiment run. The first run earns the most; a re-run
 * earns a little, at most once a day, so the Lab rewards doing, not farming.
 */
/**
 * A finished Blitz round (XP is paid on the server, so none here): keeps the
 * best count of right answers and awards the Quick thinker badge at 15.
 */
/**
 * A game whose XP was already paid on the server. Counts towards today's
 * goal and keeps the streak alive, without adding that XP again here. Only
 * the daily-goal bonus, earned in the browser, is added to XP and history.
 */
export function creditPlay(s: LearnState, serverXp: number, today: string): LearnState {
  const amount = Math.max(0, Math.round(serverXp));
  const daily = s.daily.day === today ? { ...s.daily } : { day: today, xp: 0, goalHit: false };
  daily.xp += amount;
  let bonus = 0;
  if (!daily.goalHit && daily.xp >= s.dailyGoal) {
    daily.goalHit = true;
    bonus = XP.goal;
  }
  return {
    ...s,
    xp: s.xp + bonus,
    daily,
    streak: touchStreak(s.streak, today, s.history).streak,
    history: bonus ? trimHistory({ ...s.history, [today]: (s.history[today] ?? 0) + bonus }, today) : s.history,
  };
}

export function recordBlitzRound(s: LearnState, right: number): LearnState {
  const n = Math.max(0, Math.floor(right));
  const badges = s.badges.includes("blitz_15") || n < 15 ? s.badges : [...s.badges, "blitz_15"];
  if (n <= s.blitzBest && badges === s.badges) return s;
  return { ...s, blitzBest: Math.max(s.blitzBest, n), badges };
}

export function recordLabRun(s: LearnState, id: string, result: Record<string, number>, today: string, opts: { /** false for a run that is not the student's own work (a sample data set): recorded, never paid. */ paid?: boolean } = {}): LearnState {
  const prev = s.lab[id];
  // The last day a run earned points. Older records have no paidOn: their runs were all paid.
  const paidBefore = prev ? (prev.paidOn === undefined ? prev.last : prev.paidOn) : null;
  const paid = opts.paid !== false;
  const rec: LabRecord = prev
    ? { ...prev, runs: prev.runs + 1, last: today, result, paidOn: paid ? today : paidBefore }
    : { runs: 1, first: today, last: today, result, check: null, recheck: { step: 0, due: addDays(today, LAB_RECHECK_DAYS[0]) }, reflected: false, paidOn: paid ? today : null };
  const next = { ...s, lab: { ...s.lab, [id]: rec } };
  // A sample data set is recorded but never paid, and never uses up the first-run or the day's points.
  if (!paid) return next;
  if (paidBefore === null) return gainXp(next, LAB_XP.firstRun, today);
  return paidBefore === today ? next : gainXp(next, LAB_XP.rerun, today);
}

/**
 * Record a check attempt. If a re-check was due, a good score (2 of 3 or
 * better) moves the next one further out; a weak score brings it back soon.
 */
export function recordLabCheck(s: LearnState, id: string, right: number, total: number, today: string): LearnState {
  const prev = s.lab[id];
  if (!prev) return s;
  const wasDue = prev.check !== null && prev.recheck.due <= today;
  const firstCheck = prev.check === null;
  let recheck = prev.recheck;
  if (wasDue) {
    const good = right * 3 >= total * 2;
    const step = good ? Math.min(prev.recheck.step + 1, LAB_RECHECK_DAYS.length) : 0;
    recheck = { step, due: step >= LAB_RECHECK_DAYS.length ? addDays(today, 90) : addDays(today, LAB_RECHECK_DAYS[step]) };
  }
  const next = { ...s, lab: { ...s.lab, [id]: { ...prev, check: { right, total }, recheck } } };
  return firstCheck || wasDue ? gainXp(next, right * LAB_XP.checkPerRight, today) : next;
}

export function recordLabReflection(s: LearnState, id: string, today: string): LearnState {
  const prev = s.lab[id];
  if (!prev || prev.reflected) return s;
  return gainXp({ ...s, lab: { ...s.lab, [id]: { ...prev, reflected: true } } }, LAB_XP.reflect, today);
}

/**
 * Keep a practical's summary and progress on the record. The run itself is
 * recorded (and paid) by recordLabRun; this adds no points, so re-saving a
 * stage can never be farmed. `stage` only ever moves forward.
 */
export function recordLabPractical(s: LearnState, id: string, patch: Partial<LabPractical>): LearnState {
  const prev = s.lab[id];
  if (!prev) return s;
  const before = prev.practical;
  // A new run (a summary comes with the patch) starts the later stages afresh.
  const fresh = patch.conditions !== undefined;
  const base: Partial<LabPractical> = fresh ? {} : (before ?? {});
  const merged = { ...base, ...patch } as LabPractical;
  if (!merged.mode || !merged.conditions || !merged.measures) return s;
  merged.stage = Math.max(fresh ? 0 : (before?.stage ?? 0), patch.stage ?? 0);
  return { ...s, lab: { ...s.lab, [id]: { ...prev, practical: merged } } };
}

/** Experiments whose check questions are due again (oldest due first). */
export function labRechecksDue(s: LearnState, today: string): string[] {
  return Object.entries(s.lab)
    .filter(([, r]) => r.check !== null && r.recheck.due <= today)
    .sort((a, b) => a[1].recheck.due.localeCompare(b[1].recheck.due))
    .map(([id]) => id);
}
