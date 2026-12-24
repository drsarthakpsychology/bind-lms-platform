import "server-only";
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
function rowsOf<T>(what: string, r: Rows<T>): T[] {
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
async function readLevels(admin: Admin): Promise<Map<string, 2 | 3>> {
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
const NOT_QUESTIONS = new Set(["testing", "placement", "daily"]);

type Answer = { user_id: string; tool: string; item: string; last_seen_at: string; last_correct: boolean | null; seen_count: number; first_at?: string | null; first_ok?: boolean | null };
type Prep = { user_id: string; item: string; last_at: string | null; right_n: number | null; wrong_n: number | null; first_at?: string | null; first_ok?: boolean | null };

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

/** The long lists: answers in the tools and in the practice papers, on the days from `from` up to, not with, `to`. */
export async function readAnswerFacts(admin: Admin, from: string, to?: string): Promise<Fact[]> {
  const since = istMidnightUtc(from).toISOString();
  const answersQ = (cols: string) => () => allRows<Answer>(() => admin.from("answer_history").select(cols).gte("last_seen_at", since).order("user_id").order("tool").order("item"));
  const prepQ = (cols: string) => () => allRows<Prep>(() => admin.from("prep_answers").select(cols).gte("last_at", since).order("user_id").order("item"));
  const A = "user_id, tool, item, last_seen_at, last_correct, seen_count";
  const P = "user_id, item, last_at, right_n, wrong_n";
  const [levels, answers, prep] = await Promise.all([
    readLevels(admin),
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

/** The short lists: daily cases, study days, classes, OPD days and accepted cases, from the day `from` on. */
export async function readDayFacts(admin: Admin, from: string): Promise<Fact[]> {
  const [daily, learn, sessions, papers, handLogs] = await Promise.all([
    allRows<{ user_id: string; day: string; status: string }>(() => admin.from("daily_case_results").select("user_id, day, status").eq("mode", "daily").gte("day", from).order("id")).then((r) => rowsOf("daily case", r)),
    allRows<{ user_id: string; history: unknown }>(() => admin.from("learn_progress").select("user_id, history:state->history").order("user_id")).then((r) => rowsOf("study days", r)),
    allRows<{ id: string; date: string; status: string }>(() => admin.from("clinic_sessions").select("id, date, status").gte("date", from).order("id")).then((r) => rowsOf("sessions", r)),
    // Few rows, and all of them: a day's cases belong to the week its PDF was first accepted.
    allRows<{ case_id: string; reviewed_at: string | null }>(() => admin.from("clinic_case_papers").select("case_id, reviewed_at").eq("status", "approved").order("id")).then((r) => rowsOf("case papers", r)),
    allRows<{ assignment_id: string }>(() => admin.from("clinic_case_logs").select("assignment_id").eq("source", "admin").order("id")).then((r) => rowsOf("case logs", r)),
  ]);
  const { out, dayIn } = collector(from);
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
  const came = rowsOf<{ session_id: string; user_id: string }>("attendance", await allRowsIn([...dateOf.keys()], (c) => admin.from("clinic_attendance").select("session_id, user_id").in("session_id", c).not("in_at", "is", null).order("id")));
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

export type PointsNow = { today: string; week: string; weeks: Weeks; /** The Monday the fresh count started from. */ from: string; /** The database step has run. */ ready: boolean };

/** The kept totals, and the Monday to count from: closed weeks are kept, this week and last week are counted. */
async function readKept(admin: Admin, week: string): Promise<{ rows: KeptRow[]; from: string; ready: boolean }> {
  const kept = await allRows<KeptRow>(() => admin.from("weekly_points").select(KEPT).order("week").order("user_id"));
  const rows = rowsOf("kept weeks", kept);
  const newest = rows.reduce((a, r) => (r.week > a ? r.week : a), "");
  // Nothing kept: count it all. The refresh was off for a while: count from the last kept week on.
  const from = !newest ? BEGINNING : newest < previousWeek(week) ? newest : previousWeek(week);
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
export async function readClosed(admin: Admin = createAdminClient(), now: Date = new Date()): Promise<Closed> {
  const today = istToday(now);
  const to = addDays(today, -1);
  const { rows, from, ready } = await readKept(admin, weekOf(today));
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

const sharedClosed = steady("points-closed-v1", CLOSED_TTL_SECONDS, () => readClosed());
const sharedRecent = steady("points-recent-v1", POINTS_TTL_SECONDS, (from: string, to: string) => readRecent(from, to));

/** How long this server's last good count may stand in while the database cannot be read. */
const LAST_GOOD_MS = 6 * 60 * 60 * 1000;
let lastGood: { at: number; points: PointsNow } | null = null;

/** Everyone's points, shared. Throws PointsReadError only when there is no good count at all. */
export const loadPoints = cache(async (): Promise<PointsNow> => {
  try {
    const closed = await sharedClosed();
    const points = joinPoints(closed, await sharedRecent(closed.from, closed.to));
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
 * One student's own days with real work: the days the shared count would give
 * them (day facts in readAnswerFacts and readDayFacts), read for them alone. A
 * few rows of their own, so Today, the daily case and Study never start the
 * count of everyone. A part that cannot be read is left out. Never throws.
 */
export async function myDays(user: string, admin: Admin = createAdminClient()): Promise<Set<string>> {
  const out = new Set<string>();
  const add = (at: string | null | undefined) => {
    const t = at ? Date.parse(at) : NaN;
    if (Number.isFinite(t)) out.add(localDate(t));
  };
  const part = async <T>(read: () => Promise<Rows<T>>, each: (row: T) => void) => void (await read().catch(() => null))?.data?.forEach(each);
  const both = async <T>(read: (cols: string) => Promise<Rows<T>>, cols: string): Promise<Rows<T>> => {
    const r = await read(`${cols}, first_at`);
    return r.error && missing(r.error) ? read(cols) : r;
  };
  type Came = { session_id: string };
  await Promise.all([
    part<Pick<Answer, "tool" | "last_seen_at" | "first_at">>(
      () => both((cols) => allRows(() => admin.from("answer_history").select(cols).eq("user_id", user).order("tool").order("item")), "tool, last_seen_at"),
      (r) => {
        if (r.tool.startsWith("p:")) return;
        add(r.last_seen_at);
        if (!NOT_QUESTIONS.has(r.tool)) add(r.first_at);
      },
    ),
    part<Pick<Prep, "last_at" | "right_n" | "wrong_n" | "first_at">>(
      () => both((cols) => allRows(() => admin.from("prep_answers").select(cols).eq("user_id", user).order("item")), "last_at, right_n, wrong_n"),
      (r) => {
        if (!((r.right_n ?? 0) + (r.wrong_n ?? 0))) return;
        add(r.last_at);
        add(r.first_at);
      },
    ),
    part<{ day: string; status: string }>(
      () => allRows(() => admin.from("daily_case_results").select("day, status").eq("user_id", user).eq("mode", "daily").order("id")),
      (r) => void ((r.status === "solved" || r.status === "lost") && out.add(r.day)),
    ),
    part<{ week: string; day_mask: number }>(
      () => allRows(() => admin.from("weekly_points").select("week, day_mask").eq("user_id", user).order("week")),
      (r) => {
        for (let i = 0; i < 7; i++) if (r.day_mask & (1 << i)) out.add(addDays(r.week, i));
      },
    ),
    (async () => {
      const came = await allRows<Came>(() => admin.from("clinic_attendance").select("session_id").eq("user_id", user).not("in_at", "is", null).order("id"));
      await part<{ date: string; status: string }>(
        () => allRowsIn((came.data ?? []).map((r) => r.session_id), (c) => admin.from("clinic_sessions").select("date, status").in("id", c).order("id")),
        (r) => void (r.status !== "cancelled" && out.add(r.date)),
      );
    })().catch(() => undefined),
  ]);
  return out;
}

/** The longest a page waits for class and OPD days before it shows the streak from the study days it already has. */
const STREAK_WAIT_MS = 600;

/**
 * A student's days in a row, for their own pages. `days`: their own days, when
 * the page started reading them earlier. Never throws and never holds a page up.
 */
export async function myStreak(user: string, state?: Pick<LearnState, "history" | "streak"> | null, days: Promise<Set<string>> = myDays(user)): Promise<Streak> {
  return streakFrom(await inTime(days.catch(() => null), STREAK_WAIT_MS), state, istToday());
}
