import type { ClinicBatch } from "@/lib/app-api/contract";
import type { GenDay } from "./opd";
import { nextTeamNames } from "./team-plan";
import { daysBetween, mondayOf, weekday } from "./time";

/**
 * OPD by preference rounds: the pure scheduler (no database, no clock, no
 * Math.random; every random choice comes from a seeded generator).
 *
 * Students say morning or evening (or either), the weekdays that suit them
 * and the dates they cannot come. The admin picks leads. `makeSchedule` then:
 *   1. decides each student's time of day (asked for first; when a side is
 *      full, students who lost last time are protected and those who answered
 *      latest move first),
 *   2. deals teams per time of day, one per lead, sizes within one of each other,
 *   3. picks each team's OPD days (avoiding away dates, on ticked weekdays,
 *      spread over the period, not two in one week),
 *   4. swaps members between teams when both are better off, then picks days again,
 *   5. gives make-up visits (with another team) to students away on a team day.
 *
 * Hard rules (checked by `checkPlan`, tested as properties):
 *   1. No visit on a date a student cannot come, none before they joined.
 *   2. One team per lead; the lead is a member of their own team.
 *   3. Everyone in a team has the team's time of day.
 *   4. Team sizes within one of each other inside a time of day, never over the max.
 *   5. People on a date and time of day never exceed that session's seats.
 *   6. At most one visit per student per date.
 *   7. Fixed visits (kept days, logged days) are never moved.
 *
 * Team keys: a new team is keyed by its lead (`lead:<userId>`), so a lock
 * ("keep this student with this lead") survives a new seed. A kept team is
 * keyed by its `teamId`.
 */

export const WEIGHTS = { away: 100, day: 10, spread: 3, sameWeek: 15 } as const;

export type RoundStudent = {
  userId: string;
  name: string | null;
  joinedOn: string | null;
  /** null = never answered. */
  timePref: "morning" | "evening" | "either" | null;
  /** Ticked days, 0 Sun to 6 Sat; [] = none stated. */
  weekdays: number[];
  /** Dates away, plus approved leave dates. */
  unavailable: string[];
  /** First save, never moved by an edit. null = never answered. */
  submittedAt: string | null;
  /** Earlier published rounds where they did not get their time of day. */
  lostBefore: number;
};

export type RoundInput = {
  /** uint32 */
  seed: number;
  students: RoundStudent[];
  leadIds: string[];
  /** opdDays(...) inside the window, from max(today, start). */
  days: GenDay[];
  /** 7 */
  caseTarget: number;
  /** settings.cases_per_visit */
  casesPerVisit: number;
  rule: { min: number; target: number; max: number };
  usedNames: string[];
  keepTeams?: { teamId: string; name: string; batch: ClinicBatch; leadId: string | null; members: string[] }[];
  /** userId -> team key */
  locks?: Record<string, string>;
  /** Kept as they are, counted. */
  fixedVisits?: { userId: string; date: string; batch: ClinicBatch }[];
  /** Students who travel together (admin links): each group goes in one team when it can. */
  together?: string[][];
  /** "Make anyway": too few leads for teams of `rule.max` is no stop; teams grow past it, evenly. */
  allowBig?: boolean;
};

export type PlanTeam = { key: string; teamId: string | null; name: string; batch: ClinicBatch; leadId: string | null; members: string[]; days: string[] };
export type PlanVisit = { userId: string; date: string; batch: ClinicBatch; teamKey: string; guest: boolean };
export type PlanReason = "time_full" | "no_answer" | "guest_day" | "short" | "joined_late" | "moved_by_hand";
export type PlanPerson = { userId: string; batch: ClinicBatch; teamKey: string; gotTime: boolean | null; visits: number; onTickedDay: number; cases: number; reasons: PlanReason[] };
export type PlanStats = {
  time: { asked: number; got: number };
  /**
   * Over students who ticked days and have at least one visit: `visits` and
   * `onTicked` count visits; `all` students have every visit on a ticked day,
   * `most` have some but not all, `none` have none.
   */
  days: { visits: number; onTicked: number; all: number; most: number; none: number };
  /** Visits (not fixed ones) on a date the student cannot come or before they joined. Always 0 for a fresh plan. */
  awayClashes: number;
  cases: { visits: number; min: number; max: number; below: string[] };
  sizes: Record<ClinicBatch, { teams: number; min: number; max: number }>;
  noAnswer: number;
  /** Guest visits (a make-up day with another team). */
  guests: number;
};
export type RoundPlan = {
  v: 1;
  seed: number;
  visitsEach: number;
  teams: PlanTeam[];
  visits: PlanVisit[];
  people: PlanPerson[];
  short: { userId: string; missing: number }[];
  stats: PlanStats;
  /** After publish: days taken off by leave or a day away that found no free later day yet (`repairPlan` tries again each time). */
  needsDay?: { userId: string; date: string; batch: ClinicBatch }[];
};
export type MakeResult =
  | { ok: true; plan: RoundPlan }
  | { ok: false; reason: "no_students" | "no_days" | "bad_lead" | "more_leads" | "no_leads"; batch?: ClinicBatch; more?: number; students?: number; leads?: number; biggest?: number };

/** Hand edits on a draft. `swapLead`: `a` and `b` are team keys; the two leads trade teams. */
export type PlanEdit =
  | { action: "move"; userId: string; toTeamKey: string }
  | { action: "lead"; teamKey: string; userId: string }
  | { action: "swapLead"; a: string; b: string }
  | { action: "visit"; userId: string; fromDate: string; toDate: string };

export type PlanProblemCode =
  | "no_visits"
  | "away"
  | "before_join"
  | "away_fixed"
  | "two_on_date"
  | "seats"
  | "no_session"
  | "wrong_batch"
  | "fixed_moved"
  | "lead_gone"
  | "no_lead"
  | "lead_not_member"
  | "lead_twice"
  | "in_two_teams"
  | "size_gap"
  | "over_max"
  | "lead_no_team"
  | "not_placed"
  | "gone";

/** `hard` problems must block Publish; the others are shown as warnings. */
export type PlanProblem = { code: PlanProblemCode; hard: boolean; userId?: string; date?: string; batch?: ClinicBatch; teamKey?: string; text: string };

/* ------------------------------------------------------------ helpers */

const SIDES: readonly ClinicBatch[] = ["morning", "evening"];
const other = (b: ClinicBatch): ClinicBatch => (b === "morning" ? "evening" : "morning");
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const sk = (date: string, batch: ClinicBatch) => `${date}|${batch}`;
const fixedPref = (s: RoundStudent | undefined): ClinicBatch | null => (s?.timePref === "morning" || s?.timePref === "evening" ? s.timePref : null);

/** Seeded generator (uint32 seed), values in [0, 1). */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A stable number per seed and string (FNV-1a, then a final mix). */
export function hash32(seed: number, s: string): number {
  let h = (0x811c9dc5 ^ (seed >>> 0)) >>> 0;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  h ^= h >>> 16;
  return h >>> 0;
}

function shuffle<T>(list: T[], rng: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

type Ctx = {
  input: RoundInput;
  students: RoundStudent[];
  byId: Map<string, RoundStudent>;
  away: Map<string, Set<string>>;
  ticked: Map<string, Set<number>>;
  tie: (u: string) => number;
  /** Visits each student aims at: ceil(caseTarget / casesPerVisit). */
  V: number;
  cpv: number;
  sessions: Record<ClinicBatch, GenDay[]>;
  seats: Map<string, number>;
  fixed: { userId: string; date: string; batch: ClinicBatch }[];
  fixedKeys: Set<string>;
};

function ctxOf(input: RoundInput): Ctx {
  const students = [...new Map(input.students.map((s) => [s.userId, s])).values()].sort((a, b) => cmp(a.userId, b.userId));
  const byId = new Map(students.map((s) => [s.userId, s]));
  const away = new Map(students.map((s) => [s.userId, new Set(s.unavailable)]));
  const ticked = new Map(students.map((s) => [s.userId, new Set(s.weekdays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))]));
  const cpv = Math.max(1, Math.floor(input.casesPerVisit) || 1);
  const V = input.caseTarget > 0 ? Math.ceil(input.caseTarget / cpv) : 0;
  const sessions: Record<ClinicBatch, GenDay[]> = { morning: [], evening: [] };
  const seats = new Map<string, number>();
  const sorted = [...input.days].sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) || b.seats - a.seats);
  for (const d of sorted) {
    const k = sk(d.date, d.batch);
    if (seats.has(k) || !SIDES.includes(d.batch)) continue;
    const n = Math.max(0, Math.floor(d.seats) || 0);
    seats.set(k, n);
    sessions[d.batch].push({ date: d.date, batch: d.batch, seats: n });
  }
  const fixedMap = new Map<string, { userId: string; date: string; batch: ClinicBatch }>();
  for (const f of input.fixedVisits ?? []) if (!fixedMap.has(`${f.userId}|${f.date}`)) fixedMap.set(`${f.userId}|${f.date}`, { userId: f.userId, date: f.date, batch: f.batch });
  const fixed = [...fixedMap.values()].sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) || cmp(a.userId, b.userId));
  return { input, students, byId, away, ticked, tie: (u) => hash32(input.seed, u), V, cpv, sessions, seats, fixed, fixedKeys: new Set(fixedMap.keys()) };
}

/** The student can come on this date (not away, not before they joined). Unknown students: no data, so yes. */
function canCome(ctx: Ctx, u: string, date: string): boolean {
  const s = ctx.byId.get(u);
  if (!s) return true;
  if (s.joinedOn && date < s.joinedOn) return false;
  return !ctx.away.get(u)!.has(date);
}

/** Cost of a member on a team day: away (or not joined yet), or not on a ticked weekday. */
function memberDayCost(ctx: Ctx, u: string, date: string): number {
  let c = canCome(ctx, u, date) ? 0 : WEIGHTS.away;
  const t = ctx.ticked.get(u);
  if (t && t.size && !t.has(weekday(date))) c += WEIGHTS.day;
  return c;
}

function byTie(ctx: Ctx) {
  return (a: string, b: string) => ctx.tie(a) - ctx.tie(b) || cmp(a, b);
}

/* --------------------------------------------------------- the visit book */

type Book = { visits: PlanVisit[]; used: Map<string, number>; dates: Map<string, Set<string>>; count: Map<string, number> };

function newBook(): Book {
  return { visits: [], used: new Map(), dates: new Map(), count: new Map() };
}

function addVisit(book: Book, v: PlanVisit) {
  book.visits.push(v);
  const k = sk(v.date, v.batch);
  book.used.set(k, (book.used.get(k) ?? 0) + 1);
  const d = book.dates.get(v.userId) ?? new Set<string>();
  d.add(v.date);
  book.dates.set(v.userId, d);
  book.count.set(v.userId, (book.count.get(v.userId) ?? 0) + 1);
}

function bookOf(visits: readonly PlanVisit[]): Book {
  const b = newBook();
  for (const v of visits) addVisit(b, v);
  return b;
}

const seatsFree = (ctx: Ctx, book: Book, date: string, batch: ClinicBatch) => (ctx.seats.get(sk(date, batch)) ?? 0) - (book.used.get(sk(date, batch)) ?? 0);

/** Which teams come on a date and time of day ("date|batch" -> team keys, in team order). */
function teamsOnDay(teams: readonly { key: string; batch: ClinicBatch; days: readonly string[] }[]): Map<string, string[]> {
  const m = new Map<string, string[]>();
  for (const t of teams) for (const d of t.days) m.set(sk(d, t.batch), [...(m.get(sk(d, t.batch)) ?? []), t.key]);
  return m;
}

/**
 * Make-up visits for one student, until they have `each` visits: a session of
 * their time of day with a free seat, on a date they can come and do not have
 * yet; preferably with a team there, on a ticked weekday, near a missed date,
 * not in a week they already come.
 */
function makeUps(ctx: Ctx, book: Book, u: string, batch: ClinicBatch, ownKey: string, each: number, missed: readonly string[], onDay: Map<string, string[]>) {
  let k = 0;
  while ((book.count.get(u) ?? 0) < each) {
    const mine = book.dates.get(u) ?? new Set<string>();
    const weeks = new Set([...mine].map((d) => mondayOf(d)));
    const target = missed[k] ?? null;
    const t = ctx.ticked.get(u);
    let best: { s: GenDay; cost: number } | null = null;
    for (const s of ctx.sessions[batch]) {
      if (mine.has(s.date) || !canCome(ctx, u, s.date) || seatsFree(ctx, book, s.date, batch) <= 0) continue;
      const there = onDay.get(sk(s.date, batch)) ?? [];
      let cost = 0;
      if (!there.length) cost += WEIGHTS.away;
      if (t && t.size && !t.has(weekday(s.date))) cost += WEIGHTS.day;
      if (target) cost += (WEIGHTS.spread * Math.abs(daysBetween(target, s.date))) / 7;
      if (weeks.has(mondayOf(s.date))) cost += WEIGHTS.sameWeek;
      if (!best || cost < best.cost) best = { s, cost };
    }
    if (!best) return;
    const there = onDay.get(sk(best.s.date, batch)) ?? [];
    const teamKey = there.includes(ownKey) ? ownKey : (there[0] ?? ownKey);
    addVisit(book, { userId: u, date: best.s.date, batch, teamKey, guest: teamKey !== ownKey });
    k++;
  }
}

/** Gives a member their own team's days (up to `each` visits), then make-ups. */
function giveVisits(ctx: Ctx, book: Book, u: string, team: { key: string; batch: ClinicBatch; days: readonly string[] }, each: number, onDay: Map<string, string[]>) {
  const missed: string[] = [];
  for (const d of [...team.days].sort(cmp)) {
    if ((book.count.get(u) ?? 0) >= each) break;
    if (book.dates.get(u)?.has(d)) continue;
    if (!canCome(ctx, u, d) || seatsFree(ctx, book, d, team.batch) <= 0) {
      missed.push(d);
      continue;
    }
    addVisit(book, { userId: u, date: d, batch: team.batch, teamKey: team.key, guest: false });
  }
  makeUps(ctx, book, u, team.batch, team.key, each, missed, onDay);
}

/* --------------------------------------------------------- team days */

type WTeam = { key: string; teamId: string | null; name: string; batch: ClinicBatch; leadId: string | null; members: string[] };

/**
 * Picks `room` days for each team of one side. Teams take turns (fewest days
 * first, the starting team rotates each round); each takes the cheapest
 * session that has seats for its present members and is not already its date.
 */
function assignDays(ctx: Ctx, teams: readonly WTeam[], batch: ClinicBatch, room: number, base: Book): Map<string, string[]> {
  const slots = ctx.sessions[batch];
  const out = new Map<string, string[]>(teams.map((t) => [t.key, []]));
  if (!slots.length || !teams.length || room <= 0) return out;
  const left = new Map(slots.map((s) => [s.date, s.seats - (base.used.get(sk(s.date, batch)) ?? 0)]));
  const misses = new Map<string, number>();
  const L = teams.length;
  const per = slots.length / room;
  for (let r = 0; r < room; r++) {
    const order = teams.map((t, pos) => ({ t, pos })).sort((a, b) => out.get(a.t.key)!.length - out.get(b.t.key)!.length || ((a.pos + r) % L) - ((b.pos + r) % L));
    for (const { t, pos } of order) {
      const mine = out.get(t.key)!;
      const dates = new Set(mine);
      const weeks = new Set(mine.map((d) => mondayOf(d)));
      const ideal = Math.floor(((r + (pos + 0.5) / L) * slots.length) / room);
      let best: { i: number; cost: number; present: number } | null = null;
      for (let i = 0; i < slots.length; i++) {
        const s = slots[i]!;
        if (dates.has(s.date)) continue;
        let present = 0;
        let cost = 0;
        for (const m of t.members) {
          const come = canCome(ctx, m, s.date);
          if (!come) cost += WEIGHTS.away;
          else if (!base.dates.get(m)?.has(s.date)) present++;
          const tk = ctx.ticked.get(m);
          if (tk && tk.size && !tk.has(weekday(s.date))) cost += WEIGHTS.day * (1 + (misses.get(m) ?? 0));
        }
        if (present > left.get(s.date)!) continue;
        cost += (WEIGHTS.spread * Math.abs(i - ideal)) / per;
        if (weeks.has(mondayOf(s.date))) cost += WEIGHTS.sameWeek;
        if (!best || cost < best.cost) best = { i, cost, present };
      }
      if (!best) continue; // the team is short one day; members get make-ups or are reported short
      const s = slots[best.i]!;
      mine.push(s.date);
      left.set(s.date, left.get(s.date)! - best.present);
      for (const m of t.members) {
        const tk = ctx.ticked.get(m);
        if (tk && tk.size && !tk.has(weekday(s.date))) misses.set(m, (misses.get(m) ?? 0) + 1);
      }
    }
  }
  for (const d of out.values()) d.sort(cmp);
  return out;
}

/** Away and ticked-day cost of a set of teams on their days (no spread). */
function configCost(ctx: Ctx, teams: readonly { key: string; members: readonly string[] }[], days: Map<string, readonly string[]>): number {
  let c = 0;
  for (const t of teams) for (const d of days.get(t.key) ?? []) for (const m of t.members) c += memberDayCost(ctx, m, d);
  return c;
}

/** Swaps members (same side, neither a lead nor locked) while both are better off. Sizes never change. */
function improveTeams(ctx: Ctx, teams: WTeam[], days: Map<string, readonly string[]>, fixedPeople: ReadonlySet<string>): WTeam[] {
  const out = teams.map((t) => ({ ...t, members: [...t.members] }));
  const teamOf = new Map<string, number>();
  out.forEach((t, i) => t.members.forEach((m) => teamOf.set(m, i)));
  const movable = out.flatMap((t) => t.members.filter((m) => m !== t.leadId && !fixedPeople.has(m))).sort(byTie(ctx));
  const cost = new Map<string, number[]>();
  for (const u of movable) cost.set(u, out.map((t) => (days.get(t.key) ?? []).reduce((sum, d) => sum + memberDayCost(ctx, u, d), 0)));
  for (let pass = 0; pass < 20; pass++) {
    let swapped = false;
    for (const i of movable) {
      const ti = teamOf.get(i)!;
      const ci = cost.get(i)!;
      let best = 0;
      let bestJ: string | null = null;
      for (const j of movable) {
        const tj = teamOf.get(j)!;
        if (tj === ti) continue;
        const cj = cost.get(j)!;
        const gain = ci[ti]! + cj[tj]! - ci[tj]! - cj[ti]!;
        if (gain > best) {
          best = gain;
          bestJ = j;
        }
      }
      if (bestJ === null) continue;
      const tj = teamOf.get(bestJ)!;
      out[ti]!.members[out[ti]!.members.indexOf(i)] = bestJ;
      out[tj]!.members[out[tj]!.members.indexOf(bestJ)] = i;
      teamOf.set(i, tj);
      teamOf.set(bestJ, ti);
      swapped = true;
    }
    if (!swapped) break;
  }
  return out;
}

/* ------------------------------------------------------------ people */

function personOf(ctx: Ctx, u: string, batch: ClinicBatch, teamKey: string, visits: readonly PlanVisit[], each: number, flags: { timeFull: boolean; hand: boolean }): PlanPerson {
  const s = ctx.byId.get(u);
  const pref = fixedPref(s);
  const t = ctx.ticked.get(u);
  const onTickedDay = t && t.size ? visits.filter((v) => t.has(weekday(v.date))).length : 0;
  const first = ctx.sessions[batch][0]?.date ?? null;
  const reasons: PlanReason[] = [];
  if (flags.timeFull) reasons.push("time_full");
  if (s && !s.submittedAt) reasons.push("no_answer");
  if (visits.some((v) => v.guest)) reasons.push("guest_day");
  if (visits.length < each) reasons.push("short");
  if (s?.joinedOn && first && s.joinedOn > first) reasons.push("joined_late");
  if (flags.hand) reasons.push("moved_by_hand");
  return { userId: u, batch, teamKey, gotTime: pref ? pref === batch : null, visits: visits.length, onTickedDay, cases: visits.length * ctx.cpv, reasons };
}

const sortVisits = (v: PlanVisit[]) => v.sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) || cmp(a.userId, b.userId));

function shortOf(people: readonly PlanPerson[], each: number) {
  return people.filter((p) => p.visits < each).map((p) => ({ userId: p.userId, missing: each - p.visits }));
}

/** Travel groups among these students: each student in one group, groups of two or more, sorted. */
function groupsOf(together: RoundInput["together"], ids: ReadonlySet<string>): string[][] {
  const seen = new Set<string>();
  const out: string[][] = [];
  for (const g of together ?? []) {
    const m = [...new Set(g)].filter((u) => ids.has(u) && !seen.has(u)).sort(cmp);
    if (m.length < 2) continue;
    for (const u of m) seen.add(u);
    out.push(m);
  }
  return out.sort((a, b) => cmp(a[0]!, b[0]!));
}

/** Moves the newest-dealt movable member (not a lead, not `stays`) from the largest team to the smallest until sizes are within one. */
function evenOut(teams: WTeam[], stays: (u: string) => boolean, order: (a: string, b: string) => number) {
  if (teams.length < 2) return;
  for (let guard = 0; guard < 1000; guard++) {
    const big = teams.reduce((m, t, i) => (t.members.length > teams[m]!.members.length ? i : m), 0);
    const small = teams.reduce((m, t, i) => (t.members.length < teams[m]!.members.length ? i : m), 0);
    if (teams[big]!.members.length - teams[small]!.members.length <= 1) break;
    const u = teams[big]!.members.filter((m) => m !== teams[big]!.leadId && !stays(m)).sort(order).at(-1);
    if (!u) break;
    teams[big]!.members = teams[big]!.members.filter((m) => m !== u);
    teams[small]!.members.push(u);
  }
}

/* --------------------------------------------------------- makeSchedule */

export function makeSchedule(input: RoundInput): MakeResult {
  return makeScheduleWith(input, { improve: true });
}

/** `makeSchedule` with the swap phase switchable (for tests and comparisons). */
export function makeScheduleWith(input: RoundInput, opts: { improve: boolean }): MakeResult {
  const ctx = ctxOf(input);
  const rng = mulberry32(input.seed);
  const max = Math.max(1, Math.floor(input.rule.max));
  if (!ctx.students.length) return { ok: false, reason: "no_students" };
  if (!ctx.sessions.morning.length && !ctx.sessions.evening.length) return { ok: false, reason: "no_days" };
  const ids = new Set(ctx.students.map((s) => s.userId));
  const leads = [...new Set(input.leadIds)].sort(cmp);
  for (const l of leads) if (!ids.has(l)) return { ok: false, reason: "bad_lead" };
  const leadSet = new Set(leads);

  // Kept teams: which lead leads which kept team.
  const keep = input.keepTeams?.length ? [...input.keepTeams].sort((a, b) => cmp(a.name, b.name) || cmp(a.teamId, b.teamId)) : null;
  const keptLead = new Map<string, string | null>();
  const leadsKept = new Map<string, { teamId: string; batch: ClinicBatch }>();
  const keptAlive: NonNullable<RoundInput["keepTeams"]> = [];
  if (keep) {
    for (const t of keep) if (t.leadId && leadSet.has(t.leadId) && !leadsKept.has(t.leadId)) {
      keptLead.set(t.teamId, t.leadId);
      leadsKept.set(t.leadId, { teamId: t.teamId, batch: t.batch });
    }
    for (const t of keep) {
      if (keptLead.has(t.teamId)) continue;
      const cand = t.members.filter((m) => leadSet.has(m) && !leadsKept.has(m)).sort(cmp)[0];
      keptLead.set(t.teamId, cand ?? null);
      if (cand) leadsKept.set(cand, { teamId: t.teamId, batch: t.batch });
    }
    for (const t of keep) if (keptLead.get(t.teamId) || t.members.some((m) => ids.has(m))) keptAlive.push(t);
  }

  /* 1. TIME OF DAY */
  const side = new Map<string, ClinicBatch>();
  const L: Record<ClinicBatch, number> = { morning: 0, evening: 0 };
  const N: Record<ClinicBatch, number> = { morning: 0, evening: 0 };
  for (const t of keptAlive) if (!keptLead.get(t.teamId)) L[t.batch]++;
  const flexLeads: string[] = [];
  for (const l of leads) {
    const b = leadsKept.get(l)?.batch ?? fixedPref(ctx.byId.get(l));
    if (!b) {
      flexLeads.push(l);
      continue;
    }
    side.set(l, b);
    L[b]++;
    N[b]++;
  }
  const demand: Record<ClinicBatch, number> = { morning: 0, evening: 0 };
  for (const s of ctx.students) {
    const p = fixedPref(s);
    if (p && !leadSet.has(s.userId)) demand[p]++;
  }
  const load = (b: ClinicBatch) => (L[b] === 0 ? (demand[b] + N[b] > 0 ? Infinity : -1) : (demand[b] + N[b]) / L[b]);
  for (const l of flexLeads.sort(byTie(ctx))) {
    const b = load("evening") > load("morning") || (load("evening") === load("morning") && L.evening < L.morning) ? "evening" : "morning";
    side.set(l, b);
    L[b]++;
    N[b]++;
  }
  const keyBatch = new Map<string, ClinicBatch>();
  for (const t of keptAlive) keyBatch.set(t.teamId, t.batch);
  for (const l of leads) if (!leadsKept.has(l)) keyBatch.set(`lead:${l}`, side.get(l)!);
  const locked = new Map<string, string>();
  for (const s of ctx.students) {
    if (leadSet.has(s.userId)) continue;
    const k = input.locks?.[s.userId];
    if (k && keyBatch.has(k)) {
      locked.set(s.userId, k);
      side.set(s.userId, keyBatch.get(k)!);
      N[keyBatch.get(k)!]++;
    }
  }
  const flex: RoundStudent[] = [];
  for (const s of ctx.students) {
    if (side.has(s.userId)) continue;
    const p = fixedPref(s);
    if (p) {
      side.set(s.userId, p);
      N[p]++;
    } else flex.push(s);
  }
  // Students who travel together share a time of day: a lead or a locked
  // member decides it, else most of those who asked, else (nobody asked) the
  // first one dealt below takes the others along.
  const groups = groupsOf(input.together, ids);
  const groupOf = new Map<string, number>();
  groups.forEach((g, i) => g.forEach((u) => groupOf.set(u, i)));
  const pinned = (u: string) => leadSet.has(u) || locked.has(u);
  const setSide = (u: string, b: ClinicBatch) => {
    const was = side.get(u);
    if (was === b) return;
    if (was) N[was]--;
    side.set(u, b);
    N[b]++;
  };
  for (const g of groups) {
    const anchor = g.find(pinned);
    let to: ClinicBatch | null = anchor ? side.get(anchor) ?? null : null;
    if (!to) {
      const asked = { morning: 0, evening: 0 };
      for (const u of g) {
        const p = fixedPref(ctx.byId.get(u));
        if (p) asked[p]++;
      }
      to = asked.morning + asked.evening === 0 ? null : asked.evening > asked.morning ? "evening" : "morning";
    }
    if (to) for (const u of g) if (!pinned(u)) setSide(u, to);
  }
  flex.sort((a, b) => Number(!a.submittedAt) - Number(!b.submittedAt) || byTie(ctx)(a.userId, b.userId));
  for (const s of flex) {
    if (side.has(s.userId)) continue;
    const mates = groupOf.has(s.userId) ? groups[groupOf.get(s.userId)!]!.filter((u) => !side.has(u)) : [s.userId];
    const ratio = (b: ClinicBatch) => (L[b] > 0 ? (N[b] + mates.length) / L[b] : Infinity);
    const rm = ratio("morning");
    const re = ratio("evening");
    const b = re < rm || (re === rm && N.evening < N.morning) ? "evening" : "morning";
    for (const u of mates) setSide(u, b);
  }
  const timeFull = new Set<string>();
  // Who moves to the other time of day first: not in a travel group, said either or nothing, lost fewer times, answered latest.
  const mover = (b: ClinicBatch): RoundStudent | null => {
    const cands = ctx.students.filter((s) => side.get(s.userId) === b && !pinned(s.userId) && !groupOf.has(s.userId));
    cands.sort(
      (x, y) =>
        Number(Boolean(fixedPref(x))) - Number(Boolean(fixedPref(y))) ||
        x.lostBefore - y.lostBefore ||
        cmp(y.submittedAt ?? "￿", x.submittedAt ?? "￿") ||
        byTie(ctx)(x.userId, y.userId),
    );
    return cands[0] ?? null;
  };
  const move = (s: RoundStudent, to: ClinicBatch) => {
    setSide(s.userId, to);
    if (fixedPref(s) && fixedPref(s) !== to) timeFull.add(s.userId);
  };
  for (const b of SIDES) {
    const o = other(b);
    while (N[b] > max * L[b] && N[o] < max * L[o]) {
      const s = mover(b);
      if (!s) break;
      move(s, o);
    }
  }
  if (L.morning + L.evening === 0) return { ok: false, reason: "no_leads", students: N.morning + N.evening, leads: 0 };
  if (input.allowBig) {
    // Make anyway: a time of day with no lead sends its students to the other one, then teams even out across both.
    for (const b of SIDES) {
      if (L[b] > 0) continue;
      for (const s of ctx.students) if (side.get(s.userId) === b && !leadSet.has(s.userId)) move(s, other(b));
    }
    for (let guard = 0; guard < 10000 && L.morning && L.evening; guard++) {
      const per = (b: ClinicBatch, add = 0) => Math.ceil((N[b] + add) / L[b]);
      const b: ClinicBatch = per("morning") >= per("evening") ? "morning" : "evening";
      const o = other(b);
      if (per(b) <= max || per(o, 1) >= per(b)) break;
      const s = mover(b);
      if (!s) break;
      move(s, o);
    }
  } else {
    for (const b of SIDES) {
      if (N[b] <= max * L[b]) continue;
      return { ok: false, reason: "more_leads", batch: b, more: Math.ceil(N[b] / max) - L[b], students: N[b], leads: L[b], biggest: L[b] ? Math.ceil(N[b] / L[b]) : N[b] };
    }
  }
  for (const b of SIDES) if (N[b] > 0 && !ctx.sessions[b].length) return { ok: false, reason: "no_days", batch: b };

  /* 2. TEAMS, per side */
  const onSide = (b: ClinicBatch) => ctx.students.filter((s) => side.get(s.userId) === b).map((s) => s.userId);
  const teamsBy: Record<ClinicBatch, WTeam[]> = { morning: [], evening: [] };
  for (const b of SIDES) {
    const people = onSide(b);
    if (!people.length) continue;
    const placed = new Set<string>();
    let teams: WTeam[];
    if (!keep) {
      teams = leads.filter((l) => side.get(l) === b).map((l) => ({ key: `lead:${l}`, teamId: null, name: "", batch: b, leadId: l, members: [l] }));
      for (const l of teams) placed.add(l.leadId!);
      const n = people.length;
      const Lb = teams.length;
      const bigger = new Set(shuffle(teams.map((_, i) => i), rng).slice(0, n % Lb));
      const size = teams.map((_, i) => Math.floor(n / Lb) + (bigger.has(i) ? 1 : 0));
      for (const u of people) {
        const k = locked.get(u);
        const t = k ? teams.find((x) => x.key === k) : undefined;
        if (t) {
          t.members.push(u);
          placed.add(u);
        }
      }
      // Travel groups next, each whole into one team: a partner's team (a lead), else the team with most room.
      for (const g of [...groups].sort((x, y) => y.length - x.length || cmp(x[0]!, y[0]!))) {
        const mine = g.filter((u) => side.get(u) === b && !placed.has(u));
        if (!mine.length) continue;
        let i = teams.findIndex((t) => g.some((u) => t.members.includes(u)));
        if (i < 0) i = teams.reduce((m, t, k) => (size[k]! - t.members.length > size[m]! - teams[m]!.members.length ? k : m), 0);
        teams[i]!.members.push(...mine);
        for (const u of mine) placed.add(u);
      }
      const rest = shuffle(people.filter((u) => !placed.has(u)), rng);
      let at = 0;
      for (const u of rest) {
        let pick = -1;
        for (let k = 0; k < Lb; k++) {
          const i = (at + k) % Lb;
          if (teams[i]!.members.length < size[i]!) {
            pick = i;
            break;
          }
        }
        if (pick < 0) pick = teams.reduce((m, t, i) => (t.members.length < teams[m]!.members.length ? i : m), 0);
        teams[pick]!.members.push(u);
        at = pick + 1;
      }
      evenOut(teams, (m) => locked.has(m) || groupOf.has(m), byTie(ctx));
    } else {
      teams = keptAlive
        .filter((t) => t.batch === b)
        .map((t) => {
          const lead = keptLead.get(t.teamId) ?? null;
          const members = lead ? [lead] : [];
          if (lead) placed.add(lead);
          for (const m of [...new Set(t.members)].sort(cmp)) {
            if (placed.has(m) || side.get(m) !== b || leadSet.has(m) || locked.has(m)) continue;
            members.push(m);
            placed.add(m);
          }
          return { key: t.teamId, teamId: t.teamId, name: t.name, batch: b, leadId: lead, members };
        });
      for (const l of leads) if (side.get(l) === b && !leadsKept.has(l)) {
        teams.push({ key: `lead:${l}`, teamId: null, name: "", batch: b, leadId: l, members: [l] });
        placed.add(l);
      }
      for (const u of people) {
        const k = locked.get(u);
        const t = k ? teams.find((x) => x.key === k) : undefined;
        if (t && !placed.has(u)) {
          t.members.push(u);
          placed.add(u);
        }
      }
      const smallest = () => teams.reduce((m, t, i) => (t.members.length < teams[m]!.members.length ? i : m), 0);
      for (const u of people.filter((x) => !placed.has(x)).sort(byTie(ctx))) {
        // A travel partner already in a team takes this student along.
        const g = groupOf.get(u);
        const mate = g === undefined ? undefined : teams.find((t) => groups[g]!.some((m) => m !== u && t.members.includes(m)));
        (mate ?? teams[smallest()]!).members.push(u);
        placed.add(u);
      }
      evenOut(teams, (m) => locked.has(m) || groupOf.has(m), byTie(ctx));
    }
    teamsBy[b] = teams;
  }
  const all = [...teamsBy.morning, ...teamsBy.evening];
  const fresh = nextTeamNames([...input.usedNames, ...all.filter((t) => t.name).map((t) => t.name)], all.filter((t) => !t.name).length);
  let fi = 0;
  for (const t of all) if (!t.name) t.name = fresh[fi++]!;

  /* 3. DAYS: how many each side can give, then the same for everyone */
  const base = newBook();
  for (const f of ctx.fixed) {
    const own = side.get(f.userId);
    addVisit(base, { userId: f.userId, date: f.date, batch: f.batch, teamKey: "", guest: own !== f.batch });
  }
  let room = ctx.V;
  for (const b of SIDES) {
    const teams = teamsBy[b];
    if (!teams.length) continue;
    const biggest = Math.max(...teams.map((t) => t.members.length));
    const slots = ctx.sessions[b].reduce((n, s) => n + Math.floor(Math.max(0, s.seats - (base.used.get(sk(s.date, b)) ?? 0)) / Math.max(1, biggest)), 0);
    room = Math.min(room, Math.floor(slots / teams.length));
  }
  room = Math.max(0, room);

  /* 4 and 5. IMPROVE by swaps, days again; keep whichever costs less */
  // Locked students and travel groups are never swapped apart.
  const fixedPeople = new Set([...locked.keys(), ...groupOf.keys()]);
  for (const b of SIDES) {
    const plain = teamsBy[b];
    if (!plain.length) continue;
    const plainDays = assignDays(ctx, plain, b, room, base);
    let chosen = { teams: plain, days: plainDays };
    // Kept teams keep their members: no swaps then.
    if (opts.improve && !keep) {
      const swapped = improveTeams(ctx, plain, plainDays, fixedPeople);
      const newDays = assignDays(ctx, swapped, b, room, base);
      if (configCost(ctx, swapped, newDays) < configCost(ctx, plain, plainDays)) chosen = { teams: swapped, days: newDays };
    }
    teamsBy[b] = chosen.teams.map((t) => Object.assign(t, { days: chosen.days.get(t.key) ?? [] }));
  }
  const teams: PlanTeam[] = [...teamsBy.morning, ...teamsBy.evening].map((t) => ({
    key: t.key,
    teamId: t.teamId,
    name: t.name,
    batch: t.batch,
    leadId: t.leadId,
    members: t.leadId ? [t.leadId, ...t.members.filter((m) => m !== t.leadId).sort(cmp)] : [...t.members].sort(cmp),
    days: [...((t as WTeam & { days?: string[] }).days ?? [])],
  }));
  const keyOf = new Map<string, PlanTeam>();
  for (const t of teams) for (const m of t.members) keyOf.set(m, t);
  const onDay = teamsOnDay(teams);

  /* 6. VISITS: own team days in date order, then make-ups */
  const book = newBook();
  for (const f of ctx.fixed) {
    const own = keyOf.get(f.userId);
    const there = onDay.get(sk(f.date, f.batch)) ?? [];
    const teamKey = own && there.includes(own.key) ? own.key : (there[0] ?? own?.key ?? "");
    addVisit(book, { userId: f.userId, date: f.date, batch: f.batch, teamKey, guest: teamKey !== own?.key });
  }
  const missed = new Map<string, string[]>();
  const calendar = teams.flatMap((t) => t.days.map((d) => ({ d, t }))).sort((a, b) => cmp(a.d, b.d) || cmp(a.t.batch, b.t.batch));
  for (const { d, t } of calendar) {
    for (const m of t.members) {
      if ((book.count.get(m) ?? 0) >= room || book.dates.get(m)?.has(d)) continue;
      if (!canCome(ctx, m, d) || seatsFree(ctx, book, d, t.batch) <= 0) {
        missed.set(m, [...(missed.get(m) ?? []), d]);
        continue;
      }
      addVisit(book, { userId: m, date: d, batch: t.batch, teamKey: t.key, guest: false });
    }
  }
  const needy = ctx.students
    .map((s) => s.userId)
    .filter((u) => keyOf.has(u))
    .sort((a, b) => (book.count.get(a) ?? 0) - (book.count.get(b) ?? 0) || cmp(ctx.byId.get(a)!.submittedAt ?? "￿", ctx.byId.get(b)!.submittedAt ?? "￿") || byTie(ctx)(a, b));
  for (const u of needy) {
    const t = keyOf.get(u)!;
    makeUps(ctx, book, u, t.batch, t.key, room, missed.get(u) ?? [], onDay);
  }

  /* 7. PEOPLE AND STATS */
  const visits = sortVisits(book.visits);
  const byUser = new Map<string, PlanVisit[]>();
  for (const v of visits) byUser.set(v.userId, [...(byUser.get(v.userId) ?? []), v]);
  const people = ctx.students.map((s) => {
    const t = keyOf.get(s.userId)!;
    return personOf(ctx, s.userId, t.batch, t.key, byUser.get(s.userId) ?? [], room, { timeFull: timeFull.has(s.userId), hand: locked.has(s.userId) });
  });
  const plan: RoundPlan = { v: 1, seed: input.seed >>> 0, visitsEach: room, teams, visits, people, short: shortOf(people, room), stats: null as unknown as PlanStats };
  plan.stats = planStats(plan, input);
  return { ok: true, plan };
}

/* ---------------------------------------------------------------- stats */

export function planStats(plan: RoundPlan, input: RoundInput): PlanStats {
  const ctx = ctxOf(input);
  const byUser = new Map<string, PlanVisit[]>();
  for (const v of plan.visits) byUser.set(v.userId, [...(byUser.get(v.userId) ?? []), v]);
  let asked = 0;
  let got = 0;
  let noAnswer = 0;
  const days = { visits: 0, onTicked: 0, all: 0, most: 0, none: 0 };
  const counts: number[] = [];
  const below: string[] = [];
  for (const p of plan.people) {
    const s = ctx.byId.get(p.userId);
    const pref = fixedPref(s);
    if (pref) {
      asked++;
      if (pref === p.batch) got++;
    }
    if (s && !s.submittedAt) noAnswer++;
    const mine = byUser.get(p.userId) ?? [];
    counts.push(mine.length);
    if (mine.length < plan.visitsEach) below.push(p.userId);
    const t = ctx.ticked.get(p.userId);
    if (t && t.size && mine.length) {
      const on = mine.filter((v) => t.has(weekday(v.date))).length;
      days.visits += mine.length;
      days.onTicked += on;
      if (on === mine.length) days.all++;
      else if (on === 0) days.none++;
      else days.most++;
    }
  }
  const sizes = {} as PlanStats["sizes"];
  for (const b of SIDES) {
    const ns = plan.teams.filter((t) => t.batch === b).map((t) => t.members.length);
    sizes[b] = { teams: ns.length, min: ns.length ? Math.min(...ns) : 0, max: ns.length ? Math.max(...ns) : 0 };
  }
  const awayClashes = plan.visits.filter((v) => !ctx.fixedKeys.has(`${v.userId}|${v.date}`) && !canCome(ctx, v.userId, v.date)).length;
  return {
    time: { asked, got },
    days,
    awayClashes,
    cases: { visits: plan.visitsEach, min: counts.length ? Math.min(...counts) : 0, max: counts.length ? Math.max(...counts) : 0, below: below.sort(cmp) },
    sizes,
    noAnswer,
    guests: plan.visits.filter((v) => v.guest && !ctx.fixedKeys.has(`${v.userId}|${v.date}`)).length,
  };
}

/* ----------------------------------------------------------- hand edits */

/** Rebuilds people (only `touched` are recomputed), short and stats. */
function finish(ctx: Ctx, plan: RoundPlan, teams: PlanTeam[], visits: PlanVisit[], touched: ReadonlySet<string>, hand: ReadonlySet<string>): RoundPlan {
  const keyOf = new Map<string, PlanTeam>();
  for (const t of teams) for (const m of t.members) keyOf.set(m, t);
  const sorted = sortVisits(visits);
  const people = plan.people.map((p) => {
    if (!touched.has(p.userId)) return p;
    const t = keyOf.get(p.userId);
    if (!t) return p;
    const mine = sorted.filter((v) => v.userId === p.userId);
    return personOf(ctx, p.userId, t.batch, t.key, mine, plan.visitsEach, { timeFull: p.reasons.includes("time_full") && !hand.has(p.userId), hand: hand.has(p.userId) || p.reasons.includes("moved_by_hand") });
  });
  const next: RoundPlan = { ...plan, teams, visits: sorted, people, short: shortOf(people, plan.visitsEach) };
  next.stats = planStats(next, ctx.input);
  return next;
}

/** Drops a student's visits (not fixed ones) and gives them their team's days and make-ups again. */
function revisit(ctx: Ctx, plan: RoundPlan, teams: PlanTeam[], visits: PlanVisit[], users: readonly string[]): PlanVisit[] {
  const drop = new Set(users);
  const kept = visits.filter((v) => !drop.has(v.userId) || ctx.fixedKeys.has(`${v.userId}|${v.date}`));
  const book = bookOf(kept);
  const onDay = teamsOnDay(teams);
  for (const u of users) {
    const t = teams.find((x) => x.members.includes(u));
    if (t) giveVisits(ctx, book, u, t, plan.visitsEach, onDay);
  }
  return book.visits;
}

/**
 * One hand edit on a draft. Returns the same plan object when the edit cannot
 * be done (unknown student or team, a lead moved by `move`, no free seat, an
 * away date, or a fixed visit), so the caller can tell nothing changed.
 */
export function applyEdit(plan: RoundPlan, input: RoundInput, edit: PlanEdit): RoundPlan {
  const ctx = ctxOf(input);
  const teams = plan.teams.map((t) => ({ ...t, members: [...t.members], days: [...t.days] }));
  const teamOfUser = (u: string) => teams.find((t) => t.members.includes(u));
  if (edit.action === "move") {
    const from = teamOfUser(edit.userId);
    const to = teams.find((t) => t.key === edit.toTeamKey);
    if (!from || !to || from === to || from.leadId === edit.userId) return plan;
    from.members = from.members.filter((m) => m !== edit.userId);
    to.members = [...to.members, edit.userId];
    const visits = revisit(ctx, plan, teams, plan.visits, [edit.userId]);
    return finish(ctx, plan, teams, visits, new Set([edit.userId]), new Set([edit.userId]));
  }
  if (edit.action === "lead") {
    const t = teams.find((x) => x.key === edit.teamKey);
    if (!t || !t.members.includes(edit.userId) || t.leadId === edit.userId) return plan;
    if (teams.some((x) => x !== t && x.leadId === edit.userId)) return plan;
    t.leadId = edit.userId;
    t.members = [edit.userId, ...t.members.filter((m) => m !== edit.userId)];
    return finish(ctx, plan, teams, plan.visits, new Set(), new Set());
  }
  if (edit.action === "swapLead") {
    const a = teams.find((x) => x.key === edit.a);
    const b = teams.find((x) => x.key === edit.b);
    if (!a || !b || a === b || !a.leadId || !b.leadId) return plan;
    const la = a.leadId;
    const lb = b.leadId;
    a.members = [lb, ...a.members.filter((m) => m !== la)];
    b.members = [la, ...b.members.filter((m) => m !== lb)];
    a.leadId = lb;
    b.leadId = la;
    const visits = revisit(ctx, plan, teams, plan.visits, [la, lb]);
    return finish(ctx, plan, teams, visits, new Set([la, lb]), new Set());
  }
  // visit: move one visit to another date with a free seat
  const own = teamOfUser(edit.userId);
  const v = plan.visits.find((x) => x.userId === edit.userId && x.date === edit.fromDate);
  if (!own || !v || ctx.fixedKeys.has(`${v.userId}|${v.date}`)) return plan;
  if (edit.toDate === edit.fromDate || !canCome(ctx, edit.userId, edit.toDate)) return plan;
  const rest = plan.visits.filter((x) => x !== v);
  const book = bookOf(rest);
  if (book.dates.get(edit.userId)?.has(edit.toDate)) return plan;
  const batch = [own.batch, other(own.batch)].find((b) => ctx.seats.has(sk(edit.toDate, b)) && seatsFree(ctx, book, edit.toDate, b) > 0);
  if (!batch) return plan;
  const there = teamsOnDay(teams).get(sk(edit.toDate, batch)) ?? [];
  const teamKey = there.includes(own.key) ? own.key : (there[0] ?? own.key);
  addVisit(book, { userId: edit.userId, date: edit.toDate, batch, teamKey, guest: teamKey !== own.key });
  return finish(ctx, plan, teams, book.visits, new Set([edit.userId]), new Set());
}

/* --------------------------------------------------------------- checks */

const sideWord = (b: ClinicBatch) => (b === "morning" ? "morning" : "evening");

/** The hard rules (and a few warnings) checked against the current data. */
export function checkPlan(plan: RoundPlan, input: RoundInput): PlanProblem[] {
  const ctx = ctxOf(input);
  const out: PlanProblem[] = [];
  const name = (u: string) => ctx.byId.get(u)?.name || "A student";
  const teamByKey = new Map(plan.teams.map((t) => [t.key, t]));
  // 0. A schedule where nobody gets a day (students per day smaller than a team) is never published.
  // Also refused: fewer visits each than the case target needs because a team does not fit in a session.
  if (plan.people.length && ctx.V > 0) {
    const none = !plan.visits.some((v) => !ctx.fixedKeys.has(`${v.userId}|${v.date}`));
    const seats = Math.max(0, ...input.days.map((d) => d.seats));
    if (none || (plan.visitsEach < ctx.V && seats < biggestTeam(plan))) out.push({ code: "no_visits", hard: true, text: noVisitsText(plan, input) });
  }
  const teamOf = new Map<string, PlanTeam>();
  for (const t of plan.teams)
    for (const m of t.members) {
      if (teamOf.has(m) && teamOf.get(m) !== t) out.push({ code: "in_two_teams", hard: true, userId: m, teamKey: t.key, text: `${name(m)} is in two teams.` });
      else teamOf.set(m, t);
    }

  // 1, 5, 6: visits
  const perDay = new Map<string, number>();
  const seen = new Set<string>();
  for (const v of plan.visits) {
    const fixed = ctx.fixedKeys.has(`${v.userId}|${v.date}`);
    const s = ctx.byId.get(v.userId);
    if (s && s.joinedOn && v.date < s.joinedOn && !fixed) out.push({ code: "before_join", hard: true, userId: v.userId, date: v.date, batch: v.batch, text: `${name(v.userId)} is placed on ${v.date}, before they joined.` });
    else if (s && ctx.away.get(v.userId)!.has(v.date)) out.push({ code: fixed ? "away_fixed" : "away", hard: !fixed, userId: v.userId, date: v.date, batch: v.batch, text: fixed ? `${name(v.userId)} has a kept day on ${v.date}, a date they cannot come.` : `${name(v.userId)} is placed on ${v.date}, a date they cannot come.` });
    const dayKey = `${v.userId}|${v.date}`;
    if (seen.has(dayKey)) out.push({ code: "two_on_date", hard: true, userId: v.userId, date: v.date, text: `${name(v.userId)} has two visits on ${v.date}.` });
    seen.add(dayKey);
    perDay.set(sk(v.date, v.batch), (perDay.get(sk(v.date, v.batch)) ?? 0) + 1);
    if (!fixed) {
      const t = teamByKey.get(v.teamKey);
      if (t && t.batch !== v.batch) out.push({ code: "wrong_batch", hard: true, userId: v.userId, date: v.date, batch: v.batch, text: `${name(v.userId)} comes with ${t.name} on ${v.date} in the ${sideWord(v.batch)}, but that team comes in the ${sideWord(t.batch)}.` });
      const own = teamOf.get(v.userId);
      if (own && own.batch !== v.batch) out.push({ code: "wrong_batch", hard: true, userId: v.userId, date: v.date, batch: v.batch, text: `${name(v.userId)} is in a ${sideWord(own.batch)} team but placed in the ${sideWord(v.batch)} on ${v.date}.` });
    }
  }
  for (const [k, n] of perDay) {
    const [date, batch] = k.split("|") as [string, ClinicBatch];
    const seats = ctx.seats.get(k);
    if (seats === undefined) {
      const onlyFixed = plan.visits.filter((v) => v.date === date && v.batch === batch).every((v) => ctx.fixedKeys.has(`${v.userId}|${v.date}`));
      if (!onlyFixed) out.push({ code: "no_session", hard: true, date, batch, text: `There is no ${sideWord(batch)} OPD on ${date} now, but ${n} ${n === 1 ? "student is" : "students are"} placed there.` });
    } else if (n > seats) out.push({ code: "seats", hard: true, date, batch, text: `${date} ${sideWord(batch)} has ${n} students for ${seats} seats.` });
  }

  // 7: fixed visits kept
  const has = new Set(plan.visits.map((v) => `${v.userId}|${v.date}|${v.batch}`));
  for (const f of ctx.fixed) if (!has.has(`${f.userId}|${f.date}|${f.batch}`)) out.push({ code: "fixed_moved", hard: true, userId: f.userId, date: f.date, batch: f.batch, text: `A kept day of ${name(f.userId)} on ${f.date} is missing.` });

  // 2: leads
  const leadCount = new Map<string, number>();
  for (const t of plan.teams) {
    if (!t.leadId) {
      out.push({ code: "no_lead", hard: true, teamKey: t.key, text: `${t.name} has no lead. Pick a new lead.` });
      continue;
    }
    leadCount.set(t.leadId, (leadCount.get(t.leadId) ?? 0) + 1);
    if (!ctx.byId.has(t.leadId)) out.push({ code: "lead_gone", hard: true, userId: t.leadId, teamKey: t.key, text: `The lead of ${t.name} is no longer in the cohort. Pick a new lead.` });
    else if (!t.members.includes(t.leadId)) out.push({ code: "lead_not_member", hard: true, userId: t.leadId, teamKey: t.key, text: `${name(t.leadId)} leads ${t.name} but is not in it.` });
  }
  for (const [u, n] of leadCount) if (n > 1) out.push({ code: "lead_twice", hard: true, userId: u, text: `${name(u)} leads ${n} teams.` });
  for (const l of new Set(input.leadIds)) if (!leadCount.has(l) && ctx.byId.has(l)) out.push({ code: "lead_no_team", hard: false, userId: l, text: `${name(l)} is picked as a lead but has no team. Make the schedule again to give them one.` });

  // 3: time of day of members (a member's own visits are checked above; here the person row)
  for (const p of plan.people) {
    const t = teamOf.get(p.userId);
    if (t && t.batch !== p.batch) out.push({ code: "wrong_batch", hard: true, userId: p.userId, teamKey: t.key, text: `${name(p.userId)} is in ${t.name} (${sideWord(t.batch)}) but listed for the ${sideWord(p.batch)}.` });
  }

  // 4: sizes
  for (const b of SIDES) {
    const ts = plan.teams.filter((t) => t.batch === b);
    if (!ts.length) continue;
    const ns = ts.map((t) => t.members.length);
    if (Math.max(...ns) - Math.min(...ns) > 1) out.push({ code: "size_gap", hard: false, batch: b, text: `${b === "morning" ? "Morning" : "Evening"} teams have between ${Math.min(...ns)} and ${Math.max(...ns)} students.` });
    for (const t of ts) if (t.members.length > input.rule.max) out.push({ code: "over_max", hard: false, batch: b, teamKey: t.key, text: `${t.name} has ${t.members.length} students, more than ${input.rule.max}.` });
  }

  // Students added or gone since the plan was made
  for (const s of ctx.students) if (!teamOf.has(s.userId)) out.push({ code: "not_placed", hard: false, userId: s.userId, text: `${name(s.userId)} is not in the schedule.` });
  for (const u of teamOf.keys()) if (!ctx.byId.has(u)) out.push({ code: "gone", hard: false, userId: u, text: "A student in the schedule is no longer in the cohort." });
  return out;
}

/* ------------------------------------------------------- admin helpers */

/**
 * How many leads to pick. Students who said either, or have not answered,
 * are split between morning and evening in proportion (half each when nobody
 * chose a side). Per side: max(ceil(n / max), round(n / target)), at least 1.
 */
export function suggestLeads(counts: { morning: number; evening: number; either: number; none: number }, rule: { min: number; target: number; max: number }): { morning: number; evening: number; total: number; needed: number } {
  const m = Math.max(0, Math.floor(counts.morning) || 0);
  const e = Math.max(0, Math.floor(counts.evening) || 0);
  const extra = Math.max(0, Math.floor(counts.either) || 0) + Math.max(0, Math.floor(counts.none) || 0);
  const mAdd = m + e > 0 ? Math.round((extra * m) / (m + e)) : Math.ceil(extra / 2);
  const nm = m + mAdd;
  const ne = e + extra - mAdd;
  const max = Math.max(1, rule.max);
  const target = Math.max(1, rule.target);
  const one = (n: number) => (n > 0 ? Math.max(Math.ceil(n / max), Math.round(n / target), 1) : 0);
  const morning = one(nm);
  const evening = one(ne);
  return { morning, evening, total: morning + evening, needed: Math.ceil(nm / max) + Math.ceil(ne / max) };
}

/** The lead check before Make, per time of day. */
export type LeadEstimate = {
  sides: Record<ClinicBatch, { students: number; leads: number }>;
  /** Students with no answer yet (placed where there is room, so the numbers will change). */
  unanswered: number;
  /** Students who asked for this time of day but go to the other because it is full. */
  moved: Record<ClinicBatch, number>;
  /** Times of day with teams over `max`: how many more leads, and the biggest team if made anyway. */
  over: { batch: ClinicBatch; students: number; leads: number; more: number; biggest: number }[];
};

/**
 * What Make will do with these leads, in numbers: the same steps as
 * `makeSchedule` step 1 (leads who said either go where there are more
 * students per lead, students who said either or nothing are spread by lead,
 * a full time of day sends students to the other one). Only students on the
 * OPD list should be passed in.
 */
export function leadEstimate(people: readonly { userId: string; timePref: "morning" | "evening" | "either" | null; answered?: boolean }[], leadIds: readonly string[], max: number): LeadEstimate {
  const limit = Math.max(1, Math.floor(max));
  const byId = new Map(people.map((p) => [p.userId, p]));
  const leads = [...new Set(leadIds)].filter((u) => byId.has(u)).sort(cmp);
  const leadSet = new Set(leads);
  const fixed = (u: string): ClinicBatch | null => {
    const t = byId.get(u)?.timePref;
    return t === "morning" || t === "evening" ? t : null;
  };
  const L = { morning: 0, evening: 0 };
  const N = { morning: 0, evening: 0 };
  const asked = { morning: 0, evening: 0 };
  const flexLeads: string[] = [];
  for (const l of leads) {
    const b = fixed(l);
    if (!b) flexLeads.push(l);
    else {
      L[b]++;
      N[b]++;
    }
  }
  const demand = { morning: 0, evening: 0 };
  let flexStudents = 0;
  for (const p of byId.values()) {
    if (leadSet.has(p.userId)) continue;
    const b = fixed(p.userId);
    if (b) {
      demand[b]++;
      asked[b]++;
    } else flexStudents++;
  }
  const load = (b: ClinicBatch) => (L[b] === 0 ? (demand[b] + N[b] > 0 ? Infinity : -1) : (demand[b] + N[b]) / L[b]);
  for (let i = 0; i < flexLeads.length; i++) {
    const b: ClinicBatch = load("evening") > load("morning") || (load("evening") === load("morning") && L.evening < L.morning) ? "evening" : "morning";
    L[b]++;
    N[b]++;
  }
  N.morning += demand.morning;
  N.evening += demand.evening;
  const flexOn = { morning: 0, evening: 0 };
  for (let i = 0; i < flexStudents; i++) {
    const ratio = (b: ClinicBatch) => (L[b] > 0 ? (N[b] + 1) / L[b] : Infinity);
    const b: ClinicBatch = ratio("evening") < ratio("morning") || (ratio("evening") === ratio("morning") && N.evening < N.morning) ? "evening" : "morning";
    N[b]++;
    flexOn[b]++;
  }
  const moved = { morning: 0, evening: 0 };
  for (const b of SIDES) {
    const o = other(b);
    while (N[b] > limit * L[b] && N[o] < limit * L[o]) {
      if (flexOn[b] > 0) flexOn[b]--;
      else if (asked[b] > 0) {
        asked[b]--;
        moved[b]++;
      } else break;
      N[b]--;
      N[o]++;
      flexOn[o]++;
    }
  }
  // Made anyway: a time of day with no lead joins the other one, then teams even out across both (as makeSchedule does).
  const big = { ...N };
  for (const b of SIDES) if (L[b] === 0 && L[other(b)] > 0) {
    big[other(b)] += big[b];
    big[b] = 0;
  }
  for (let guard = 0; guard < 10000 && L.morning && L.evening; guard++) {
    const per = (b: ClinicBatch, add = 0) => Math.ceil((big[b] + add) / L[b]);
    const b: ClinicBatch = per("morning") >= per("evening") ? "morning" : "evening";
    if (per(b) <= limit || per(other(b), 1) >= per(b)) break;
    big[b]--;
    big[other(b)]++;
  }
  const biggest = Math.max(...SIDES.map((b) => (L[b] ? Math.ceil(big[b] / L[b]) : 0)));
  const over: LeadEstimate["over"] = [];
  for (const b of SIDES) if (N[b] > limit * L[b]) over.push({ batch: b, students: N[b], leads: L[b], more: Math.ceil(N[b] / limit) - L[b], biggest });
  const unanswered = people.filter((p) => p.answered === false || (p.answered === undefined && !p.timePref)).length;
  return { sides: { morning: { students: N.morning, leads: L.morning }, evening: { students: N.evening, leads: L.evening } }, unanswered, moved, over };
}

const sideCap = (b: ClinicBatch) => (b === "morning" ? "Morning" : "Evening");
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "Morning: 43 students, 6 leads. Teams of 7 at most need 7 morning leads. Pick 1 more morning lead, or make anyway and some teams get 8." */
export function moreLeadsText(o: { batch: ClinicBatch; students: number; leads: number; more: number; biggest: number }, max: number): string {
  const b = o.batch;
  const head = `${sideCap(b)}: ${plural(o.students, "student", "students")}, ${o.leads ? plural(o.leads, "lead", "leads") : "no lead"}. Teams of ${max} at most need ${plural(o.leads + o.more, `${b} lead`, `${b} leads`)}.`;
  const anyway = !o.leads ? `make anyway and they join the ${other(b)} teams` : o.biggest > max ? `make anyway and some teams get ${o.biggest}` : "make anyway and some teams get bigger";
  const more = o.leads ? "more " : "";
  return `${head} Pick ${plural(o.more, `${more}${b} lead`, `${more}${b} leads`)}, or ${anyway}.`;
}

/**
 * The lines under the lead ticks, from `leadEstimate`: students and leads per
 * time of day, what is short (with the numbers), who moves to the other time
 * of day, and how many have not answered.
 */
export function leadCheckLines(e: LeadEstimate, max: number): { text: string; alert: boolean }[] {
  const out: { text: string; alert: boolean }[] = [];
  const s = e.sides;
  const total = s.morning.leads + s.evening.leads;
  const students = s.morning.students + s.evening.students;
  if (!total) out.push({ text: `No leads picked yet. ${plural(students, "student is", "students are")} on the OPD list. Each team is built around one lead.`, alert: false });
  else {
    const part = (b: ClinicBatch) => `${sideCap(b)} ${plural(s[b].leads, "lead", "leads")} for ${plural(s[b].students, "student", "students")}`;
    const shown = SIDES.filter((b) => s[b].leads || s[b].students);
    out.push({ text: `${shown.map(part).join(", ")}.`, alert: false });
    if (e.over.length) for (const o of e.over) out.push({ text: moreLeadsText(o, max), alert: true });
    else out.push({ text: `${plural(total, "team", "teams")} of about ${Math.round(students / total)}.`, alert: false });
    for (const b of SIDES) {
      const n = e.moved[b];
      if (n) out.push({ text: `${plural(n, "student", "students")} who asked for ${b} will get ${other(b)}, because ${b} teams are full. Pick another ${b} lead to keep them in the ${b}.`, alert: false });
    }
  }
  if (e.unanswered) out.push({ text: `${e.unanswered} ${e.unanswered === 1 ? "has" : "have"} not answered yet, so these numbers will change.`, alert: false });
  return out;
}

/**
 * Days needed against days there are, per time of day. need = teams x visits
 * each; have = team-days the sessions hold (seats / team size per session).
 */
export function roomCheck(input: Pick<RoundInput, "days" | "caseTarget" | "casesPerVisit">, teams: Record<ClinicBatch, { count: number; size: number }>): Record<ClinicBatch, { need: number; have: number }> {
  const cpv = Math.max(1, Math.floor(input.casesPerVisit) || 1);
  const V = input.caseTarget > 0 ? Math.ceil(input.caseTarget / cpv) : 0;
  const out = {} as Record<ClinicBatch, { need: number; have: number }>;
  for (const b of SIDES) {
    const t = teams[b] ?? { count: 0, size: 0 };
    const seen = new Set<string>();
    let have = 0;
    for (const d of input.days) {
      if (d.batch !== b || seen.has(d.date)) continue;
      seen.add(d.date);
      have += t.size > 0 ? Math.floor(Math.max(0, d.seats) / t.size) : d.seats > 0 ? 1 : 0;
    }
    out[b] = { need: Math.max(0, t.count) * V, have };
  }
  return out;
}

/**
 * Replacement dates for one student's date (a change request): sessions with
 * a free seat on dates the student can come and does not have. Their own time
 * of day first, then a ticked weekday, then a team there, then the nearest date.
 */
export function makeupOptions(plan: RoundPlan, input: RoundInput, userId: string, date: string): { date: string; batch: ClinicBatch; teamKey: string; freeSeats: number; ticked: boolean }[] {
  const ctx = ctxOf(input);
  const own = plan.teams.find((t) => t.members.includes(userId));
  if (!own) return [];
  const book = bookOf(plan.visits.filter((v) => !(v.userId === userId && v.date === date)));
  const onDay = teamsOnDay(plan.teams);
  const t = ctx.ticked.get(userId);
  const out: { date: string; batch: ClinicBatch; teamKey: string; freeSeats: number; ticked: boolean; there: boolean }[] = [];
  for (const b of SIDES)
    for (const s of ctx.sessions[b]) {
      if (s.date === date || book.dates.get(userId)?.has(s.date) || !canCome(ctx, userId, s.date)) continue;
      const free = seatsFree(ctx, book, s.date, b);
      if (free <= 0) continue;
      const there = onDay.get(sk(s.date, b)) ?? [];
      const teamKey = there.includes(own.key) ? own.key : (there[0] ?? own.key);
      out.push({ date: s.date, batch: b, teamKey, freeSeats: free, ticked: Boolean(t?.has(weekday(s.date))), there: there.length > 0 });
    }
  out.sort(
    (a, b) =>
      Number(b.batch === own.batch) - Number(a.batch === own.batch) ||
      Number(b.ticked) - Number(a.ticked) ||
      Number(b.there) - Number(a.there) ||
      Math.abs(daysBetween(date, a.date)) - Math.abs(daysBetween(date, b.date)) ||
      cmp(a.date, b.date),
  );
  return out.map((o) => ({ date: o.date, batch: o.batch, teamKey: o.teamKey, freeSeats: o.freeSeats, ticked: o.ticked }));
}

/**
 * Puts one visit back on a date (undoing "I cannot come on this date" with no
 * replacement). Checked like a hand move: the student must be in a team, must
 * not be away or have a visit that day, and the day needs a free seat (their
 * own time of day first). Says why when it cannot.
 */
export function restoreVisit(plan: RoundPlan, input: RoundInput, userId: string, date: string): { ok: true; plan: RoundPlan } | { ok: false; reason: "no_team" | "has_visit" | "away" | "full" } {
  const ctx = ctxOf(input);
  const teams = plan.teams.map((t) => ({ ...t, members: [...t.members], days: [...t.days] }));
  const own = teams.find((t) => t.members.includes(userId));
  if (!own) return { ok: false, reason: "no_team" };
  const book = bookOf(plan.visits);
  if (book.dates.get(userId)?.has(date)) return { ok: false, reason: "has_visit" };
  if (!canCome(ctx, userId, date)) return { ok: false, reason: "away" };
  const batch = [own.batch, other(own.batch)].find((b) => ctx.seats.has(sk(date, b)) && seatsFree(ctx, book, date, b) > 0);
  if (!batch) return { ok: false, reason: "full" };
  const there = teamsOnDay(teams).get(sk(date, batch)) ?? [];
  const teamKey = there.includes(own.key) ? own.key : (there[0] ?? own.key);
  addVisit(book, { userId, date, batch, teamKey, guest: teamKey !== own.key });
  return { ok: true, plan: finish(ctx, plan, teams, book.visits, new Set([userId]), new Set()) };
}

/** Why nobody got a day, with the numbers (students per day smaller than a team, or no dates). */
export function noVisitsText(plan: Pick<RoundPlan, "teams">, input: Pick<RoundInput, "days">): string {
  if (!input.days.length) return "Nobody gets an OPD day: there are no OPD dates in this period. Check the dates and the OPD days of the week, then make the schedule again.";
  const biggest = Math.max(0, ...plan.teams.map((t) => t.members.length));
  const seats = Math.max(0, ...input.days.map((d) => d.seats));
  if (biggest > seats) return seatsTooFewText(seats, biggest);
  return "Nobody gets an OPD day. Check the dates and students per day, then make the schedule again.";
}

/** The refusal when a team does not fit in one session. */
export const seatsTooFewText = (seats: number, biggest: number) => `Seats per session (${seats}) is less than a team (${biggest}). Set seats to at least ${biggest}.`;

/** The biggest team a plan has (0 with no teams). */
export const biggestTeam = (plan: Pick<RoundPlan, "teams">) => Math.max(0, ...plan.teams.map((t) => t.members.length));

/** One repair: a visit moved to a later day (`to`), or taken off with no free day left (`to` null). */
export type RepairMove = { userId: string; from: string; to: string | null; batch: ClinicBatch; teamKey: string | null; guest: boolean };
/** A later day taken off because the student already has the cases they need. */
export type RepairTrim = { userId: string; date: string; batch: ClinicBatch };
export type RepairResult = { plan: RoundPlan; changed: boolean; moves: RepairMove[]; dropped: string[]; trimmed: RepairTrim[] };

/**
 * After publish (owner, 21 Dec 2026: "if anyone takes leave later, it gets rebuilt"). On the
 * current facts:
 *   - students no longer in the input (taken off the OPD list, left the cohort) leave their team
 *     and lose their days from `from` on; a lead who leaves takes the lead off the team,
 *   - a visit from `from` on, on a date the student now cannot come (approved leave, a new day
 *     away or stretch), moves to the nearest later OPD day of the same time of day with a free
 *     seat: their own team's day, unless another team's day comes more than a week sooner (then
 *     they go with that team, never taking it past max + 1 on that day), else a session no team
 *     has that day,
 *   - travel partners who lose the same day move together when one day has room for both,
 *   - no free day: the visit goes on `needsDay` and is tried again on every later repair.
 * Days before `from`, kept days (`fixedVisits`) and logged days (`kept`, "userId|date") never
 * change, nobody changes team, and leads stay with their team. A student who logged cases keeps
 * only the later days they still need (ceil((caseTarget - done) / casesPerVisit), the earliest
 * ones); the days freed are not given to anyone else. Pure; same facts, same answer.
 */
export function repairPlan(plan: RoundPlan, input: RoundInput, from: string, kept: ReadonlySet<string> = new Set(), done: ReadonlyMap<string, number> = new Map()): RepairResult {
  const ctx = ctxOf(input);
  const fixed = (u: string, d: string) => ctx.fixedKeys.has(`${u}|${d}`) || kept.has(`${u}|${d}`);
  const inPlan = new Set([...plan.people.map((p) => p.userId), ...plan.teams.flatMap((t) => t.members)]);
  const dropped = [...inPlan].filter((u) => !ctx.byId.has(u)).sort(cmp);
  const gone = new Set(dropped);
  const teams: PlanTeam[] = plan.teams.map((t) => ({ ...t, members: t.members.filter((m) => !gone.has(m)), leadId: t.leadId && gone.has(t.leadId) ? null : t.leadId, days: [...t.days] }));
  const teamOf = new Map<string, PlanTeam>();
  for (const t of teams) for (const m of t.members) teamOf.set(m, t);
  type Lost = { userId: string; date: string; batch: ClinicBatch; again: boolean };
  const lost: Lost[] = [];
  const keep: PlanVisit[] = [];
  for (const v of plan.visits) {
    const later = v.date >= from && !fixed(v.userId, v.date);
    if (gone.has(v.userId)) {
      if (!later) keep.push(v);
      continue;
    }
    if (later && teamOf.has(v.userId) && !canCome(ctx, v.userId, v.date)) lost.push({ userId: v.userId, date: v.date, batch: v.batch, again: false });
    else keep.push(v);
  }
  for (const n of plan.needsDay ?? []) if (teamOf.has(n.userId) && !lost.some((l) => l.userId === n.userId && l.date === n.date)) lost.push({ ...n, again: true });
  // Cases logged (owner, 21 Dec 2026: more cases on a day means fewer OPD days): later days past what is still needed go.
  const trimmed: RepairTrim[] = [];
  const cut = new Set<string>();
  for (const [u, n] of done) {
    if (!teamOf.has(u) || !(n > 0)) continue;
    const need = Math.max(0, Math.ceil((input.caseTarget - n) / ctx.cpv));
    const later = keep.filter((v) => v.userId === u && v.date >= from && !fixed(u, v.date)).sort((a, b) => cmp(a.date, b.date));
    for (const v of later.slice(need)) {
      trimmed.push({ userId: u, date: v.date, batch: v.batch });
      cut.add(`${u}|${v.date}`);
    }
    // Days lost to leave are only made up while still needed.
    const room = Math.max(0, need - later.length);
    let left = room;
    for (let i = lost.length - 1; i >= 0; i--) if (lost[i]!.userId === u) {
      if (left > 0) left--;
      else lost.splice(i, 1);
    }
  }
  const book = bookOf(keep.filter((v) => !cut.has(`${v.userId}|${v.date}`)));
  const onDay = teamsOnDay(teams);
  const cap = input.rule.max + 1;
  const hostCount = (key: string, date: string, batch: ClinicBatch) => book.visits.filter((v) => v.teamKey === key && v.date === date && v.batch === batch).length;
  const place = (users: readonly string[], after: string, own: PlanTeam): { date: string; teamKey: string; guest: boolean } | null => {
    let mine: { date: string; teamKey: string; guest: boolean } | null = null;
    let guest: { date: string; teamKey: string; guest: boolean } | null = null;
    let alone: { date: string; teamKey: string; guest: boolean } | null = null;
    for (const s of ctx.sessions[own.batch]) {
      if (s.date <= after || s.date < from) continue;
      if (users.some((u) => book.dates.get(u)?.has(s.date) || !canCome(ctx, u, s.date))) continue;
      if (seatsFree(ctx, book, s.date, own.batch) < users.length) continue;
      const there = onDay.get(sk(s.date, own.batch)) ?? [];
      if (there.includes(own.key)) {
        mine = { date: s.date, teamKey: own.key, guest: false };
        break;
      }
      if (!guest) {
        const host = there.filter((k) => hostCount(k, s.date, own.batch) + users.length <= cap).sort((a, b) => hostCount(a, s.date, own.batch) - hostCount(b, s.date, own.batch) || cmp(a, b))[0];
        if (host) guest = { date: s.date, teamKey: host, guest: true };
      }
      // Last choice: a session no team has that day (as the scheduler's own make-ups do).
      if (!alone && !there.length) alone = { date: s.date, teamKey: own.key, guest: false };
    }
    if (mine && (!guest || daysBetween(guest.date, mine.date) <= 7)) return mine;
    return guest ?? mine ?? alone;
  };
  // Travel partners who lost the same date in the same team move as one.
  const groups = groupsOf(input.together, new Set(teamOf.keys()));
  const groupOf = new Map<string, number>();
  groups.forEach((g, i) => g.forEach((u) => groupOf.set(u, i)));
  const units = new Map<string, Lost[]>();
  for (const l of [...lost].sort((a, b) => cmp(a.date, b.date) || cmp(a.userId, b.userId))) {
    const g = groupOf.get(l.userId);
    const k = `${g === undefined ? l.userId : `g${g}:${teamOf.get(l.userId)!.key}`}|${l.date}`;
    units.set(k, [...(units.get(k) ?? []), l]);
  }
  const moves: RepairMove[] = [];
  const stuck: { userId: string; date: string; batch: ClinicBatch }[] = [];
  const put = (l: Lost, got: { date: string; teamKey: string; guest: boolean } | null) => {
    const own = teamOf.get(l.userId)!;
    if (got) {
      addVisit(book, { userId: l.userId, date: got.date, batch: own.batch, teamKey: got.teamKey, guest: got.guest });
      moves.push({ userId: l.userId, from: l.date, to: got.date, batch: own.batch, teamKey: got.teamKey, guest: got.guest });
      return;
    }
    stuck.push({ userId: l.userId, date: l.date, batch: l.batch });
    if (!l.again) moves.push({ userId: l.userId, from: l.date, to: null, batch: l.batch, teamKey: null, guest: false });
  };
  for (const unit of units.values()) {
    const own = teamOf.get(unit[0]!.userId)!;
    const together = unit.length > 1 ? place(unit.map((l) => l.userId), unit[0]!.date, own) : null;
    if (together) for (const l of unit) put(l, together);
    else for (const l of unit) put(l, place([l.userId], l.date, own));
  }
  const before = JSON.stringify(plan.needsDay ?? []);
  stuck.sort((a, b) => cmp(a.date, b.date) || cmp(a.userId, b.userId));
  const changed = dropped.length > 0 || moves.length > 0 || trimmed.length > 0 || JSON.stringify(stuck) !== before;
  if (!changed) return { plan, changed: false, moves: [], dropped: [], trimmed: [] };
  const base: RoundPlan = { ...plan, people: plan.people.filter((p) => !gone.has(p.userId)) };
  delete base.needsDay;
  const next = finish(ctx, base, teams, book.visits, new Set([...moves.map((m) => m.userId), ...trimmed.map((t) => t.userId)]), new Set());
  if (stuck.length) next.needsDay = stuck;
  return { plan: next, changed: true, moves, dropped, trimmed };
}

/**
 * "Give days again, same teams" (owner, 21 Dec 2026): the teams, leads and members of a plan
 * stay exactly as they are; only the team days and the visits are worked out again on the
 * current facts (new seats per session, new dates away). The same day steps as `makeSchedule`
 * (3 and 6): how many days each side can give, the days per team, own team days in date order,
 * then make-ups. Students no longer in the input leave their team; nobody is added.
 */
export function regiveDays(plan: RoundPlan, input: RoundInput): RoundPlan {
  const ctx = ctxOf(input);
  const teams: PlanTeam[] = plan.teams.map((t) => {
    const members = t.members.filter((m) => ctx.byId.has(m));
    return { ...t, members, leadId: t.leadId && members.includes(t.leadId) ? t.leadId : null, days: [] };
  });
  const keyOf = new Map<string, PlanTeam>();
  for (const t of teams) for (const m of t.members) keyOf.set(m, t);
  const base = newBook();
  for (const f of ctx.fixed) addVisit(base, { userId: f.userId, date: f.date, batch: f.batch, teamKey: "", guest: keyOf.get(f.userId)?.batch !== f.batch });
  let room = ctx.V;
  for (const b of SIDES) {
    const ts = teams.filter((t) => t.batch === b);
    if (!ts.length) continue;
    const biggest = Math.max(...ts.map((t) => t.members.length));
    const slots = ctx.sessions[b].reduce((n, s) => n + Math.floor(Math.max(0, s.seats - (base.used.get(sk(s.date, b)) ?? 0)) / Math.max(1, biggest)), 0);
    room = Math.min(room, Math.floor(slots / ts.length));
  }
  room = Math.max(0, room);
  for (const b of SIDES) {
    const ts = teams.filter((t) => t.batch === b);
    if (!ts.length) continue;
    const days = assignDays(ctx, ts, b, room, base);
    for (const t of ts) t.days = [...(days.get(t.key) ?? [])].sort(cmp);
  }
  const onDay = teamsOnDay(teams);
  const book = newBook();
  for (const f of ctx.fixed) {
    const own = keyOf.get(f.userId);
    const there = onDay.get(sk(f.date, f.batch)) ?? [];
    const teamKey = own && there.includes(own.key) ? own.key : (there[0] ?? own?.key ?? "");
    addVisit(book, { userId: f.userId, date: f.date, batch: f.batch, teamKey, guest: teamKey !== own?.key });
  }
  const missed = new Map<string, string[]>();
  const calendar = teams.flatMap((t) => t.days.map((d) => ({ d, t }))).sort((a, b) => cmp(a.d, b.d) || cmp(a.t.batch, b.t.batch));
  for (const { d, t } of calendar) {
    for (const m of t.members) {
      if ((book.count.get(m) ?? 0) >= room || book.dates.get(m)?.has(d)) continue;
      if (!canCome(ctx, m, d) || seatsFree(ctx, book, d, t.batch) <= 0) {
        missed.set(m, [...(missed.get(m) ?? []), d]);
        continue;
      }
      addVisit(book, { userId: m, date: d, batch: t.batch, teamKey: t.key, guest: false });
    }
  }
  const needy = [...keyOf.keys()].sort((a, b) => (book.count.get(a) ?? 0) - (book.count.get(b) ?? 0) || cmp(ctx.byId.get(a)!.submittedAt ?? "\uffff", ctx.byId.get(b)!.submittedAt ?? "\uffff") || byTie(ctx)(a, b));
  for (const u of needy) {
    const t = keyOf.get(u)!;
    makeUps(ctx, book, u, t.batch, t.key, room, missed.get(u) ?? [], onDay);
  }
  const visits = sortVisits(book.visits);
  const was = new Map(plan.people.map((p) => [p.userId, p]));
  const people = [...keyOf.keys()].sort(cmp).map((u) => {
    const t = keyOf.get(u)!;
    const p = was.get(u);
    return personOf(ctx, u, t.batch, t.key, visits.filter((v) => v.userId === u), room, { timeFull: Boolean(p?.reasons.includes("time_full")), hand: Boolean(p?.reasons.includes("moved_by_hand")) });
  });
  const next: RoundPlan = { v: 1, seed: plan.seed, visitsEach: room, teams, visits, people, short: shortOf(people, room), stats: null as unknown as PlanStats };
  next.stats = planStats(next, input);
  return next;
}
