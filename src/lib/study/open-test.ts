/**
 * A module test, level check or checkpoint the student has started and not
 * finished: the questions in the order asked, what was picked, and where they
 * were. It lives inside the student's own study progress (study.open), so it
 * is kept on the device at once and reaches their other devices with the
 * progress save that already exists. No answers are in it.
 * Pure. The app keeps its own copy in apps/mobile/src/study/open-test.ts
 * (a test holds the two the same).
 */

export type OpenTest = {
  /** How many times this test had been finished when this try began. Finishing it anywhere makes the try old. */
  n: number;
  /** Goes up by one with each "Start again" inside the same try. */
  r: number;
  /** When it last changed (ms). */
  at: number;
  /** The questions' keys, in the order asked. */
  q: string[];
  /** The option picked for each (its original place), or -1. */
  p: number[];
  /** A short print of each question's option texts (optionsPrint): a pick is only a place in the list, so it is dropped when the options were edited. */
  h: string[];
  /** The question on screen. */
  i: number;
};
export type OpenTests = Record<string, OpenTest>;
type Tries = Readonly<Record<string, { tries?: number } | undefined>>;

const MAX_OPEN = 8;
const MAX_QUESTIONS = 120;
const whole = (x: unknown, max: number): number | null => (typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= max ? x : null);

/** A short print of the option texts, in their written order. */
export function optionsPrint(options: readonly string[]): string {
  let h = 2166136261;
  const s = options.join("\u0001");
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

function cleanOne(raw: unknown): OpenTest | null {
  if (!raw || typeof raw !== "object") return null;
  const o = raw as Record<string, unknown>;
  const n = whole(o.n, 100000);
  const at = whole(o.at, Number.MAX_SAFE_INTEGER);
  if (n === null || at === null || !Array.isArray(o.q) || !Array.isArray(o.p) || !Array.isArray(o.h)) return null;
  const q = o.q as unknown[];
  const p = o.p as unknown[];
  const h = o.h as unknown[];
  if (h.length !== q.length || !h.every((x) => typeof x === "string" && x.length <= 10)) return null;
  if (!q.length || q.length > MAX_QUESTIONS || q.length !== p.length || !q.every((k) => typeof k === "string" && k.length > 0 && k.length <= 200)) return null;
  return { n, r: whole(o.r, 100000) ?? 0, at, q: q as string[], p: p.map((x) => whole(x, 50) ?? -1), h: h as string[], i: Math.min(whole(o.i, MAX_QUESTIONS) ?? 0, q.length - 1) };
}

/** Anything stored, made safe: broken ones, finished ones and all but the newest few are dropped. */
export function cleanOpen(raw: unknown, tests: Tries): OpenTests | undefined {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return undefined;
  const live: [string, OpenTest][] = [];
  for (const [key, v] of Object.entries(raw)) {
    const o = key.length <= 120 ? cleanOne(v) : null;
    if (o && o.n >= (tests[key]?.tries ?? 0)) live.push([key, o]);
  }
  if (!live.length) return undefined;
  live.sort((a, b) => b[1].at - a[1].at || (a[0] < b[0] ? -1 : 1));
  return Object.fromEntries(live.slice(0, MAX_OPEN));
}

/** One started test from two devices: the later try, then the later "Start again", then the later answer. In one and the same go, a question only the other device answered keeps that answer. */
export function joinOne(a: OpenTest | undefined, b: OpenTest | undefined): OpenTest | undefined {
  if (!a || !b) return a ?? b;
  const d = a.n - b.n || a.r - b.r || a.at - b.at;
  const win = d >= 0 ? a : b;
  const other = win === a ? b : a;
  if (win.n !== other.n || win.r !== other.r) return win;
  const had = new Map(other.q.map((k, j) => [`${k} ${other.h[j]}`, other.p[j]] as const));
  return { ...win, p: win.p.map((x, j) => (x >= 0 ? x : (had.get(`${win.q[j]} ${win.h[j]}`) ?? -1))) };
}

export function joinOpen(a: OpenTests | undefined, b: OpenTests | undefined, tests: Tries): OpenTests | undefined {
  const out: OpenTests = { ...a };
  for (const [k, v] of Object.entries(b ?? {})) out[k] = joinOne(out[k], v) as OpenTest;
  return cleanOpen(out, tests);
}

/** True when `a` holds a newer started test than `b` (so `a` should be sent). */
export function openAhead(a: OpenTests | undefined, b: OpenTests | undefined): boolean {
  return Object.entries(a ?? {}).some(([k, x]) => {
    const y = b?.[k];
    return !y || (x.n - y.n || x.r - y.r || x.at - y.at) > 0;
  });
}

/**
 * Which try a new start is: the count of finished ones, and the "Start again"
 * number already stored for it. A try cleared on any device leaves its number
 * behind, and answers given after it must carry that number or the empty copy
 * would win over them.
 */
export function runFrom(stored: OpenTest | null | undefined, tries: number | undefined): { n: number; r: number } {
  const t = tries ?? 0;
  return stored && stored.n >= t ? { n: stored.n, r: stored.r } : { n: t, r: 0 };
}

/** Has anything been answered (or moved)? A test only opened is not worth coming back to. */
export const begun = (o: OpenTest | null | undefined): o is OpenTest => !!o && o.p.some((x) => x >= 0);

/**
 * The kept order laid over today's questions: `items` in the order asked, with
 * the picks and the place. `more` adds questions the kept order does not have
 * (a module test asks all of them). A pick whose options have changed since is
 * dropped, and the test opens at the first question left without one. Null when none of the questions are left.
 */
export function resumeOn<T extends { options: readonly string[] }>(open: OpenTest, pool: readonly T[], keyOf: (t: T) => string, more: boolean): { items: T[]; picks: Record<string, number>; i: number } | null {
  const byKey = new Map(pool.map((t) => [keyOf(t), t] as const));
  const items: T[] = [];
  const picks: Record<string, number> = {};
  let i = 0;
  open.q.forEach((k, j) => {
    const t = byKey.get(k);
    if (!t) return;
    if (j <= open.i) i = items.length;
    items.push(t);
    byKey.delete(k);
    const pick = open.p[j] ?? -1;
    if (pick >= 0 && pick < t.options.length && open.h[j] === optionsPrint(t.options)) picks[k] = pick;
  });
  if (!items.length) return null;
  const unanswered = items.findIndex((t) => picks[keyOf(t)] === undefined);
  if (unanswered >= 0) i = Math.min(i, unanswered);
  if (more) items.push(...byKey.values());
  return { items, picks, i };
}
