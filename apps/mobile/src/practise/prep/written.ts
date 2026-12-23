/**
 * A student's own written answers (Long and Short answers): the shape that is
 * saved, and the one rule for joining copies from two devices.
 *
 * Pure (no database, no browser). The website, the server and the app share
 * it: apps/mobile/src/practise/prep/written.ts is a copy of this file
 * (written.test.ts checks they match). Change both together.
 *
 * One question can be tried many times. Try 1 is kept when the student writes
 * try 2. A try has parts, each saved and joined by itself, so a plan
 * typed on a phone and an answer typed on a laptop never wipe each other:
 *
 *   plan  the student's own points
 *   body  the answer
 *   photos  pictures of an answer written on paper
 *   check the self mark: which key points they had
 *
 * Joining: a part written on top of the copy we hold replaces it. Two parts
 * written apart: the newer one is shown and the older text goes to `kept`.
 * Typed text is never thrown away by joining.
 */

export type WrittenKind = "long" | "short";

/** One part. `at`: when it was typed (ms, never goes back on a device). `by`: the device. `base`: the `at` of another device's copy it was typed on top of (0: none). */
export type Part<T> = { v: T; at: number; by: string; base: number };

/** The self mark. `ticks`: key points (by place) the student says they had. `said`: those of them we did not see in the text. `total`: how many key points there were. */
export type SelfCheck = { ticks: number[]; said: number[]; total: number; done: boolean };

export type KeptText = { part: "plan" | "body"; text: string; at: number };

export type WrittenTry = {
  kind: WrittenKind;
  /** The question's id. */
  item: string;
  /** 1 for the first try, 2 for the next... */
  n: number;
  plan?: Part<string[]>;
  body?: Part<string>;
  photos?: Part<string[]>;
  check?: Part<SelfCheck>;
  /** When our full answer was first opened before this try was marked. Shown quietly, so progress stays honest. */
  peek?: number;
  /** Texts from another device that lost to a newer one, newest first. */
  kept: KeptText[];
};

export const BODY_MAX = 20_000;
export const PLAN_MAX = 20;
export const PLAN_LINE_MAX = 500;
export const PHOTO_MAX = 6;
export const KEPT_MAX = 10;
export const TRY_MAX = 50;
/** The share of key points that counts as a good answer; under it the question is due again. */
export const GOOD_SHARE = 0.6;

const AT_MAX = 4_102_444_800_000; // year 2100

/* ------------------------------------------------------------- reading */

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const isAt = (x: unknown): x is number => typeof x === "number" && Number.isSafeInteger(x) && x >= 0 && x <= AT_MAX;

export const isKind = (x: unknown): x is WrittenKind => x === "long" || x === "short";
export const cleanItemId = (x: unknown): string | null => (typeof x === "string" && /^[A-Za-z0-9._:-]{1,120}$/.test(x) ? x : null);

function part<T>(x: unknown, value: (v: unknown) => T | null): Part<T> | undefined {
  if (!isObj(x) || !isAt(x.at) || typeof x.by !== "string" || !x.by || x.by.length > 40) return undefined;
  const v = value(x.v);
  return v === null ? undefined : { v, at: x.at, by: x.by, base: isAt(x.base) ? x.base : 0 };
}

const planOf = (v: unknown): string[] | null => (Array.isArray(v) && v.every((s) => typeof s === "string") ? (v as string[]).slice(0, PLAN_MAX).map((s) => s.slice(0, PLAN_LINE_MAX)) : null);
const bodyOf = (v: unknown): string | null => (typeof v === "string" ? v.slice(0, BODY_MAX) : null);
const photosOf = (v: unknown): string[] | null => (Array.isArray(v) ? [...new Set(v.filter((s): s is string => typeof s === "string" && /^[A-Za-z0-9/_.-]{1,200}$/.test(s) && !s.includes("..")))].slice(0, PHOTO_MAX) : null);
const places = (v: unknown, total: number): number[] => (Array.isArray(v) ? [...new Set(v.filter((i): i is number => Number.isInteger(i) && i >= 0 && i < total))].sort((a, b) => a - b) : []);
function checkOf(v: unknown): SelfCheck | null {
  if (!isObj(v) || !Number.isInteger(v.total) || (v.total as number) < 0 || (v.total as number) > 100) return null;
  const total = v.total as number;
  const ticks = places(v.ticks, total);
  return { ticks, said: places(v.said, total).filter((i) => ticks.includes(i)), total, done: v.done === true };
}

/** Anything from storage or the network as a try, or null when it is not one. Broken parts are left out, good ones stay. */
export function readTry(x: unknown): WrittenTry | null {
  if (!isObj(x) || !isKind(x.kind)) return null;
  const item = cleanItemId(x.item);
  if (!item || !Number.isInteger(x.n) || (x.n as number) < 1 || (x.n as number) > TRY_MAX) return null;
  const kept = (Array.isArray(x.kept) ? x.kept : []).flatMap((k): KeptText[] =>
    isObj(k) && (k.part === "plan" || k.part === "body") && typeof k.text === "string" && k.text.trim() && isAt(k.at) ? [{ part: k.part, text: k.text.slice(0, BODY_MAX), at: k.at }] : [],
  );
  const plan = part(x.plan, planOf);
  const body = part(x.body, bodyOf);
  const photos = part(x.photos, photosOf);
  const check = part(x.check, checkOf);
  return { kind: x.kind, item, n: x.n as number, ...(plan ? { plan } : {}), ...(body ? { body } : {}), ...(photos ? { photos } : {}), ...(check ? { check } : {}), ...(isAt(x.peek) && x.peek > 0 ? { peek: x.peek } : {}), kept: kept.slice(0, KEPT_MAX) };
}

/* ------------------------------------------------------------- joining */

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/** The part to show, and the one that lost when the two were typed apart. */
export function joinPart<T>(have: Part<T> | undefined, got: Part<T> | undefined): { win: Part<T> | undefined; lost?: Part<T> } {
  if (!have || !got) return { win: have ?? got };
  if (have.by === got.by) return { win: got.at > have.at ? got : have };
  // One was typed on top of the other: nothing is lost.
  if (got.base === have.at && have.at > 0) return { win: got };
  if (have.base === got.at && got.at > 0) return { win: have };
  if (same(have.v, got.v)) return { win: got.at > have.at ? got : have };
  return got.at > have.at ? { win: got, lost: have } : { win: have, lost: got };
}

const flat = (s: string) => s.replace(/\s+/g, " ").trim();

function keep(list: KeptText[], more: KeptText[], now: { plan: string; body: string }): KeptText[] {
  const out: KeptText[] = [];
  for (const k of [...more, ...list].sort((a, b) => b.at - a.at)) {
    const t = flat(k.text);
    // Already inside what is shown, or inside another kept copy: nothing to keep.
    if (!t || flat(now[k.part]).includes(t) || out.some((o) => o.part === k.part && flat(o.text).includes(t))) continue;
    out.push(k);
  }
  return out.slice(0, KEPT_MAX);
}

/** Two copies of the same try as one. The order of the two does not change the text that is shown (a tie keeps `have`). */
export function joinTry(have: WrittenTry | null | undefined, got: WrittenTry): WrittenTry {
  if (!have) return got;
  const plan = joinPart(have.plan, got.plan);
  const body = joinPart(have.body, got.body);
  const pics = joinPart(have.photos, got.photos);
  // Photos taken apart are all kept: a page on the phone, a page on the laptop.
  const photos = pics.win && pics.lost ? { ...pics.win, v: [...new Set([...pics.win.v, ...pics.lost.v])].slice(0, PHOTO_MAX) } : pics.win;
  const check = joinPart(have.check, got.check).win;
  const peek = Math.min(have.peek ?? Infinity, got.peek ?? Infinity);
  const lost: KeptText[] = [];
  if (plan.lost) lost.push({ part: "plan", text: plan.lost.v.join("\n"), at: plan.lost.at });
  if (body.lost) lost.push({ part: "body", text: body.lost.v, at: body.lost.at });
  const kept = keep(have.kept, [...got.kept, ...lost], { plan: plan.win?.v.join("\n") ?? "", body: body.win?.v ?? "" });
  return { kind: have.kind, item: have.item, n: have.n, ...(plan.win ? { plan: plan.win } : {}), ...(body.win ? { body: body.win } : {}), ...(photos ? { photos } : {}), ...(check ? { check } : {}), ...(Number.isFinite(peek) ? { peek } : {}), kept };
}

/** Two lists of tries (this device's and the server's) as one, first try first. */
export function joinTries(a: readonly WrittenTry[], b: readonly WrittenTry[]): WrittenTry[] {
  const by = new Map<number, WrittenTry>();
  for (const t of [...a, ...b]) by.set(t.n, joinTry(by.get(t.n), t));
  return [...by.values()].sort((x, y) => x.n - y.n);
}

/* ------------------------------------------------------------- writing */

/** The next copy of a part typed on this device. */
export function nextPart<T>(prev: Part<T> | undefined, v: T, by: string, now: number): Part<T> {
  return { v, at: Math.max(now, (prev?.at ?? 0) + 1), by, base: !prev ? 0 : prev.by === by ? prev.base : prev.at };
}

export type TryEdit = { plan?: string[]; body?: string; photos?: string[]; check?: SelfCheck; /** Our full answer was opened. */ peek?: boolean };

/** A try after the student typed or ticked something. Parts that did not change keep their time. */
export function editTry(t: WrittenTry, edit: TryEdit, by: string, now: number): WrittenTry {
  const out: WrittenTry = { ...t };
  const plan = edit.plan && planOf(edit.plan);
  const body = edit.body !== undefined ? bodyOf(edit.body) : null;
  const photos = edit.photos && photosOf(edit.photos);
  const check = edit.check && checkOf(edit.check);
  if (plan && !same(plan, t.plan?.v ?? [])) out.plan = nextPart(t.plan, plan, by, now);
  if (body !== null && body !== (t.body?.v ?? "")) out.body = nextPart(t.body, body, by, now);
  if (photos && !same(photos, t.photos?.v ?? [])) out.photos = nextPart(t.photos, photos, by, now);
  // Only before the try is marked: after that everyone reads the full answer.
  if (edit.peek && !t.peek && !t.check?.v.done) out.peek = now;
  if (check && !same(check, t.check?.v)) out.check = nextPart(t.check, check, by, now);
  return out;
}

export const emptyTry = (kind: WrittenKind, item: string, n = 1): WrittenTry => ({ kind, item, n, kept: [] });

export const isEmptyTry = (t: WrittenTry): boolean => !t.body?.v.trim() && !t.plan?.v.some((p) => p.trim()) && !t.photos?.v.length && !t.check?.v.ticks.length && !t.check?.v.done && !t.kept.length;

/** The try to open: the last one (a new first one when there is none). */
export const currentTry = (tries: readonly WrittenTry[], kind: WrittenKind, item: string): WrittenTry => tries[tries.length - 1] ?? emptyTry(kind, item);

/** "Improve it": the next try, starting from the plan and text of the last one, which is kept as it is. Null when there is nothing to improve yet or no room. */
export function improveTry(tries: readonly WrittenTry[], by: string, now: number): WrittenTry | null {
  const last = tries[tries.length - 1];
  if (!last || !last.check?.v.done || last.n >= TRY_MAX) return null;
  return editTry(emptyTry(last.kind, last.item, last.n + 1), { plan: last.plan?.v, body: last.body?.v }, by, now);
}

/* -------------------------------------------------- marks and history */

/**
 * The question's marks shared over its key points, in half marks, the first
 * points a little more. They always add up. `light`: points that only name a
 * part of the answer ("Conclusion"); they get at most one mark, and the
 * points with content share the rest.
 */
export function pointMarks(marks: number, points: number, light: readonly number[] = []): number[] {
  if (points < 1) return [];
  const halves = Math.round(marks * 2);
  const small = new Set(light.length < points ? light : []);
  const one = Math.min(2, Math.floor(halves / points));
  const heavy = points - small.size;
  const left = halves - one * small.size;
  let k = 0;
  return Array.from({ length: points }, (_, i) => {
    if (small.has(i)) return one / 2;
    const x = Math.floor(left / heavy) + (k < left % heavy ? 1 : 0);
    k++;
    return x / 2;
  });
}

/** Marks for the points ticked. */
export const scoreOf = (marks: readonly number[], ticks: Iterable<number>): number => [...new Set(ticks)].reduce((a, i) => a + (marks[i] ?? 0), 0);

export type Mark = { covered: number; total: number; done: boolean };

export const markOf = (t: WrittenTry | undefined): Mark => ({ covered: t?.check?.v.ticks.length ?? 0, total: t?.check?.v.total ?? 0, done: t?.check?.v.done ?? false });

/** For the shared answer history: true good, false due again, null not marked yet or nothing to mark by. */
export function verdictOf(t: WrittenTry | undefined): boolean | null {
  const m = markOf(t);
  return m.done && m.total ? m.covered / m.total >= GOOD_SHARE : null;
}

/** The question's id in the shared answer history (tool "long"). Long answers keep the id they always had. */
export const historyItem = (kind: WrittenKind, item: string): string => (kind === "short" ? `short:${item}` : item);

/** One line of "your answers" for a question, without the text. */
export type WrittenSummary = { kind: WrittenKind; item: string; tries: number; words: number; at: number; first: Mark | null; last: Mark | null; writing: boolean };

export const wordsIn = (s: string): number => (s.trim() ? s.trim().split(/\s+/).length : 0);

export type SummaryRow = { kind: WrittenKind; item: string; n: number; words: number; at: number; mark: Mark; peeked: boolean };

export const rowOf = (t: WrittenTry): SummaryRow => ({ kind: t.kind, item: t.item, n: t.n, words: wordsIn(t.body?.v ?? ""), at: Math.max(t.plan?.at ?? 0, t.body?.at ?? 0, t.photos?.at ?? 0, t.check?.at ?? 0), mark: markOf(t), peeked: !!t.peek });

/** Tries grouped by question, newest work first: the first and the latest finished marks show the progress. */
export function summarise(rows: readonly SummaryRow[]): WrittenSummary[] {
  const by = new Map<string, SummaryRow[]>();
  for (const r of rows) by.set(`${r.kind}:${r.item}`, [...(by.get(`${r.kind}:${r.item}`) ?? []), r]);
  return [...by.values()]
    .map((list) => {
      const s = [...list].sort((a, b) => a.n - b.n);
      const done = s.filter((r) => r.mark.done);
      const last = s[s.length - 1]!;
      return { kind: last.kind, item: last.item, tries: s.length, words: last.words, at: Math.max(...s.map((r) => r.at)), first: done[0]?.mark ?? null, last: done[done.length - 1]?.mark ?? null, writing: !last.mark.done };
    })
    .sort((a, b) => b.at - a.at);
}
