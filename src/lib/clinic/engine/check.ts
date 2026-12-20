import { addDays, daysBetween, mondayOf, weekday } from "../time";
import { isProtected } from "./plan";
import { lastDateOf, normRules, visitsNeeded } from "./rank";
import type { ChangeCode, EngineInput, EngineOutput, Shift, Violation } from "./types";

/**
 * Checks a plan against the hard rules. Pure. Returns every broken rule; an
 * empty list means the plan is safe to apply. Used by the tests on hundreds of
 * random cohorts, and by the server as a last check before writing.
 *
 * Rules:
 *   seats       no session has more people than seats, unless it was already
 *               over before the plan and the plan added nobody to it
 *   pinned      pinned, admin, logged and attended days are kept as they are
 *   hold        nothing inside the hold window is moved or removed, except a
 *               student who finished or a date that became impossible
 *   new_day     every added or moved day: open, not a Sunday, holiday or
 *               cancelled session, the student active, within their start and
 *               last date, their time of day, not away or on leave, at least
 *               the notice days ahead, not a date freed for them lately, and
 *               within the most days in a week
 *   one_a_day   at most one day per student per date
 *   finished    a student who needs no more visits has no unprotected day left
 *   surplus     no student is given more days than visits needed
 *   budget      automatic moves respect the change limit for the week
 *   gain        a pulled forward day gains at least the smallest gain
 *   apply       the write list only deletes rows it may delete
 */

/** Removals allowed inside the hold window: the student finished or left, or the date became impossible. */
export const HOLD_EXCEPTIONS: ReadonlySet<ChangeCode> = new Set<ChangeCode>([
  "released_done",
  "removed_away",
  "removed_leave",
  "removed_holiday",
  "removed_cancelled",
  "removed_closed",
  "removed_after_end",
  "removed_withdrawn",
  "removed_on_hold",
  "removed_duplicate",
]);

export function checkPlan(input: EngineInput, out: EngineOutput): Violation[] {
  const v: Violation[] = [];
  const rules = normRules(input.rules);
  const today = input.today;
  const holdEnd = addDays(today, rules.holdDays);
  const noticeStart = addDays(today, rules.noticeDays);
  const sk = (date: string, batch: Shift) => `${date}|${batch}`;

  const holidays = new Set(input.holidays ?? []);
  const cancelled = new Set((input.cancelled ?? []).map((c) => sk(c.date, c.batch)));
  const sessions = new Map<string, { seats: number; usable: boolean }>();
  for (const s of input.sessions) {
    const k = sk(s.date, s.batch);
    if (sessions.has(k)) continue;
    const usable = !!s.open && weekday(s.date) !== 0 && !holidays.has(s.date) && !cancelled.has(k);
    sessions.set(k, { seats: Math.max(0, Math.floor(Number.isFinite(s.seats) ? s.seats : 0)), usable });
  }
  const students = new Map(input.students.map((s) => [s.userId, s]));
  const before = new Map(input.current.map((d) => [d.id, d]));
  const future = input.current.filter((d) => d.date >= today);

  /* every day in the plan */
  const bySession = new Map<string, number>();
  const newBySession = new Map<string, number>();
  const oldBySession = new Map<string, number>();
  for (const d of future) oldBySession.set(sk(d.date, d.batch), (oldBySession.get(sk(d.date, d.batch)) ?? 0) + 1);
  const perDate = new Map<string, number>();
  const weekCount = new Map<string, number>();
  for (const d of input.current) {
    if (d.date >= today) continue;
    const k = `${d.userId}|${mondayOf(d.date)}`;
    weekCount.set(k, (weekCount.get(k) ?? 0) + 1);
  }
  for (const d of out.schedule) {
    const k = sk(d.date, d.batch);
    bySession.set(k, (bySession.get(k) ?? 0) + 1);
    if (d.state !== "kept") newBySession.set(k, (newBySession.get(k) ?? 0) + 1);
    const pd = `${d.userId}|${d.date}`;
    perDate.set(pd, (perDate.get(pd) ?? 0) + 1);
    const wk = `${d.userId}|${mondayOf(d.date)}`;
    weekCount.set(wk, (weekCount.get(wk) ?? 0) + 1);
    if (d.date < today) v.push({ rule: "past", userId: d.userId, date: d.date, batch: d.batch, text: "A past day is in the plan." });
  }
  for (const [k, n] of bySession) {
    const sess = sessions.get(k);
    const seats = sess?.usable ? sess.seats : 0;
    if (n <= seats) continue;
    const [date, batch] = k.split("|") as [string, Shift];
    if ((newBySession.get(k) ?? 0) > 0 || n > (oldBySession.get(k) ?? 0)) {
      v.push({ rule: "seats", date, batch, text: `${n} people on a session with ${seats} seats.` });
    }
  }
  for (const [pd, n] of perDate) {
    if (n <= 1) continue;
    const [userId, date] = pd.split("|") as [string, string];
    // Two days kept from before (both protected) are reported, not counted here.
    const added = out.schedule.some((d) => d.userId === userId && d.date === date && d.state !== "kept");
    if (added) v.push({ rule: "one_a_day", userId, date, text: "Two days on one date." });
  }

  /* kept and protected days */
  const keptIds = new Set(out.schedule.filter((d) => d.id !== null).map((d) => d.id!));
  const removedCode = new Map<string, ChangeCode>();
  for (const c of out.changes) if (c.from) removedCode.set(c.from.id, c.code);
  for (const d of future) {
    const gone = !keptIds.has(d.id);
    if ((isProtected(d) || d.logged || d.attended) && gone) {
      v.push({ rule: "pinned", userId: d.userId, date: d.date, batch: d.batch, text: "A pinned, admin or used day was moved or removed." });
      continue;
    }
    if (gone && d.date <= holdEnd) {
      const code = removedCode.get(d.id);
      if (!code || !HOLD_EXCEPTIONS.has(code)) v.push({ rule: "hold", userId: d.userId, date: d.date, batch: d.batch, text: `A day inside the hold window was changed (${code ?? "no reason"}).` });
    }
  }
  for (const id of out.apply.deleteIds) {
    const d = before.get(id);
    if (!d) v.push({ rule: "apply", text: `Deletes a row that does not exist: ${id}.` });
    else if (isProtected(d) || d.logged || d.attended || d.date < today) v.push({ rule: "apply", userId: d.userId, date: d.date, batch: d.batch, text: "Deletes a row it must not touch." });
  }
  const scheduleNew = out.schedule.filter((d) => d.state !== "kept").length;
  if (out.apply.inserts.length !== scheduleNew) v.push({ rule: "apply", text: `Inserts ${out.apply.inserts.length} rows but the plan has ${scheduleNew} new days.` });

  /* new and moved days */
  for (const d of out.schedule) {
    if (d.state === "kept") continue;
    const s = students.get(d.userId);
    const bad = (rule: string, text: string) => v.push({ rule, userId: d.userId, date: d.date, batch: d.batch, text });
    if (!s) {
      bad("new_day", "A day for someone who is not a student of the cohort.");
      continue;
    }
    const sess = sessions.get(sk(d.date, d.batch));
    if (!sess || !sess.usable) bad("new_day", "No OPD on that session (closed, holiday, cancelled or Sunday).");
    if (weekday(d.date) === 0) bad("new_day", "A Sunday.");
    if (s.status !== "active") bad("new_day", `Student is ${s.status}.`);
    if (d.date < s.startDate) bad("new_day", "Before the start date.");
    const last = lastDateOf(s, rules);
    if (last && d.date > last) bad("new_day", "After the last date.");
    if (s.shift !== "both" && s.shift !== d.batch) bad("new_day", "Wrong time of day.");
    if (s.away.includes(d.date)) bad("new_day", "On a date away.");
    if ((s.leave ?? []).includes(d.date)) bad("new_day", "On approved leave.");
    if (d.date < noticeStart) bad("new_day", "Closer than the notice days.");
    if (s.recentlyFreed.includes(d.date)) bad("new_day", "A date freed for this student lately.");
    if ((weekCount.get(`${d.userId}|${mondayOf(d.date)}`) ?? 0) > rules.maxPerWeek) bad("new_day", "More days in one week than allowed.");
  }

  /* per student */
  const upcoming = new Map<string, { unprotected: number; added: number; total: number }>();
  for (const d of out.schedule) {
    const u = upcoming.get(d.userId) ?? { unprotected: 0, added: 0, total: 0 };
    if (!d.used) {
      u.total++;
      if (!d.pinned) u.unprotected++;
      if (d.state !== "kept") u.added++;
    }
    upcoming.set(d.userId, u);
  }
  const budget = new Map<string, number>();
  for (const c of out.changes) {
    if (c.countsToBudget) budget.set(c.userId, (budget.get(c.userId) ?? 0) + 1);
    if (c.code === "pulled_forward" && c.from && c.to) {
      const g = daysBetween(c.to.date, c.from.date);
      if (g < rules.minGainDays) v.push({ rule: "gain", userId: c.userId, date: c.to.date, text: `Moved only ${g} days earlier.` });
    }
  }
  for (const s of input.students) {
    const need = visitsNeeded(s, rules);
    const u = upcoming.get(s.userId);
    if (u && need === 0) {
      const beforeUnprotected = future.filter((d) => d.userId === s.userId && !isProtected(d) && !d.logged && !d.attended);
      if (beforeUnprotected.some((d) => keptIds.has(d.id)) || u.added > 0) v.push({ rule: "finished", userId: s.userId, text: "Needs no more visits but still has a day." });
    }
    if (u && u.added > 0 && u.total > need) v.push({ rule: "surplus", userId: s.userId, text: `Given ${u.total} days for ${need} visits.` });
    const used = budget.get(s.userId) ?? 0;
    if (used > 0 && used + Math.max(0, s.recentAutoMoves) > rules.changeBudget) v.push({ rule: "budget", userId: s.userId, text: `${used} automatic moves with ${s.recentAutoMoves} already this week.` });
  }
  return v;
}
