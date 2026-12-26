import { addDays } from "@/lib/learn/engine";
import { weekdayIndex, weekOf } from "@/lib/leagues/week";

/**
 * The one points system (owner, 23 Dec 2026). A student has two numbers:
 * points this week (0 to 100, fresh every Monday, India time) and all time
 * (every week added up).
 *
 * A week is a fair mix. Each part has its own limit, so nobody wins by
 * tapping easy things, and nobody can win on one part alone:
 *
 *   questions   35   right the first time: hard 4, medium 2, easy 1
 *                    (easy ones stop at 10; the daily case solved counts as hard)
 *   days        25   5 for each day with real work, up to 5 days
 *   cases       20   10 for each OPD case the admin accepted, up to 2
 *   attendance  20   10 for each class or OPD day attended, up to 2
 *
 * A question counts once in a student's life, and only when the first answer
 * was right, so answering it again never adds points. Everything is worked
 * out on the server from saved records (src/lib/points/data.ts). Pure.
 */
export const PART = {
  questions: { max: 35, easyMax: 10, hard: 4, medium: 2, easy: 1 },
  days: { max: 25, each: 5, upTo: 5 },
  cases: { max: 20, each: 10, upTo: 2 },
  attendance: { max: 20, each: 10, upTo: 2 },
} as const;
export type PartKey = keyof typeof PART;
export const PART_KEYS = Object.keys(PART) as PartKey[];
export const WEEK_MAX = PART_KEYS.reduce((a, k) => a + PART[k].max, 0);

/** The same table in words, for the one short sheet (website and app). */
export const POINTS_TABLE: readonly { key: PartKey; title: string; line: string; max: number }[] = [
  { key: "questions", title: "Right the first time", line: "Hard question 4, medium 2, easy 1. The daily case is 4.", max: PART.questions.max },
  { key: "days", title: "Coming regularly", line: "5 for each day you study or attend, up to 5 days.", max: PART.days.max },
  { key: "cases", title: "OPD cases", line: "10 for each accepted case, up to 2.", max: PART.cases.max },
  { key: "attendance", title: "Attendance", line: "10 for each class or OPD day, up to 2.", max: PART.attendance.max },
];
export const POINTS_NOTES: readonly string[] = ["Every week starts at zero on Monday.", "Easy questions stop at 10 points a week.", "Answering the same question again adds nothing."];

/** What one student did in one week, counted from saved records. */
export type WeekFacts = { hard: number; medium: number; easy: number; /** Days with real work: bit 0 is Monday, bit 6 is Sunday. */ days: number; cases: number; attended: number };
export const NO_FACTS: Readonly<WeekFacts> = { hard: 0, medium: 0, easy: 0, days: 0, cases: 0, attended: 0 };

export type WeekParts = Record<PartKey, number>;
export type WeekPoints = WeekParts & { /** Only with the new rule (v2-rules.ts). */ right?: number; fixed?: number; helping?: number; total: number; /** The days bits again: the streak reads them. */ mask: number };

export const countDays = (mask: number): number => {
  let n = 0;
  for (let i = 0; i < 7; i++) if (mask & (1 << i)) n++;
  return n;
};

const whole = (n: number) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

export function weekPoints(f: Readonly<WeekFacts>): WeekPoints {
  const q = PART.questions;
  const questions = Math.min(q.max, whole(f.hard) * q.hard + whole(f.medium) * q.medium + Math.min(q.easyMax, whole(f.easy) * q.easy));
  const days = Math.min(PART.days.upTo, countDays(f.days)) * PART.days.each;
  const cases = Math.min(PART.cases.upTo, whole(f.cases)) * PART.cases.each;
  const attendance = Math.min(PART.attendance.upTo, whole(f.attended)) * PART.attendance.each;
  return { questions, days, cases, attendance, total: questions + days + cases + attendance, mask: f.days };
}

/** One saved record that can earn points, already placed on its India-time day. */
export type Fact =
  /** A question whose first answer was right. */
  | { kind: "right"; user: string; day: string; level: 1 | 2 | 3 }
  /** Something was studied that day. */
  | { kind: "day"; user: string; day: string }
  /** Cases the admin accepted that day. */
  | { kind: "cases"; user: string; day: string; n: number }
  /** A class or OPD day attended. */
  | { kind: "attended"; user: string; day: string };

export type Weeks = Map<string, Map<string, WeekPoints>>;

/** Counts, not points yet: week (its Monday) to student. Counts from separate reads can be added together. */
export type Counts = Map<string, Map<string, WeekFacts>>;

/** Facts to counts. Days after `today` are ignored. */
export function count(facts: Iterable<Fact>, today: string): Counts {
  const raw: Counts = new Map();
  for (const f of facts) {
    if (!f.user || !/^\d{4}-\d{2}-\d{2}$/.test(f.day) || f.day > today) continue;
    const week = weekOf(f.day);
    let people = raw.get(week);
    if (!people) raw.set(week, (people = new Map()));
    let w = people.get(f.user);
    if (!w) people.set(f.user, (w = { ...NO_FACTS }));
    if (f.kind === "right") w[f.level === 3 ? "hard" : f.level === 2 ? "medium" : "easy"]++;
    else if (f.kind === "cases") w.cases += whole(f.n);
    else if (f.kind === "attended") w.attended++;
    // Accepting is the admin's day, not the student's: it never makes a study day.
    if (f.kind !== "cases") w.days |= 1 << weekdayIndex(f.day);
  }
  return raw;
}

/** Counts added together, as points. No record may be in two of the parts (a study day may). */
export function settle(...parts: readonly Counts[]): Weeks {
  const sum: Counts = new Map();
  for (const part of parts)
    for (const [week, people] of part) {
      let into = sum.get(week);
      if (!into) sum.set(week, (into = new Map()));
      for (const [user, f] of people) {
        const w = into.get(user);
        into.set(user, w ? { hard: w.hard + f.hard, medium: w.medium + f.medium, easy: w.easy + f.easy, days: w.days | f.days, cases: w.cases + f.cases, attended: w.attended + f.attended } : f);
      }
    }
  return new Map([...sum].map(([week, people]) => [week, new Map([...people].map(([u, f]) => [u, weekPoints(f)]))]));
}

/** Facts to points: week (its Monday) to student to points. Days after `today` are ignored. */
export const tally = (facts: Iterable<Fact>, today: string): Weeks => settle(count(facts, today));

/** Every week added up, for one student. */
export function allTime(weeks: Weeks, user: string): number {
  let n = 0;
  for (const people of weeks.values()) n += people.get(user)?.total ?? 0;
  return n;
}

/** The days a student did something, from the weeks' bits. */
export function daysOf(weeks: Weeks, user: string): Set<string> {
  const out = new Set<string>();
  for (const [week, people] of weeks) {
    const mask = people.get(user)?.mask ?? 0;
    for (let i = 0; i < 7; i++) if (mask & (1 << i)) out.add(addDays(week, i));
  }
  return out;
}
