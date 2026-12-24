import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { myStreak } from "@/lib/points/data";
import { addUsed, BADGES, DAILY_GOALS, dueItems, finishLesson, istToday, isUsed, levelFor, USED_RUNS_MAX, USED_TICKETS_MAX, type LearnState, type Payout } from "@/lib/learn/engine";
import { findItem, findLesson, UNITS } from "@/lib/learn/content";
import type { Item } from "@/lib/learn/types";
import { buildSession, distractors, domainMastery, formatFor, reasonFor, recordAnswer, similarConcepts, topConfusions, typedMatches, type Format } from "@/lib/learn/adaptive";
import { ALL_CONCEPTS, conceptById, DOMAINS, type Concept, type Domain } from "@/lib/learn/concepts";
import { buildRevisionPlan, toReviseModule, type ReviseItem } from "@/lib/revise/plan";
import { MODULES } from "@/lib/study";
import { hiddenLabIds } from "@/lib/lab/marks-server";
import { caseSummaries } from "@/lib/casebook/summaries";
import { getFeatureStatus } from "@/lib/flags";
import { recordHistory, order } from "@/lib/history/server";
import { secretSeed, sign, verify } from "@/lib/games/token";
import { saveLearnState } from "@/app/(dashboard)/study/actions";
import type { Profile } from "@/lib/auth/session";
import type { SmartAnswer, SmartCheck, SmartCoach, SmartCoachCheck, SmartCoachFinish, SmartCoachStep, SmartFinish, SmartItem, SmartMore, SmartPayout, SmartPlay, SmartQuizzes, SmartRevise, SmartReviseItem } from "./contract";
import { changeMyLearnState } from "./learn-db";
import { myLearnState } from "./learn-state";
import { ApiFail } from "./respond";
import { toAppTarget } from "./target";

/**
 * Smart practice for the app: the website's coach, quiz path, lesson player
 * and revise list (src/app/(dashboard)/prep/smart/*), from the same engine
 * (src/lib/learn) and the same stored learn state.
 *
 * The difference: on the website the page grades in the browser. Here the
 * server grades. Questions go out with no key (every option id is a position
 * in an order only the server can work out), a check answers right or wrong
 * with the explanation, and the XP at the end is paid from signed receipts of
 * those checks, never from what the phone says it scored.
 */

const RUN_HOURS = 6;
const MAX_REPEATS = 2;

/* ------------------------------------------------------------ state */

async function save(next: LearnState): Promise<LearnState> {
  const r = await saveLearnState(next);
  if (!r.ok) throw new ApiFail(r.retry === false ? "forbidden" : "server_error", r.retry === false ? "Your progress can't be saved on this account." : "Couldn't save. Try again.");
  return myLearnState();
}

/* ------------------------------------------------------------ secret order */

function rngFrom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A shuffle of 0..n-1 that only the server can repeat: perm[k] is the original index shown at position k. */
export function secretOrder(itemId: string, part: string, n: number): number[] {
  const rng = rngFrom(secretSeed("app-smart", itemId, part));
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** The question as shown before answering: no key anywhere. */
export function itemView(it: Item): SmartItem {
  switch (it.kind) {
    case "mcq": {
      const p = secretOrder(it.id, "o", it.options.length);
      return { id: it.id, kind: "mcq", prompt: it.prompt, ...(it.vignette ? { vignette: it.vignette } : {}), options: p.map((orig, k) => ({ id: k, text: it.options[orig]! })) };
    }
    case "tf":
      return { id: it.id, kind: "tf", statement: it.statement };
    case "match": {
      const p = secretOrder(it.id, "r", it.pairs.length);
      return { id: it.id, kind: "match", prompt: it.prompt, left: it.pairs.map((pair, i) => ({ id: i, text: pair[0] })), right: p.map((orig, k) => ({ id: k, text: it.pairs[orig]![1] })) };
    }
    case "order": {
      const p = secretOrder(it.id, "s", it.steps.length);
      return { id: it.id, kind: "order", prompt: it.prompt, steps: p.map((orig, k) => ({ id: k, text: it.steps[orig]! })) };
    }
    case "sort": {
      const p = secretOrder(it.id, "i", it.items.length);
      return { id: it.id, kind: "sort", prompt: it.prompt, buckets: it.buckets, items: p.map((orig, k) => ({ id: k, text: it.items[orig]![0] })) };
    }
  }
}

/** Right or wrong, and the answer in words (the website's own wording). Null when the answer is not for this kind of item. */
export function gradeItem(it: Item, a: SmartAnswer): { correct: boolean; answer: string; groups?: Record<string, 0 | 1> } | null {
  if (it.kind !== a.kind) return null;
  if (it.kind === "mcq" && a.kind === "mcq") {
    const p = secretOrder(it.id, "o", it.options.length);
    return { correct: p[a.option] === it.answer, answer: it.options[it.answer]! };
  }
  if (it.kind === "tf" && a.kind === "tf") return { correct: a.value === it.answer, answer: it.answer ? "True" : "False" };
  if (it.kind === "match" && a.kind === "match") {
    const p = secretOrder(it.id, "r", it.pairs.length);
    const correct = it.pairs.every((pair, i) => {
      const orig = p[a.pairs[String(i)] ?? -1];
      // Two pairs can share the same words on the right: either copy is right.
      return orig !== undefined && it.pairs[orig]![1] === pair[1];
    }) && new Set(it.pairs.map((_, i) => a.pairs[String(i)])).size === it.pairs.length;
    return { correct, answer: it.pairs.map((x) => `${x[0]} → ${x[1]}`).join(" · ") };
  }
  if (it.kind === "order" && a.kind === "order") {
    const p = secretOrder(it.id, "s", it.steps.length);
    const correct = a.order.length === it.steps.length && a.order.every((k, at) => p[k] === at);
    return { correct, answer: it.steps.map((t, k) => `${k + 1}. ${t}`).join("  ") };
  }
  if (it.kind === "sort" && a.kind === "sort") {
    const p = secretOrder(it.id, "i", it.items.length);
    const correct = p.every((orig, k) => a.placed[String(k)] === it.items[orig]![1]);
    const groups = Object.fromEntries(p.map((orig, k) => [String(k), it.items[orig]![1]]));
    return { correct, groups, answer: it.buckets.map((name, k) => `${name}: ${it.items.filter((x) => x[1] === k).map((x) => x[0]).join(", ")}`).join(" · ") };
  }
  return null;
}

/* ------------------------------------------------------------ payout */

/** `days`: days in a row as every other screen counts them (points/data.ts myStreak). */
function payoutView(p: Payout, after: LearnState, days: number): SmartPayout {
  const lvl = levelFor(after.xp);
  return {
    stars: p.stars,
    xp: p.xp,
    lines: p.lines,
    chest: !!p.chest,
    levelUp: p.levelUp ? { to: p.levelUp.to, title: p.levelUp.title } : null,
    newBadges: p.newBadges.filter((b) => BADGES[b]).map((b) => ({ id: b, title: BADGES[b]!.title, icon: BADGES[b]!.icon })),
    streak: { count: days, usedFreeze: false },
    goalHit: p.goalHit,
    level: { level: lvl.level, title: lvl.title, toNext: lvl.nextTitle ? lvl.toNext : null, nextTitle: lvl.nextTitle },
  };
}

/** Combo over every answer in order (retries too), as the website's player counts it. */
export function maxComboOf(list: readonly { ok: boolean }[]): number {
  let c = 0;
  let m = 0;
  for (const x of list) {
    c = x.ok ? c + 1 : 0;
    m = Math.max(m, c);
  }
  return m;
}

/* ------------------------------------------------------------ more (hub) */

export async function smartMore(p: Profile): Promise<SmartMore> {
  const st = await myLearnState();
  const plan = await revisionPlan(p, st);
  let next: SmartMore["nextLesson"] = null;
  outer: for (const u of UNITS) for (const l of u.lessons) if (!(st.lessons[l.id]?.stars > 0)) {
    next = { id: l.id, title: l.title };
    break outer;
  }
  return { v: 1, revise: plan.status === "ready" ? plan.today.length : 0, coachPct: domainMastery(st.coach, "all").pct, nextLesson: next };
}

/* ------------------------------------------------------------ quiz path */

export async function smartQuizzes(): Promise<SmartQuizzes> {
  return quizzesFrom(await myLearnState());
}

function quizzesFrom(st: LearnState): SmartQuizzes {
  let next: string | null = null;
  for (const u of UNITS) for (const l of u.lessons) if (!next && !(st.lessons[l.id]?.stars > 0)) next = l.id;
  return {
    v: 1,
    units: UNITS.map((u) => ({
      id: u.id,
      title: u.title,
      tone: u.tone,
      stars: u.lessons.reduce((a, l) => a + (st.lessons[l.id]?.stars ?? 0), 0),
      max: u.lessons.length * 3,
      lessons: u.lessons.map((l) => ({ id: l.id, title: l.title, stars: st.lessons[l.id]?.stars ?? 0 })),
    })),
    next,
    badges: Object.entries(BADGES).map(([id, b]) => ({ id, title: b.title, text: b.text, icon: b.icon, has: st.badges.includes(id) })),
    dailyGoal: st.dailyGoal,
    goals: [...DAILY_GOALS],
  };
}

export async function setDailyGoal(goal: number): Promise<SmartQuizzes> {
  if (!(DAILY_GOALS as readonly number[]).includes(goal)) throw new ApiFail("bad_request", "Pick one of the goals.");
  const st = await myLearnState();
  if (st.dailyGoal === goal) return quizzesFrom(st);
  return quizzesFrom(await save({ ...st, dailyGoal: goal }));
}

/* ------------------------------------------------------------ lesson play */

/** A fresh random run id (also used for coach tickets). */
const newId = () => randomBytes(9).toString("base64url");
/** A short key for "this item was checked in this run" (fits the used list). */
const itemKey = (run: string, itemId: string) => `L:${run}:${createHash("sha256").update(itemId).digest("base64url").slice(0, 12)}`;

const NO_COUNT = "That round can't be counted. Start it again.";
const FULL = "Too many tries at once. Try again later.";
const expiresAt = (t: number) => t + RUN_HOURS * 3600_000;

/** The run a lesson or review was dealt: its id and the questions in it. Signed (no answers in it). */
type RunToken = { k: "run"; u: string; l: string; n: string; items: string[]; t: number };

function readRun(p: Profile, lessonId: string, token: string): RunToken {
  const r = verify<RunToken>(token);
  if (!r || r.k !== "run" || r.u !== p.id || r.l !== lessonId || typeof r.n !== "string" || !Array.isArray(r.items) || typeof r.t !== "number" || Date.now() - r.t > RUN_HOURS * 3600_000) throw new ApiFail("bad_request", NO_COUNT);
  return r;
}

export async function smartPlay(p: Profile, lessonId: string): Promise<SmartPlay | null> {
  let items: Item[];
  let title: string;
  if (lessonId === "review") {
    const st = await myLearnState();
    items = dueItems(st, istToday())
      .map((id) => findItem(id))
      .filter((x): x is Item => Boolean(x))
      .slice(0, 12);
    title = "Review";
  } else {
    const found = findLesson(lessonId);
    if (!found) return null;
    // Never-seen questions first, then wrong ones, right ones last (src/lib/history).
    const ids = await order(p.id, "learn", found.lesson.items.map((it) => it.id));
    const rank = new Map(ids.map((id, i) => [id, i]));
    items = [...found.lesson.items].sort((a, b) => (rank.get(a.id) ?? ids.length) - (rank.get(b.id) ?? ids.length));
    title = found.lesson.title;
  }
  const run: RunToken = { k: "run", u: p.id, l: lessonId, n: newId(), items: items.map((it) => it.id), t: Date.now() };
  return { v: 1, id: lessonId, title, mode: lessonId === "review" ? "review" : "lesson", items: items.map(itemView), run: sign(run) };
}

/** One check. `f`: the first check of this item in this run (only these count). */
type Receipt = { k: "lesson"; u: string; l: string; n: string; i: string; ok: boolean; f: boolean; t: number };

/**
 * Grade one answer. The first check of an item in a run is remembered in the
 * learn state (bounded), so a second check of the same item is never a first
 * try, whatever the phone says; only first checks write the answer history.
 */
export async function smartCheck(p: Profile, lessonId: string, runToken: string, itemId: string, answer: SmartAnswer): Promise<SmartCheck | null> {
  const run = readRun(p, lessonId, runToken);
  if (!run.items.includes(itemId)) throw new ApiFail("bad_request", "That question is not in this round.");
  const it = lessonId === "review" ? findItem(itemId) : findLesson(lessonId)?.lesson.items.find((x) => x.id === itemId);
  if (!it) return null;
  const g = gradeItem(it, answer);
  if (!g) throw new ApiFail("bad_request", "That answer doesn't fit this question.");
  const st = await myLearnState();
  // Review grades only questions that are due today.
  if (lessonId === "review" && !dueItems(st, istToday()).includes(itemId)) throw new ApiFail("bad_request", "That question is not due for review.");
  const key = itemKey(run.n, itemId);
  const now = Date.now();
  // Conditional on the row not changing in between: of two checks at the same moment, one is first.
  let first = false;
  let full = false;
  await changeMyLearnState((s) => {
    first = false;
    full = false;
    if (isUsed(s.usedTickets, key, now)) return s;
    const used = addUsed(s.usedTickets, key, expiresAt(run.t), now, USED_TICKETS_MAX);
    if (!used) {
      full = true;
      return s;
    }
    first = true;
    return { ...s, usedTickets: used };
  });
  if (full) throw new ApiFail("rate_limited", FULL);
  if (first) await recordHistory(p.id, "learn", [{ item: it.id, correct: g.correct }]).catch(() => false);
  const receipt: Receipt = { k: "lesson", u: p.id, l: lessonId, n: run.n, i: it.id, ok: g.correct, f: first, t: Date.now() };
  return { correct: g.correct, answer: g.answer, ...(g.groups ? { groups: g.groups } : {}), student: it.student, clinician: it.clinician, receipt: sign(receipt) };
}

/** Receipts of this student and this run, oldest first, unchanged. */
function readReceipts<T extends { u: string; t: number; k: string; n: string }>(p: Profile, kind: T["k"], run: string, tokens: readonly string[], fits: (r: T) => boolean): T[] {
  const out: T[] = [];
  const now = Date.now();
  for (const tok of tokens) {
    const r = verify<T>(tok);
    if (!r || r.k !== kind || r.u !== p.id || r.n !== run || typeof r.t !== "number" || now - r.t > RUN_HOURS * 3600_000 || r.t > now + 60_000 || !fits(r)) throw new ApiFail("bad_request", NO_COUNT);
    out.push(r);
  }
  return out.map((r, i) => ({ r, i })).sort((a, b) => a.r.t - b.r.t || a.i - b.i).map((x) => x.r);
}

/** The first-try answer of every question in the run, in the order answered; null when one is missing or extra. */
export function firstTries(items: readonly string[], list: readonly { i: string; ok: boolean; f: boolean }[]): { id: string; correct: boolean }[] | null {
  const out: { id: string; correct: boolean }[] = [];
  for (const r of list) {
    if (!r.f) continue;
    if (!items.includes(r.i) || out.some((a) => a.id === r.i)) return null;
    out.push({ id: r.i, correct: r.ok });
  }
  return out.length === items.length ? out : null;
}

export async function smartFinish(p: Profile, lessonId: string, runToken: string, tokens: readonly string[]): Promise<SmartFinish | null> {
  const found = lessonId === "review" ? null : findLesson(lessonId);
  if (lessonId !== "review" && !found) return null;
  const run = readRun(p, lessonId, runToken);
  const list = readReceipts<Receipt>(p, "lesson", run.n, tokens, (r) => r.l === lessonId);
  // Every question of the run, each by its first check: nothing left out, nothing picked.
  const answers = firstTries(run.items, list);
  if (!answers || !answers.length) throw new ApiFail("bad_request", NO_COUNT);
  const result = {
    lessonId: found ? found.lesson.id : "review",
    kind: (found ? "lesson" : "review") as "lesson" | "review",
    answers,
    maxCombo: maxComboOf(list),
    unitLessons: found?.unit.lessons.map((l) => l.id),
    reviewRight: found ? undefined : answers.filter((a) => a.correct).length,
  };
  const paid = await payOnce(run.n, run.t, (s, today, roll) => finishLesson(s, result, today, roll));
  return { payout: payoutView(paid.payout, paid.state, (await myStreak(p.id, paid.state)).days) };
}

/**
 * Pay a round once: the run is marked used in the same conditional write as
 * the XP, so of two finishes at the same moment only one pays. The roll is
 * drawn once, outside, so a re-run of the change gives the same payout.
 */
async function payOnce(n: string, issued: number, pay: (s: LearnState, today: string, roll: number) => { state: LearnState; payout: Payout }): Promise<{ state: LearnState; payout: Payout }> {
  const now = Date.now();
  const today = istToday();
  const roll = Math.random();
  let out: Payout | null = null;
  let refused: "used" | "full" | null = null;
  const after = await changeMyLearnState((s) => {
    out = null;
    refused = null;
    if (isUsed(s.usedRuns, n, now)) {
      refused = "used";
      return s;
    }
    const used = addUsed(s.usedRuns, n, expiresAt(issued), now, USED_RUNS_MAX);
    if (!used) {
      refused = "full";
      return s;
    }
    const r = pay(s, today, roll);
    out = r.payout;
    return { ...r.state, usedRuns: used };
  });
  if (refused === "used") throw new ApiFail("conflict", "This round was already counted.");
  if (refused === "full" || !out) throw new ApiFail("rate_limited", FULL);
  return { state: after, payout: out };
}

/* ------------------------------------------------------------ coach */

/** One ask, sealed: the run, a single-use id, the concept and the options. */
type Ticket = { u: string; d: string; n: string; id: string; c: string; f: Format; o: string[]; s?: string; r: number; t: number };
type CoachReceipt = { k: "coach"; u: string; d: string; n: string; c: string; ok: boolean; r: number; b: number; t: number };
/** The session as dealt, sealed: its run id and the concepts first asked in it. */
type CoachRun = { k: "crun"; u: string; d: string; n: string; ids: string[]; t: number };

function key(): Buffer {
  // Derived from the games secret (src/lib/games/token.ts), never sent anywhere.
  return createHash("sha256").update(`app-smart-seal|${sign({ purpose: "app-smart-seal" })}`).digest();
}
/** Sealed, not just signed: a coach ticket holds the right answer, so the phone must not be able to read it. */
export function seal(payload: object): string {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([c.update(JSON.stringify(payload), "utf8"), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString("base64url");
}
export function unseal<T>(token: unknown): T | null {
  if (typeof token !== "string" || token.length > 4000) return null;
  try {
    const raw = Buffer.from(token, "base64url");
    if (raw.length < 29) return null;
    const d = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
    d.setAuthTag(raw.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()]).toString("utf8")) as T;
  } catch {
    return null;
  }
}

const shuffle = <T,>(a: readonly T[]): T[] => {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
};

const domainOf = (d: string | null | undefined): Domain | "all" => (DOMAINS.some((x) => x.id === d) ? (d as Domain) : "all");
const titleOf = (d: Domain | "all") => (d === "all" ? "Mixed coaching" : DOMAINS.find((x) => x.id === d)?.title ?? "Coach");

function teachStep(c: Concept, st: LearnState, reason: string): SmartCoachStep {
  const confused = (st.coach.concepts[c.id]?.miss ?? []).map(conceptById).filter((x): x is Concept => Boolean(x));
  const near = confused.length ? confused : similarConcepts(c, 2);
  return {
    kind: "teach",
    reason,
    domain: DOMAINS.find((d) => d.id === c.domain)?.title ?? "",
    term: c.term,
    meaning: c.student,
    clinician: c.clinician,
    hook: c.hook ?? null,
    mixed: confused.length > 0,
    near: near.map((n) => ({ term: n.term, meaning: n.student })),
  };
}

function askStep(p: Profile, domain: string, run: string, c: Concept, st: LearnState, reason: string, repeat: number, forceEasy: boolean): SmartCoachStep {
  const lvl = st.coach.concepts[c.id]?.lvl ?? 0;
  const format: Format = forceEasy ? "pick-term" : formatFor(lvl, Math.random);
  const ds = distractors(c, st.coach, 3, Math.random);
  const ids = shuffle([c.id, ...ds.map((d) => d.id)]);
  const tfShown = format === "tf" ? (Math.random() < 0.5 ? c.id : (ds[0]?.id ?? c.id)) : undefined;
  const ticket: Ticket = { u: p.id, d: domain, n: run, id: newId(), c: c.id, f: format, o: format === "pick-term" || format === "pick-meaning" ? ids : [], ...(tfShown ? { s: tfShown } : {}), r: repeat, t: Date.now() };
  const prompt = format === "pick-term" ? "Which term is this?" : format === "pick-meaning" ? "What does this mean?" : format === "tf" ? "True or false?" : "Type the term";
  const question = format === "pick-meaning" ? c.term : format === "tf" ? `${c.term} means: "${conceptById(tfShown!)!.student}"` : `"${c.student}"`;
  const options = format === "pick-term" ? ids.map((id, k) => ({ id: String(k), text: conceptById(id)!.term })) : format === "pick-meaning" ? ids.map((id, k) => ({ id: String(k), text: conceptById(id)!.student })) : [];
  return { kind: "ask", reason, format, prompt, question, options, ticket: seal(ticket) };
}

export async function smartCoach(p: Profile, domainRaw: string | null): Promise<SmartCoach> {
  const domain = domainOf(domainRaw);
  const st = await myLearnState();
  const today = istToday();
  const steps: SmartCoachStep[] = [];
  const n = newId();
  const ids: string[] = [];
  for (const id of buildSession(st.coach, domain, today, Math.random, 10)) {
    const c = conceptById(id);
    if (!c || ids.includes(id)) continue;
    ids.push(id);
    const cs = st.coach.concepts[id];
    const reason = reasonFor(id, st.coach, today);
    if (!cs || cs.teach) steps.push(teachStep(c, st, reason));
    steps.push(askStep(p, domain, n, c, st, reason, 0, !cs));
  }
  const run: CoachRun = { k: "crun", u: p.id, d: domain, n, ids, t: Date.now() };
  return {
    v: 1,
    domain,
    title: titleOf(domain),
    domains: DOMAINS.map((d) => ({ id: d.id, title: d.title })),
    mastery: domainMastery(st.coach, domain),
    mixups: topConfusions(st.coach, 3).map((x) => ({ a: x.a.term, b: x.b.term, times: x.times })),
    steps,
    run: seal(run),
  };
}

export async function smartCoachCheck(p: Profile, ticketRaw: string, pick: string | null, typed: string | null): Promise<SmartCoachCheck> {
  const tk = unseal<Ticket>(ticketRaw);
  if (!tk || tk.u !== p.id || typeof tk.id !== "string" || typeof tk.n !== "string" || Date.now() - tk.t > RUN_HOURS * 3600_000) throw new ApiFail("bad_request", "That question can't be checked. Start the session again.");
  const c = conceptById(tk.c);
  if (!c) throw new ApiFail("bad_request", "That question can't be checked. Start the session again.");
  let correct = false;
  let picked: string | undefined;
  if (tk.f === "pick-term" || tk.f === "pick-meaning") {
    const chosen = tk.o[Number(pick)];
    if (pick === null || chosen === undefined) throw new ApiFail("bad_request", "Pick an answer.");
    correct = chosen === c.id;
    picked = correct ? undefined : chosen;
  } else if (tk.f === "tf") {
    if (pick !== "true" && pick !== "false") throw new ApiFail("bad_request", "Pick true or false.");
    const truth = tk.s === c.id;
    correct = (pick === "true") === truth;
    picked = correct || truth ? undefined : tk.s;
  } else {
    const t = (typed ?? "").slice(0, 120);
    if (!t.trim()) throw new ApiFail("bad_request", "Type your answer.");
    correct = typedMatches(t, c.term);
    picked = correct ? undefined : ALL_CONCEPTS.find((x) => x.id !== c.id && typedMatches(t, x.term))?.id;
  }
  // Each ask is checked once: a second try at the same ticket is refused, so no answer can be picked after seeing the first.
  // Conditional write: of two checks of one ticket at the same moment, one counts and the other is refused.
  const usedId = `C:${tk.id}`;
  const now = Date.now();
  const today = istToday();
  let before = 0;
  let refused: "used" | "full" | null = null;
  const after = await changeMyLearnState((s) => {
    refused = null;
    before = s.coach.concepts[c.id]?.lvl ?? 0;
    if (isUsed(s.usedTickets, usedId, now)) {
      refused = "used";
      return s;
    }
    const used = addUsed(s.usedTickets, usedId, expiresAt(tk.t), now, USED_TICKETS_MAX);
    if (!used) {
      refused = "full";
      return s;
    }
    return { ...s, coach: recordAnswer(s.coach, c.id, correct, today, picked), usedTickets: used };
  });
  if (refused === "used") throw new ApiFail("conflict", "That question was already answered.");
  if (refused === "full") throw new ApiFail("rate_limited", FULL);
  const again: SmartCoachStep[] = !correct && tk.r < MAX_REPEATS ? [teachStep(c, after, "Let's lock this one in"), askStep(p, tk.d, tk.n, c, after, "Second chance", tk.r + 1, true)] : [];
  const pc = picked ? conceptById(picked) : undefined;
  const receipt: CoachReceipt = { k: "coach", u: p.id, d: tk.d, n: tk.n, c: c.id, ok: correct, r: tk.r, b: before, t: Date.now() };
  return {
    correct,
    term: c.term,
    meaning: c.student,
    clinician: c.clinician,
    level: Math.min(5, after.coach.concepts[c.id]?.lvl ?? 0),
    picked: pc ? { term: pc.term, meaning: pc.student } : null,
    again,
    receipt: sign(receipt),
  };
}

export async function smartCoachFinish(p: Profile, domainRaw: string, runToken: string, tokens: readonly string[]): Promise<SmartCoachFinish> {
  const domain = domainOf(domainRaw);
  const run = unseal<CoachRun>(runToken);
  if (!run || run.k !== "crun" || run.u !== p.id || run.d !== domain || !Array.isArray(run.ids) || Date.now() - run.t > RUN_HOURS * 3600_000) throw new ApiFail("bad_request", NO_COUNT);
  const list = readReceipts<CoachReceipt>(p, "coach", run.n, tokens, (r) => r.d === domain);
  // Only the first ask of each concept counts (a second chance only teaches), and every concept of the session must be there.
  const answers = firstTries(run.ids, list.map((r) => ({ i: r.c, ok: r.ok, f: r.r === 0 })));
  if (!answers || !answers.length) throw new ApiFail("bad_request", NO_COUNT);
  const before = new Map(list.filter((r) => r.r === 0).map((r) => [r.c, r.b] as const));
  const maxCombo = maxComboOf(list);
  const { state: after, payout } = await payOnce(run.n, run.t, (s, today, roll) => finishLesson(s, { lessonId: `coach-${domain}`, kind: "coach", answers, maxCombo }, today, roll));
  return {
    payout: payoutView(payout, after, (await myStreak(p.id, after)).days),
    changed: answers.map((a) => ({ term: conceptById(a.id)?.term ?? a.id, before: before.get(a.id) ?? 0, after: after.coach.concepts[a.id]?.lvl ?? 0 })),
  };
}

/* ------------------------------------------------------------ revise */

async function revisionPlan(p: Profile, st: LearnState) {
  const isAdmin = p.role === "admin";
  // Lab re-checks are listed only when the Lab is open (the website's rule).
  const lab = isAdmin || (await getFeatureStatus("lab").catch(() => "locked")) === "unlocked";
  const caseTitles = lab ? Object.fromEntries(caseSummaries().map((c) => [c.id, c.title])) : {};
  return buildRevisionPlan(st, istToday(), MODULES.map(toReviseModule), { lab, caseTitles, hiddenLab: lab && !isAdmin ? await hiddenLabIds() : [] });
}

function reviseItem(it: ReviseItem): SmartReviseItem {
  let open: SmartReviseItem["open"];
  if (it.kind === "review") open = { screen: "review" };
  else if (it.kind === "coach") open = { screen: "coach", domain: new URL(it.href, "https://x.invalid").searchParams.get("domain") ?? "all" };
  else open = { screen: "target", target: toAppTarget(it.href) };
  return { id: it.id, kind: it.kind, title: it.title, why: it.why, minutes: it.minutes, open };
}

export async function smartRevise(p: Profile): Promise<SmartRevise> {
  const plan = await revisionPlan(p, await myLearnState());
  return {
    v: 1,
    status: plan.status,
    today: plan.today.map(reviseItem),
    minutes: plan.minutes,
    later: plan.later.map((l) => ({ ...reviseItem(l), when: l.when })),
    week: plan.week,
  };
}
