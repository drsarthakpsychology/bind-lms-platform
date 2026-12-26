import "server-only";
import { halfDoneDays, halfDoneSince } from "@/lib/games/daily/half-server";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows, allRowsIn, type Rows } from "@/lib/db/all-rows";
import { keepAlive, tracked } from "@/lib/db/keep-alive";
import { DbUnreachableError, isDbUnreachable } from "@/lib/db/unreachable";
import { localDate } from "@/lib/clinic/time";
import { addDays, liveStreak, type LearnState } from "@/lib/learn/engine";
import { istToday } from "@/lib/practice/streaks";
import { difficultyOf, MIN_ANSWERS_FOR_B } from "@/lib/leagues/points";
import { istMidnightUtc, previousWeek, weekOf } from "@/lib/leagues/week";
import { count, daysOf, settle, type Counts, type Fact, type WeekFacts, type WeekPoints, type Weeks, allTime } from "./rules";
import { switchOn } from "@/lib/ops/app-settings";
import type { Week2, Weeks2 } from "./v2-rules";
import { streakOf, type Streak } from "./streak";

/**
 * Points from saved records, with the server key. Older weeks come from the
 * kept totals (weekly_points); this week and last week are worked out again
 * from the records, so a late attendance mark still counts. Before the
 * database step there are no kept totals and every week is worked out.
 *
 * Pages share one count in two parts, so a refresh is small: answers up to the
 * day before yesterday (the long lists) are counted a few times a day, and
 * everything else, answers since then included, every few minutes. Both are
 * refreshed behind the scenes, and a refresh that fails keeps the old numbers.
 */
type Admin = ReturnType<typeof createAdminClient>;

/** A read that did not finish. Points are never built from half the records. */
export class PointsReadError extends Error {
  readonly dbUnreachable: boolean;
  constructor(what: string, error: { code?: string; message?: string } | null) {
    super(`points: the ${what} read failed (${`${error?.code ?? ""} ${error?.message ?? ""}`.trim() || "no details"})`);
    this.name = "PointsReadError";
    this.dbUnreachable = isDbUnreachable(error) || error instanceof DbUnreachableError;
  }
}

const missing = (e: { code?: string; message?: string } | null) => Boolean(e && (["42P01", "42703", "PGRST204", "PGRST205"].includes(e.code ?? "") || /does not exist|schema cache|could not find/i.test(e.message ?? "")));

/** The rows, or nothing when the table is not there yet. Any other failure stops the count. */
export function rowsOf<T>(what: string, r: Rows<T>): T[] {
  if (r.error && !missing(r.error)) throw new PointsReadError(what, r.error);
  return r.data ?? [];
}

/** With the newest columns when they are there, else without them. */
async function either<T>(what: string, full: () => Promise<Rows<T>>, plain: () => Promise<Rows<T>>): Promise<T[]> {
  const r = await full();
  return rowsOf(what, r.error && missing(r.error) ? await plain() : r);
}

/**
 * Questions known to be medium or hard; every other one counts as easy. Only
 * rows that can be either (see difficultyOf) are asked for: most of the table
 * has no answers yet.
 */
export async function readLevels(admin: Admin): Promise<Map<string, 2 | 3>> {
  type Row = { item: string; b: number | null; n: number | null };
  const rows = () => admin.from("item_stats").select("item, b, n").gte("b", -0.2);
  const [answered, seeded] = await Promise.all([allRows<Row>(() => rows().gte("n", MIN_ANSWERS_FOR_B).order("item")), allRows<Row>(() => rows().eq("n", 0).neq("b", 0).order("item"))]);
  const out = new Map<string, 2 | 3>();
  for (const r of [...rowsOf("question levels", answered), ...rowsOf("question levels", seeded)]) {
    const d = difficultyOf(r);
    if (d > 1) out.set(r.item, d as 2 | 3);
  }
  return out;
}

/** Lists that are not marked questions: saved places in a run, the experiments, and the daily case (read from its own table). */
export const NOT_QUESTIONS = new Set(["testing", "placement", "daily"]);

type Answer = { user_id: string; tool: string; item: string; last_seen_at: string; last_correct: boolean | null; seen_count: number; first_at?: string | null; first_ok?: boolean | null };
type Prep = { user_id: string; item: string; last_at: string | null; right_n: number | null; wrong_n: number | null; first_at?: string | null; first_ok?: boolean | null };

/** A read of everyone's rows, or of one student's. */
const only = <Q,>(q: Q, user?: string): Q => (user ? (q as { eq: (col: string, v: string) => Q }).eq("user_id", user) : q);

/** Facts on the days from `from` up to, not with, `to`. */
function collector(from: string, to?: string) {
  const out: Fact[] = [];
  const dayIn = (at: string | null | undefined): string | null => {
    const t = at ? Date.parse(at) : NaN;
    if (!Number.isFinite(t)) return null;
    const d = localDate(t);
    return d >= from && (!to || d < to) ? d : null;
  };
  const day = (user: string, at: string | null | undefined) => {
    const d = dayIn(at);
    if (d) out.push({ kind: "day", user, day: d });
  };
  const right = (user: string, at: string | null | undefined, level: 1 | 2 | 3) => {
    const d = dayIn(at);
    if (d) out.push({ kind: "right", user, day: d, level });
  };
  return { out, dayIn, day, right };
}

/**
 * The long lists: answers in the tools and in the practice papers, on the days from `from` up to, not with, `to`.
 * `user`: that student's rows only, for their days (how hard a question is does not matter then, so it is not read).
 */
export async function readAnswerFacts(admin: Admin, from: string, to?: string, user?: string): Promise<Fact[]> {
  const since = istMidnightUtc(from).toISOString();
  const answersQ = (cols: string) => () => allRows<Answer>(() => only(admin.from("answer_history").select(cols).gte("last_seen_at", since), user).order("user_id").order("tool").order("item"));
  const prepQ = (cols: string) => () => allRows<Prep>(() => only(admin.from("prep_answers").select(cols).gte("last_at", since), user).order("user_id").order("item"));
  const A = "user_id, tool, item, last_seen_at, last_correct, seen_count";
  const P = "user_id, item, last_at, right_n, wrong_n";
  const [levels, answers, prep] = await Promise.all([
    user ? new Map<string, 2 | 3>() : readLevels(admin),
    either("answers", answersQ(`${A}, first_at, first_ok`), answersQ(A)),
    either("practice answers", prepQ(`${P}, first_at, first_ok`), prepQ(P)),
  ]);
  const { out, day, right } = collector(from, to);

  for (const r of answers) {
    if (r.tool.startsWith("p:")) continue;
    day(r.user_id, r.last_seen_at);
    if (NOT_QUESTIONS.has(r.tool)) continue;
    day(r.user_id, r.first_at);
    const level = levels.get(r.item) ?? levels.get(`${r.tool}:${r.item}`) ?? 1;
    if (r.first_ok === undefined ? r.last_correct === true && r.seen_count === 1 : r.first_ok === true) right(r.user_id, r.first_ok === undefined ? r.last_seen_at : r.first_at, level);
  }
  for (const r of prep) {
    const n = (r.right_n ?? 0) + (r.wrong_n ?? 0);
    if (!n) continue; // only saved for later
    day(r.user_id, r.last_at);
    day(r.user_id, r.first_at);
    if (r.first_ok === undefined ? r.right_n === 1 && n === 1 : r.first_ok === true) right(r.user_id, r.first_ok === undefined ? r.last_at : r.first_at, levels.get(`prep:${r.item}`) ?? 1);
  }
  return out;
}

/**
 * The short lists: daily cases, study days, classes, OPD days and accepted cases, from the day `from` on.
 * `user`: that student's rows only, for their days (accepted cases never make a day, so they are not read).
 */
export async function readDayFacts(admin: Admin, from: string, user?: string): Promise<Fact[]> {
  type Came = { session_id: string; user_id: string };
  const nothing = <T,>(): Promise<T[]> => Promise.resolve([]);
  const [half, daily, learn, sessions, papers, handLogs, mine] = await Promise.all([
    user ? halfDoneDays(admin, user).then((days) => days.filter((d) => d >= from).map((d) => ({ user_id: user, day: d }))) : halfDoneSince(admin, from),
    allRows<{ user_id: string; day: string; status: string }>(() => only(admin.from("daily_case_results").select("user_id, day, status").eq("mode", "daily").gte("day", from), user).order("id")).then((r) => rowsOf("daily case", r)),
    allRows<{ user_id: string; history: unknown }>(() => only(admin.from("learn_progress").select("user_id, history:state->history"), user).order("user_id")).then((r) => rowsOf("study days", r)),
    allRows<{ id: string; date: string; status: string }>(() => admin.from("clinic_sessions").select("id, date, status").gte("date", from).order("id")).then((r) => rowsOf("sessions", r)),
    // Few rows, and all of them: a day's cases belong to the week its PDF was first accepted.
    user ? nothing<{ case_id: string; reviewed_at: string | null }>() : allRows<{ case_id: string; reviewed_at: string | null }>(() => admin.from("clinic_case_papers").select("case_id, reviewed_at").eq("status", "approved").order("id")).then((r) => rowsOf("case papers", r)),
    user ? nothing<{ assignment_id: string }>() : allRows<{ assignment_id: string }>(() => admin.from("clinic_case_logs").select("assignment_id").eq("source", "admin").order("id")).then((r) => rowsOf("case logs", r)),
    // One student's own attendance is a short list, so it does not wait for the sessions.
    user ? allRows<Came>(() => admin.from("clinic_attendance").select("session_id, user_id").eq("user_id", user).not("in_at", "is", null).order("id")).then((r) => rowsOf("attendance", r)) : null,
  ]);
  const { out, dayIn } = collector(from);
  // Risk and a first diagnosis done is a day done, even while the rest of the work-up waits.
  for (const r of half) out.push({ kind: "day", user: r.user_id, day: r.day });
  for (const r of daily) {
    if (r.status !== "solved" && r.status !== "lost") continue;
    out.push(r.status === "solved" ? { kind: "right", user: r.user_id, day: r.day, level: 3 } : { kind: "day", user: r.user_id, day: r.day });
  }
  for (const r of learn) {
    if (!r.history || typeof r.history !== "object") continue;
    for (const [d, xp] of Object.entries(r.history as Record<string, unknown>)) if (d >= from && Number(xp) > 0) out.push({ kind: "day", user: r.user_id, day: d });
  }

  // Classes and OPD days attended: once a day, however many sessions that day had.
  const dateOf = new Map(sessions.filter((s) => s.status !== "cancelled").map((s) => [s.id, s.date]));
  const came = mine ? mine.filter((a) => dateOf.has(a.session_id)) : rowsOf<Came>("attendance", await allRowsIn([...dateOf.keys()], (c) => admin.from("clinic_attendance").select("session_id, user_id").in("session_id", c).not("in_at", "is", null).order("id")));
  for (const key of new Set(came.map((a) => `${a.user_id}|${dateOf.get(a.session_id)}`))) {
    const [user, d] = key.split("|");
    out.push({ kind: "attended", user, day: d });
  }

  // Cases count when the admin accepted the day's PDF, or wrote the count themself.
  const accepted = new Map<string, string>();
  if (papers.length) {
    const recs = rowsOf<{ id: string; assignment_id: string | null }>("case records", await allRowsIn(papers.map((p) => p.case_id), (c) => admin.from("clinic_case_records").select("id, assignment_id").in("id", c).order("id")));
    const visitOf = new Map(recs.map((r) => [r.id, r.assignment_id]));
    for (const p of papers) {
      const visit = visitOf.get(p.case_id);
      if (!visit || !p.reviewed_at) continue;
      const first = accepted.get(visit);
      if (!first || p.reviewed_at < first) accepted.set(visit, p.reviewed_at);
    }
  }
  const visits = [...new Set([...accepted.keys(), ...handLogs.map((l) => l.assignment_id)])];
  const logs = rowsOf<{ assignment_id: string; user_id: string; cases: number; absent: boolean; created_at: string }>("accepted cases", await allRowsIn(visits, (c) => admin.from("clinic_case_logs").select("assignment_id, user_id, cases, absent, created_at").in("assignment_id", c).order("id")));
  for (const l of logs) {
    const d = dayIn(accepted.get(l.assignment_id) ?? l.created_at);
    if (d && !l.absent && l.cases > 0) out.push({ kind: "cases", user: l.user_id, day: d, n: l.cases });
  }
  return out;
}

export type KeptRow = { week: string; user_id: string; questions: number; days: number; cases: number; attendance: number; total: number; day_mask: number };
/** Every record from the day `from` (a Monday) on that can earn points. */
export async function readFacts(admin: Admin, from: string): Promise<Fact[]> {
  const [a, b] = await Promise.all([readAnswerFacts(admin, from), readDayFacts(admin, from)]);
  return a.concat(b);
}

const KEPT = "week, user_id, questions, days, cases, attendance, total, day_mask";

const fromKept = (r: KeptRow): WeekPoints => ({ questions: r.questions, days: r.days, cases: r.cases, attendance: r.attendance, total: r.total, mask: r.day_mask });
export const toKept = (week: string, user: string, p: WeekPoints): KeptRow => ({ week, user_id: user, questions: p.questions, days: p.days, cases: p.cases, attendance: p.attendance, total: p.total, day_mask: p.mask });

/** Long before the first record: used when nothing is kept yet. */
const BEGINNING = "2025-01-06";

export type PointsNow = { today: string; week: string; weeks: Weeks; /** The Monday the fresh count started from. */ from: string; /** The database step has run. */ ready: boolean; /** 2: the new rule is on (v2-rules.ts). Absent: the old one. */ rule?: 2 };

/** Nothing kept: count it all. The refresh was off for a while: count from the last kept week on. */
export const startOf = (newest: string, week: string) => (!newest ? BEGINNING : newest < previousWeek(week) ? newest : previousWeek(week));

/** The kept totals, and the Monday to count from: closed weeks are kept, this week and last week are counted. */
async function readKept(admin: Admin, week: string): Promise<{ rows: KeptRow[]; from: string; ready: boolean }> {
  const kept = await allRows<KeptRow>(() => admin.from("weekly_points").select(KEPT).order("week").order("user_id"));
  const rows = rowsOf("kept weeks", kept);
  const from = startOf(rows.reduce((a, r) => (r.week > a ? r.week : a), ""), week);
  return { rows: rows.filter((r) => r.week < from), from, ready: !kept.error };
}

function addKept(weeks: Weeks, rows: readonly KeptRow[]): Weeks {
  for (const r of rows) {
    let people = weeks.get(r.week);
    if (!people) weeks.set(r.week, (people = new Map()));
    people.set(r.user_id, fromKept(r));
  }
  return weeks;
}

/** Every week's points, read now (for the jobs): kept totals for closed weeks, records for this week and last week. */
export async function readPoints(admin: Admin = createAdminClient(), now: Date = new Date()): Promise<PointsNow> {
  const today = istToday(now);
  const week = weekOf(today);
  const { rows, from, ready } = await readKept(admin, week);
  return { today, week, weeks: addKept(settle(count(await readFacts(admin, from), today)), rows), from, ready };
}

type PackedCounts = [string, [string, WeekFacts][]][];
const pack = (c: Counts): PackedCounts => [...c].map(([w, m]) => [w, [...m]]);
const unpack = (p: PackedCounts): Counts => new Map(p.map(([w, m]) => [w, new Map(m)]));

/** Answers before the day `to`, counted, and the kept weeks. It stays true until someone answers one of those questions again, so it is kept for hours. */
export type Closed = { from: string; to: string; ready: boolean; kept: KeptRow[]; counts: PackedCounts };
export async function readClosed(admin: Admin = createAdminClient(), now: Date = new Date(), onDays?: (from: string, to: string) => void): Promise<Closed> {
  const today = istToday(now);
  const to = addDays(today, -1);
  const { rows, from, ready } = await readKept(admin, weekOf(today));
  onDays?.(from, to);
  return { from, to, ready, kept: rows, counts: pack(count(await readAnswerFacts(admin, from, to), today)) };
}

/** Everything the closed part does not have: answers from the day `to` on, and the short lists in full (a late attendance mark still counts). */
export async function readRecent(from: string, to: string, admin: Admin = createAdminClient(), now: Date = new Date()): Promise<PackedCounts> {
  const [a, b] = await Promise.all([readAnswerFacts(admin, to), readDayFacts(admin, from)]);
  return pack(count(a.concat(b), istToday(now)));
}

/** The two parts as points. Today comes from the clock, so an old copy never shows last week as this week. */
export function joinPoints(closed: Closed, recent: PackedCounts, now: Date = new Date()): PointsNow {
  const today = istToday(now);
  return { today, week: weekOf(today), from: closed.from, ready: closed.ready, weeks: addKept(settle(unpack(closed.counts), unpack(recent)), closed.kept) };
}

export const CLOSED_TTL_SECONDS = 6 * 60 * 60;
export const POINTS_TTL_SECONDS = 300;
/** After a read failed with no old numbers to show: this long before the database is asked again. */
const REST_MS = 30_000;

/**
 * A read shared by everyone. A refresh that fails keeps the numbers this
 * server showed last for one more round (one short warning, no error for
 * every visitor); with none to show, it rests before it asks again.
 */
export function steady<A extends string[], T>(name: string, seconds: number, read: (...a: A) => Promise<T>): (...a: A) => Promise<T> {
  // By what was asked: an answer for other days must never stand in.
  let last: { key: string; value: T } | null = null;
  let rest: { until: number; error: unknown } | null = null;
  // Made on first use: a file that only imports this one must not need the shared cache.
  let shared: ((...a: A) => Promise<T>) | null = null;
  const refresh = async (...a: A): Promise<T> => {
    try {
      const value = await tracked(read(...a));
      rest = null;
      return value;
    } catch (e) {
      if (last?.key === a.join()) {
        console.warn(`${name}: refresh failed, the old numbers stay:`, e instanceof Error ? e.message : e);
        return last.value;
      }
      rest = { until: Date.now() + REST_MS, error: e };
      throw e;
    }
  };
  return async (...a) => {
    const key = a.join();
    if (rest && Date.now() < rest.until) {
      if (last?.key === key) return last.value;
      throw rest.error;
    }
    shared ??= unstable_cache(refresh, [name], { revalidate: seconds, tags: ["points"] });
    keepAlive();
    let value: T;
    try {
      value = await shared(...a);
    } catch (e) {
      if (e instanceof Error && e.name === "PointsReadError") throw e;
      value = await read(...a); // no shared cache here (tests, scripts)
    }
    last = { key, value };
    return value;
  };
}

/** Pages waiting to hear which days a closed part being counted now covers. */
const hearDays = new Set<(from: string, to: string) => void>();
const sharedClosed = steady("points-closed-v1", CLOSED_TTL_SECONDS, () => readClosed(undefined, undefined, (from, to) => hearDays.forEach((tell) => tell(from, to))));
const sharedRecent = steady("points-recent-v1", POINTS_TTL_SECONDS, (from: string, to: string) => readRecent(from, to));

/**
 * Both parts. When the closed part has to be counted now, the recent part is
 * read next to it as soon as its days are known, not after it. The days are
 * checked at the end, so the two parts always meet on the same day.
 */
async function bothParts(): Promise<[Closed, PackedCounts]> {
  let hear: (from: string, to: string) => void = () => undefined;
  // `sharedRecent` is called from here, not from inside the closed part's own shared read, so its copy is kept too.
  const early = new Promise<[string, string]>((r) => (hear = (from, to) => r([from, to]))).then(([from, to]) => {
    const work = sharedRecent(from, to);
    work.catch(() => undefined);
    return { from, to, work };
  });
  let begun: Awaited<typeof early> | null = null;
  void early.then((x) => (begun = x));
  hearDays.add(hear);
  try {
    const closed = await sharedClosed();
    const b = begun as Awaited<typeof early> | null;
    return [closed, await (b && b.from === closed.from && b.to === closed.to ? b.work : sharedRecent(closed.from, closed.to))];
  } finally {
    hearDays.delete(hear);
  }
}

/** How long this server's last good count may stand in while the database cannot be read. */
const LAST_GOOD_MS = 6 * 60 * 60 * 1000;
let lastGood: { at: number; points: PointsNow } | null = null;

type Packed2 = [string, [string, Week2][]][];
const sharedNew = steady("points-v2-v1", POINTS_TTL_SECONDS, async (): Promise<Packed2> => [...(await (await import("./v2")).readPoints2()).weeks].map(([w, m]) => [w, [...m]]));

/** The new rule's numbers in place of the old ones, with the same days in a row. Pure. */
export function withNewPoints(old: PointsNow, neu: Weeks2): PointsNow {
  const weeks: Weeks = new Map();
  for (const week of new Set([...old.weeks.keys(), ...neu.keys()])) {
    const was = old.weeks.get(week);
    const is = neu.get(week);
    weeks.set(week, new Map([...new Set([...(was?.keys() ?? []), ...(is?.keys() ?? [])])].map((u) => [u, { questions: 0, days: 0, cases: 0, attendance: 0, right: 0, fixed: 0, helping: 0, total: 0, ...is?.get(u), mask: was?.get(u)?.mask ?? 0 }])));
  }
  return { ...old, weeks, rule: 2 };
}

/** The old rule until Kavya switches the new one on. */
async function byRule(old: PointsNow, on: Promise<boolean>): Promise<PointsNow> {
  if (!(await on)) return old;
  return withNewPoints(old, new Map((await sharedNew()).map(([w, m]) => [w, new Map(m)])));
}

/** Everyone's points, shared. Throws PointsReadError only when there is no good count at all. */
export const loadPoints = cache(async (): Promise<PointsNow> => {
  try {
    // Asked beside the count, so nobody waits for it.
    const on = switchOn("points_v2");
    const points = await byRule(joinPoints(...(await bothParts())), on);
    lastGood = { at: Date.now(), points };
    return points;
  } catch (e) {
    if (lastGood && Date.now() - lastGood.at < LAST_GOOD_MS) return lastGood.points;
    throw e;
  }
});

/** For a page where points are one small part: the count, or null when it is not there in time. */
export function pointsSoon(ms: number): Promise<PointsNow | null> {
  return inTime(loadPoints().catch(() => null), ms);
}

function inTime<T>(work: Promise<T | null>, ms: number): Promise<T | null> {
  return Promise.race([work, new Promise<null>((r) => setTimeout(() => r(null), ms))]);
}

/**
 * Days in a row, from the days counted for points and the learn state (so today counts at once). Every screen,
 * the student's and the admin's, asks here. A streak repaired in the old shop is kept. Pure.
 */
export function streakFrom(days: Iterable<string> | null, state: Pick<LearnState, "history" | "streak"> | null | undefined, today: string): Streak {
  const history = state?.history ?? {};
  const done = new Set(Object.keys(history).filter((d) => history[d] > 0 && d <= today));
  for (const d of days ?? []) if (d <= today) done.add(d);
  const s = streakOf(done, today);
  return state ? { ...s, days: Math.max(s.days, liveStreak(state.streak, today, history)) } : s;
}

export type StudentPoints = { week: number; all: number; streak: number };

/** Points this week, all points and days in a row, for the admin's pages: the numbers the student sees. Never throws. */
export async function pointsOfStudents(): Promise<(user: string, state?: Pick<LearnState, "history" | "streak"> | null) => StudentPoints> {
  const p = await loadPoints().catch(() => null);
  const today = p?.today ?? istToday();
  return (user, state) => ({
    week: p?.weeks.get(p.week)?.get(user)?.total ?? 0,
    all: p ? allTime(p.weeks, user) : 0,
    streak: streakFrom(p ? daysOf(p.weeks, user) : null, state, today).days,
  });
}

/**
 * One student's own days with real work: the same days the shared count gives
 * them, by the same rules, from their own rows only. So Today, Study and the
 * daily case never start the count of everyone.
 */
export async function readMyDays(user: string, admin: Admin = createAdminClient(), now: Date = new Date()): Promise<Set<string>> {
  const today = istToday(now);
  const week = weekOf(today);
  const usual = previousWeek(week);
  const factsFrom = async (from: string) => (await Promise.all([readAnswerFacts(admin, from, undefined, user), readDayFacts(admin, from, user)])).flat();
  const [kept, newest, usualFacts] = await Promise.all([
    allRows<KeptRow>(() => admin.from("weekly_points").select(KEPT).eq("user_id", user).order("week")).then((r) => rowsOf("kept weeks", r)),
    // The newest week kept for anyone says where the records take over (see readKept).
    admin.from("weekly_points").select("week").order("week", { ascending: false }).limit(1).then((r) => rowsOf<{ week: string }>("kept weeks", r)[0]?.week ?? ""),
    factsFrom(usual),
  ]);
  const from = startOf(newest, week);
  const facts = from === usual ? usualFacts : await factsFrom(from);
  return daysOf(addKept(settle(count(facts, today)), kept.filter((r) => r.week < from)), user);
}

/** The same, for a page to start early and hand to `myStreak`. Never throws: null when the rows cannot be read. */
export const myDays = (user: string): Promise<Set<string> | null> => readMyDays(user).catch(() => null);

/** The longest a page waits for class and OPD days before it shows the streak from the study days it already has. */
const STREAK_WAIT_MS = 600;
/** The extra wait when they are late and this server has no last good count: a streak shown too low is worse than a short wait. */
const STREAK_LAST_WAIT_MS = 1200;

/**
 * A student's days in a row, for their own pages. `days`: their own days, when
 * the page started reading them earlier. When they cannot be read, the shared
 * count stands in, and when they are late, this server's last good count.
 * Never throws, and holds a page up for under two seconds at the very worst.
 */
export async function myStreak(user: string, state?: Pick<LearnState, "history" | "streak"> | null, days: Promise<Set<string> | null> = myDays(user)): Promise<Streak> {
  const read = days.then(async (own) => own ?? daysOf((await loadPoints()).weeks, user)).catch(() => null);
  const old = () => (lastGood && Date.now() - lastGood.at < LAST_GOOD_MS ? daysOf(lastGood.points.weeks, user) : null);
  const first = (await inTime(read, STREAK_WAIT_MS)) ?? old();
  if (first) return streakFrom(first, state, istToday());
  // Late, and nothing to stand in: the own days or the shared count, whichever answers first.
  const shared = loadPoints().then((p) => daysOf(p.weeks, user));
  const either = Promise.any([read.then((d) => d ?? Promise.reject(new Error("no own days"))), shared]).catch(() => null);
  return streakFrom(await inTime(either, STREAK_LAST_WAIT_MS), state, istToday());
}
