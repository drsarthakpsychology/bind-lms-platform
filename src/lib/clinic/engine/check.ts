import { addDays, daysBetween, mondayOf, weekday } from "../time";
import type { EngineDay, EngineInput, EngineOutput, EngineStudent, Shift, Violation } from "./types";

/**
 * The last gate before a plan is written. Pure, and on purpose independent of
 * the planner: it imports nothing from plan.ts or rank.ts and trusts none of
 * the planner's labels (codes, "forced", "countsToBudget", "state"). It works
 * only from the input and the write list (`apply`): which rows are deleted and
 * which are inserted. An empty list means the plan is safe to apply.
 *
 * Rules (the `rule` field of each violation):
 *   apply      the write list deletes only rows that exist, are from today on,
 *              and are not pinned, admin, logged or attended; the plan's
 *              schedule and change list match the write list
 *   reinsert   a row is deleted and the same student, date and time inserted
 *   seats      no session has more people than seats, unless it was already
 *              over before and the plan inserted nobody there
 *   new_day    every inserted day: the student is known, plannable and
 *              active; the session is open, not a Sunday, holiday or
 *              cancelled; within start and last date; their time of day; not
 *              away or on leave; at least the notice days ahead; not a date
 *              freed for them lately; within the most days in a week
 *   one_a_day  an inserted day never makes two days on one date
 *   hold       inside the hold window only these removals are allowed: the
 *              student finished, left or is on hold, the session is closed,
 *              the student is away or on leave, the date is after their last
 *              date, or a second day on the same date
 *   removal    a day taken off with no reason in the input (no forced reason
 *              and the student would be left with fewer days than visits
 *              still needed)
 *   later      a day moved later with no forced reason (seat taken by a
 *              higher priority student counts as a reason)
 *   gain       a day moved earlier by less than the smallest gain
 *   budget     moves worked out from the write list, plus the moves already
 *              made this week, stay within the change limit
 *   finished   a student who needs no more visits keeps no unprotected day
 *   surplus    a student is never given days beyond the visits still needed
 *   cannot_plan a student whose case numbers are missing or broken is left
 *              exactly as they are
 *   short      a student who lost days is left with fewer than visits needed
 *              although a seat they could use is free
 *   kept       a kept day (not pinned, admin, logged or attended) breaks a hard
 *              rule: student left or on hold, session closed, leave, away,
 *              after the last date; outside the hold window also before the
 *              start or in the wrong time of day
 */

/* ------------------------------------------------------------ own small helpers */

function wholeIn(v: unknown, lo: number, hi: number, dflt: number): number {
  return typeof v === "number" && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.floor(v))) : dflt;
}

function perVisit(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.min(10, Math.max(0.5, v)) : null;
}

/** True when the student's required cases are a real, non negative number. */
function plannable(s: EngineStudent): boolean {
  return typeof s.required === "number" && Number.isFinite(s.required) && s.required >= 0;
}

/** Visits still needed, from the input only. */
function needOf(s: EngineStudent, cohortPerVisit: number): number {
  if (s.status === "finished_by_admin") return 0;
  const nonNeg = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n > 0 ? n : 0);
  const left = s.required - nonNeg(s.done) - nonNeg(s.inFlight);
  if (left <= 0) return 0;
  const cpv = perVisit(s.expectedCasesPerVisit) ?? cohortPerVisit;
  return Math.ceil(left / cpv - 1e-9);
}

function lastOf(s: EngineStudent, cohortEnd: string | null): string | null {
  const a = s.endDate ?? null;
  if (a && cohortEnd) return a < cohortEnd ? a : cohortEnd;
  return a ?? cohortEnd;
}

const keyOf = (userId: string, date: string, batch: Shift) => `${userId}|${date}|${batch}`;
const sessKey = (date: string, batch: Shift) => `${date}|${batch}`;
const locked = (d: EngineDay) => !!d.pinned || d.origin === "admin" || !!d.logged || !!d.attended;

/** Removal reasons that are allowed inside the hold window. */
const HOLD_OK = new Set(["status", "finished", "closed", "away", "after_end", "duplicate"]);

export function checkPlan(input: EngineInput, out: EngineOutput): Violation[] {
  const v: Violation[] = [];
  const r = input.rules;
  const holdDays = wholeIn(r.holdDays, 0, 60, 0);
  const noticeDays = wholeIn(r.noticeDays, 0, 60, 0);
  const budget = wholeIn(r.changeBudget, 0, 99, 0);
  const minGain = wholeIn(r.minGainDays, 1, 60, 1);
  const maxPerWeek = wholeIn(r.maxPerWeek, 1, 6, 6);
  const cohortPerVisit = perVisit(r.expectedCasesPerVisit) ?? 1;
  const cohortEnd = r.cohortEnd ?? null;
  const bumpOn = r.bump === "high_only";
  const today = input.today;
  const holdEnd = addDays(today, holdDays);
  const noticeStart = addDays(today, noticeDays);

  /* sessions as the input describes them */
  const holidays = new Set(input.holidays ?? []);
  const cancelled = new Set((input.cancelled ?? []).map((c) => sessKey(c.date, c.batch)));
  const sessions = new Map<string, { seats: number; usable: boolean }>();
  for (const s of input.sessions) {
    const k = sessKey(s.date, s.batch);
    const usable = !!s.open && weekday(s.date) !== 0 && !holidays.has(s.date) && !cancelled.has(k);
    sessions.set(k, { seats: Math.max(0, Math.floor(Number.isFinite(s.seats) ? s.seats : 0)), usable });
  }
  const usableSeats = (date: string, batch: Shift) => {
    const s = sessions.get(sessKey(date, batch));
    return s && s.usable ? s.seats : 0;
  };
  const isUsable = (date: string, batch: Shift) => !!sessions.get(sessKey(date, batch))?.usable;

  const students = new Map(input.students.map((s) => [s.userId, s]));
  const byId = new Map(input.current.map((d) => [d.id, d]));
  const future = input.current.filter((d) => d.date >= today);

  /* ---------------------------------------------------------- the write list */
  const deleted = new Set<string>();
  for (const id of out.apply.deleteIds) {
    const d = byId.get(id);
    if (!d) {
      v.push({ rule: "apply", text: `Deletes a row that does not exist: ${id}.` });
      continue;
    }
    if (deleted.has(id)) v.push({ rule: "apply", userId: d.userId, date: d.date, batch: d.batch, text: "Deletes the same row twice." });
    deleted.add(id);
    if (d.date < today) v.push({ rule: "apply", userId: d.userId, date: d.date, batch: d.batch, text: "Deletes a past day." });
    if (locked(d)) v.push({ rule: "apply", userId: d.userId, date: d.date, batch: d.batch, text: "Deletes a pinned, admin, logged or attended day." });
  }
  const inserts = out.apply.inserts;
  const kept = future.filter((d) => !deleted.has(d.id));

  // The schedule and change list must say the same as the write list.
  const sig = (xs: { userId: string; date: string; batch: Shift }[]) => xs.map((x) => keyOf(x.userId, x.date, x.batch)).sort().join(",");
  const derived = [...kept, ...inserts];
  if (sig(out.schedule) !== sig(derived)) v.push({ rule: "apply", text: "The schedule does not match the rows kept plus the rows inserted." });
  const keptIdsInSchedule = out.schedule.filter((d) => d.id !== null).map((d) => d.id!).sort().join(",");
  if (keptIdsInSchedule !== kept.map((d) => d.id).sort().join(",")) v.push({ rule: "apply", text: "The schedule keeps different rows from the write list." });
  const fromIds = out.changes.filter((c) => c.from).map((c) => c.from!.id).sort().join(",");
  if (fromIds !== [...deleted].sort().join(",")) v.push({ rule: "apply", text: "The change list and the write list delete different rows." });
  if (sig(out.changes.filter((c) => c.to).map((c) => ({ userId: c.userId, ...c.to! }))) !== sig(inserts)) v.push({ rule: "apply", text: "The change list and the write list insert different days." });

  const deletedKeys = new Set([...deleted].map((id) => byId.get(id)!).map((d) => keyOf(d.userId, d.date, d.batch)));
  for (const x of inserts) {
    if (deletedKeys.has(keyOf(x.userId, x.date, x.batch))) v.push({ rule: "reinsert", userId: x.userId, date: x.date, batch: x.batch, text: "A day was deleted and inserted again." });
  }

  /* ---------------------------------------------------------- seats */
  const count = (xs: { date: string; batch: Shift }[]) => {
    const m = new Map<string, number>();
    for (const x of xs) m.set(sessKey(x.date, x.batch), (m.get(sessKey(x.date, x.batch)) ?? 0) + 1);
    return m;
  };
  const before = count(future);
  const after = count(derived);
  const insertedAt = count(inserts);
  for (const [k, n] of after) {
    const [date, batch] = k.split("|") as [string, Shift];
    const seats = usableSeats(date, batch);
    if (n <= seats) continue;
    if ((insertedAt.get(k) ?? 0) > 0 || n > (before.get(k) ?? 0)) v.push({ rule: "seats", date, batch, text: `${n} people on a session with ${seats} seats.` });
  }

  /* ---------------------------------------------------------- inserted days */
  const perDate = new Map<string, number>();
  for (const d of derived) perDate.set(`${d.userId}|${d.date}`, (perDate.get(`${d.userId}|${d.date}`) ?? 0) + 1);
  const perWeek = new Map<string, number>();
  for (const d of [...input.current.filter((x) => x.date < today), ...derived]) {
    const k = `${d.userId}|${mondayOf(d.date)}`;
    perWeek.set(k, (perWeek.get(k) ?? 0) + 1);
  }
  for (const d of inserts) {
    const bad = (rule: string, text: string) => v.push({ rule, userId: d.userId, date: d.date, batch: d.batch, text });
    const s = students.get(d.userId);
    if (!s) {
      bad("new_day", "A day for someone who is not a student of the cohort.");
      continue;
    }
    if (!plannable(s)) bad("cannot_plan", "A day for a student whose case numbers are missing or broken.");
    if (!isUsable(d.date, d.batch)) bad("new_day", "No OPD on that session (closed, holiday, cancelled, Sunday or not listed).");
    if (s.status !== "active") bad("new_day", `Student is ${s.status}.`);
    if (d.date < s.startDate) bad("new_day", "Before the start date.");
    const last = lastOf(s, cohortEnd);
    if (last && d.date > last) bad("new_day", "After the last date.");
    if (s.shift !== "both" && s.shift !== d.batch) bad("new_day", "Wrong time of day.");
    if (s.away.includes(d.date)) bad("new_day", "On a date away.");
    if ((s.leave ?? []).includes(d.date)) bad("new_day", "On approved leave.");
    if (d.date < noticeStart) bad("new_day", "Closer than the notice days.");
    if (s.recentlyFreed.includes(d.date)) bad("new_day", "A date freed for this student lately.");
    if ((perWeek.get(`${d.userId}|${mondayOf(d.date)}`) ?? 0) > maxPerWeek) bad("new_day", "More days in one week than allowed.");
    if ((perDate.get(`${d.userId}|${d.date}`) ?? 0) > 1) bad("one_a_day", "Two days on one date.");
  }

  /* ---------------------------------------------------------- removals and moves, per student */
  const futureByUser = new Map<string, EngineDay[]>();
  for (const d of future) futureByUser.set(d.userId, [...(futureByUser.get(d.userId) ?? []), d]);
  const insertsByUser = new Map<string, typeof inserts>();
  for (const x of inserts) insertsByUser.set(x.userId, [...(insertsByUser.get(x.userId) ?? []), x]);
  const users = new Set([...futureByUser.keys(), ...insertsByUser.keys()]);

  /** A reason from the input alone why this day had to go, or null. Second days on a date and seat cuts are shared out below. */
  const baseReason = (s: EngineStudent, d: EngineDay, need: number): string | null => {
    if (s.status === "withdrawn" || s.status === "on_hold") return "status";
    if (need === 0) return "finished";
    if (!isUsable(d.date, d.batch)) return "closed";
    if (s.away.includes(d.date) || (s.leave ?? []).includes(d.date)) return "away";
    const last = lastOf(s, cohortEnd);
    if (last && d.date > last) return "after_end";
    // Inside the hold window a day before the start date or in the wrong time of day is kept (and reported), not removed.
    if (d.date > holdEnd && d.date < s.startDate) return "before_start";
    if (d.date > holdEnd && s.shift !== "both" && s.shift !== d.batch) return "shift";
    return null;
  };
  const needs = new Map<string, number>();
  for (const s of input.students) if (plannable(s)) needs.set(s.userId, needOf(s, cohortPerVisit));
  const base = new Map<string, string | null>();
  for (const id of deleted) {
    const d = byId.get(id)!;
    const s = students.get(d.userId);
    if (s && plannable(s)) base.set(id, baseReason(s, d, needs.get(d.userId)!));
  }
  /** Rows given a shared-out reason: a second day on one date, or a seat cut. */
  const dupShared = new Map<string, string>();
  const shared = new Map<string, string>();
  const reasonOf = (id: string): string | null => base.get(id) ?? dupShared.get(id) ?? shared.get(id) ?? null;

  /** A session with a free seat after the plan that this student could have been given, or null. */
  const freeSeatFor = (s: EngineStudent): { date: string; batch: Shift } | null => {
    const last = lastOf(s, cohortEnd);
    for (const x of input.sessions) {
      if (x.date < noticeStart || !isUsable(x.date, x.batch)) continue;
      if ((after.get(sessKey(x.date, x.batch)) ?? 0) >= usableSeats(x.date, x.batch)) continue;
      if (x.date < s.startDate || (last && x.date > last)) continue;
      if (s.shift !== "both" && s.shift !== x.batch) continue;
      if (s.away.includes(x.date) || (s.leave ?? []).includes(x.date) || s.recentlyFreed.includes(x.date)) continue;
      if (perDate.has(`${s.userId}|${x.date}`)) continue;
      if ((perWeek.get(`${s.userId}|${mondayOf(x.date)}`) ?? 0) >= maxPerWeek) continue;
      return { date: x.date, batch: x.batch };
    }
    return null;
  };

  /** Every rule about one student's removals and moves, given the reasons decided so far. */
  const studentRules = (userId: string): Violation[] => {
    const out: Violation[] = [];
    const s = students.get(userId);
    const mine = futureByUser.get(userId) ?? [];
    const dels = mine.filter((d) => deleted.has(d.id));
    const ins = insertsByUser.get(userId) ?? [];
    const bad = (rule: string, text: string, d?: { date: string; batch: Shift }) => out.push({ rule, userId, date: d?.date, batch: d?.batch, text });
    if (!s) {
      for (const d of dels) bad("removal", "A day of someone not on the student list was taken off.", d);
      return out;
    }
    if (!plannable(s)) {
      if (dels.length) bad("cannot_plan", "A day of a student whose case numbers are missing or broken was taken off.");
      return out;
    }
    const need = needs.get(userId)!;
    const forced: EngineDay[] = [];
    const voluntary: EngineDay[] = [];
    for (const d of dels) {
      const why = reasonOf(d.id);
      if (d.date <= holdEnd && !(why && HOLD_OK.has(why))) bad("hold", `A day inside the hold window was taken off (${why ?? "no reason"}).`, d);
      (why ? forced : voluntary).push(d);
    }
    const afterUnused = kept.filter((d) => d.userId === userId && !d.logged && !d.attended).length + ins.length;

    // Inserts make up for forced removals first (in any direction), then pair with voluntary removals as moves.
    const spare = Math.max(0, ins.length - forced.length);
    const moves = Math.min(voluntary.length, spare);
    const releases = voluntary.length - moves;
    if (releases > 0 && afterUnused < need) bad("removal", `A day was taken off with no reason, leaving ${afterUnused} days for ${need} visits.`);
    // Days taken off for a reason must be given back when a seat is free that the student could use.
    if (dels.length > 0 && s.status === "active" && afterUnused < need) {
      const seat = freeSeatFor(s);
      if (seat) bad("short", `Left with ${afterUnused} days for ${need} visits although ${seat.date} ${seat.batch} has a free seat they could use.`, seat);
    }

    // Pair the voluntary removals with the earliest inserts (the kindest pairing for the gain rule).
    const vSorted = [...voluntary].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).slice(voluntary.length - moves);
    const iSorted = [...ins].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0)).slice(0, moves);
    for (let i = 0; i < moves; i++) {
      const from = vSorted[i]!;
      const to = iSorted[i]!;
      const g = daysBetween(to.date, from.date);
      if (g >= minGain) continue;
      // The only unforced reason to move later or by less: with High priority seat taking switched on,
      // a High priority student (by the input, not a label) was given that seat, and this student is not High.
      // The seat must also be full after the plan, or there was no need to give it up.
      const full = (after.get(sessKey(from.date, from.batch)) ?? 0) >= usableSeats(from.date, from.batch);
      const tookBy = bumpOn && full && s.priority !== "high" && inserts.some((x) => x.date === from.date && x.batch === from.batch && students.get(x.userId)?.priority === "high");
      if (tookBy) continue;
      bad(g < 0 ? "later" : "gain", g < 0 ? `Moved ${-g} days later with no reason.` : `Moved only ${g} days earlier.`, to);
    }
    const recent = typeof s.recentAutoMoves === "number" && Number.isFinite(s.recentAutoMoves) ? Math.max(0, s.recentAutoMoves) : 0;
    if (moves > 0 && moves + recent > budget) bad("budget", `${moves} automatic moves with ${recent} already this week; the limit is ${budget}.`);

    if (need === 0) {
      const left = kept.filter((d) => d.userId === userId && !locked(d));
      if (left.length || ins.length) bad("finished", "Needs no more visits but still has a day.");
    }
    if (ins.length > 0 && afterUnused > need) bad("surplus", `Given ${afterUnused} days for ${need} visits.`);
    return out;
  };

  /**
   * Shared reasons (seat cuts) go to at most `quota` removed rows of a pool.
   * Every candidate starts with the reason; then, while a pool has more than
   * its quota, the reason is taken back from the row where that does the least
   * harm. So a fair plan is never refused because of the order rows were
   * looked at, and an unfair one always is.
   */
  const pools: { cands: EngineDay[]; quota: number; map: Map<string, string> }[] = [];
  const deletedBySession = new Map<string, EngineDay[]>();
  for (const id of [...deleted].sort()) {
    const d = byId.get(id)!;
    deletedBySession.set(sessKey(d.date, d.batch), [...(deletedBySession.get(sessKey(d.date, d.batch)) ?? []), d]);
  }
  const over = (k: string) => {
    const [date, batch] = k.split("|") as [string, Shift];
    return (before.get(k) ?? 0) - usableSeats(date, batch);
  };
  // Every row that could take a shared reason starts with it.
  // (Only on sessions that still have room for a seat cut once the removals with their own reason are counted.)
  for (const [k, dels] of deletedBySession) {
    if (over(k) - dels.filter((d) => base.get(d.id)).length <= 0) continue;
    for (const d of dels) if (base.has(d.id) && !base.get(d.id)) shared.set(d.id, "seats_cut");
  }
  // Second days on a date: a student with n days on one date may lose at most n minus 1 of them for that reason.
  const byUserDate = new Map<string, EngineDay[]>();
  for (const d of future) byUserDate.set(`${d.userId}|${d.date}`, [...(byUserDate.get(`${d.userId}|${d.date}`) ?? []), d]);
  for (const [, group] of [...byUserDate].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (group.length < 2) continue;
    const dels = group.filter((d) => deleted.has(d.id));
    const cands = dels.filter((d) => base.has(d.id) && !base.get(d.id)).sort((a, b) => (a.id < b.id ? -1 : 1));
    for (const d of cands) dupShared.set(d.id, "duplicate");
    pools.push({ cands, quota: group.length - 1, map: dupShared });
  }
  /**
   * For a tie when taking back a second-day reason: how much room a seat cut
   * still has on the row's session (its people over seats, less the removals
   * already explained there and the rows waiting for a seat cut). The row
   * with the most room loses the second-day reason first, since a seat cut
   * can still cover it.
   */
  const seatRoom = (d: EngineDay): number => {
    const k = sessKey(d.date, d.batch);
    const o = over(k);
    if (o <= 0) return Number.NEGATIVE_INFINITY;
    const dels = deletedBySession.get(k) ?? [];
    const explained = dels.filter((x) => base.get(x.id) || dupShared.has(x.id)).length;
    const waiting = dels.filter((x) => shared.has(x.id) && !dupShared.has(x.id)).length;
    return o - explained - waiting;
  };
  const peel = (pool: { cands: EngineDay[]; quota: number; map: Map<string, string> }, room: (d: EngineDay) => number = () => 0) => {
    const holding = [...pool.cands];
    while (holding.length > pool.quota) {
      let pick = 0;
      let least = Number.POSITIVE_INFINITY;
      for (let i = 0; i < holding.length; i++) {
        const d = holding[i]!;
        const withIt = studentRules(d.userId).length;
        const reason = pool.map.get(d.id)!;
        pool.map.delete(d.id);
        const harm = studentRules(d.userId).length - withIt;
        pool.map.set(d.id, reason);
        if (harm < least || (harm === least && room(d) > room(holding[pick]!))) {
          least = harm;
          pick = i;
        }
      }
      pool.map.delete(holding[pick]!.id);
      holding.splice(pick, 1);
    }
  };
  for (const pool of pools) peel(pool, seatRoom);
  // Seat cuts: on a session that was over its seats, only (people before minus seats) removals,
  // less those with another reason, may count as cut for seats.
  for (const [k, dels] of [...deletedBySession].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (over(k) <= 0) continue;
    const explained = dels.filter((d) => base.get(d.id) || dupShared.has(d.id)).length;
    const cands = dels.filter((d) => shared.has(d.id) && !dupShared.has(d.id));
    for (const d of dels) if (dupShared.has(d.id)) shared.delete(d.id);
    peel({ cands, quota: Math.max(0, over(k) - explained), map: shared });
  }

  for (const userId of [...users].sort()) v.push(...studentRules(userId));

  /* ---------------------------------------------------------- kept days still follow the hard rules */
  // Pinned, admin, logged and attended days are the admin's or already used; every other kept day must
  // still be possible: not on leave or a date away, on an open session, by the last date, for a student
  // still on the list. Outside the hold window it must also be after the start and in their time of day.
  for (const d of kept) {
    if (locked(d)) continue;
    const s = students.get(d.userId);
    if (!s || !plannable(s)) continue;
    const bad = (text: string) => v.push({ rule: "kept", userId: d.userId, date: d.date, batch: d.batch, text });
    if (s.status === "withdrawn" || s.status === "on_hold") bad(`Kept a day for a student who is ${s.status === "withdrawn" ? "no longer on the list" : "on hold"}.`);
    if (!isUsable(d.date, d.batch)) bad("Kept a day on a session that is closed, a holiday, cancelled or not listed.");
    if ((s.leave ?? []).includes(d.date)) bad("Kept a day on approved leave.");
    if (s.away.includes(d.date)) bad("Kept a day on a date away.");
    const last = lastOf(s, cohortEnd);
    if (last && d.date > last) bad("Kept a day after the last date.");
    if (d.date > holdEnd && s.status === "active") {
      if (d.date < s.startDate) bad("Kept a day before the start date.");
      if (s.shift !== "both" && s.shift !== d.batch) bad("Kept a day in the wrong time of day.");
    }
  }
  return v;
}
