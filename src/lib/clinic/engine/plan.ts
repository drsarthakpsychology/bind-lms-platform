import { hash32 } from "../round-plan";
import { addDays, DATE_RE, daysBetween, mondayOf, weekday } from "../time";
import { cannotFinishText, cannotPlanText, changeReason, freeText, pairSplitText, problemText, waitingText } from "./explain";
import { casesLeft, casesPerVisit, perVisitOutOfRange, requiredValid, compareCore, compareRank, decidedBy, lastDateOf, normRules, rankFacts, TIER, visitsNeeded } from "./rank";
import type {
  CannotFinish,
  CannotFinishCode,
  CannotPlan,
  ChangeCode,
  ChangeFacts,
  DayWhy,
  EngineChange,
  EngineDay,
  EngineInput,
  EngineOutput,
  EngineSession,
  EngineStudent,
  FreeSeat,
  FreeSeatCode,
  OpenedBy,
  PairSplit,
  PairSplitCode,
  PlannedDay,
  Problem,
  ProblemCode,
  RankFacts,
  RemoveCode,
  Shift,
  Waiting,
  WaitingCode,
} from "./types";

/**
 * The OPD planning engine. Pure: no database, no network, no clock, no random
 * numbers. It grows out of `generatePlan` in ../opd.ts (plan by cases still to
 * do, keep what is published, free what is no longer needed) and plans each
 * student on their own.
 *
 * What it does, in order:
 *
 *   A. KEEP. Every published day from today on is kept, unless:
 *        the student has finished (freed at once, even in the hold window),
 *        the day became impossible (away, no OPD that day; freed at once),
 *        a rule changed (start, last date, time of day; freed outside the
 *        hold window, kept and reported inside it),
 *        the student has more days than visits needed (latest freed first),
 *        the session has more people than seats (lowest ranked freed first).
 *      Pinned days, logged days and days of people it does not know are
 *      never touched.
 *   B. FILL. Free seats go, earliest first, to the best ranked student who
 *      still needs a day and can come.
 *   C. PULL FORWARD. A free seat nobody needs goes to the best ranked student
 *      whose latest day can move at least `minGainDays` earlier, if they have
 *      automatic moves left this week. The seat they leave is offered on in
 *      the same way.
 *   D. MAKE ROOM. With `bump: "high_only"`, a High priority student who still
 *      has no day may take the seat of a lower priority student, outside the
 *      hold window, and only when that student gets another day at once (so
 *      they can still finish).
 *   B to D repeat until nothing more can change.
 *
 * Students who travel together (same `pairId`, set by an admin) are kept on
 * the same session whenever that breaks no rule: in B and C a student whose
 * travel partner already has that session goes ahead of anyone who is neither
 * at risk nor of higher priority; a new day goes to the other time of day of
 * the same date when the partner is there and that leaves a seat for everyone
 * else who wants it; and a day is never pulled forward away from a partner.
 * Where they still end up apart, `pairSplits` says why, per session.
 *
 * Every rule in B to D is decided from the state of the plan alone, never
 * from the order things happened in. So running the engine again on its own
 * result (see `nextInput`) changes nothing.
 */

/** Safety stop for the repeat of steps B to D. Real cohorts settle in a handful of passes. */
export const MAX_PASSES = 80;

/** Removals after which the student is given a new day if one is free (shown as one forced move). */
const FORCED: ReadonlySet<ChangeCode> = new Set<ChangeCode>(["removed_away", "removed_leave", "removed_holiday", "removed_cancelled", "removed_closed", "removed_seats_cut", "removed_shift", "removed_before_start", "removed_after_end", "removed_duplicate"]);

type Sess = {
  idx: number;
  key: string;
  date: string;
  batch: Shift;
  seats: number;
  /** Open, and not a Sunday. */
  usable: boolean;
  /** Why it is not usable, when it is a holiday or was cancelled. */
  closed: "holiday" | "cancelled" | null;
  week: string;
  rows: Set<Row>;
  /** Whose change opened a seat here in this run (oldest first). */
  freers: OpenedBy[];
  teams: Map<string, number>;
  /** Students of each travel pair or group on this session. */
  pairs: Map<string, number>;
};

type St = {
  s: EngineStudent;
  id: string;
  active: boolean;
  need: number;
  tier: 0 | 1 | 2;
  last: string | null;
  away: Set<string>;
  leave: Set<string>;
  freed: Set<string>;
  /** Live days from today on. */
  rows: Row[];
  dates: Map<string, number>;
  weeks: Map<string, number>;
  /** 1 where the student may be given a new day (every fixed rule, not seats). */
  elig: Uint8Array;
  usableDates: number;
  rank: RankFacts;
  deficit: number;
  recent: number;
  /** Existing days moved by this run. */
  counted: number;
};

type Row = {
  origId: string | null;
  origDate: string | null;
  origBatch: Shift | null;
  userId: string;
  st: St | null;
  date: string;
  batch: Shift;
  sess: Sess;
  pinned: boolean;
  used: boolean;
  code: ChangeCode | null;
  facts: ChangeFacts;
};

const sk = (date: string, batch: Shift) => `${date}|${batch}`;
/** Pinned, or added or edited by an admin: the engine never moves or removes it. */
export const isProtected = (d: Pick<EngineDay, "pinned" | "origin">): boolean => !!d.pinned || d.origin === "admin";
const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
const isMoved = (r: Row) => r.origId !== null && (r.date !== r.origDate || r.batch !== r.origBatch);

/** A stable fingerprint of everything the plan depends on (the order of the lists does not matter). */
export function inputHash(input: EngineInput): string {
  const canon = JSON.stringify({
    today: input.today,
    seed: input.seed >>> 0,
    rules: normRules(input.rules),
    sessions: [...input.sessions].map((s) => [s.date, s.batch, s.seats, s.open, s.closedReason ?? null]).sort((a, b) => cmp(`${a[0]}|${a[1]}`, `${b[0]}|${b[1]}`)),
    holidays: [...(input.holidays ?? [])].sort(),
    cancelled: (input.cancelled ?? []).map((c) => sk(c.date, c.batch)).sort(),
    students: [...input.students]
      .sort((a, b) => cmp(a.userId, b.userId))
      // The travel pair is added only when set, so the hash of a cohort with no pairs stays as it was.
      .map((s) => [s.userId, s.status, s.priority, s.shift, s.startDate, s.endDate, [...s.away].sort(), [...(s.leave ?? [])].sort(), s.required, s.done, s.inFlight, s.expectedCasesPerVisit ?? null, s.teamId, s.recentAutoMoves, [...s.recentlyFreed].sort(), ...(s.pairId ? [s.pairId] : [])]),
    current: [...input.current].sort((a, b) => cmp(a.id, b.id)).map((d) => [d.id, d.userId, d.date, d.batch, isProtected(d), d.logged, !!d.attended]),
  });
  const hex = (n: number) => n.toString(16).padStart(8, "0");
  return `${hex(hash32(0x9e3779b9, canon))}${hex(hash32(0x85ebca6b, canon))}${hex(canon.length >>> 0)}`;
}

/** The input cannot be planned as sent (for example the same student twice). The caller must fix the data. */
export class EngineInputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EngineInputError";
  }
}

/**
 * Refuses input whose result would depend on the order of the lists: the same
 * student, session or day id twice. Throws `EngineInputError` with the first
 * few clashes named.
 */
export function validateInput(input: EngineInput): void {
  const clashes = (label: string, keys: string[]) => {
    const seen = new Set<string>();
    const twice = new Set<string>();
    for (const k of keys) (seen.has(k) ? twice : seen).add(k);
    return twice.size ? `${label}: ${[...twice].sort().slice(0, 5).join(", ")}${twice.size > 5 ? ` and ${twice.size - 5} more` : ""}` : null;
  };
  const found = [
    DATE_RE.test(input.today) ? null : `today is not a date: ${String(input.today)}`,
    clashes("the same student more than once", input.students.map((s) => s.userId)),
    clashes("the same session more than once", input.sessions.map((s) => sk(s.date, s.batch))),
    clashes("the same day id more than once", input.current.map((d) => d.id)),
  ].filter((x): x is string => !!x);
  if (found.length) throw new EngineInputError(`OPD planning input refused: ${found.join("; ")}.`);
}

export function planOpd(input: EngineInput): EngineOutput {
  validateInput(input);
  const rules = normRules(input.rules);
  const today = input.today;
  const holdEnd = addDays(today, rules.holdDays);
  const noticeStart = addDays(today, rules.noticeDays);
  const gain = rules.minGainDays;

  /* ---------------------------------------------------------- sessions */
  const sessByKey = new Map<string, Sess>();
  const weekOf = new Map<string, string>();
  const week = (date: string) => {
    let w = weekOf.get(date);
    if (!w) {
      w = mondayOf(date);
      weekOf.set(date, w);
    }
    return w;
  };
  const holidays = new Set(input.holidays ?? []);
  const cancelled = new Set((input.cancelled ?? []).map((c) => sk(c.date, c.batch)));
  const mkSess = (date: string, batch: Shift, seats: number, open: boolean, why: EngineSession["closedReason"] | null): Sess => {
    const closed = holidays.has(date) || why === "holiday" ? "holiday" : cancelled.has(sk(date, batch)) || why === "cancelled" ? "cancelled" : null;
    const usable = open && !closed && weekday(date) !== 0;
    return { idx: -1, key: sk(date, batch), date, batch, seats, usable, closed, week: week(date), rows: new Set(), freers: [], teams: new Map(), pairs: new Map() };
  };
  for (const s of input.sessions) {
    if (s.date < today || sessByKey.has(sk(s.date, s.batch))) continue;
    const seats = Number.isFinite(s.seats) ? Math.max(0, Math.floor(s.seats)) : 0;
    sessByKey.set(sk(s.date, s.batch), mkSess(s.date, s.batch, seats, !!s.open, s.open ? null : (s.closedReason ?? null)));
  }
  const sessions = [...sessByKey.values()].sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) * -1);
  // "morning" before "evening" on the same date.
  sessions.forEach((s, i) => (s.idx = i));
  /** A session for a day whose date and time has no OPD (not in the list). */
  const ghost = (date: string, batch: Shift): Sess => {
    const k = sk(date, batch);
    let s = sessByKey.get(k);
    if (!s) {
      s = mkSess(date, batch, 0, false, null);
      sessByKey.set(k, s);
    }
    return s;
  };

  /* ---------------------------------------------------------- students */
  const stById = new Map<string, St>();
  const cannotPlan: CannotPlan[] = [];
  const problems: Problem[] = [];
  if (perVisitOutOfRange(input.rules.expectedCasesPerVisit)) {
    problems.push({ code: "cohort_cases_per_visit_limited", text: problemText("cohort_cases_per_visit_limited", undefined, { perVisit: rules.expectedCasesPerVisit }) });
  }
  for (const s of [...input.students].sort((a, b) => cmp(a.userId, b.userId))) {
    if (stById.has(s.userId)) continue;
    if (!requiredValid(s)) {
      // Not planned at all: their days stay as they are (like days of someone the engine does not know).
      cannotPlan.push({ userId: s.userId, code: "required_missing", reason: cannotPlanText("required_missing") });
      continue;
    }
    if (perVisitOutOfRange(s.expectedCasesPerVisit)) {
      problems.push({ code: "cases_per_visit_limited", userId: s.userId, text: problemText("cases_per_visit_limited", undefined, { perVisit: casesPerVisit(s, rules) }) });
    }
    const need = visitsNeeded(s, rules);
    stById.set(s.userId, {
      s,
      id: s.userId,
      active: s.status === "active",
      need,
      tier: TIER[s.priority] ?? 1,
      last: lastDateOf(s, rules),
      away: new Set(s.away),
      leave: new Set(s.leave ?? []),
      freed: new Set(s.recentlyFreed),
      rows: [],
      dates: new Map(),
      weeks: new Map(),
      elig: new Uint8Array(sessions.length),
      usableDates: 0,
      rank: rankFacts({ student: s, today, seed: input.seed, need, usableDates: 0, fixedSoon: 0 }),
      deficit: 0,
      recent: Math.max(0, Math.floor(s.recentAutoMoves || 0)),
      counted: 0,
    });
  }
  const students = [...stById.values()];

  /* ---------------------------------------------------------- rows */
  const bump = <K>(m: Map<K, number>, k: K, by: number) => m.set(k, (m.get(k) ?? 0) + by);
  const attach = (row: Row, sess: Sess) => {
    row.sess = sess;
    row.date = sess.date;
    row.batch = sess.batch;
    sess.rows.add(row);
    const st = row.st;
    if (!st) return;
    st.rows.push(row);
    bump(st.dates, sess.date, 1);
    bump(st.weeks, sess.week, 1);
    if (st.s.teamId) bump(sess.teams, st.s.teamId, 1);
    if (st.s.pairId) bump(sess.pairs, st.s.pairId, 1);
  };
  const detach = (row: Row) => {
    const sess = row.sess;
    sess.rows.delete(row);
    const st = row.st;
    if (!st) return;
    st.rows.splice(st.rows.indexOf(row), 1);
    bump(st.dates, sess.date, -1);
    bump(st.weeks, sess.week, -1);
    if (st.s.teamId) bump(sess.teams, st.s.teamId, -1);
    if (st.s.pairId) bump(sess.pairs, st.s.pairId, -1);
  };

  const existing: Row[] = [];
  for (const d of [...input.current].sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) * -1 || cmp(a.id, b.id))) {
    const st = stById.get(d.userId) ?? null;
    if (d.date < today) {
      // Past days only count towards the week's limit.
      if (st) bump(st.weeks, week(d.date), 1);
      continue;
    }
    const sess = ghost(d.date, d.batch);
    const row: Row = { origId: d.id, origDate: d.date, origBatch: d.batch, userId: d.userId, st, date: d.date, batch: d.batch, sess, pinned: isProtected(d), used: !!d.logged || !!d.attended, code: null, facts: {} };
    attach(row, sess);
    existing.push(row);
  }

  /** Existing rows taken off. `gone` marks one cancelled out by an identical new day (see below). */
  const removed: { id: string; userId: string; code: RemoveCode; date: string; batch: Shift; gone?: boolean }[] = [];
  const problem = (code: ProblemCode, row: Row) => problems.push({ code, userId: row.userId, date: row.date, batch: row.batch, text: problemText(code, row) });
  const remove = (row: Row, code: RemoveCode) => {
    removed.push({ id: row.origId!, userId: row.userId, code, date: row.date, batch: row.batch });
    row.sess.freers.push({ userId: row.userId, code });
    detach(row);
  };

  /* ---------------------------------------------------------- A. keep */
  for (const st of students) {
    const s = st.s;
    // Of two days on one date, keep the better one: protected or used first, then one on an open
    // session with room that fits the student, then an open session, then morning before evening.
    const keepScore = (r: Row) =>
      r.pinned || r.used
        ? 3
        : r.sess.usable && r.sess.seats > 0 && r.sess.rows.size <= r.sess.seats && (s.shift === "both" || s.shift === r.batch) && !st.away.has(r.date) && !st.leave.has(r.date)
          ? 2
          : r.sess.usable && r.sess.seats > 0
            ? 1
            : 0;
    const mine = [...st.rows].sort((a, b) => cmp(a.date, b.date) || keepScore(b) - keepScore(a) || cmp(a.batch, b.batch) * -1 || cmp(a.origId ?? "", b.origId ?? ""));
    const seen = new Set<string>();
    for (const r of mine) if (r.pinned || r.used) seen.add(r.date);
    for (const r of mine) {
      if (r.pinned || r.used) continue;
      const held = r.date <= holdEnd;
      let code: RemoveCode | null = null;
      let keepHeld: ProblemCode | null = null;
      if (s.status === "withdrawn") code = "removed_withdrawn";
      else if (s.status === "on_hold") code = "removed_on_hold";
      else if (st.need === 0) code = "released_done";
      else if (seen.has(r.date)) code = "removed_duplicate";
      else if (!r.sess.usable) code = r.sess.closed === "holiday" ? "removed_holiday" : r.sess.closed === "cancelled" ? "removed_cancelled" : "removed_closed";
      else if (st.leave.has(r.date)) code = "removed_leave";
      else if (st.away.has(r.date)) code = "removed_away";
      // The internship is over on that date: the student cannot come, so this goes even inside the hold window.
      else if (st.last && r.date > st.last) code = "removed_after_end";
      else if (s.status === "needs_details") code = null;
      else if (r.date < s.startDate) {
        if (held) keepHeld = "held_before_start";
        else code = "removed_before_start";
      } else if (s.shift !== "both" && s.shift !== r.batch) {
        if (held) keepHeld = "held_wrong_shift";
        else code = "removed_shift";
      }
      if (code) {
        remove(r, code);
        continue;
      }
      seen.add(r.date);
      if (keepHeld) problem(keepHeld, r);
    }
  }

  /* ---------------------------------------------------------- eligibility and rank */
  for (const st of students) {
    if (!st.active || st.need === 0) continue;
    const s = st.s;
    let lastDate = "";
    for (const sess of sessions) {
      if (!sess.usable || sess.seats <= 0 || sess.date < noticeStart) continue;
      if (sess.date < s.startDate || (st.last && sess.date > st.last)) continue;
      if (s.shift !== "both" && s.shift !== sess.batch) continue;
      if (st.away.has(sess.date) || st.leave.has(sess.date)) continue;
      st.elig[sess.idx] = 1;
      if (sess.date !== lastDate) {
        st.usableDates++;
        lastDate = sess.date;
      }
    }
  }
  const upcomingOf = (st: St) => st.rows.reduce((n, r) => n + (r.used ? 0 : 1), 0);
  const fixedSoonOf = (st: St) => st.rows.reduce((n, r) => n + (!r.used && r.date < noticeStart ? 1 : 0), 0);
  const rerank = (st: St) => {
    st.rank = rankFacts({ student: st.s, today, seed: input.seed, need: st.need, usableDates: st.usableDates, fixedSoon: fixedSoonOf(st) });
    st.deficit = st.active ? Math.max(0, st.need - upcomingOf(st)) : 0;
  };
  students.forEach(rerank);

  /** Free up to the student's surplus (days beyond visits needed), outside the hold window, from the rows `pick` allows, latest first. */
  const freeSurplus = (st: St, pick: (r: Row) => boolean) => {
    if (!st.active) return;
    const upcoming = st.rows.filter((r) => !r.used).sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) * -1);
    let surplus = upcoming.length - st.need;
    for (let i = upcoming.length - 1; i >= 0 && surplus > 0; i--) {
      const r = upcoming[i]!;
      if (r.pinned || r.date <= holdEnd || !pick(r)) continue;
      remove(r, "released_surplus");
      surplus--;
    }
  };
  // Surplus days on a session with more people than seats go first: that frees a seat nobody has to be cut for.
  for (const st of students) freeSurplus(st, (r) => r.sess.usable && r.sess.rows.size > r.sess.seats);
  // Seats cut: a session that still has more people than seats loses its lowest ranked days, outside the hold window.
  for (const sess of sessions) {
    if (!sess.usable || sess.rows.size <= sess.seats) continue;
    const cands = [...sess.rows].filter((r) => r.st && !r.pinned && !r.used && r.date > holdEnd).sort((a, b) => compareRank(b.st!.rank, b.userId, a.st!.rank, a.userId));
    for (const r of cands) {
      if (sess.rows.size <= sess.seats) break;
      remove(r, "removed_seats_cut");
    }
    // The freed places here are not free seats: nobody may be told this session "opened".
    sess.freers.length = 0;
  }
  // Any other days beyond visits needed: free the latest ones, outside the hold window.
  // This comes after the seat cuts, so a day is never freed here and then needed again for a day cut above.
  for (const st of students) freeSurplus(st, () => true);
  students.forEach(rerank);

  const active = students.filter((st) => st.active && st.need > 0);

  /* ---------------------------------------------------------- shared tests */
  const canTake = (st: St, sess: Sess, moving?: Row): boolean => {
    if (sess.idx < 0 || !st.elig[sess.idx] || sess.rows.size >= sess.seats || st.freed.has(sess.date)) return false;
    let onDate = st.dates.get(sess.date) ?? 0;
    if (moving && moving.date === sess.date) onDate--;
    if (onDate > 0) return false;
    let inWeek = st.weeks.get(sess.week) ?? 0;
    if (moving && moving.sess.week === sess.week) inWeek--;
    return inWeek < rules.maxPerWeek;
  };
  const budgetLeft = (st: St) => st.recent + st.counted < rules.changeBudget;
  const recount = (st: St) => {
    st.counted = st.rows.reduce((n, r) => n + (isMoved(r) ? 1 : 0), 0);
  };
  /** The student's latest day that may move (not pinned, not used, outside the hold window). */
  const latestMovable = (st: St): Row | null => {
    let best: Row | null = null;
    for (const r of st.rows) if (!r.pinned && !r.used && r.date > holdEnd && (!best || r.date > best.date)) best = r;
    return best;
  };
  const teamMates = (st: St, sess: Sess) => (st.s.teamId ? (sess.teams.get(st.s.teamId) ?? 0) : 0);
  /** Others of the student's travel pair or group on this session (the student's own day not counted). */
  const pairMates = (st: St, sess: Sess, own?: Row) => (st.s.pairId ? (sess.pairs.get(st.s.pairId) ?? 0) - (own && own.sess === sess ? 1 : 0) : 0);
  /** Travel partners count far more than team mates. */
  const mates = (st: St, sess: Sess, own?: Row) => pairMates(st, sess, own) * 1000 + teamMates(st, sess);
  /**
   * The other time of day on the same date, when it has more travel partners
   * or team mates and costs nobody anything: it keeps at least one free seat
   * for every other student who could still want it (a day still needed, or a
   * day to pull forward).
   */
  const withMates = (st: St, sess: Sess, moving?: Row): Sess => {
    if (!st.s.teamId && !st.s.pairId) return sess;
    const other = sessByKey.get(sk(sess.date, sess.batch === "morning" ? "evening" : "morning"));
    if (!other || other.idx < 0 || !canTake(st, other, moving) || mates(st, other, moving) <= mates(st, sess, moving)) return sess;
    let wanting = 0;
    for (const o of active) {
      if (o === st || !o.elig[other.idx]) continue;
      if (o.deficit > 0 ? canTake(o, other) : wantsMove(o, other)) wanting++;
    }
    return other.seats - other.rows.size > wanting ? other : sess;
  };
  /** True when this student could pull a day forward into this session (never away from a travel partner). */
  const wantsMove = (st: St, sess: Sess): boolean => {
    if (!budgetLeft(st)) return false;
    const row = latestMovable(st);
    if (!row || row.date <= sess.date || daysBetween(sess.date, row.date) < gain || !canTake(st, sess, row)) return false;
    return !(pairMates(st, row.sess, row) > 0 && pairMates(st, sess) === 0);
  };
  const moveRow = (row: Row, to: Sess, code: "pulled_forward" | "bumped_by_priority", facts: ChangeFacts) => {
    const st = row.st!;
    const from = row.sess;
    const openedBy = to.freers.shift() ?? null;
    detach(row);
    from.freers.push(openedBy ?? { userId: st.id, code });
    attach(row, to);
    // A day added in this run and moved again is still just an added day.
    if (row.origId !== null) row.code = code;
    row.facts = { ...facts, openedBy, need: st.need, rank: st.rank, gainDays: row.origDate ? daysBetween(to.date, row.origDate) : undefined };
    recount(st);
  };
  const addRow = (st: St, to: Sess, facts: ChangeFacts): Row => {
    const openedBy = to.freers.shift() ?? null;
    const row: Row = { origId: null, origDate: null, origBatch: null, userId: st.id, st, date: to.date, batch: to.batch, sess: to, pinned: false, used: false, code: "added_need", facts: { ...facts, openedBy, need: st.deficit, rank: st.rank } };
    attach(row, to);
    st.deficit--;
    return row;
  };

  /* ---------------------------------------------------------- B and C */
  type Cand = { st: St; row: Row | null; mate: boolean; pair: boolean };
  /** At risk first, then priority: a travel partner never goes ahead of either. */
  const riskTier = (a: RankFacts, b: RankFacts) => Number(b.atRisk) - Number(a.atRisk) || a.tier - b.tier;
  const fillAndPull = (): boolean => {
    let changed = false;
    for (const sess of sessions) {
      if (!sess.usable || sess.date < noticeStart) continue;
      while (sess.rows.size < sess.seats) {
        const cands: Cand[] = [];
        for (const st of active) {
          if (!st.elig[sess.idx]) continue;
          if (st.deficit > 0) {
            if (canTake(st, sess)) cands.push({ st, row: null, mate: teamMates(st, sess) > 0, pair: pairMates(st, sess) > 0 });
            continue;
          }
          if (wantsMove(st, sess)) cands.push({ st, row: latestMovable(st), mate: teamMates(st, sess) > 0, pair: pairMates(st, sess) > 0 });
        }
        if (!cands.length) break;
        cands.sort((a, b) => riskTier(a.st.rank, b.st.rank) || Number(b.pair) - Number(a.pair) || compareCore(a.st.rank, b.st.rank) || Number(b.mate) - Number(a.mate) || compareRank(a.st.rank, a.st.id, b.st.rank, b.st.id));
        const win = cands[0]!;
        const runnersUp = cands.slice(1, 4).map((c) => ({ userId: c.st.id, decidedBy: decidedBy(win.st.rank, c.st.rank, win.mate && !c.mate, win.pair && !c.pair) }));
        const to = withMates(win.st, sess, win.row ?? undefined);
        if (win.row) moveRow(win.row, to, "pulled_forward", { runnersUp });
        else addRow(win.st, to, { runnersUp });
        changed = true;
      }
    }
    return changed;
  };

  /* ---------------------------------------------------------- D. make room */
  /**
   * For each High student still short of days (best ranked first): of every
   * seat outside the hold window that they could use, take the one held by the
   * lowest ranked lower priority student who can be given another free day at
   * once (so they can still finish) and has automatic moves left. Ties go to
   * the earliest seat.
   */
  const bumpOnce = (): boolean => {
    const highs = active.filter((st) => st.tier === 0 && st.deficit > 0).sort((a, b) => compareRank(a.rank, a.id, b.rank, b.id));
    for (const u of highs) {
      let best: { sess: Sess; vr: Row; to: Sess } | null = null;
      for (const sess of sessions) {
        if (!sess.usable || sess.date <= holdEnd || !u.elig[sess.idx] || sess.rows.size < sess.seats) continue;
        if (u.freed.has(sess.date) || (u.dates.get(sess.date) ?? 0) > 0 || (u.weeks.get(sess.week) ?? 0) >= rules.maxPerWeek) continue;
        for (const vr of sess.rows) {
          const v = vr.st;
          if (!v || !v.active || v.tier <= u.tier || vr.pinned || vr.used || vr.date <= holdEnd || !budgetLeft(v)) continue;
          if (best && compareRank(v.rank, v.id, best.vr.st!.rank, best.vr.userId) <= 0) continue;
          const to = sessions.find((s2) => s2 !== sess && s2.usable && canTake(v, s2, vr));
          if (to) best = { sess, vr, to };
        }
      }
      if (!best) continue;
      const v = best.vr.st!;
      moveRow(best.vr, best.to, "bumped_by_priority", { bumpedFor: u.id });
      best.sess.freers.length = 0;
      addRow(u, best.sess, { tookSeatFrom: v.id });
      return true;
    }
    return false;
  };

  let passes = 0;
  let settled = false;
  while (passes < MAX_PASSES) {
    passes++;
    let changed = fillAndPull();
    if (!changed && rules.bump === "high_only") changed = bumpOnce();
    if (!changed) {
      settled = true;
      break;
    }
  }
  if (!settled) problems.push({ code: "not_settled", text: problemText("not_settled") });

  /*
   * An existing day taken off and the same student given the same date and
   * time again cancel out: the row stays as it was (its id, origin and round
   * link survive) and nothing is written for it. A day moved onto such a date
   * keeps the old row there instead, and its own old date is the one freed.
   */
  {
    const keyOf = (userId: string, date: string, batch: Shift) => `${userId}|${date}|${batch}`;
    const removedAt = new Map<string, number>();
    removed.forEach((x, i) => removedAt.set(keyOf(x.userId, x.date, x.batch), i));
    let again = true;
    while (again) {
      again = false;
      for (const sess of sessByKey.values()) {
        for (const r of sess.rows) {
          if (r.origId !== null && !isMoved(r)) continue;
          const k = keyOf(r.userId, r.date, r.batch);
          const i = removedAt.get(k);
          if (i === undefined) continue;
          const x = removed[i]!;
          const keepId = x.id;
          removedAt.delete(k);
          if (r.origId === null) {
            x.gone = true;
          } else {
            // The moved row's own old date becomes the freed one.
            const old = { id: r.origId, date: r.origDate!, batch: r.origBatch! };
            x.id = old.id;
            x.date = old.date;
            x.batch = old.batch;
            if (x.code !== "released_done") x.code = "released_surplus";
            const k2 = keyOf(x.userId, x.date, x.batch);
            if (!removedAt.has(k2)) removedAt.set(k2, i);
            again = true;
          }
          r.origId = keepId;
          r.origDate = r.date;
          r.origBatch = r.batch;
          r.code = null;
          r.facts = {};
        }
      }
    }
    for (let i = removed.length - 1; i >= 0; i--) if (removed[i]!.gone) removed.splice(i, 1);
    for (const st of students) recount(st);
  }

  /* ---------------------------------------------------------- E. report */
  // Say "can still finish" about a student who gave up a seat only when it is true.
  const shortOf = (st: St) => st.need - upcomingOf(st);
  for (const sess of sessByKey.values()) {
    for (const r of sess.rows) {
      if (r.code === "bumped_by_priority" && r.st) r.facts = { ...r.facts, otherCanFinish: shortOf(r.st) <= 0 };
      const from = r.facts.tookSeatFrom ? stById.get(r.facts.tookSeatFrom) : undefined;
      if (from) r.facts = { ...r.facts, otherCanFinish: shortOf(from) <= 0 };
    }
  }

  const changes: EngineChange[] = [];
  const why: Record<string, DayWhy> = {};
  const mk = (c: Omit<EngineChange, "reason">): EngineChange => ({ ...c, reason: changeReason(c) });
  const addedBy = new Map<string, Row[]>();
  const schedule: PlannedDay[] = [];
  const rowsNow: Row[] = [];
  for (const sess of sessByKey.values()) for (const r of sess.rows) rowsNow.push(r);
  rowsNow.sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) * -1 || cmp(a.userId, b.userId) || cmp(a.origId ?? "", b.origId ?? ""));
  for (const r of rowsNow) {
    const moved = isMoved(r);
    if (r.origId === null) {
      const list = addedBy.get(r.userId) ?? [];
      list.push(r);
      addedBy.set(r.userId, list);
      schedule.push({ id: null, userId: r.userId, date: r.date, batch: r.batch, pinned: false, used: false, state: "added" });
    } else if (moved) {
      const code = r.code === "bumped_by_priority" ? "bumped_by_priority" : "pulled_forward";
      const facts: ChangeFacts = { ...r.facts, gainDays: daysBetween(r.date, r.origDate!) };
      changes.push(mk({ kind: "moved", userId: r.userId, code, from: { id: r.origId, date: r.origDate!, batch: r.origBatch! }, to: { date: r.date, batch: r.batch }, forced: code === "bumped_by_priority", countsToBudget: true, facts }));
      why[`${r.userId}|${r.date}|${r.batch}`] = { userId: r.userId, date: r.date, batch: r.batch, code, facts };
      schedule.push({ id: null, userId: r.userId, date: r.date, batch: r.batch, pinned: false, used: false, state: "moved", movedFromId: r.origId });
    } else {
      schedule.push({ id: r.origId, userId: r.userId, date: r.date, batch: r.batch, pinned: r.pinned, used: r.used, state: "kept" });
    }
  }
  // A day that had to go, and the new day given for it, are shown as one forced move.
  const forcedBy = new Map<string, typeof removed>();
  for (const x of removed) {
    if (!FORCED.has(x.code)) {
      changes.push(mk({ kind: "removed", userId: x.userId, code: x.code, from: { id: x.id, date: x.date, batch: x.batch }, to: null, forced: x.code !== "released_done" && x.code !== "released_surplus", countsToBudget: false, facts: {} }));
      continue;
    }
    const list = forcedBy.get(x.userId) ?? [];
    list.push(x);
    forcedBy.set(x.userId, list);
  }
  for (const [userId, list] of forcedBy) {
    list.sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) * -1);
    const adds = addedBy.get(userId) ?? [];
    for (const x of list) {
      const from = { id: x.id, date: x.date, batch: x.batch };
      const a = adds.shift();
      if (!a) {
        changes.push(mk({ kind: "removed", userId, code: x.code, from, to: null, forced: true, countsToBudget: false, facts: {} }));
        continue;
      }
      const facts: ChangeFacts = { ...a.facts, gainDays: daysBetween(a.date, x.date) };
      changes.push(mk({ kind: "moved", userId, code: x.code, from, to: { date: a.date, batch: a.batch }, forced: true, countsToBudget: false, facts }));
      why[`${userId}|${a.date}|${a.batch}`] = { userId, date: a.date, batch: a.batch, code: x.code, facts };
      const day = schedule.find((d) => d.id === null && d.state === "added" && d.userId === userId && d.date === a.date && d.batch === a.batch);
      if (day) {
        day.state = "moved";
        day.movedFromId = x.id;
      }
    }
  }
  for (const list of addedBy.values()) {
    for (const a of list) {
      changes.push(mk({ kind: "added", userId: a.userId, code: "added_need", from: null, to: { date: a.date, batch: a.batch }, forced: false, countsToBudget: false, facts: a.facts }));
      why[`${a.userId}|${a.date}|${a.batch}`] = { userId: a.userId, date: a.date, batch: a.batch, code: "added_need", facts: a.facts };
    }
  }
  const at = (c: EngineChange) => `${c.userId}|${c.to?.date ?? c.from?.date ?? ""}|${c.to?.batch ?? c.from?.batch ?? ""}|${c.kind}`;
  changes.sort((a, b) => cmp(at(a), at(b)));

  // Sessions holding more people than seats are reported, never fixed by taking someone off.
  for (const sess of sessions) {
    if (sess.usable && sess.rows.size > sess.seats) problems.push({ code: "overfull", date: sess.date, batch: sess.batch, text: problemText("overfull", sess, { over: sess.rows.size - sess.seats }) });
  }

  const waiting: Waiting[] = [];
  const cannotFinish: CannotFinish[] = [];
  const ranks: Record<string, RankFacts> = {};
  const budgetUsed: Record<string, number> = {};
  for (const st of students) {
    if (st.counted > 0) budgetUsed[st.id] = st.counted;
    if (st.active && st.need > 0) ranks[st.id] = st.rank;
    const planned = upcomingOf(st);
    const short = st.need - planned;
    if (short <= 0 || st.s.status === "withdrawn" || st.s.status === "finished_by_admin") continue;
    const code = waitingCode(st, sessions, noticeStart, canTake);
    waiting.push({ userId: st.id, code, visitsShort: short, text: waitingText(code, { startDate: st.s.startDate }) });
    if (!st.active || !st.last) continue;
    const cf: CannotFinishCode = st.last < noticeStart ? "internship_over" : st.usableDates < st.need - fixedSoonOf(st) ? "not_enough_days" : "no_free_seat";
    const casesShort = Math.max(1, Math.ceil(casesLeft(st.s) - planned * casesPerVisit(st.s, rules) - 1e-9));
    cannotFinish.push({ userId: st.id, code: cf, lastDate: st.last, visitsNeeded: st.need, visitsPlanned: planned, visitsShort: short, casesShort, reason: cannotFinishText(cf, { lastDate: st.last, visitsShort: short, casesShort }) });
  }

  /** Who could come to a free session at all, from their dates, time of day and dates away. */
  const couldCome = (st: St, sess: Sess) =>
    st.active &&
    sess.date >= st.s.startDate &&
    (!st.last || sess.date <= st.last) &&
    (st.s.shift === "both" || st.s.shift === sess.batch) &&
    !st.away.has(sess.date) &&
    !st.leave.has(sess.date) &&
    (st.dates.get(sess.date) ?? 0) === 0;
  const freeCode = (sess: Sess): FreeSeatCode => {
    let someone = false;
    for (const st of students) {
      if (!couldCome(st, sess)) continue;
      if (st.need > 0) return "held_back";
      someone = true;
    }
    return someone ? "nobody_needs" : "nobody_eligible";
  };
  const free: FreeSeat[] = [];
  for (const sess of sessions) {
    const n = sess.seats - sess.rows.size;
    if (!sess.usable || n <= 0) continue;
    const code = sess.date < noticeStart ? "too_close" : freeCode(sess);
    free.push({ date: sess.date, batch: sess.batch, free: n, code, text: freeText(sess, n, code) });
  }

  /* ---------------------------------------------------------- travel pairs split */
  const pairSplits: PairSplit[] = [];
  const groups = new Map<string, St[]>();
  for (const st of students) {
    const g = st.s.pairId;
    // Someone who left or was marked finished is no longer travelling with the others.
    if (!g || st.s.status === "withdrawn" || st.s.status === "finished_by_admin") continue;
    groups.set(g, [...(groups.get(g) ?? []), st]);
  }
  const apartCode = (st: St, sess: Sess): PairSplitCode => {
    const s = st.s;
    if (st.away.has(sess.date)) return "away";
    if (st.leave.has(sess.date)) return "leave";
    if (s.status === "on_hold") return "on_hold";
    if (s.status === "needs_details") return "needs_details";
    if (sess.date < s.startDate) return "before_start";
    if (st.last && sess.date > st.last) return "after_end";
    if (s.shift !== "both" && s.shift !== sess.batch) return "time_of_day";
    if ((st.dates.get(sess.date) ?? 0) > 0) return "other_time";
    if (st.need === 0) return "done";
    if (upcomingOf(st) >= st.need) return "enough_days";
    if (!sess.usable) return "closed";
    if (sess.date < noticeStart) return "too_close";
    if (sess.rows.size >= sess.seats) return "full";
    if (st.freed.has(sess.date)) return "recently_freed";
    if ((st.weeks.get(sess.week) ?? 0) >= rules.maxPerWeek) return "week_limit";
    return "kept";
  };
  for (const [pairId, list] of [...groups].sort(([a], [b]) => cmp(a, b))) {
    if (list.length < 2) continue;
    const seen = new Map<string, Sess>();
    for (const st of list) for (const r of st.rows) seen.set(r.sess.key, r.sess);
    for (const sess of [...seen.values()].sort((a, b) => cmp(a.date, b.date) || cmp(a.batch, b.batch) * -1)) {
      const here = new Set([...sess.rows].map((r) => r.userId));
      const together = list.filter((st) => here.has(st.id)).map((st) => st.id).sort();
      const apart = list
        .filter((st) => !here.has(st.id))
        .sort((a, b) => cmp(a.id, b.id))
        .map((st) => {
          const code = apartCode(st, sess);
          return { userId: st.id, code, text: pairSplitText(code) };
        });
      if (apart.length) pairSplits.push({ pairId, date: sess.date, batch: sess.batch, together, apart });
    }
  }

  const deleteIds = changes.filter((c) => c.from).map((c) => c.from!.id).sort();
  const inserts = changes.filter((c) => c.to).map((c) => ({ userId: c.userId, date: c.to!.date, batch: c.to!.batch }));
  return {
    inputHash: inputHash(input),
    today,
    schedule,
    changes,
    apply: { deleteIds, inserts },
    waiting,
    cannotFinish,
    cannotPlan,
    free,
    problems,
    why,
    ranks,
    budgetUsed,
    pairSplits,
    stats: {
      students: students.length,
      added: changes.filter((c) => c.kind === "added").length,
      removed: changes.filter((c) => c.kind === "removed").length,
      moved: changes.filter((c) => c.kind === "moved").length,
      passes,
      settled,
    },
  };
}

/** The main reason a student still has fewer days than visits needed. */
function waitingCode(st: St, sessions: readonly Sess[], noticeStart: string, canTake: (st: St, sess: Sess) => boolean): WaitingCode {
  const s = st.s;
  if (s.status === "on_hold") return "on_hold";
  if (s.status === "needs_details") return "needs_details";
  const open = sessions.filter((x) => x.usable && x.seats > 0 && x.date >= noticeStart);
  const inRange = open.filter((x) => x.date >= s.startDate && (!st.last || x.date <= st.last));
  if (!inRange.length) return open.length && open.every((x) => x.date < s.startDate) ? "before_start" : "no_sessions";
  const inShift = inRange.filter((x) => s.shift === "both" || s.shift === x.batch);
  if (!inShift.length) return "shift_closed";
  const off = (date: string) => st.away.has(date) || st.leave.has(date);
  const elig = inShift.filter((x) => !off(x.date));
  if (!elig.length) return "away_all";
  const withSeat = elig.filter((x) => x.rows.size < x.seats);
  if (!withSeat.length) {
    const otherHasRoom = s.shift !== "both" && inRange.some((x) => x.batch !== s.shift && !off(x.date) && x.rows.size < x.seats && (st.dates.get(x.date) ?? 0) === 0);
    return otherHasRoom ? "shift_full" : "no_free_seat";
  }
  if (withSeat.some((x) => canTake(st, x))) return "no_free_seat";
  const notMine = withSeat.filter((x) => (st.dates.get(x.date) ?? 0) === 0);
  if (!notMine.length) return "no_free_seat";
  return notMine.every((x) => st.freed.has(x.date)) ? "recently_freed" : "week_limit";
}

/**
 * The input for the next run, as if this plan had been applied: the schedule
 * becomes the published days, the automatic moves are counted and the freed
 * dates are remembered. `planOpd(nextInput(input, planOpd(input)))` makes no
 * changes. Tests use this; the server builds its next input from the database.
 */
export function nextInput(input: EngineInput, out: EngineOutput): EngineInput {
  const byId = new Map(input.current.map((d) => [d.id, d]));
  const current: EngineDay[] = input.current.filter((d) => d.date < input.today);
  const used = new Set(current.map((d) => d.id));
  for (const d of out.schedule) {
    const old = d.id ? byId.get(d.id) : undefined;
    if (old) {
      current.push(old);
      continue;
    }
    let id = `plan:${d.userId}:${d.date}:${d.batch}`;
    while (used.has(id) || byId.has(id)) id += "+";
    used.add(id);
    current.push({ id, userId: d.userId, date: d.date, batch: d.batch, pinned: false, logged: false, origin: "engine" });
  }
  const freed = new Map<string, Set<string>>();
  for (const c of out.changes) {
    if (!c.from) continue;
    const set = freed.get(c.userId) ?? new Set<string>();
    set.add(c.from.date);
    freed.set(c.userId, set);
  }
  const students = input.students.map((s) => ({
    ...s,
    recentAutoMoves: (s.recentAutoMoves || 0) + (out.budgetUsed[s.userId] ?? 0),
    recentlyFreed: [...new Set([...s.recentlyFreed, ...(freed.get(s.userId) ?? [])])].sort(),
  }));
  return { ...input, students, current };
}
