import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { keepAlive, tracked } from "@/lib/db/keep-alive";
import { isEnded } from "@/lib/cohorts/ended";
import { isTestCohort } from "@/lib/test-mode/rules";
import { loadStudents, type Student } from "@/lib/leagues/data";
import { daysLeftInWeek, previousWeek } from "@/lib/leagues/week";
import type { PointsBoard } from "@/lib/app-api/contract-practise-admin";
import { allTime, daysOf, POINTS_NOTES, POINTS_TABLE, WEEK_MAX, type Weeks } from "./rules";
import { POINTS_NOTES_2, POINTS_TABLE_2 } from "./v2-rules";
import { boardRows, improvedScores, improvement, MIN_GAIN, MIN_GROUP, rank, teamScores, weekScores, type Shown, type Team } from "./board";
import { loadPoints, streakFrom } from "./data";
import { loadLearnState } from "@/app/(dashboard)/study/actions";

/**
 * What one student sees on the leaderboard (website page and app route read
 * this one answer). Only names, points and the student's own numbers leave the
 * server: no ids, no emails, no number of students.
 */

export type Batch = { id: string; name: string };
type Who = Pick<Student, "id" | "fullName" | "shortName" | "alias" | "title" | "look" | "cohortIds">;
export type BoardPeople = { students: Who[]; /** Running batches only: not ended, not a test. */ batches: Batch[]; teams: (Team & { batch: string })[]; hidden: string[]; canHide: boolean };

const HIDDEN_NAME = "A classmate";

/** Students, running batches, OPD teams and hidden names, shared for five minutes; hiding a name clears it at once (nothing in it depends on who looks). */
export async function readPeople(): Promise<BoardPeople> {
  const admin = createAdminClient();
  const [students, cohorts, teams, members, prefs] = await Promise.all([
    // Strict: a failed read must not be kept as "nobody is here".
    loadStudents(admin, { strict: true }),
    admin.from("cohorts").select("*").order("name"),
    allRows<{ id: string; cohort_id: string; name: string; archived_at: string | null }>(() => admin.from("clinic_teams").select("id, cohort_id, name, archived_at").order("id")),
    allRows<{ team_id: string; user_id: string }>(() => admin.from("clinic_team_members").select("team_id, user_id").order("team_id").order("user_id")),
    allRows<{ user_id: string }>(() => admin.from("leaderboard_prefs").select("user_id").eq("hide_name", true).order("user_id")),
  ]);
  if (cohorts.error) throw new Error(`leaderboard: cohorts read failed (${cohorts.error.message})`);
  // Hidden names must never show because of a hiccup. Only a missing table means "nobody hides".
  if (prefs.error && !/does not exist|schema cache|could not find/i.test(prefs.error.message ?? "") && prefs.error.code !== "42P01") throw new Error(`leaderboard: names read failed (${prefs.error.message})`);
  type C = Batch & { is_test?: boolean | null; status?: string | null; completed_at?: string | null; reopened_at?: string | null };
  const known = new Set(students.map((s) => s.id));
  const inTeam = new Map<string, string[]>();
  for (const m of members.data ?? []) if (known.has(m.user_id)) inTeam.set(m.team_id, [...(inTeam.get(m.team_id) ?? []), m.user_id]);
  return {
    students: students.map(({ id, fullName, shortName, alias, title, look, cohortIds }) => ({ id, fullName, shortName, alias, title, look, cohortIds })),
    batches: ((cohorts.data ?? []) as C[]).filter((c) => !isEnded(c) && !isTestCohort(c)).map((c) => ({ id: c.id, name: c.name })),
    teams: (teams.data ?? []).filter((t) => !t.archived_at).map((t) => ({ id: t.id, batch: t.cohort_id, name: /^team /i.test(t.name) ? t.name : `Team ${t.name}`, members: inTeam.get(t.id) ?? [] })),
    hidden: (prefs.data ?? []).map((r) => r.user_id),
    canHide: !prefs.error,
  };
}

let sharedRead: typeof readPeople | null = null;
const sharedPeople = () => (sharedRead ??= unstable_cache(() => tracked(readPeople()), ["points-people-v1"], { revalidate: 300, tags: ["points", "points-people"] }))();
export const loadPeople = cache(async (): Promise<BoardPeople> => {
  keepAlive();
  try {
    return await sharedPeople();
  } catch {
    return readPeople(); // outside a Next server, or the shared copy could not be made: once more, directly
  }
});

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

const ABOUT = {
  week: "Points since Monday, out of 100.",
  improved: "How far you moved from your own usual week towards 100. Everyone starts from their own level.",
  teams: "Average points a member this week, so team size does not matter.",
} as const;

/** Fewer people with points than this and the board waits: one or two names alone are not a board. */
const MIN_ON_BOARD = 3;

function winnersOf(weeks: Weeks, week: string, ids: string[], teams: readonly Team[], name: (id: string) => string, teamName: (id: string) => string): PointsBoard["winners"] {
  const last = previousWeek(week);
  // Everyone level with the first, three names at most.
  const top = (scores: Map<string, number>, say: (id: string) => string) => rank(scores).filter((r) => r.rank === 1).slice(0, 3).map((r) => say(r.id));
  return [
    { id: "week" as const, label: "Most points", names: top(weekScores(weeks, last, ids), name) },
    { id: "improved" as const, label: "Most improved", names: top(improvedScores(weeks, last, ids), name) },
    { id: "teams" as const, label: "Best OPD team", names: top(teamScores(weeks, last, teams), teamName) },
  ].filter((w) => w.names.length);
}

/** Everything above, put together. Pure apart from its inputs, so it is tested. */
export function buildBoard(input: { userId: string; today: string; week: string; weeks: Weeks; people: BoardPeople; streak: PointsBoard["streak"]; rule?: 2 }): PointsBoard {
  const { userId, today, week, weeks, people, streak } = input;
  const by = new Map(people.students.map((s) => [s.id, s]));
  const hidden = new Set(people.hidden);
  const me = by.get(userId);
  const mine = weeks.get(week)?.get(userId);
  const left = daysLeftInWeek(today);
  const batch = people.batches.find((b) => me?.cohortIds.includes(b.id)) ?? null;
  const name = (id: string) => {
    const s = by.get(id);
    if (!s) return "Student";
    if (id === userId) return s.shortName;
    return hidden.has(id) ? HIDDEN_NAME : (s.alias ?? s.shortName);
  };

  const out: PointsBoard = {
    v: 1,
    weekLine: left === 1 ? "New week starts tomorrow" : `New week in ${left} days`,
    batch: batch?.name ?? null,
    me: {
      week: mine?.total ?? 0,
      weekMax: WEEK_MAX,
      allTime: allTime(weeks, userId),
      parts: (input.rule === 2 ? POINTS_TABLE_2 : POINTS_TABLE).map((r) => ({ key: r.key, title: r.title, line: r.line, points: mine?.[r.key] ?? 0, max: r.max })),
      hidden: hidden.has(userId),
      canHide: people.canHide,
    },
    notes: [...(input.rule === 2 ? POINTS_NOTES_2 : POINTS_NOTES)],
    streak,
    boards: [],
    winners: [],
  };
  if (!batch) return out;

  const ids = people.students.filter((s) => s.cohortIds.includes(batch.id)).map((s) => s.id);
  // A batch too small to hide in: only my own numbers.
  if (ids.length < MIN_GROUP) return out;
  // Titles and shop frames show on people who show their name.
  const person = (id: string): Shown => {
    const s = hidden.has(id) && id !== userId ? undefined : by.get(id);
    return { name: name(id), look: s?.look, note: s?.title };
  };

  // This week.
  const wk = rank(weekScores(weeks, week, ids));
  const at = wk.findIndex((r) => r.id === userId);
  const above = at > 0 ? [...wk.slice(0, at)].reverse().find((r) => r.score > wk[at].score) : undefined;
  const weekLine =
    wk.length < MIN_ON_BOARD ? null : at < 0 ? "Your first points this week put you on the board." : !above ? "You are in front this week." : `${plural(above.score - wk[at].score, "point")} to the next place.`;

  // Most improved.
  const im = rank(improvedScores(weeks, week, ids));
  const my = improvement(weeks, week, userId);
  const imLine = !my
    ? "You join here after two weeks with points."
    : my.score > 0
      ? `Your usual week is ${my.usual} points. This week you have ${my.now}.`
      : `Your usual week is ${my.usual} points. ${plural(Math.max(1, my.usual + MIN_GAIN - my.now), "more point")} and you are on this board.`;

  // OPD teams of this batch.
  const teams = people.teams.filter((t) => t.batch === batch.id);
  const teamBy = new Map(teams.map((t) => [t.id, t]));
  const teamName = (id: string) => teamBy.get(id)?.name ?? "Team";
  const tm = rank(teamScores(weeks, week, teams));
  const myTeam = teams.find((t) => t.members.includes(userId));

  out.boards = [
    { id: "week", name: "This week", about: ABOUT.week, rows: wk.length < MIN_ON_BOARD ? [] : boardRows(wk, userId, person), line: weekLine, empty: "The board fills up as your batch earns points this week." },
    { id: "improved", name: "Most improved", about: ABOUT.improved, rows: boardRows(im, userId, person), line: imLine, empty: "Nobody has passed their usual week yet. It is early." },
    ...(teams.length
      ? [{ id: "teams" as const, name: "OPD teams", about: ABOUT.teams, rows: boardRows(tm, myTeam?.id ?? "", (id) => ({ name: teamName(id) })), line: myTeam ? null : "You are not in an OPD team yet.", empty: "Teams show here once their members earn points this week." }]
      : []),
  ];
  out.winners = winnersOf(weeks, week, ids, teams, name, teamName);
  return out;
}

export async function loadMyPoints(userId: string): Promise<PointsBoard> {
  const [points, people, state] = await Promise.all([loadPoints(), loadPeople(), loadLearnState().catch(() => null)]);
  return buildBoard({ userId, today: points.today, week: points.week, weeks: points.weeks, people, rule: points.rule, streak: streakFrom(daysOf(points.weeks, userId), state, points.today) });
}

/** The same points as one plain list, for phones with an older app: the first three, me and my neighbours, of my batch. */
export async function loadPlainBoard(userId: string, which: "week" | "all"): Promise<{ rank: number; name: string; points: number; me: boolean }[]> {
  const [{ weeks, week }, people] = await Promise.all([loadPoints(), loadPeople()]);
  const by = new Map(people.students.map((s) => [s.id, s]));
  const batch = people.batches.find((b) => by.get(userId)?.cohortIds.includes(b.id));
  const ids = batch ? people.students.filter((s) => s.cohortIds.includes(batch.id)).map((s) => s.id) : [];
  if (ids.length < MIN_GROUP) return [];
  const hidden = new Set(people.hidden);
  const ranked = rank(which === "week" ? weekScores(weeks, week, ids) : new Map(ids.map((id) => [id, allTime(weeks, id)])));
  const place = new Map(ranked.map((r) => [r.id, r.rank]));
  // The id travels as the name for a moment, so each row finds its real place; it is replaced before anything is sent.
  return boardRows(ranked, userId, (id) => ({ name: id })).map((r) => {
    const s = by.get(r.name)!;
    return { rank: place.get(r.name)!, name: r.me ? s.shortName : hidden.has(r.name) ? HIDDEN_NAME : (s.alias ?? s.shortName), points: r.points, me: r.me };
  });
}

/** Hide or show my name on the leaderboard. False: the database step has not run. */
export async function setHideName(userId: string, hide: boolean): Promise<boolean> {
  const { error } = await createAdminClient().from("leaderboard_prefs").upsert({ user_id: userId, hide_name: hide, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) console.warn("leaderboard name choice not saved:", error.code, error.message);
  return !error;
}
