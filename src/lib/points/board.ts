import { WEEK_MAX, type Weeks } from "./rules";
import { previousWeek } from "@/lib/leagues/week";

/**
 * The one leaderboard: This week, Most improved, OPD teams. Pure.
 *
 * Kind by design: a student sees the first three, themself and the people
 * just above and below. Places are shown for the upper half only, nobody is
 * ever called last, people with no points are not listed, and a group too
 * small to hide in is not shown at all.
 */
export const MIN_GROUP = 5;
export const MIN_TEAM = 3;
/** "Most improved": weeks looked back at, how many of them are needed, and the least gain that counts. */
export const LOOK_BACK = 4;
export const MIN_PAST_WEEKS = 2;
export const MIN_GAIN = 5;
/** The nearer to 100, the smaller each step; under 10 points of room the room counts as 10. */
const MIN_ROOM = 10;

export type Ranked = { id: string; score: number; rank: number };
export type BoardRow = {
  /** 1, 2, 2, 4. Null in the lower half: no place is shown there. */
  rank: number | null;
  name: string;
  points: number;
  me: boolean;
  /** A quiet second line: an earned title. */
  note?: string;
  /** The frame bought in the shop. */
  look?: string;
  /** People are left out between the row above and this one. */
  gap?: boolean;
};

/** High to low; the same score shares a place. Zero is not on a board. The order of equals is steady (by id). */
export function rank(scores: ReadonlyMap<string, number>): Ranked[] {
  const list = [...scores].filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  let place = 0;
  return list.map(([id, score], i) => {
    if (i === 0 || score !== list[i - 1][1]) place = i + 1;
    return { id, score, rank: place };
  });
}

/** How a person (or a team) is shown: a name, and on people the frame they wear and the title they earned. */
export type Shown = { name: string; look?: string | null; note?: string | null };

/** The first three (and anyone level with them, five at most), me, and one person on each side of me. */
export function boardRows(ranked: readonly Ranked[], me: string, show: (id: string) => Shown): BoardRow[] {
  const at = ranked.findIndex((r) => r.id === me);
  const keep = new Set<number>();
  ranked.forEach((r, i) => {
    if (r.rank <= 3 && i < 5) keep.add(i);
  });
  if (at >= 0) for (const i of [at - 1, at, at + 1]) if (i >= 0 && i < ranked.length) keep.add(i);
  const order = [...keep].sort((a, b) => a - b);
  const half = Math.ceil(ranked.length / 2);
  return order.map((i, k) => {
    const r = ranked[i];
    const { name, look, note } = show(r.id);
    return { rank: r.rank <= 3 || r.rank <= half ? r.rank : null, name, points: r.score, me: i === at, ...(note ? { note } : {}), ...(look ? { look } : {}), ...(k > 0 && i - order[k - 1] > 1 ? { gap: true } : {}) };
  });
}

export const weekScores = (weeks: Weeks, week: string, ids: readonly string[]) => new Map(ids.map((id) => [id, weeks.get(week)?.get(id)?.total ?? 0]));

export type Improved = { usual: number; now: number; gain: number; /** How much of the way from the usual week to 100: 1 to 100. */ score: number };

/**
 * This week against the student's own usual week: the average of the last
 * four weeks that had any points (a week away neither hurts nor helps later).
 * New students join after two such weeks. The gain is measured against the
 * room left above the usual week, so going from 85 to 90 is worth about as much
 * as 25 to 50: strong and new students both have a fair chance.
 */
export function improvement(weeks: Weeks, week: string, id: string): Improved | null {
  const past: number[] = [];
  let w = week;
  for (let i = 0; i < LOOK_BACK; i++) {
    w = previousWeek(w);
    const t = weeks.get(w)?.get(id)?.total ?? 0;
    if (t > 0) past.push(t);
  }
  if (past.length < MIN_PAST_WEEKS) return null;
  const usual = Math.round(past.reduce((a, b) => a + b, 0) / past.length);
  const now = weeks.get(week)?.get(id)?.total ?? 0;
  const gain = now - usual;
  if (gain < MIN_GAIN) return { usual, now, gain, score: 0 };
  return { usual, now, gain, score: Math.max(1, Math.min(100, Math.round((gain / Math.max(MIN_ROOM, WEEK_MAX - usual)) * 100))) };
}

export function improvedScores(weeks: Weeks, week: string, ids: readonly string[]): Map<string, number> {
  return new Map(ids.map((id) => [id, improvement(weeks, week, id)?.score ?? 0]));
}

export type Team = { id: string; name: string; members: readonly string[] };

/**
 * Teams by average points a member, to one decimal, so size does not matter;
 * members with no points count too. A team of one or two is not shown, and one
 * team alone is not a contest. Rank and cut the answer like people are
 * (`rank`, then `boardRows` with my team as "me").
 */
export function teamScores(weeks: Weeks, week: string, teams: readonly Team[]): Map<string, number> {
  const people = weeks.get(week);
  const big = teams.filter((t) => t.members.length >= MIN_TEAM);
  if (big.length < 2) return new Map();
  return new Map(big.map((t) => [t.id, Math.round((t.members.reduce((a, m) => a + (people?.get(m)?.total ?? 0), 0) / t.members.length) * 10) / 10]));
}
