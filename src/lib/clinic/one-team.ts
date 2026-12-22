import type { ClinicBatch } from "@/lib/app-api/contract";
import { daysBetween, mondayOf, weekday } from "./time";

/**
 * The OPD session rule (owner, 23 Dec 2026): ONE team per session, and 3
 * students of that team come, taking turns. A 4th comes on as few days as
 * needed when the dates cannot fit everyone at 3; 2 is fine when a team cannot
 * fill 3 because of days away; 1 is avoided. A visit is never dropped to keep
 * the rule: when both cannot hold, two teams share a session instead.
 *
 * Pure and repeatable: a seeded search over one time of day. It starts from a
 * simple fill, then moves visits, swaps them, and swaps whole sessions, and
 * keeps the best plan seen.
 */

/** Students who usually come to a session, and the most that ever may. */
export const ONE_TEAM = { usual: 3, most: 4 } as const;

export type RuleSession = { date: string; seats: number };
export type RuleStudent = {
  userId: string;
  teamKey: string;
  /** Visits still to give. */
  need: number;
  /** Dates they already have (kept days): counted for spacing, never given again. */
  has: readonly string[];
  canCome: (date: string) => boolean;
  /** Ticked weekdays; empty = none stated. */
  ticked: ReadonlySet<number>;
};
export type RuleInput = {
  sessions: readonly RuleSession[];
  students: readonly RuleStudent[];
  /** Students who travel together. */
  together: readonly (readonly string[])[];
  /** Visits already on these sessions that must stay. */
  fixed: readonly { userId: string; teamKey: string; date: string }[];
  rng: () => number;
};
export type RuleVisit = { userId: string; teamKey: string; date: string };

/**
 * What each thing costs, most important first: a visit nobody can place, two
 * teams in one session, travel partners apart, a student alone, a 4th student,
 * only 2 students. Then the comfort of each student (spacing, ticked days).
 */
const COST = { missing: 100_000, extraTeam: 5_000, apart: 900, alone: 500, fourth: 150, two: 70, sameWeek: 6, tooClose: 6, offDay: 5, uneven: 1 } as const;

const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function planOneTeam(input: RuleInput): RuleVisit[] {
  const { rng } = input;
  const sessions = [...input.sessions].sort((a, b) => cmp(a.date, b.date));
  const S = sessions.length;
  const people = [...input.students].filter((s) => s.need > 0).sort((a, b) => cmp(a.userId, b.userId));
  if (!S || !people.length) return [];
  const teamKeys = [...new Set([...people.map((p) => p.teamKey), ...input.fixed.map((f) => f.teamKey)])].sort(cmp);
  const teamNo = new Map(teamKeys.map((k, i) => [k, i]));
  const team = people.map((p) => teamNo.get(p.teamKey)!);
  const can = people.map((p) => sessions.map((s) => p.canCome(s.date) && !p.has.includes(s.date)));
  const off = people.map((p) => sessions.map((s) => (p.ticked.size > 0 && !p.ticked.has(weekday(s.date)) ? COST.offDay : 0)));
  const t0 = sessions[0]!.date;
  const dayNo = sessions.map((s) => daysBetween(t0, s.date));
  const weekNo = sessions.map((s) => daysBetween(t0, mondayOf(s.date)) / 7);
  const hasNo = people.map((p) => p.has.map((d) => ({ day: daysBetween(t0, d), week: daysBetween(t0, mondayOf(d)) / 7 })));
  const span = Math.max(1, dayNo[S - 1]! + 1);
  const cap = sessions.map((s) => Math.min(ONE_TEAM.most, s.seats));
  const fixedAt: number[][] = sessions.map(() => []);
  const dateNo = new Map(sessions.map((s, i) => [s.date, i]));
  for (const f of input.fixed) {
    const s = dateNo.get(f.date);
    if (s !== undefined) fixedAt[s]!.push(teamNo.get(f.teamKey)!);
  }

  // The state: who comes to each session, and each student's sessions. A visit with no session yet is -1.
  const at: number[][] = sessions.map(() => []);
  const visits: { p: number; s: number }[] = [];
  const mine: number[][] = people.map(() => []);
  people.forEach((p, i) => {
    for (let k = 0; k < p.need; k++) visits.push({ p: i, s: -1 });
  });

  const partners: number[][] = people.map(() => []);
  const no = new Map(people.map((p, i) => [p.userId, i]));
  const pairs: [number, number][] = [];
  for (const g of input.together) {
    const m = g.map((u) => no.get(u)).filter((x): x is number => x !== undefined).sort((a, b) => a - b);
    for (let a = 0; a < m.length; a++)
      for (let b = a + 1; b < m.length; b++) {
        pairs.push([m[a]!, m[b]!]);
        partners[m[a]!]!.push(pairs.length - 1);
        partners[m[b]!]!.push(pairs.length - 1);
      }
  }

  const sessionCost = (s: number): number => {
    const list = at[s]!;
    const n = list.length + fixedAt[s]!.length;
    if (!n) return 0;
    let teams = 0;
    let seen = 0;
    for (const p of list) {
      const bit = 1 << team[p]! % 31;
      if (!(seen & bit)) {
        seen |= bit;
        teams++;
      }
    }
    for (const t of fixedAt[s]!) {
      const bit = 1 << t % 31;
      if (!(seen & bit)) {
        seen |= bit;
        teams++;
      }
    }
    return (teams - 1) * COST.extraTeam + (n === 1 ? COST.alone : n === 2 ? COST.two : n > ONE_TEAM.usual ? COST.fourth * (n - ONE_TEAM.usual) : 0);
  };
  const personCost = (p: number): number => {
    const own = mine[p]!;
    let c = 0;
    const marks = [...own.map((s) => ({ day: dayNo[s]!, week: weekNo[s]! })), ...hasNo[p]!].sort((a, b) => a.day - b.day);
    for (const s of own) c += off[p]![s]!;
    const ideal = span / Math.max(1, people[p]!.need);
    for (let i = 1; i < marks.length; i++) {
      const gap = marks[i]!.day - marks[i - 1]!.day;
      if (marks[i]!.week === marks[i - 1]!.week) c += COST.sameWeek;
      if (gap < 3) c += COST.tooClose;
      if (gap < ideal) c += (COST.uneven * (ideal - gap)) / 7;
    }
    return c;
  };
  /** Days the two could share and do not. */
  const pairCost = (i: number): number => {
    const [a, b] = pairs[i]!;
    let shared = 0;
    for (const s of mine[a]!) if (mine[b]!.includes(s)) shared++;
    return COST.apart * (Math.min(people[a]!.need, people[b]!.need) - shared);
  };
  const costOf = (ss: readonly number[], ps: readonly number[]): number => {
    let c = 0;
    for (const s of ss) c += sessionCost(s);
    const seen: number[] = [];
    for (const p of ps) {
      c += personCost(p);
      for (const q of partners[p]!) if (!seen.includes(q)) seen.push(q);
    }
    for (const q of seen) c += pairCost(q);
    return c;
  };
  const drop = (v: number) => {
    const { p, s } = visits[v]!;
    if (s < 0) return;
    at[s]!.splice(at[s]!.indexOf(p), 1);
    mine[p]!.splice(mine[p]!.indexOf(s), 1);
    visits[v]!.s = -1;
  };
  const put = (v: number, s: number) => {
    if (s < 0) return;
    const p = visits[v]!.p;
    at[s]!.push(p);
    mine[p]!.push(s);
    visits[v]!.s = s;
  };
  const fits = (v: number, s: number) => {
    const p = visits[v]!.p;
    return can[p]![s]! && !mine[p]!.includes(s) && at[s]!.length + fixedAt[s]!.length < cap[s]!;
  };

  // 1. A simple fill: the student with the fewest possible days first, each to their cheapest day.
  const order = visits.map((_, i) => i).sort((a, b) => {
    const pa = visits[a]!.p;
    const pb = visits[b]!.p;
    return can[pa]!.filter(Boolean).length / people[pa]!.need - can[pb]!.filter(Boolean).length / people[pb]!.need || pa - pb || a - b;
  });
  for (const v of order) {
    let best = -1;
    let least = Infinity;
    const p = visits[v]!.p;
    for (let s = 0; s < S; s++) {
      if (!fits(v, s)) continue;
      const before = costOf([s], [p]);
      put(v, s);
      const c = costOf([s], [p]) - before;
      drop(v);
      if (c < least) {
        least = c;
        best = s;
      }
    }
    put(v, best);
  }

  // 2. Improve: accept a worse step now and then early on, never late.
  const missing = () => visits.reduce((n, v) => n + (v.s < 0 ? 1 : 0), 0);
  const allS = sessions.map((_, i) => i);
  const allP = people.map((_, i) => i);
  let now = costOf(allS, allP) + missing() * COST.missing;
  let best = now;
  let keep = visits.map((v) => v.s);
  const steps = Math.min(260_000, 40_000 + visits.length * 1200);
  const pick = (n: number) => Math.floor(rng() * n);
  for (let k = 0; k < steps; k++) {
    const heat = 900 * Math.pow(0.0012, k / steps);
    const todo: { v: number; s: number }[] = [];
    const kind = rng();
    if (kind < 0.55) {
      // One visit to another session.
      const v = pick(visits.length);
      const s = pick(S);
      if (s === visits[v]!.s || !can[visits[v]!.p]![s]) continue;
      todo.push({ v, s });
    } else if (kind < 0.64) {
      // An empty session opens for one team: a student each from two or three of its fuller sessions.
      const y = pick(S);
      if (at[y]!.length || fixedAt[y]!.length) continue;
      const t = team[visits[pick(visits.length)]!.p]!;
      const from = Math.min(cap[y]!, 2 + pick(2));
      const used = new Set<number>();
      const start = pick(visits.length);
      const step = visits.length % 7 ? 7 : 1;
      for (let i = 0; i < visits.length && todo.length < from; i++) {
        const v = (start + i * step) % visits.length;
        const { p, s } = visits[v]!;
        if (team[p] !== t || s < 0 || used.has(s) || !can[p]![y] || todo.some((m) => m.v === v || visits[m.v]!.p === p)) continue;
        if (at[s]!.length < (i < visits.length / 2 ? ONE_TEAM.most : ONE_TEAM.usual)) continue;
        used.add(s);
        todo.push({ v, s: y });
      }
      if (todo.length < 2) continue;
    } else if (kind < 0.71) {
      // A small session closes: each of its students goes to another day their team already has.
      const x = pick(S);
      const list = at[x]!;
      if (!list.length || list.length > 2) continue;
      for (const p of list) {
        const days: number[] = [];
        for (let s = 0; s < S; s++) if (s !== x && can[p]![s] && !mine[p]!.includes(s) && at[s]!.some((q) => team[q] === team[p]) && at[s]!.length + fixedAt[s]!.length < cap[s]!) days.push(s);
        if (days.length) todo.push({ v: visits.findIndex((v) => v.p === p && v.s === x), s: days[pick(days.length)]! });
      }
      if (todo.length < list.length) continue;
    } else if (kind < 0.88) {
      // Two visits trade sessions.
      const a = pick(visits.length);
      const b = pick(visits.length);
      const sa = visits[a]!.s;
      const sb = visits[b]!.s;
      if (sa === sb || visits[a]!.p === visits[b]!.p) continue;
      todo.push({ v: a, s: sb }, { v: b, s: sa });
    } else {
      // Everyone of one session trades with everyone of another (or takes an empty one).
      const x = pick(S);
      const y = pick(S);
      if (x === y || (!at[x]!.length && !at[y]!.length)) continue;
      for (let v = 0; v < visits.length; v++) {
        if (visits[v]!.s === x) todo.push({ v, s: y });
        else if (visits[v]!.s === y) todo.push({ v, s: x });
      }
    }
    const was = todo.map((m) => visits[m.v]!.s);
    const ss = [...new Set([...was, ...todo.map((m) => m.s)])].filter((s) => s >= 0);
    const ps = [...new Set(todo.map((m) => visits[m.v]!.p))];
    const before = costOf(ss, ps) + was.filter((s) => s < 0).length * COST.missing;
    for (const m of todo) drop(m.v);
    let ok = true;
    for (const m of todo) {
      if (m.s < 0) continue;
      if (!fits(m.v, m.s)) {
        ok = false;
        break;
      }
      put(m.v, m.s);
    }
    const delta = ok ? costOf(ss, ps) + todo.filter((m) => m.s < 0).length * COST.missing - before : Infinity;
    if (ok && (delta <= 0 || rng() < Math.exp(-delta / heat))) {
      now += delta;
      if (now < best - 1e-6) {
        best = now;
        keep = visits.map((v) => v.s);
      }
      continue;
    }
    for (const m of todo) drop(m.v);
    todo.forEach((m, i) => put(m.v, was[i]!));
  }
  return visits
    .map((v, i) => ({ p: people[v.p]!, s: keep[i]! }))
    .filter((x) => x.s >= 0)
    .map((x) => ({ userId: x.p.userId, teamKey: x.p.teamKey, date: sessions[x.s]!.date }))
    .sort((a, b) => cmp(a.date, b.date) || cmp(a.userId, b.userId));
}

export type SessionStats = {
  /** Sessions by how many students come, per time of day. */
  sizes: Record<ClinicBatch, Record<number, number>>;
  /** Sessions with more than one team ("date|batch"). */
  mixed: string[];
  sessions: number;
};

/** How the sessions of a plan look (from a date on, when given). */
export function sessionStats(visits: readonly { userId: string; date: string; batch: ClinicBatch }[], teamOf: (userId: string) => string | null, from?: string): SessionStats {
  const by = new Map<string, { batch: ClinicBatch; n: number; teams: Set<string | null> }>();
  for (const v of visits) {
    if (from && v.date < from) continue;
    const k = `${v.date}|${v.batch}`;
    const s = by.get(k) ?? { batch: v.batch, n: 0, teams: new Set<string | null>() };
    s.n++;
    s.teams.add(teamOf(v.userId));
    by.set(k, s);
  }
  const sizes: SessionStats["sizes"] = { morning: {}, evening: {} };
  for (const s of by.values()) sizes[s.batch][s.n] = (sizes[s.batch][s.n] ?? 0) + 1;
  return { sizes, mixed: [...by].filter(([, s]) => s.teams.size > 1).map(([k]) => k).sort(), sessions: by.size };
}
