import "server-only";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";
import { allRows } from "@/lib/db/all-rows";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import type { ClinicMyLeaveDaysOff, ClinicOpdAdminAwayRangeResult, ClinicOpdAwayRange, ClinicOpdAwayRangeResult, ClinicOpdAwayRangeStatus } from "@/lib/app-api/contract";
import { cohortStudents, type Db } from "../data";
import { leaveFollowsStretch } from "../away-leave";
import { addDays, daysBetween, isDate, localDate, weekday } from "../time";
import { fmtDay } from "./explain";
import { cohortCompleted, completedText, markOpdDirty, OPD_NOT_READY } from "./guard";
import { recordEvent } from "./history";
import { ASK_OPD_LEAVE, publishedWindow } from "./published-window";
import { choicesLocked, LOCKED_CHOICES, mine, myOpdPlan } from "./students";

/**
 * Stretches of OPD days away (a week, a month), owner decision 20 Dec:
 *  - a student sets one in one go; up to MAX_SELF_DAYS calendar days is used at once, longer is
 *    saved as "pending" and waits for an admin; the planner keeps the student off those dates
 *    meanwhile (never plan a day they said they cannot come), and a declined one stops counting;
 *  - an admin can add, change, approve, decline or remove any stretch at any time (override);
 *  - the planner keeps the student off every Monday to Saturday date of an approved stretch
 *    (load.ts adds them to the dates away).
 * Table clinic_opd_away_ranges (2026_12_20_opd_followups.sql). Before it is pasted a student's
 * stretch of up to 31 days is saved as single dates away and longer ones answer 503 in plain words.
 */

/**
 * Owner, 20 Dec 2026: any number of days away without the admin's OK (the board
 * shows students away a lot). Kept as a limit of one year so the old per block
 * rule still reads the same.
 */
export const MAX_SELF_DAYS = 366;
/** The longest reason a stretch keeps (the database column's limit). */
export const REASON_MAX = 300;
const MAX_DAYS = 366;
export const RANGES_NOT_READY = "Long stretches of days away start once the OPD update is run. Ask the admin for now.";

export type RangeRow = {
  id: string;
  cohort_id: string;
  user_id: string;
  from_date: string;
  to_date: string;
  /** removed: taken away (kept so an Undo puts back the same stretch with the same maker). Never shown. */
  status: ClinicOpdAwayRangeStatus | "removed";
  reason: string | null;
  created_by: string | null;
  decided_by: string | null;
  decided_at: string | null;
  created_at: string;
  updated_at?: string | null;
};

type Err = { code?: string; message?: string } | null;
/** The table is not there yet (before 2026_12_20_opd_followups.sql). */
export function rangesMissing(e: Err): boolean {
  if (!e) return false;
  return e.code === "PGRST205" || e.code === "42P01" || /clinic_opd_away_ranges/.test(e.message ?? "");
}

/** Calendar days in a stretch, both ends included. */
export function rangeDays(from: string, to: string): number {
  return daysBetween(from, to) + 1;
}

/** A stretch as shown. byAdmin says who MADE it (an admin, or the student), whoever changed or decided it later. */
export function rangeView(r: RangeRow & { status: ClinicOpdAwayRangeStatus }): ClinicOpdAwayRange {
  return {
    id: r.id,
    from: r.from_date,
    to: r.to_date,
    days: rangeDays(r.from_date, r.to_date),
    status: r.status,
    reason: r.reason ?? null,
    byAdmin: r.created_by !== null && r.created_by !== r.user_id,
    createdAt: r.created_at,
  };
}

/** A stretch that is shown (not removed). */
export const shown = (r: RangeRow): r is RangeRow & { status: ClinicOpdAwayRangeStatus } => r.status !== "removed";

/** Every stretch of a cohort (or one student), removed ones included, or null before the update. */
export async function readRanges(db: Db, cohortId: string, userId?: string | null): Promise<RangeRow[] | null> {
  const r = (await allRows<RangeRow>(() => {
    let q = db.from("clinic_opd_away_ranges").select("*").eq("cohort_id", cohortId);
    if (userId) q = q.eq("user_id", userId);
    return q.order("from_date", { ascending: false }).order("id");
  })) as { data: RangeRow[] | null; error: Err };
  if (r.error) {
    if (rangesMissing(r.error)) return null;
    throw new Error(r.error.message ?? "could not read the stretches of days away");
  }
  return r.data ?? [];
}

/** A stretch in this state keeps the student off its dates (approved, or waiting for the admin). */
export const blocks = (s: string): boolean => s === "approved" || s === "pending";

/** The Monday to Saturday dates of approved stretches, per student, from `from` on. */
export function approvedDates(rows: readonly RangeRow[], from: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const r of rows) {
    if (r.status !== "approved" || r.to_date < from) continue;
    const list = out.get(r.user_id) ?? out.set(r.user_id, []).get(r.user_id)!;
    for (let d = r.from_date < from ? from : r.from_date; d <= r.to_date; d = addDays(d, 1)) if (weekday(d) !== 0) list.push(d);
  }
  return out;
}

/**
 * The Monday to Saturday dates the planner keeps a student off, from `from` on: approved
 * stretches AND stretches still waiting for the admin (owner rule 20 Dec: never plan a student
 * on a day they said they cannot come). A waiting stretch is not "approved" (the board still
 * shows it as waiting and the admin can decline it); once declined or removed it no longer
 * blocks anything and the next run may plan those dates.
 */
export function blockedDates(rows: readonly RangeRow[], from: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const r of rows) {
    if (!blocks(r.status) || r.to_date < from) continue;
    const list = out.get(r.user_id) ?? out.set(r.user_id, []).get(r.user_id)!;
    for (let d = r.from_date < from ? from : r.from_date; d <= r.to_date; d = addDays(d, 1)) if (weekday(d) !== 0 && !list.includes(d)) list.push(d);
  }
  for (const list of out.values()) list.sort();
  return out;
}

/* --------------------------------------------- the 31 day limit, per block */

export type Span = { from: string; to: string };

/** Two stretches belong to one block: they overlap, one starts the next calendar day, or only a Sunday lies between. */
export function touches(a: Span, b: Span): boolean {
  const [x, y] = a.from <= b.from ? [a, b] : [b, a];
  if (y.from <= x.to) return true;
  const next = addDays(x.to, 1);
  if (y.from === next) return true;
  return weekday(next) === 0 && y.from === addDays(x.to, 2);
}

/** The whole block a stretch makes with the student's other stretches and single dates away (chains followed). */
export function mergedBlock(span: Span, others: readonly Span[]): Span {
  let cur: Span = { ...span };
  const left = [...others];
  for (let changed = true; changed; ) {
    changed = false;
    for (let i = 0; i < left.length; i++) {
      if (!touches(cur, left[i]!)) continue;
      cur = { from: left[i]!.from < cur.from ? left[i]!.from : cur.from, to: left[i]!.to > cur.to ? left[i]!.to : cur.to };
      left.splice(i, 1);
      changed = true;
      break;
    }
  }
  return cur;
}

/** Over the most a student may set alone: the whole block is longer than MAX_SELF_DAYS calendar days. */
export function overSelfLimit(span: Span, others: readonly Span[]): boolean {
  const b = mergedBlock(span, others);
  return rangeDays(b.from, b.to) > MAX_SELF_DAYS;
}

/** The student's own stretches (approved and waiting) and single dates away, as spans. Ranges null before the update. */
async function ownSpans(db: Db, cohortId: string, userId: string): Promise<{ ranges: Span[]; singles: string[] }> {
  const rows = await readRanges(db, cohortId, userId);
  const singles = (await db.from("clinic_opd_away").select("date, kind").eq("cohort_id", cohortId).eq("user_id", userId)) as { data: { date: string; kind: string }[] | null; error: Err };
  if (singles.error && !/clinic_opd_away/.test(singles.error.message ?? "")) throw new Error(singles.error.message ?? "could not read the dates away");
  return {
    ranges: (rows ?? []).filter((r) => r.status === "approved" || r.status === "pending").map((r) => ({ from: r.from_date, to: r.to_date })),
    singles: (singles.data ?? []).filter((r) => r.kind === "away").map((r) => r.date),
  };
}

export const SINGLES_OVER_LIMIT = `That makes more than ${MAX_SELF_DAYS} days in a row away. Mark them with Several days in a row instead, so the admin can approve it.`;

/**
 * Single dates a student saves may not grow a block of days away past MAX_SELF_DAYS (that needs the
 * admin's approval). Only dates that are new are checked; `finalDates` is every single date after the save.
 */
export async function checkSingleDates(db: Db, cohortId: string, userId: string, finalDates: readonly string[]): Promise<void> {
  const { ranges, singles } = await ownSpans(db, cohortId, userId);
  const had = new Set(singles);
  for (const d of finalDates) {
    if (had.has(d)) continue;
    const others = [...ranges, ...finalDates.filter((x) => x !== d).map((x) => ({ from: x, to: x }))];
    if (overSelfLimit({ from: d, to: d }, others)) throw new ApiFail("bad_request", SINGLES_OVER_LIMIT, { fields: ["away"] });
  }
}

function checkDates(from: unknown, to: unknown): { from: string; to: string } {
  if (!isDate(from) || !isDate(to)) throw new ApiFail("bad_request", "Pick the first and the last day you cannot come.", { fields: ["from", "to"] });
  if (to < from) throw new ApiFail("bad_request", "The last day is before the first day. Swap them and save again.", { fields: ["to"] });
  if (rangeDays(from, to) > MAX_DAYS) throw new ApiFail("bad_request", "Pick a stretch of up to one year.", { fields: ["to"] });
  return { from, to };
}

async function openCohort(db: Db, cohortId: string): Promise<void> {
  const c = await cohortCompleted(db, cohortId);
  if (c.completed) throw new ApiFail("conflict", completedText(c.name));
}

const one = async (db: Db, id: string): Promise<RangeRow> => {
  const r = (await db.from("clinic_opd_away_ranges").select("*").eq("id", id).maybeSingle()) as { data: RangeRow | null; error: Err };
  if (r.error) {
    if (rangesMissing(r.error)) throw new ApiFail("unavailable", RANGES_NOT_READY);
    throw new Error(r.error.message ?? "could not read the stretch");
  }
  if (!r.data) throw new ApiFail("not_found", "That stretch of days away was not found. Reload and try again.");
  // A copy: a write that follows must not change what was read.
  return { ...r.data };
};

async function write(db: Db, op: PromiseLike<{ data: unknown; error: Err }>): Promise<RangeRow | null> {
  const r = (await op) as { data: RangeRow | RangeRow[] | null; error: Err };
  if (r.error) {
    if (rangesMissing(r.error)) throw new ApiFail("unavailable", RANGES_NOT_READY);
    throw new Error(r.error.message ?? "could not save the stretch");
  }
  return Array.isArray(r.data) ? (r.data[0] ?? null) : r.data;
}

/* ------------------------------------------------------------ student */

/** POST /clinic/opd/away-ranges: my stretch. Up to 31 days is used at once; longer waits for the admin. */
export async function addMyRange(db: Db, userId: string, body: { cohortId?: string; from: string; to: string; reason?: string; ask?: boolean }, now: number): Promise<ClinicOpdAwayRangeResult> {
  const m = await mine(db, userId, body.cohortId);
  if (!m) throw new ApiFail("unavailable", OPD_NOT_READY);
  await openCohort(db, m.cohortId);
  if (m.profile.status === "withdrawn") throw new ApiFail("conflict", "Your OPD is closed. Ask the admin.");
  // After the admin's "change choices until" date, only the Leave screen's ask still works.
  if (!body.ask && choicesLocked(m.raw, now)) throw new ApiFail("conflict", LOCKED_CHOICES);
  const { from, to } = checkDates(body.from, body.to);
  const today = localDate(now);
  const notice = typeof m.raw.notice_days === "number" ? m.raw.notice_days : 2;
  const editableFrom = addDays(today, notice);
  // From the Leave screen (ask): a reason is needed, and days off starting soon go to the admin instead of being refused.
  if (body.ask && (body.reason?.trim().length ?? 0) < 2) throw new ApiFail("bad_request", "Write the reason, so the admin can decide.", { fields: ["reason"] });
  if (body.ask && from < today) throw new ApiFail("bad_request", "Days that are over cannot be asked for. Start on today or a later day.", { fields: ["from"] });
  if (!body.ask && from < editableFrom) throw new ApiFail("bad_request", `Days before ${fmtDay(editableFrom)} cannot be changed now. Start the stretch on that day or later, or ask the admin.`, { fields: ["from"] });
  // After the schedule is out this is an OPD leave: one leave for each OPD day in it, and the admin decides.
  const win = await publishedWindow(db, m.cohortId, userId, today);
  if (win && from <= win.to && to >= win.from) {
    if (!body.ask) throw new ApiFail("conflict", ASK_OPD_LEAVE, { reason: "ask_opd_leave" });
    const { askOpdLeave } = await import("../student");
    await askOpdLeave(db, userId, { cohortId: m.cohortId, from, to, reason: body.reason!.trim() }, now);
    const plan = await myOpdPlan(db, userId, m.cohortId, now);
    if (!plan) throw new ApiFail("unavailable", OPD_NOT_READY);
    return { range: null, plan };
  }
  const soon = from < editableFrom;
  // The limit is per block: this stretch with the student's own stretches and single dates it touches.
  const own = await ownSpans(db, m.cohortId, userId);
  const status: ClinicOpdAwayRangeStatus = soon || overSelfLimit({ from, to }, [...own.ranges, ...own.singles.map((d) => ({ from: d, to: d }))]) ? "pending" : "approved";
  const reason = body.reason?.trim().slice(0, REASON_MAX) || null;
  const at = new Date(now).toISOString();
  const res = (await db
    .from("clinic_opd_away_ranges")
    .insert({ id: crypto.randomUUID(), cohort_id: m.cohortId, user_id: userId, from_date: from, to_date: to, status, reason, created_by: userId, created_at: at, updated_at: at })
    .select("*")) as { data: RangeRow[] | null; error: Err };
  let range: ClinicOpdAwayRange | null = null;
  if (res.error) {
    if (!rangesMissing(res.error)) throw new Error(res.error.message ?? "could not save the stretch");
    // Before the update: up to 31 days becomes single dates away (a blocked date stays blocked).
    if (status !== "approved") throw new ApiFail("unavailable", RANGES_NOT_READY);
    const dates: string[] = [];
    for (let d = from; d <= to; d = addDays(d, 1)) if (weekday(d) !== 0) dates.push(d);
    if (dates.length) {
      const w = (await db.from("clinic_opd_away").upsert(dates.map((date) => ({ cohort_id: m.cohortId, user_id: userId, date, kind: "away", reason, created_by: userId })), { onConflict: "cohort_id,user_id,date", ignoreDuplicates: true })) as { error: Err };
      if (w.error) throw new ApiFail("unavailable", OPD_NOT_READY);
    }
  } else range = res.data?.[0] && shown(res.data[0]) ? rangeView(res.data[0]) : null;
  await recordEvent(db, { cohort_id: m.cohortId, user_id: userId, entity: "student", action: "availability", actor: userId, after: { awayFrom: from, awayTo: to, status }, reason });
  if (blocks(status)) await markOpdDirty(db, m.cohortId, "availability", now);
  if (range && status === "pending") tellAdminsWaiting(db, { kind: "requests_waiting", cohortId: m.cohortId, userId, what: "OPD leave" });
  const plan = await myOpdPlan(db, userId, m.cohortId, now);
  if (!plan) throw new ApiFail("unavailable", OPD_NOT_READY);
  return { range, plan };
}

/** DELETE /clinic/opd/away-ranges/:id: take back my stretch while it waits, or before it starts. */
export async function removeMyRange(db: Db, userId: string, id: string, now: number): Promise<ClinicOpdAwayRangeResult> {
  const r = await one(db, id);
  if (r.user_id !== userId || r.status === "removed") throw new ApiFail("not_found", "That stretch of days away was not found. Reload and try again.");
  const m = await mine(db, userId, r.cohort_id);
  if (!m) throw new ApiFail("unavailable", OPD_NOT_READY);
  await openCohort(db, r.cohort_id);
  if (choicesLocked(m.raw, now)) throw new ApiFail("conflict", LOCKED_CHOICES);
  const notice = typeof m.raw.notice_days === "number" ? m.raw.notice_days : 2;
  const editableFrom = addDays(localDate(now), notice);
  if (r.status === "approved" && r.from_date < editableFrom) throw new ApiFail("conflict", "This stretch has started or starts in the next few days. Ask the admin to change it.");
  await write(db, db.from("clinic_opd_away_ranges").update({ status: "removed", updated_at: new Date(now).toISOString() }).eq("id", id).eq("user_id", userId).select("*"));
  await recordEvent(db, { cohort_id: r.cohort_id, user_id: userId, entity: "student", action: "availability", actor: userId, before: { awayFrom: r.from_date, awayTo: r.to_date, status: r.status } });
  if (blocks(r.status)) await markOpdDirty(db, r.cohort_id, "availability", now);
  const plan = await myOpdPlan(db, userId, r.cohort_id, now);
  if (!plan) throw new ApiFail("unavailable", OPD_NOT_READY);
  return { range: null, plan };
}

/**
 * GET /clinic/leave's days off block: my stretches and the dates that decide how a new one is
 * handled. Undefined for a student with no OPD yet, or before the table exists (the screen then
 * offers sessions only). Never fails the Leave screen.
 */
export async function myLeaveDaysOff(db: Db, userId: string, cohortId: string, now: number): Promise<ClinicMyLeaveDaysOff | undefined> {
  try {
    const m = await mine(db, userId, cohortId);
    if (!m || m.profile.status === "withdrawn") return undefined;
    if ((await cohortCompleted(db, m.cohortId)).completed) return undefined;
    const rows = await readRanges(db, m.cohortId, userId);
    if (!rows) return undefined;
    const today = localDate(now);
    const notice = typeof m.raw.notice_days === "number" ? m.raw.notice_days : 2;
    return { ranges: rows.filter(shown).map(rangeView), editableFrom: addDays(today, notice), today, maxDays: MAX_SELF_DAYS, reasonMax: REASON_MAX };
  } catch {
    return undefined;
  }
}

/* -------------------------------------------------------------- admin */

const adminView = (r: RangeRow & { status: ClinicOpdAwayRangeStatus }): ClinicOpdAdminAwayRangeResult => ({ range: { ...rangeView(r), userId: r.user_id } });

/** POST /clinic/admin/opd/away-ranges (permission checked by the caller). Any length; approved unless said. */
export async function adminAddRange(db: Db, actor: string, body: { cohortId: string; userId: string; from: string; to: string; status?: ClinicOpdAwayRangeStatus; reason?: string }, now: number): Promise<ClinicOpdAdminAwayRangeResult> {
  await openCohort(db, body.cohortId);
  if (!(await cohortStudents(db, body.cohortId)).some((p) => p.userId === body.userId)) throw new ApiFail("not_found", "This student is not in this cohort.");
  const { from, to } = checkDates(body.from, body.to);
  const status = body.status ?? "approved";
  const at = new Date(now).toISOString();
  const row = await write(
    db,
    db
      .from("clinic_opd_away_ranges")
      .insert({ id: crypto.randomUUID(), cohort_id: body.cohortId, user_id: body.userId, from_date: from, to_date: to, status, reason: body.reason?.trim().slice(0, 300) || null, created_by: actor, decided_by: actor, decided_at: at, created_at: at, updated_at: at })
      .select("*"),
  );
  if (!row || !shown(row)) throw new Error("the stretch was not saved");
  await leaveFollowsStretch(db, row, actor, now);
  await recordEvent(db, { cohort_id: body.cohortId, user_id: body.userId, entity: "student", action: "availability", actor, after: { awayFrom: from, awayTo: to, status }, reason: body.reason ?? null });
  if (blocks(status)) await markOpdDirty(db, body.cohortId, "availability", now);
  return adminView(row);
}

/** PATCH /clinic/admin/opd/away-ranges/:id: change the dates, approve or decline (override). */
export async function adminPatchRange(db: Db, actor: string, id: string, body: { cohortId: string; from?: string; to?: string; status?: ClinicOpdAwayRangeStatus; reason?: string | null }, now: number): Promise<ClinicOpdAdminAwayRangeResult> {
  const r = await one(db, id);
  if (r.cohort_id !== body.cohortId) throw new ApiFail("not_found", "That stretch of days away was not found. Reload and try again.");
  await openCohort(db, r.cohort_id);
  const { from, to } = checkDates(body.from ?? r.from_date, body.to ?? r.to_date);
  const at = new Date(now).toISOString();
  const patch: Record<string, unknown> = { from_date: from, to_date: to, updated_at: at, decided_by: actor, decided_at: at };
  if (r.status === "removed" && !body.status) throw new ApiFail("not_found", "That stretch of days away was not found. Reload and try again.");
  if (body.status) patch.status = body.status;
  // Back to waiting (the Undo of an approve or decline): nobody has decided it now. Who made it never changes.
  if (body.status === "pending") Object.assign(patch, { decided_by: null, decided_at: null });
  if (body.reason !== undefined) patch.reason = body.reason?.trim().slice(0, 300) || null;
  const row = await write(db, db.from("clinic_opd_away_ranges").update(patch).eq("id", id).select("*"));
  if (!row || !shown(row)) throw new ApiFail("not_found", "That stretch of days away was not found. Reload and try again.");
  const uses = await leaveFollowsStretch(db, row, actor, now);
  await recordEvent(db, { cohort_id: r.cohort_id, user_id: r.user_id, entity: "student", action: "availability", actor, before: { awayFrom: r.from_date, awayTo: r.to_date, status: r.status }, after: { awayFrom: from, awayTo: to, status: row.status } });
  if (blocks(r.status) || blocks(row.status) || r.from_date !== from || r.to_date !== to) await markOpdDirty(db, r.cohort_id, "availability", now);
  // A stretch the student asked for: tell them the decision (approved days off are excused; after publishing each OPD day uses one leave).
  if (r.created_by === r.user_id && body.status && body.status !== r.status) {
    const days = from === to ? fmtDay(from) : `${fmtDay(from)} to ${fmtDay(to)}`;
    const said =
      body.status === "approved"
        ? { title: "Days off OPD approved", text: `Your days off OPD (${days}) are approved. You are on leave those days. ${uses ? `This uses ${uses} ${uses === 1 ? "leave" : "leaves"}.` : "No leave is used."}` }
        : body.status === "declined"
          ? { title: "Days off OPD not approved", text: `Your days off OPD (${days}) are not approved. Come on your OPD days as planned, or talk to the admin.` }
          : { title: "Days off OPD waiting again", text: `The admin took back the decision on your days off OPD (${days}). It is waiting again.` };
    await notifyClinic({ userIds: [r.user_id], ...said, sentBy: actor, link: "/leave" });
  }
  return adminView(row);
}

/**
 * DELETE /clinic/admin/opd/away-ranges/:id: the stretch is marked removed (kept, never shown).
 * Answers it with the status it had, so PATCH { status } puts back the same stretch, same maker (Undo).
 */
export async function adminRemoveRange(db: Db, actor: string, id: string, cohortId: string, now: number): Promise<ClinicOpdAdminAwayRangeResult> {
  const r = await one(db, id);
  if (r.cohort_id !== cohortId || !shown(r)) throw new ApiFail("not_found", "That stretch of days away was not found. Reload and try again.");
  await openCohort(db, r.cohort_id);
  await write(db, db.from("clinic_opd_away_ranges").update({ status: "removed", updated_at: new Date(now).toISOString() }).eq("id", id).select("*"));
  await leaveFollowsStretch(db, { ...r, status: "removed" }, actor, now);
  await recordEvent(db, { cohort_id: r.cohort_id, user_id: r.user_id, entity: "student", action: "availability", actor, before: { awayFrom: r.from_date, awayTo: r.to_date, status: r.status } });
  if (blocks(r.status)) await markOpdDirty(db, r.cohort_id, "availability", now);
  return adminView(r);
}

/** The board's waiting requests (oldest first), or undefined before the update. */
export async function pendingRequests(db: Db, cohortId: string, nameOf: (id: string) => string | null): Promise<(ClinicOpdAwayRange & { userId: string; name: string | null })[] | undefined> {
  const rows = await readRanges(db, cohortId).catch(() => null);
  if (!rows) return undefined;
  return rows
    .filter(shown)
    .filter((r) => r.status === "pending")
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((r) => ({ ...rangeView(r), userId: r.user_id, name: nameOf(r.user_id) }));
}
