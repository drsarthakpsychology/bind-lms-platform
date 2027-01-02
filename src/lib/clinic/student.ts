import { timeWords } from "@/lib/times";
import "server-only";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";
import { owesCases } from "./cases";
import { createHash } from "node:crypto";
import type {
  ClinicBatch,
  ClinicCaseLogBody,
  ClinicDirection,
  ClinicEarlyLeaveBody,
  ClinicLeaveBody,
  ClinicLeaveRequest,
  ClinicMyAttendance,
  ClinicMyLeave,
  ClinicMyLeaveDaysOffFields,
  ClinicMyOpd,
  ClinicMyOpdExtraFields,
  ClinicMyOpdRoundFields,
  ClinicScanBody,
  ClinicScanResult,
  ClinicToday,
  ClinicTodayRoundFields,
  ClinicVisit,
  ClinicVisitPlanFields,
  ClinicWeek,
} from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { decideScan, isLate, isOpen, minutesPresent, summarize } from "./attendance";
import { trackingOf, type OnTimeColumns } from "./tracking";
import {
  balanceOf,
  batchOf,
  loadBundle,
  must,
  myVisits,
  mySessions,
  quotaFor,
  summaryOf,
  studentCohort,
  todayOf,
  type Bundle,
  type Db,
} from "./data";
import { checkLeaveSessions, overLimit, sessionsTaken, toLeaveRequest } from "./leave";
import { myLeaveDaysOff } from "./engine/away-ranges";
import { findPatientDetails, patientDetailsMessage } from "@/lib/privacy/patient-details";
import { normalizeCode, parseQr, verifyCode, verifyToken } from "./qr";
import { addDays, dateRange, hhmm, instant, isDate, mondayOf } from "./time";
import { opdRoundFields, prefFromOldPick, todayRoundFields } from "./rounds";
import { myExtras } from "./extras";
import { timesOf } from "./teams";
import { partnersByDay } from "./travel-partners";
import { sentBackNotes } from "./visit-cases";
import { anyScannable } from "./scannable";
import { toSession } from "./timetable";
import { onlyOpenRecordings } from "./session-recording";
import { markOpdDirty } from "./engine/guard";
import { paperDueOn } from "./opd-store";
import { assertCohortOpen, loadRecordSync, paperRules, papersStillDue } from "./papers/records";
import type { AssignmentRow, AttendanceRow, DayNoteRow, LeaveRow, SecretRow, SessionRow } from "./types";

/**
 * The student's side of the clinic. Every function acts for `userId` only
 * (the verified caller); nothing here takes another student's id.
 */

type Ctx = { cohortId: string; joinedOn: string | null; memberOf: string[]; b: Bundle };

async function context(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<Ctx | null> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) return null;
  const b = await loadBundle(db, c.cohortId, userId, { now });
  return { ...c, b };
}

async function notesIn(db: Db, cohortId: string, from: string, to: string): Promise<Map<string, string>> {
  const rows = must(await db.from("clinic_day_notes").select("date, note").eq("cohort_id", cohortId).gte("date", from).lte("date", to), [] as Pick<DayNoteRow, "date" | "note">[]);
  return new Map(rows.map((r) => [r.date, r.note]));
}

const sessionMap = (b: Bundle) => new Map(b.sessions.map((s) => [s.id, toSession(s)]));

export async function getToday(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicToday & ClinicTodayRoundFields> {
  const today = todayOf(now);
  const ctx = await context(db, userId, cohort, now);
  if (!ctx) return { v: 1, date: today, cohortId: null, note: null, sessions: [], opd: null, leavesLeft: null, logsDue: 0, scan: false };
  const { b } = ctx;
  const sessions = await onlyOpenRecordings(db, userId, mySessions(b, userId, b.sessions.filter((s) => s.date === today), now));
  const notes = await notesIn(db, ctx.cohortId, today, today);
  const visits = myVisits(b, userId, today);
  const v = visits.find((x) => x.date === today);
  // Classes of every cohort they are in count, not only this one. Unreadable: Scan stays.
  const scan = anyScannable(sessions) || (ctx.memberOf.length > 1 ? await otherScan(db, ctx.memberOf, today).catch(() => true) : false);
  // OPD preference rounds (round 13): the answer due, or the next OPD day. Never fails the screen.
  const round = await todayRoundFields(db, ctx.cohortId, userId, visits, now).catch(() => ({}));
  return {
    ...round,
    v: 1,
    date: today,
    cohortId: ctx.cohortId,
    note: notes.get(today) ?? null,
    sessions,
    opd: v ? { batch: v.batch, start: v.start, end: v.end, sessionId: v.sessionId, assignmentId: v.assignmentId } : null,
    leavesLeft: balanceOf(b, userId).left,
    logsDue: visits.filter(owesCases).length,
    scan,
  };
}

/** A session today that is not OPD, in any of these cohorts. */
async function otherScan(db: Db, memberOf: readonly string[], today: string): Promise<boolean> {
  const rows = must(await db.from("clinic_sessions").select("*").eq("date", today), [] as SessionRow[]);
  return anyScannable(rows.filter((r) => r.cohort_ids.some((c) => memberOf.includes(c))));
}

export async function getWeek(db: Db, userId: string, cohort: string | null | undefined, start: string | null, now: number): Promise<ClinicWeek> {
  const today = todayOf(now);
  if (start && !isDate(start)) throw new ApiFail("bad_request", "Pick a real date.");
  const from = start ?? mondayOf(today);
  const to = addDays(from, 6);
  const ctx = await context(db, userId, cohort, now);
  if (!ctx) return { v: 1, from, to, cohortId: null, days: dateRange(from, to).map((date) => ({ date, note: null, sessions: [] })) };
  const notes = await notesIn(db, ctx.cohortId, from, to);
  const all = await onlyOpenRecordings(db, userId, mySessions(ctx.b, userId, ctx.b.sessions.filter((s) => s.date >= from && s.date <= to), now));
  return { v: 1, from, to, cohortId: ctx.cohortId, days: dateRange(from, to).map((date) => ({ date, note: notes.get(date) ?? null, sessions: all.filter((s) => s.date === date) })) };
}

export async function getMyAttendance(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicMyAttendance> {
  const ctx = await context(db, userId, cohort, now);
  const empty = summarize([]);
  if (!ctx) return { v: 1, cohortId: null, summary: empty, sessions: [] };
  const today = todayOf(now);
  const list = mySessions(ctx.b, userId, ctx.b.sessions.filter((s) => s.date <= today), now)
    .filter((s) => s.required || s.my.inAt || s.my.status === "on_leave")
    .reverse();
  return { v: 1, cohortId: ctx.cohortId, summary: summaryOf(list, ctx.b.sessionsOnly), sessions: await onlyOpenRecordings(db, userId, list) };
}

/* -------------------------------------------------------------- scan */

/** One step scan (app versions before the two step screens; see ./scan-flow.ts for the current way). */
const QUICK_REPEAT_MS = 120_000;

async function secretOf(db: Db, sessionId: string): Promise<SecretRow | null> {
  return must(await db.from("clinic_session_secrets").select("*").eq("session_id", sessionId).maybeSingle(), null as SecretRow | null);
}

/**
 * Scan in or out with the QR text or the 6-character code. The code is
 * matched against the student's own open sessions today.
 */
export async function scan(db: Db, userId: string, body: ClinicScanBody, now: number): Promise<ClinicScanResult> {
  const memberRows = must(await db.from("cohort_members").select("cohort_id").eq("user_id", userId), [] as { cohort_id: string }[]);
  const memberOf = memberRows.map((r) => r.cohort_id);
  let session: SessionRow | null = null;
  let method: "qr" | "code";
  const wrong = "That code is not right or has changed. Scan the new one.";

  if (body.token) {
    method = "qr";
    const p = parseQr(body.token);
    if (!p) throw new ApiFail("bad_request", "That is not a VIBHA attendance code.");
    session = must(await db.from("clinic_sessions").select("*").eq("id", p.sessionId).maybeSingle(), null as SessionRow | null);
    if (!session) throw new ApiFail("bad_request", wrong);
    const secret = await secretOf(db, session.id);
    if (!secret || verifyToken(secret.secret, session.id, p.token, now) === null) throw new ApiFail("bad_request", wrong);
  } else if (body.code) {
    method = "code";
    const code = normalizeCode(body.code);
    if (!memberOf.length) throw new ApiFail("forbidden", "This session is not for your cohort.");
    const today = todayOf(now);
    const day = must(await db.from("clinic_sessions").select("*").in("date", [addDays(today, -1), today, addDays(today, 1)]), [] as SessionRow[]);
    const candidates = day.filter((s) => s.cohort_ids.some((c) => memberOf.includes(c)) && isOpen(toSession(s), now, trackingOf(s)));
    for (const s of candidates) {
      const secret = await secretOf(db, s.id);
      if (secret && verifyCode(secret.secret, s.id, code, now) !== null) {
        session = s;
        break;
      }
    }
    if (!session) throw new ApiFail("bad_request", wrong);
  } else {
    throw new ApiFail("bad_request", "Scan the code or type it.");
  }

  const s = toSession(session);
  if (s.kind === "opd_morning" || s.kind === "opd_evening") throw new ApiFail("forbidden", "Your OPD attendance is marked by your administrator. You do not scan for OPD.", { reason: "opd_manual" });
  const existing = must(await db.from("clinic_attendance").select("*").eq("session_id", s.id).eq("user_id", userId).maybeSingle(), null as AttendanceRow | null);
  const tracking = trackingOf(session);
  const d = decideScan({ session: s, now, memberOf, existing, direction: body.direction, tracking });
  if (!d.ok) throw new ApiFail(d.code, d.message);
  // Older app versions send no direction. A second scan right after IN is a repeat, not a goodbye: it never marks OUT.
  if (!body.direction && d.direction === "out" && existing?.in_at && now - Date.parse(existing.in_at) < QUICK_REPEAT_MS) throw new ApiFail("bad_request", "You already scanned in. Scan again when you leave.");

  const at = new Date(now).toISOString();
  const patch: Partial<AttendanceRow> & { updated_at: string } = d.direction === "in" ? { in_at: at, in_method: method, updated_at: at } : { out_at: at, out_method: method, updated_at: at };
  let saved = at;
  if (existing) {
    // Only write when that direction is still empty (two phones racing never move a time).
    const q = db.from("clinic_attendance").update(patch).eq("id", existing.id);
    const wrote = must(await (d.direction === "in" ? q.is("in_at", null) : q.is("out_at", null)).select("id"), [] as { id: string }[]);
    if (!wrote.length) {
      // The other phone got there first: answer the time that was really saved, never this one.
      const now2 = must(await db.from("clinic_attendance").select("*").eq("id", existing.id).maybeSingle(), null as AttendanceRow | null);
      const kept = d.direction === "in" ? now2?.in_at : now2?.out_at;
      if (!kept) throw new ApiFail("conflict", "That scan was not saved. Scan again.");
      saved = kept;
    }
  } else {
    const r = await db.from("clinic_attendance").insert({ session_id: s.id, user_id: userId, ...patch });
    if (r.error?.code === "23505") throw new ApiFail("bad_request", "You already scanned in.");
    must(r, null);
  }
  const cohortId = s.cohortIds.find((c) => memberOf.includes(c))!;
  const settings = must(await db.from("clinic_opd_settings").select("late_minutes").eq("cohort_id", cohortId).maybeSingle(), null as { late_minutes: number } | null);
  const inAt = d.direction === "in" ? saved : existing!.in_at;
  return {
    sessionId: s.id,
    title: s.title,
    direction: d.direction as ClinicDirection,
    at: saved,
    late: isLate(inAt, s, settings?.late_minutes ?? 10, tracking.startedAt, (existing as OnTimeColumns | null)?.on_time),
    minutes: d.direction === "out" ? minutesPresent(inAt, saved) : null,
  };
}

/* ------------------------------------------------------------- leave */

export async function getMyLeave(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicMyLeave & ClinicMyLeaveDaysOffFields> {
  const ctx = await context(db, userId, cohort, now);
  if (!ctx) return { v: 1, cohortId: null, balance: { allowance: 0, used: 0, pending: 0, left: 0 }, requests: [], upcoming: [] };
  const map = sessionMap(ctx.b);
  const today = todayOf(now);
  const upcoming = await onlyOpenRecordings(db, userId, mySessions(ctx.b, userId, ctx.b.sessions.filter((s) => s.date >= today && s.status !== "cancelled"), now));
  // Days off OPD from the same screen (absent for a student with no OPD yet).
  const daysOff = await myLeaveDaysOff(db, userId, ctx.cohortId, now);
  return { v: 1, cohortId: ctx.cohortId, balance: balanceOf(ctx.b, userId), requests: ctx.b.leaves.map((l) => toLeaveRequest(l, map)), upcoming, ...(daysOff ? { daysOff } : {}) };
}

async function requireCtx(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<Ctx> {
  const ctx = await context(db, userId, cohort, now);
  if (!ctx) throw new ApiFail("forbidden", "You are not in a cohort yet.");
  return ctx;
}

/**
 * The row id of a leave request, made from what was asked (student, kind,
 * sessions, time). A double tap, a phone retry or two tabs sending the same
 * request at once all name the same row, so only one is stored. Shaped like a
 * UUID (the column type).
 */
export function leaveRequestId(userId: string, kind: "leave" | "early", sessionIds: readonly string[], leaveAt: string | null = null, clientId: string | null = null): string {
  const parts = ["leave-request", userId, kind, [...sessionIds].sort().join(","), leaveAt ?? ""];
  // A client id (round 15) makes its own id, so a new form for the same sessions after a cancel is a new request.
  const h = createHash("sha256").update((clientId ? [...parts, `client:${clientId}`] : parts).join("|")).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-${((parseInt(h[16]!, 16) & 3) | 8).toString(16)}${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

/**
 * Inserts a leave request once. When the same request is already stored (the
 * id clash), the stored one is the answer; one that was cancelled or rejected
 * before does not block asking again (a fresh id is used), unless the form named itself (`named`): a new form has a
 * new name, so the same name is the same request, also when it was cancelled meanwhile.
 */
async function insertLeaveOnce(db: Db, userId: string, row: Record<string, unknown> & { id: string }, named = false): Promise<LeaveRow> {
  const r = await db.from("clinic_leave_requests").insert(row).select("*").single();
  const told = (saved: LeaveRow) => {
    tellAdminsWaiting(db, { kind: "requests_waiting", cohortId: saved.cohort_id, userId, what: saved.kind === "early" ? "leave early" : "leave" });
    return saved;
  };
  if (r.error?.code !== "23505") return told(must(r, null as LeaveRow | null)!);
  const have = must(await db.from("clinic_leave_requests").select("*").eq("id", row.id).maybeSingle(), null as LeaveRow | null);
  if (have && have.user_id === userId && (named || have.status === "pending" || have.status === "approved")) return have;
  return told(must(await db.from("clinic_leave_requests").insert({ ...row, id: crypto.randomUUID() }).select("*").single(), null as LeaveRow | null)!);
}

export async function requestLeave(db: Db, userId: string, body: ClinicLeaveBody & { cohortId?: string }, now: number): Promise<ClinicLeaveRequest> {
  const ctx = await requireCtx(db, userId, body.cohortId, now);
  const map = sessionMap(ctx.b);
  const id = leaveRequestId(userId, "leave", body.sessionIds, null, body.clientId ?? null);
  if (body.clientId) {
    // Try again after a timeout (same client id): the request already stored is the answer, not "You already asked".
    const have = must(await db.from("clinic_leave_requests").select("*").eq("id", id).eq("user_id", userId).maybeSingle(), null as LeaveRow | null);
    if (have && have.kind === "leave") return toLeaveRequest(have, map);
  }
  const check = checkLeaveSessions({ ids: body.sessionIds, sessions: map, cohortId: ctx.cohortId, taken: sessionsTaken(ctx.b.leaves, "leave"), now, endsAt: (s) => instant(s.date, s.end) });
  if (!check.ok) throw new ApiFail("bad_request", check.message);
  // An OPD leave is only for a day the student is on the schedule for.
  const myDays = new Set(ctx.b.assignments.map((a) => `${a.date}|${a.batch}`));
  for (const sid of body.sessionIds) {
    const s = map.get(sid)!;
    if (s.batch && !myDays.has(`${s.date}|${s.batch}`)) throw new ApiFail("bad_request", "You have no OPD on that day, so there is no leave to ask for.");
  }
  const over = overLimit(balanceOf(ctx.b, userId), body.sessionIds.length);
  const row = await insertLeaveOnce(db, userId, { id, user_id: userId, cohort_id: ctx.cohortId, kind: "leave", session_ids: body.sessionIds, reason: body.reason.trim(), status: "pending", over_limit: over }, !!body.clientId);
  return toLeaveRequest(row, map);
}

/** OPD leave for every OPD day of mine between two dates (app versions that still ask for "days off OPD"). */
export async function askOpdLeave(db: Db, userId: string, body: { cohortId: string; from: string; to: string; reason: string }, now: number): Promise<ClinicLeaveRequest> {
  const ctx = await requireCtx(db, userId, body.cohortId, now);
  const taken = sessionsTaken(ctx.b.leaves, "leave");
  const sessionIds = myVisits(ctx.b, userId, todayOf(now)).filter((v) => v.date >= body.from && v.date <= body.to && v.sessionId && !taken.has(v.sessionId) && (v.state === "upcoming" || v.state === "today")).map((v) => v.sessionId!);
  if (!sessionIds.length) throw new ApiFail("conflict", "You have no OPD on those days, so there is no leave to ask for.");
  return requestLeave(db, userId, { cohortId: ctx.cohortId, sessionIds, reason: body.reason }, now);
}

export async function requestEarlyLeave(db: Db, userId: string, body: ClinicEarlyLeaveBody & { cohortId?: string }, now: number): Promise<ClinicLeaveRequest> {
  const ctx = await requireCtx(db, userId, body.cohortId, now);
  const map = sessionMap(ctx.b);
  const at = hhmm(body.leaveAt);
  const id = leaveRequestId(userId, "early", [body.sessionId], at, body.clientId ?? null);
  if (body.clientId) {
    // Try again after a timeout (same client id): the request already stored is the answer.
    const have = must(await db.from("clinic_leave_requests").select("*").eq("id", id).eq("user_id", userId).maybeSingle(), null as LeaveRow | null);
    if (have && have.kind === "early") return toLeaveRequest(have, map);
  }
  const check = checkLeaveSessions({ ids: [body.sessionId], sessions: map, cohortId: ctx.cohortId, taken: sessionsTaken(ctx.b.leaves, "early"), now, endsAt: (s) => instant(s.date, s.end) });
  if (!check.ok) throw new ApiFail("bad_request", check.message);
  const s = map.get(body.sessionId)!;
  if (at <= s.start || at >= s.end) throw new ApiFail("bad_request", `Pick a time between ${timeWords(s.start)} and ${timeWords(s.end)}.`);
  const row = await insertLeaveOnce(db, userId, { id, user_id: userId, cohort_id: ctx.cohortId, kind: "early", session_ids: [body.sessionId], leave_at: at, reason: body.reason.trim(), status: "pending", over_limit: false }, !!body.clientId);
  return toLeaveRequest(row, map);
}

export async function cancelLeave(db: Db, userId: string, id: string): Promise<{ cancelled: true }> {
  const row = must(await db.from("clinic_leave_requests").select("*").eq("id", id).eq("user_id", userId).maybeSingle(), null as LeaveRow | null);
  if (!row || row.kind === "missed") throw new ApiFail("not_found");
  if (row.status !== "pending") throw new ApiFail("conflict", "Only a request still waiting can be cancelled.");
  const done = must(await db.from("clinic_leave_requests").update({ status: "cancelled" }).eq("id", id).eq("user_id", userId).eq("status", "pending").select("id"), [] as { id: string }[]);
  // Nothing changed: it was answered in the moment between.
  if (!done.length) throw new ApiFail("conflict", "This request was just answered, so it was not cancelled. Load again to see it.");
  return { cancelled: true };
}

/* --------------------------------------------------------------- OPD */

export async function getMyOpd(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicMyOpd & ClinicMyOpdRoundFields & ClinicMyOpdExtraFields> {
  const ctx = await context(db, userId, cohort, now);
  if (!ctx) return { v: 1, cohortId: null, batch: null, canChooseBatch: false, casesPerVisit: 2, quota: { base: 0, extras: [], total: 0, done: 0, pending: 0 }, visits: [] };
  const plain = myVisits(ctx.b, userId, todayOf(now));
  const batch = batchOf(ctx.b, userId);
  // OPD preference rounds (round 13): the round line and each day's team. Never fails the screen.
  const extra = await opdRoundFields(db, ctx.cohortId, userId, ctx.b, plain, now).catch(() => ({ round: undefined, visits: plain }));
  // The hours of a day whose session is not made yet, and who I travel with that day. Neither ever fails the screen.
  const times = timesOf(ctx.b.settings);
  const partners = plain.length ? await partnersByDay(db, ctx.cohortId, userId, todayOf(now)).catch(() => new Map<string, string[]>()) : new Map<string, string[]>();
  const backIds = plain.filter((v) => v.back).map((v) => v.assignmentId);
  const notes = backIds.length ? await sentBackNotes(db, userId, backIds).catch(() => null) : null;
  const visits = extra.visits.map(({ back, ...v }) => {
    const note = notes?.get(v.assignmentId);
    const sentBack = back && (!notes || notes.has(v.assignmentId)) ? { back, ...(note ? { backNote: note } : {}) } : {};
    const travelsWith = partners.get(`${v.date}|${v.batch}`);
    return { ...v, start: v.start ?? times[v.batch].start, end: v.end ?? times[v.batch].end, ...sentBack, ...(travelsWith ? { travelsWith } : {}) };
  });
  // Extra / voluntary days: open opportunities and my interest. Never fails the screen.
  const extras = await myExtras(db, userId, ctx.cohortId, now).catch(() => undefined);
  return { v: 1, cohortId: ctx.cohortId, batch, canChooseBatch: batch === null, casesPerVisit: ctx.b.settings.cases_per_visit, quota: quotaFor(ctx.b, userId, plain), visits, ...(extra.round !== undefined ? { round: extra.round } : {}), ...(extras ? { extras } : {}) };
}

/** The student picks a batch once; after that only the admin changes it. */
export async function chooseBatch(db: Db, userId: string, batch: ClinicBatch, cohort: string | null | undefined, now: number): Promise<ClinicMyOpd> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) throw new ApiFail("forbidden", "You are not in a cohort yet.");
  const existing = must(await db.from("clinic_opd_prefs").select("batch").eq("user_id", userId).eq("cohort_id", c.cohortId).maybeSingle(), null as { batch: ClinicBatch } | null);
  if (existing) throw new ApiFail("conflict", "Your batch is set. Ask the admin to change it.");
  const r = await db.from("clinic_opd_prefs").insert({ user_id: userId, cohort_id: c.cohortId, batch, set_by: userId });
  if (r.error?.code === "23505") throw new ApiFail("conflict", "Your batch is set. Ask the admin to change it.");
  must(r, null);
  // While an OPD preference round is open, the pick also counts as an answer (older apps have no form).
  await prefFromOldPick(db, c.cohortId, userId, batch, now);
  // The OPD planner reads the time of day too (a student with no other details still waits for their length).
  await markOpdDirty(db, c.cohortId, "availability", now);
  return getMyOpd(db, userId, c.cohortId, now);
}

/**
 * The number of cases of an OPD day, from app versions that send it apart from the PDF. It only
 * waits: each case gets a record (slots 1..N, so a repeat makes no duplicates) and the student sends
 * a PDF; the admin's Accept is what counts it (./visit-cases.ts). A day already accepted is never
 * changed; a count nobody accepted (counted before the PDF rule) gives way to the new number, which waits. "I was absent" is kept as before: it counts no cases. Before the case papers database
 * step there is nothing to wait on, so the log works exactly as it did.
 */
export async function submitCaseLog(db: Db, userId: string, body: ClinicCaseLogBody, now: number): Promise<ClinicVisit & ClinicVisitPlanFields> {
  const a = must(await db.from("clinic_opd_assignments").select("*").eq("id", body.assignmentId).eq("user_id", userId).eq("state", "published").maybeSingle(), null as AssignmentRow | null);
  if (!a) throw new ApiFail("not_found", "That OPD day was not found.");
  const today = todayOf(now);
  if (a.date > today) throw new ApiFail("bad_request", "Send the log on or after the day.");
  await assertCohortOpen(db, a.cohort_id, true);
  // A patient's name, phone, email or ID number never gets in. The words themselves are not logged.
  const patient = patientDetailsMessage(findPatientDetails(body.note));
  if (patient) throw new ApiFail("bad_request", patient);
  const absent = Boolean(body.absent);
  const cases = absent ? 0 : body.cases;
  const sync = await loadRecordSync(db, a.id);
  let planned: ClinicVisitPlanFields = {};
  let counted = false;
  if (sync) {
    const { fixedCount, waitWithCount } = await import("./visit-cases");
    const old = must(await db.from("clinic_case_logs").select("*").eq("assignment_id", a.id).maybeSingle(), null as { id: string; cases: number; absent: boolean; source?: string | null } | null);
    const changes = Boolean(old && !old.absent && (absent || old.cases !== cases));
    const fixed = changes ? await fixedCount(db, old!, sync.records) : null;
    if (fixed) throw new ApiFail("conflict", fixed);
    if (old?.absent && old.source === "admin" && !absent) throw new ApiFail("conflict", "The admin marked you absent on this day. Ask the admin to change it.");
    if (!old || old.absent || changes) {
      const rules = await paperRules(db, a.cohort_id);
      const dueOn = paperDueOn("opd", a.date, { doc_grace_days: rules.graceDays, offline_doc_days: rules.offlineDays });
      const caseIds = (await waitWithCount(db, a, cases, dueOn, now)) ?? [];
      if (absent) await writeLog(db, a, 0, true, body.note, now);
      else if (old?.absent) must(await db.from("clinic_case_logs").delete().eq("id", old.id).eq("absent", true), null);
      counted = absent || Boolean(old);
      planned = { caseIds, papersDue: await papersStillDue(db, caseIds) };
    }
  } else {
    await writeLog(db, a, cases, absent, body.note, now);
    counted = true;
  }
  const b = await loadBundle(db, a.cohort_id, userId);
  // Ask the planner to look again within minutes: a finished student frees their
  // days at once, and a visit logged after it was counted as missed stops holding
  // an extra day. Quiet (no-op) when the cohort is not planned automatically.
  if (counted) await markOpdDirty(db, a.cohort_id, "case_log", now);
  return { ...myVisits(b, userId, today).find((v) => v.assignmentId === a.id)!, ...planned };
}

async function writeLog(db: Db, a: AssignmentRow, cases: number, absent: boolean, note: string | undefined, now: number): Promise<void> {
  must(await db.from("clinic_case_logs").upsert({ assignment_id: a.id, user_id: a.user_id, cohort_id: a.cohort_id, date: a.date, cases, absent, note: note?.trim() || null, updated_at: new Date(now).toISOString() }, { onConflict: "assignment_id" }), null);
}
