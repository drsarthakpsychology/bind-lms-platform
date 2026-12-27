import "server-only";
import { localDate } from "@/lib/clinic/time";
import { allRows, allRowsIn } from "@/lib/db/all-rows";
import { istMidnightUtc, previousWeek, weekOf } from "@/lib/leagues/week";
import { istToday } from "@/lib/practice/streaks";
import { createAdminClient } from "@/lib/supabase/server";
import { NOT_QUESTIONS, readLevels, rowsOf, startOf } from "./data";
import { tally2, type Fact2, type Level, type Week2, type Weeks2 } from "./v2-rules";

/**
 * The new points from saved records (rule: v2-rules.ts).
 *
 * From the database step on, answer_weeks holds every question answered right
 * in a week, exactly. Weeks before it are counted again from what was kept of
 * each question: its first answer and its last one. So an old week can miss a
 * repeat in between, and never counts anything that did not happen.
 * Closed weeks are kept in weekly_points_v2.
 * A mistake counts as fixed only when the right answer comes on a later day in
 * India than the wrong one: wrong on purpose and then right gives nothing.
 */
type Admin = ReturnType<typeof createAdminClient>;
type Answer = { user_id: string; tool: string; item: string; last_seen_at: string; last_correct: boolean | null; seen_count: number; first_at?: string | null; first_ok?: boolean | null };
type Prep = { user_id: string; item: string; last_at: string | null; last_ok: boolean | null; right_n: number | null; wrong_n: number | null; first_at?: string | null; first_ok?: boolean | null };
type Seen = { user_id: string; week: string; item: string; fixed: boolean };

const indiaDay = (at: string | null | undefined): string | null => {
  const t = at ? Date.parse(at) : NaN;
  return Number.isFinite(t) ? localDate(t) : null;
};

/** One question's first and last answer as facts. `exactFrom`: from this week on, answer_weeks says what was fixed. Exported for its test. */
export function factsOf(q: { user: string; item: string; level: Level; times: number; firstAt: string | null; firstOk: boolean | null; lastAt: string | null; lastOk: boolean | null }, from: string, exactFrom: string | null): Fact2[] {
  const day = (at: string | null) => {
    const d = indiaDay(at);
    return d && d >= from ? d : null;
  };
  const out: Fact2[] = [];
  const add = (kind: "right" | "fixed", d: string | null) => d && out.push({ kind, user: q.user, day: d, item: q.item, level: q.level });
  if (q.firstOk) add("right", day(q.firstAt));
  if (q.lastOk) {
    const d = day(q.lastAt);
    add("right", d);
    // Wrong the first time and right on a later day in India: a mistake was fixed. On the same day it is only right.
    if (q.firstOk === false && q.times > 1 && d && indiaDay(q.firstAt)! < d && (!exactFrom || weekOf(d) <= exactFrom)) add("fixed", d);
  }
  return out;
}

export async function readFacts2(admin: Admin, from: string): Promise<Fact2[]> {
  const since = istMidnightUtc(from).toISOString();
  const [levels, answers, prep, seen, oldest, daily, replies] = await Promise.all([
    readLevels(admin),
    allRows<Answer>(() => admin.from("answer_history").select("user_id, tool, item, last_seen_at, last_correct, seen_count, first_at, first_ok").gte("last_seen_at", since).order("user_id").order("tool").order("item")).then((r) => rowsOf("answers", r)),
    allRows<Prep>(() => admin.from("prep_answers").select("user_id, item, last_at, last_ok, right_n, wrong_n, first_at, first_ok").gte("last_at", since).order("user_id").order("item")).then((r) => rowsOf("practice answers", r)),
    allRows<Seen>(() => admin.from("answer_weeks").select("user_id, week, item, fixed").gte("week", from).order("user_id").order("week").order("item")).then((r) => rowsOf("answers of a week", r)),
    allRows<{ week: string }>(() => admin.from("answer_weeks").select("week").order("week").order("user_id").order("item"), 1).then((r) => rowsOf("answers of a week", r)),
    allRows<{ user_id: string; day: string }>(() => admin.from("daily_case_results").select("user_id, day").eq("mode", "daily").eq("status", "solved").gte("day", from).order("id")).then((r) => rowsOf("daily case", r)),
    allRows<{ id: string; doubt_id: string; user_id: string; created_at: string }>(() => admin.from("doubt_replies").select("id, doubt_id, user_id, created_at").eq("hidden", false).gte("created_at", since).order("id")).then((r) => rowsOf("doubt answers", r)),
  ]);
  const exactFrom = oldest[0]?.week ?? null;
  const out: Fact2[] = [];
  // Asked for the first time and answered right on one and the same day: never a mistake fixed, also before 2026_12_27_mended_later.sql has run.
  const oneDay = new Set<string>();
  const noteDay = (user: string, item: string, firstAt: string | null | undefined, lastAt: string | null) => {
    if (indiaDay(firstAt) && indiaDay(firstAt) === indiaDay(lastAt)) oneDay.add(`${user}|${item.slice(0, 260)}`);
  };
  const levelOf = (key: string): Level => levels.get(key) ?? levels.get(key.slice(key.indexOf(":") + 1)) ?? 1;
  for (const r of answers) {
    if (r.tool.startsWith("p:") || NOT_QUESTIONS.has(r.tool)) continue;
    const key = `${r.tool}:${r.item}`;
    noteDay(r.user_id, key, r.first_at, r.last_seen_at);
    out.push(...factsOf({ user: r.user_id, item: key, level: levelOf(key), times: r.seen_count, firstAt: r.first_at ?? null, firstOk: r.first_ok ?? null, lastAt: r.last_seen_at, lastOk: r.last_correct }, from, exactFrom));
  }
  for (const r of prep) {
    const times = (r.right_n ?? 0) + (r.wrong_n ?? 0);
    if (!times) continue;
    const key = `prep:${r.item}`;
    noteDay(r.user_id, key, r.first_at, r.last_at);
    out.push(...factsOf({ user: r.user_id, item: key, level: levelOf(key), times, firstAt: r.first_at ?? null, firstOk: r.first_ok ?? null, lastAt: r.last_at, lastOk: r.last_ok }, from, exactFrom));
  }
  for (const r of seen) {
    const f = { user: r.user_id, day: r.week, item: r.item, level: levelOf(r.item) };
    out.push({ kind: "right", ...f });
    if (r.fixed && !oneDay.has(`${r.user_id}|${r.item}`)) out.push({ kind: "fixed", ...f });
  }
  for (const r of daily) out.push({ kind: "right", user: r.user_id, day: r.day, item: `daily:${r.day}`, level: 3 });

  // Helping: a classmate's doubt, on the board, answered by someone else than the one who asked.
  if (replies.length) {
    const doubts = rowsOf<{ id: string; user_id: string; kind: string; status: string; solved_reply_id: string | null }>("doubts", await allRowsIn([...new Set(replies.map((r) => r.doubt_id))], (c) => admin.from("doubts").select("id, user_id, kind, status, solved_reply_id").in("id", c).order("id")));
    const votes = rowsOf<{ reply_id: string; user_id: string }>("helpful marks", await allRowsIn(replies.map((r) => r.id), (c) => admin.from("doubt_votes").select("reply_id, user_id").in("reply_id", c).order("reply_id").order("user_id")));
    const by = new Map(doubts.map((d) => [d.id, d]));
    const helped = new Map<string, Set<string>>();
    for (const v of votes) helped.set(v.reply_id, (helped.get(v.reply_id) ?? new Set()).add(v.user_id));
    for (const r of replies) {
      const d = by.get(r.doubt_id);
      if (!d || d.kind !== "doubt" || d.status === "hidden" || d.user_id === r.user_id) continue;
      // Marking one's own answer as helpful is nothing.
      const others = [...(helped.get(r.id) ?? [])].some((u) => u !== r.user_id);
      out.push({ kind: "help", user: r.user_id, day: localDate(Date.parse(r.created_at)), item: r.doubt_id, helped: others || d.solved_reply_id === r.id });
    }
  }
  return out;
}

type Kept2 = { week: string; user_id: string; right_points: number; fixed: number; helping: number; total: number };
export type Points2 = { weeks: Weeks2; from: string; /** The database step has run. */ ready: boolean };

/** Every week by the new rule: kept totals for closed weeks, records for this week and last week. */
export async function readPoints2(admin: Admin = createAdminClient(), now: Date = new Date()): Promise<Points2> {
  const today = istToday(now);
  const kept = await allRows<Kept2>(() => admin.from("weekly_points_v2").select("week, user_id, right_points, fixed, helping, total").order("week").order("user_id"));
  const rows = rowsOf("kept weeks", kept);
  const from = startOf(rows.reduce((a, r) => (r.week > a ? r.week : a), ""), weekOf(today));
  const weeks = tally2(await readFacts2(admin, from), today);
  for (const r of rows) {
    if (r.week >= from) continue;
    let people = weeks.get(r.week);
    if (!people) weeks.set(r.week, (people = new Map()));
    people.set(r.user_id, { right: r.right_points, fixed: r.fixed, helping: r.helping, total: r.total });
  }
  return { weeks, from, ready: !kept.error };
}

/** Keeps the new weekly totals too, once an hour, so the switch has them ready and closed weeks stay as they were. */
export async function keepWeeklyPoints2(admin: Admin = createAdminClient(), now: Date = new Date()): Promise<{ ok: boolean; rows: number; note?: string }> {
  // Look first: without the two database steps nothing can be kept, and reading all answers would be for nothing.
  const [table, firsts] = await Promise.all([admin.from("weekly_points_v2").select("week").limit(1), admin.from("answer_history").select("first_ok").limit(1)]);
  if (table.error) return { ok: false, rows: 0, note: "Run the database step 2026_12_27_live.sql first." };
  if (firsts.error) return { ok: false, rows: 0, note: "Run the database step 2026_12_23_points.sql first." };
  const p = await readPoints2(admin, now);
  if (!p.ready) return { ok: false, rows: 0, note: "Run the database step 2026_12_27_live.sql first." };
  const at = new Date().toISOString();
  const rows: (Kept2 & { updated_at: string })[] = [];
  const add = (week: string, user: string, w: Week2) => rows.push({ week, user_id: user, right_points: w.right, fixed: w.fixed, helping: w.helping, total: w.total, updated_at: at });
  for (const [week, people] of p.weeks) if (week >= p.from) for (const [user, w] of people) add(week, user, w);
  // Points that were taken back (a hidden answer) must not stay.
  const had = await admin.from("weekly_points_v2").select("week, user_id").gte("week", previousWeek(weekOf(istToday(now)))).gte("total", 1).limit(1000);
  for (const r of (had.data ?? []) as { week: string; user_id: string }[]) if (r.week >= p.from && !p.weeks.get(r.week)?.has(r.user_id)) add(r.week, r.user_id, { right: 0, fixed: 0, helping: 0, total: 0 });
  const people = await allRowsIn<{ id: string }>([...new Set(rows.map((r) => r.user_id))], (c) => admin.from("profiles").select("id").in("id", c).order("id"));
  if (people.error) return { ok: false, rows: 0, note: `profiles: ${people.error.message}` };
  const ids = new Set((people.data ?? []).map((r) => r.id));
  const go = rows.filter((r) => ids.has(r.user_id));
  for (let i = 0; i < go.length; i += 500) {
    const { error } = await admin.from("weekly_points_v2").upsert(go.slice(i, i + 500), { onConflict: "week,user_id" });
    if (error) return { ok: false, rows: i, note: error.message };
  }
  return { ok: true, rows: go.length };
}
