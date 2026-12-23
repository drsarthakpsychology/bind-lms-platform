import type { ClinicBatch } from "@/lib/app-api/contract";
import { daysBetween, mondayOf, weekday } from "./time";

/**
 * The OPD session rule (owner, final, 23 Dec 2026), most important first:
 *   1. students who travel together ALWAYS come on the same days (planned as one),
 *   2. only days the student can come, in their own time of day (the caller plans one),
 *   3. 2 to 3 students a session; a 4th only where needed; 1 alone is accepted in
 *      the evening, not aimed for,
 *   4. one team per session when that can hold with the above,
 * and everyone gets all their visits: none is ever dropped to keep 3 or 4.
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
  /** 1 student alone is accepted (evening). */
  aloneOk?: boolean;
  /** Visits already on these sessions that must stay. */
  fixed: readonly { userId: string; teamKey: string; date: string }[];
  rng: () => number;
};
export type RuleVisit = { userId: string; teamKey: string; date: string };

/**
 * What each thing costs, in the owner's order: a visit nobody can place, travel
 * partners apart (only possible when they need a different number of visits), a
 * 4th student or one alone, two teams in one session. Then the comfort of each
 * student (spacing, ticked days). 2 is as good as 3, but 3 fills the days better.
 */
const COST = { missing: 100_000, apart: 5_000, alone: 900, aloneOk: 200, fourth: 900, extraTeam: 600, two: 30, sameWeek: 6, tooClose: 6, offDay: 5, uneven: 1 } as const;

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
  const visits: { ps: number[]; s: number }[] = [];
  const mine: number[][] = people.map(() => []);
  const partners: number[][] = people.map(() => []);
  const no = new Map(people.map((p, i) => [p.userId, i]));
  const pairs: [number, number][] = [];
  const units: number[][] = [];
  for (const g of input.together) {
    const m = g.map((u) => no.get(u)).filter((x): x is number => x !== undefined).sort((a, b) => a - b);
    if (m.length > 1 && m.length <= Math.max(...cap)) units.push(m);
    for (let a = 0; a < m.length; a++)
      for (let b = a + 1; b < m.length; b++) {
        pairs.push([m[a]!, m[b]!]);
        partners[m[a]!]!.push(pairs.length - 1);
        partners[m[b]!]!.push(pairs.length - 1);
      }
  }

  // Travel partners are one unit for every visit they both need; anything one needs beyond that is theirs alone.
  const left = people.map((p) => p.need);
  for (const u of units) {
    const n = Math.min(...u.map((p) => left[p]!));
    for (let k = 0; k < n; k++) visits.push({ ps: u, s: -1 });
    for (const p of u) left[p]! -= n;
  }
  people.forEach((_, i) => {
    for (let k = 0; k < left[i]!; k++) visits.push({ ps: [i], s: -1 });
  });

  let teamCost: number = COST.extraTeam;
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
    return (teams - 1) * teamCost + (n === 1 ? (input.aloneOk ? COST.aloneOk : COST.alone) : n === 2 ? COST.two : n > ONE_TEAM.usual ? COST.fourth * (n - ONE_TEAM.usual) : 0);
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
    const { ps, s } = visits[v]!;
    if (s < 0) return;
    for (const p of ps) {
      at[s]!.splice(at[s]!.indexOf(p), 1);
      mine[p]!.splice(mine[p]!.indexOf(s), 1);
    }
    visits[v]!.s = -1;
  };
  const put = (v: number, s: number) => {
    if (s < 0) return;
    for (const p of visits[v]!.ps) {
      at[s]!.push(p);
      mine[p]!.push(s);
    }
    visits[v]!.s = s;
  };
  const fits = (v: number, s: number) => {
    const { ps } = visits[v]!;
    return at[s]!.length + fixedAt[s]!.length + ps.length <= cap[s]! && ps.every((p) => can[p]![s]! && !mine[p]!.includes(s));
  };

  const allS = sessions.map((_, i) => i);
  const allP = people.map((_, i) => i);
  const missing = () => visits.reduce((n, v) => n + (v.s < 0 ? v.ps.length : 0), 0);
  // 1. A simple fill: the student with the fewest possible days first, each to their cheapest day.
  // Partners first, then the fewest choices.
  const choice = (v: number) => sessions.filter((_, s) => visits[v]!.ps.every((p) => can[p]![s]!)).length / people[visits[v]!.ps[0]!]!.need;
  const order = visits.map((_, i) => i).sort((a, b) => visits[b]!.ps.length - visits[a]!.ps.length || choice(a) - choice(b) || visits[a]!.ps[0]! - visits[b]!.ps[0]! || a - b);
  const search = (): number[] => {
    visits.forEach((_, v) => drop(v));
    for (const v of order) {
      let best = -1;
      let least = Infinity;
      const { ps } = visits[v]!;
      for (let s = 0; s < S; s++) {
        if (!fits(v, s)) continue;
        const before = costOf([s], ps);
        put(v, s);
        const c = costOf([s], ps) - before;
        drop(v);
        if (c < least) {
          least = c;
          best = s;
        }
      }
      put(v, best);
    }

    // 2. Improve: accept a worse step now and then early on, never late.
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
        if (s === visits[v]!.s || !visits[v]!.ps.every((p) => can[p]![s]!)) continue;
        todo.push({ v, s });
      } else if (kind < 0.64) {
        // An empty session opens for one team: a student each from two or three of its fuller sessions.
        const y = pick(S);
        if (at[y]!.length || fixedAt[y]!.length) continue;
        const t = team[visits[pick(visits.length)]!.ps[0]!]!;
        const from = Math.min(cap[y]!, 2 + pick(2));
        const used = new Set<number>();
        const start = pick(visits.length);
        const step = visits.length % 7 ? 7 : 1;
        for (let i = 0; i < visits.length && todo.length < from; i++) {
          const v = (start + i * step) % visits.length;
          const { ps, s } = visits[v]!;
          if (ps.length > 1) continue;
          const p = ps[0]!;
          if (team[p] !== t || s < 0 || used.has(s) || !can[p]![y] || todo.some((m) => m.v === v || visits[m.v]!.ps.includes(p))) continue;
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
        const out = visits.flatMap((v, i) => (v.s === x ? [i] : []));
        for (const v of out) {
          const { ps } = visits[v]!;
          const days: number[] = [];
          for (let s = 0; s < S; s++) if (s !== x && fits(v, s) && at[s]!.some((q) => team[q] === team[ps[0]!])) days.push(s);
          if (days.length) todo.push({ v, s: days[pick(days.length)]! });
        }
        if (todo.length < out.length) continue;
      } else if (kind < 0.88) {
        // Two visits trade sessions.
        const a = pick(visits.length);
        const b = pick(visits.length);
        const sa = visits[a]!.s;
        const sb = visits[b]!.s;
        if (sa === sb || visits[a]!.ps[0] === visits[b]!.ps[0]) continue;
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
      const ps = [...new Set(todo.flatMap((m) => visits[m.v]!.ps))];
      const lost = (ds: readonly number[]) => ds.reduce((n, s, i) => n + (s < 0 ? visits[todo[i]!.v]!.ps.length : 0), 0) * COST.missing;
      const before = costOf(ss, ps) + lost(was);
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
      const delta = ok ? costOf(ss, ps) + lost(todo.map((m) => m.s)) - before : Infinity;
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
    return keep;
  };
  const score = (plan: readonly number[]): number => {
    teamCost = COST.extraTeam;
    visits.forEach((_, v) => drop(v));
    plan.forEach((s, v) => put(v, s));
    return costOf(allS, allP) + missing() * COST.missing;
  };
  const clean = () => allS.every((s) => {
    const list = at[s]!;
    return list.length <= ONE_TEAM.usual && new Set(list.map((p) => team[p]!)).size <= 1;
  });

  // First with one team per session held almost fixed. Only when that costs a 4th student, a mixed
  // session or a missing visit is the owner's order weighed out freely; the better of the two stays.
  teamCost = 8 * COST.extraTeam;
  let keep = search();
  const strict = score(keep);
  if (!clean() || missing()) {
    const free = search();
    if (score(free) < strict) keep = free;
  }
  return visits
    .flatMap((v, i) => v.ps.map((p) => ({ p: people[p]!, s: keep[i]! })))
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
