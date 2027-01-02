import { rangeWords, timeWords } from "@/lib/times";
import "server-only";
import { owesCases } from "./cases";
import { planHandIn, planHandOut } from "./hand-mark";
import type {
  ClinicAdminOverview,
  ClinicAllowanceBody,
  ClinicAllowances,
  ClinicApplyResult,
  ClinicPreviewResult,
  ClinicAttendanceRow,
  ClinicBatch,
  ClinicExtraBody,
  ClinicLeaveBulkBody,
  ClinicLeaveBulkResult,
  ClinicLeaveQueue,
  ClinicLeaveQueueDaysOffFields,
  ClinicLeaveRequest,
  ClinicLiveAttendance,
  ClinicManualMarkBody,
  ClinicMoveBody,
  ClinicOpdSettings,
  ClinicPlan,
  ClinicPlanDay,
  ClinicPublishResult,
  ClinicQuotaRow,
  ClinicQuotas,
  ClinicRemoveSessionResult,
  ClinicScheduleSync,
  ClinicSession,
  ClinicSessionBody,
  ClinicSeriesResult,
  ClinicSessionPatch,
  ClinicSessionSaved,
  ClinicShowCode,
  ClinicSlot,
  ClinicSlotBody,
  ClinicStopRepeatResult,
  ClinicStudentDetail,
  ClinicTrackers,
} from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { backsOf } from "./leave-backs";
import { adminSees, forAdmin } from "./leave-undo";
import { notifyClinic, notifyClinicResult } from "@/lib/notify/clinic";
import { isOpen, markOf, myStatus, sessionTimes } from "./attendance";
import {
  adminCohort,
  assertSandbox,
  balanceOf,
  cohortList,
  batchOf,
  chunk,
  cohortStudents,
  fetchAll,
  loadBundle,
  loadSettings,
  must,
  opdToMark,
  myVisits,
  mySessions,
  namesOf,
  olderCohorts,
  quotaFor,
  requireCohort,
  todayOf,
  opdTaking,
  trackerRow,
  withoutOpd,
  type Bundle,
  type Db,
  type Person,
} from "./data";
import { approvedLeaveMap, daysOffCovers, earlyLeaveMap, overLimitOnApprove, toLeaveRequest } from "./leave";
import { generatePlan, opdDays, seatsOn, visitsNeeded } from "./opd";
import { assertPapersFirst } from "./papers-first";
import { keepOldMarks } from "./old-marks";
import { newSecret, showCode as codeNow } from "./qr";
import { ensureOpdSessions } from "./opd-sessions";
import { refuseInRoundMode, teamsActive, teamsAfterBatchChange, timesOf } from "./teams";
import { markOpdDirty, refuseInEngineMode, withoutLogged } from "./engine/guard";
import { withDaysLock } from "./schedule-lock";
import { type KeptDay, giveBackDays, isEmptyMemory, keepMemory, readMemory, rememberDays, type DayMemory } from "./opd-day-memory";
import { rangeView, readRanges, shown as shownRange } from "./engine/away-ranges";
import { addDays, dateRange, daysBetween, hhmm, instant, isDate, localTime, mondayOf, weekday } from "./time";
import { minOf } from "./attendance-min";
import { waitingElsewhere } from "./requests-count";
import { closePartnerAsks } from "./partner-asks";
import { isOpdKind } from "./scannable";
import { batchOfKind, bySchedule, expandTimetable, timetableConflicts, toSession, toSlot } from "./timetable";
import { lastSessionOf } from "./next-session";
import { countsFrom } from "@/lib/cohorts/joining";
import { ENDED_CODE_MESSAGE, PRESS_START_MESSAGE, scanGate, trackingOf } from "./tracking";
import { endCounts, onTimeOf, trackingWire } from "./tracking-view";
import type { AllowanceLogRow, AssignmentRow, AttendanceRow, LeaveRow, SecretRow, SessionRow, SlotRow } from "./types";

/**
 * The admin's side of the clinic. Callers check the role first: reads for any
 * admin, writes for the Super Admin only (route `auth: "superAdmin"`,
 * server actions requireSuperAdmin). `actor` is the admin's own id.
 */

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/* ---------------------------------------------------------- overview */

/**
 * The admin Clinic screen for one day: today unless `date` names another day
 * (any day, India time). Its sessions with their counts, and the days near it
 * that have sessions (the calendar's dots).
 */
export async function overview(db: Db, cohort: string | null | undefined, canWrite: boolean, now: number, date?: string | null): Promise<ClinicAdminOverview> {
  const today = todayOf(now);
  const day = date && isDate(date) ? date : today;
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  if (!cohortId) return { v: 1, cohorts, cohortId: null, today, date: day, sessionDays: [], sessions: [], pendingLeave: 0, logsDue: 0, canWrite };
  const b = await loadBundle(db, cohortId, undefined, { now });
  const people = await cohortStudents(db, cohortId);
  const slots = new Map(must(await db.from("clinic_timetable_slots").select("*").contains("cohort_ids", [cohortId]), [] as SlotRow[]).map((x) => [x.id, x]));
  const sessions = b.sessions
    .filter((s) => s.date === day)
    .map((row) => {
      const live = liveRows(b, row, people, now);
      const removable = !hasMarks(b.att, b.leaves, row.id);
      const keeps = removable ? removeKeeps(row, row.slot_id ? (slots.get(row.slot_id) ?? null) : null, now) : null;
      return { ...toSession(row), tracking: trackingWire(row, now, b.settings.late_minutes), counts: { expected: live.counts.expected, in: live.counts.in, out: live.counts.out, late: live.counts.late, onLeave: live.counts.onLeave }, removable, ...(keeps ? { removeKeeps: keeps } : {}) };
    });
  const sessionDays = [...new Set(b.sessions.filter((s) => s.status === "scheduled" && Math.abs(daysBetween(day, s.date)) <= 120).map((s) => s.date))].sort();
  // Every request waiting (leave, OPD leave, online): the one count of the Requests page.
  const pendingLeave = b.leaves.filter((l) => l.status === "pending").length + (await waitingElsewhere(db, cohortId));
  const logsDue = people.reduce((n, p) => n + myVisits(b, p.userId, today).filter(owesCases).length, 0);
  const toMark = opdToMark(b, people.map((p) => p.userId), now);
  const { needsDay } = await import("./needs-day");
  const owed = await needsDay(db, cohortId, people, today);
  // "Add next session" copies this one (any day, not just the day shown).
  const last = lastSessionOf(b.sessions.map(toSession));
  const older = await olderCohorts(db).catch(() => []);
  return { v: 1, cohorts, ...(older.length ? { older } : {}), cohortId, today, date: day, sessionDays, sessions: bySchedule(sessions), pendingLeave, logsDue, canWrite, ...(toMark.length ? { toMark } : {}), ...(owed.length ? { needsDay: owed } : {}), ...(last ? { lastSession: last } : {}) };
}

/** Someone has an attendance mark on the session, or a leave request for it that still counts. */
function hasMarks(att: readonly Pick<AttendanceRow, "session_id">[], leaves: readonly Pick<LeaveRow, "session_ids" | "status">[], sessionId: string): boolean {
  return att.some((a) => a.session_id === sessionId) || leaves.some((l) => (l.status === "pending" || l.status === "approved") && l.session_ids.includes(sessionId));
}

/* --------------------------------------------------------- timetable */

export async function listSlots(db: Db, cohort: string | null | undefined): Promise<{ slots: ClinicSlot[] }> {
  const cohortId = await requireCohort(db, cohort);
  const rows = must(await db.from("clinic_timetable_slots").select("*").contains("cohort_ids", [cohortId]).order("weekday").order("start_time"), [] as SlotRow[]);
  return { slots: rows.map(toSlot) };
}

async function checkCohorts(db: Db, ids: readonly string[]): Promise<void> {
  // Only cohorts this admin may use: real ones, or with test mode on, only the test cohort.
  await assertSandbox(ids);
  const allowed = new Set((await cohortList(db)).map((c) => c.id));
  if (!ids.every((id) => allowed.has(id))) throw new ApiFail("bad_request", "One of those cohorts was not found.", { fields: ["cohortIds"] });
}

/** A slot or session found by id: with test mode on it must be on the test cohort. */
async function sandboxRow<T extends { cohort_ids: string[] } | null>(row: T): Promise<T> {
  if (row) await assertSandbox(row.cohort_ids);
  return row;
}

function slotRow(body: ClinicSlotBody) {
  if (hhmm(body.end) <= hhmm(body.start)) throw new ApiFail("bad_request", "End must be after start.", { fields: ["end"] });
  if (body.validFrom && body.validTo && body.validTo < body.validFrom) throw new ApiFail("bad_request", "The end date is before the start date.", { fields: ["validTo"] });
  return {
    cohort_ids: [...new Set(body.cohortIds)],
    weekday: body.weekday,
    start_time: hhmm(body.start),
    end_time: hhmm(body.end),
    kind: body.kind,
    title: body.title.trim(),
    place: body.place?.trim() || null,
    online_link: body.onlineLink?.trim() || null,
    compulsory: body.compulsory,
    valid_from: body.validFrom ?? null,
    valid_to: body.validTo ?? null,
    active: body.active ?? true,
  };
}

export async function createSlot(db: Db, body: ClinicSlotBody, actor: string): Promise<ClinicSlot> {
  await checkCohorts(db, body.cohortIds);
  const row = must(await db.from("clinic_timetable_slots").insert({ id: crypto.randomUUID(), ...slotRow(body), created_by: actor }).select("*").single(), null as SlotRow | null);
  return toSlot(row!);
}

/**
 * Changes a weekly slot. Its first and last day, and whether it is on, stay as
 * stored unless the request says it sets them (`datesSet`, sent by the new app
 * and website): an older app that sends no dates can never wipe the last day.
 */
export async function updateSlot(db: Db, id: string, body: ClinicSlotBody, now: number): Promise<ClinicSlot> {
  await checkCohorts(db, body.cohortIds);
  const stored = await sandboxRow(must(await db.from("clinic_timetable_slots").select("*").eq("id", id).maybeSingle(), null as SlotRow | null));
  if (!stored) throw new ApiFail("not_found");
  const next = slotRow(body);
  if (!body.datesSet) {
    next.valid_from = stored.valid_from;
    next.valid_to = stored.valid_to;
  }
  if (body.active === undefined) next.active = stored.active;
  if (next.valid_from && next.valid_to && next.valid_to < next.valid_from) throw new ApiFail("bad_request", "The end date is before the start date.", { fields: ["validTo"] });
  // Before the database step a removed or stopped day is not recorded anywhere: stretching the dates could make it again.
  const widens = (next.valid_to ?? "9999-12-31") > (stored.valid_to ?? "9999-12-31") || (next.valid_from ?? "0000-01-01") < (stored.valid_from ?? "0000-01-01") || (next.active && !stored.active);
  if (widens && !hasSkipDates(stored)) {
    throw new ApiFail("conflict", "Its days can only be made longer after the clinic database step. For now, add a new session with Repeat every week.", { reason: "skip_dates_missing", fields: ["validTo"] });
  }
  const rows = must(await db.from("clinic_timetable_slots").update({ ...next, updated_at: new Date(now).toISOString() }).eq("id", id).select("*"), [] as SlotRow[]);
  if (!rows[0]) throw new ApiFail("not_found");
  return toSlot(rows[0]);
}

export async function deleteSlot(db: Db, id: string): Promise<{ deleted: true }> {
  const rows = must(await db.from("clinic_timetable_slots").select("id, cohort_ids").eq("id", id), [] as { id: string; cohort_ids: string[] }[]);
  if (!rows.length) throw new ApiFail("not_found");
  await sandboxRow(rows[0]!);
  must(await db.from("clinic_timetable_slots").delete().eq("id", id), null);
  return { deleted: true };
}

export async function applyTimetable(db: Db, body: { cohortId: string; from: string; to: string }, actor: string): Promise<ClinicApplyResult> {
  if (body.to < body.from) throw new ApiFail("bad_request", "The end date is before the start date.", { fields: ["to"] });
  if (daysBetween(body.from, body.to) > 120) throw new ApiFail("bad_request", "Make at most 120 days at a time.", { fields: ["to"] });
  const cohortId = await requireCohort(db, body.cohortId);
  const slots = must(await db.from("clinic_timetable_slots").select("*").contains("cohort_ids", [cohortId]), [] as SlotRow[]);
  if (!slots.length) return { created: 0, skipped: 0 };
  const existing: { slot_id: string | null; date: string }[] = [];
  for (const ids of chunk(slots.map((s) => s.id))) {
    existing.push(...must(await db.from("clinic_sessions").select("slot_id, date").in("slot_id", ids).gte("date", body.from).lte("date", body.to), [] as { slot_id: string | null; date: string }[]));
  }
  const { sessions, skipped } = expandTimetable(slots, body.from, body.to, existing);
  for (const part of chunk(sessions, 500)) {
    const r = await db.from("clinic_sessions").upsert(part.map((s) => ({ ...s, created_by: actor })), { onConflict: "slot_id,date", ignoreDuplicates: true });
    must(r, null);
  }
  return { created: sessions.length, skipped };
}

/**
 * What applying the weekly pattern for a range would make, without saving:
 * the same expansion applyTimetable runs (so the count matches what Apply
 * would do), plus the sessions that would clash with a session already on the
 * calendar. Only the Super Admin applies, so the preview is Super Admin too.
 */
export async function previewTimetable(db: Db, body: { cohortId: string; from: string; to: string }): Promise<ClinicPreviewResult> {
  if (body.to < body.from) throw new ApiFail("bad_request", "The end date is before the start date.", { fields: ["to"] });
  if (daysBetween(body.from, body.to) > 120) throw new ApiFail("bad_request", "Make at most 120 days at a time.", { fields: ["to"] });
  const cohortId = await requireCohort(db, body.cohortId);
  const slots = must(await db.from("clinic_timetable_slots").select("*").contains("cohort_ids", [cohortId]), [] as SlotRow[]);
  if (!slots.length) return { created: 0, skipped: 0, conflicts: [] };
  const existing: { slot_id: string | null; date: string }[] = [];
  for (const ids of chunk(slots.map((s) => s.id))) {
    existing.push(...must(await db.from("clinic_sessions").select("slot_id, date").in("slot_id", ids).gte("date", body.from).lte("date", body.to), [] as { slot_id: string | null; date: string }[]));
  }
  const { sessions, skipped } = expandTimetable(slots, body.from, body.to, existing);
  // Sessions already on the calendar in the range, to name any clashes.
  const onCalendar = must(await db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).gte("date", body.from).lte("date", body.to), [] as SessionRow[]);
  return { created: sessions.length, skipped, conflicts: timetableConflicts(sessions, onCalendar) };
}

/* ---------------------------------------------------------- sessions */

export async function listSessions(db: Db, cohort: string | null | undefined, from: string | null, to: string | null, now: number): Promise<{ sessions: ClinicSession[]; notes: { date: string; note: string }[] }> {
  const cohortId = await requireCohort(db, cohort);
  const f = from && isDate(from) ? from : mondayOf(todayOf(now));
  const t = to && isDate(to) ? to : addDays(f, 6);
  if (t < f || daysBetween(f, t) > 400) throw new ApiFail("bad_request", "Pick a shorter date range.");
  const rows = must(await db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).gte("date", f).lte("date", t).order("date").order("start_time"), [] as SessionRow[]);
  const notes = must(await db.from("clinic_day_notes").select("date, note").eq("cohort_id", cohortId).gte("date", f).lte("date", t).order("date"), [] as { date: string; note: string }[]);
  return { sessions: bySchedule(rows.map(toSession)), notes: notes.map((n) => ({ date: n.date, note: n.note })) };
}

async function studentsOfCohorts(db: Db, cohortIds: readonly string[]): Promise<Person[]> {
  const seen = new Map<string, Person>();
  for (const c of cohortIds) for (const p of await cohortStudents(db, c)) {
    // In two of them: the earlier picked first day counts, and none picked means every day does.
    const had = seen.get(p.userId);
    if (!had || (had.firstDay ?? "") > (p.firstDay ?? "")) seen.set(p.userId, p);
  }
  return [...seen.values()];
}

/** Notices for a changed session: classes to everyone who has joined by that day, OPD to the students assigned that day. */
async function notifySession(db: Db, s: SessionRow, title: string, text: string, actor: string, /** Everybody of that day and of the weeks after it. */ onward = false): Promise<number> {
  const batch = batchOfKind(s.kind);
  let ids: string[];
  if (batch) {
    const rows = must(await db.from("clinic_opd_assignments").select("user_id, cohort_id")[onward ? "gte" : "eq"]("date", s.date).eq("batch", batch).eq("state", "published"), [] as { user_id: string; cohort_id: string }[]);
    ids = [...new Set(rows.filter((r) => s.cohort_ids.includes(r.cohort_id)).map((r) => r.user_id))];
  } else {
    ids = (await studentsOfCohorts(db, s.cohort_ids)).filter((p) => onward || countsFrom(p.firstDay, s.date)).map((p) => p.userId);
  }
  return notifyClinic({ userIds: ids, title, text, sentBy: actor });
}

const when = (s: { date: string; start_time: string; end_time: string }) => `${fmtDay(s.date)}, ${rangeWords(s.start_time, s.end_time)}`;

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** Sessions that are on, of any of these cohorts, on one of these days, at a time that overlaps start to end. */
async function overlapsFor(db: Db, cohortIds: readonly string[], dates: readonly string[], start: string, end: string): Promise<SessionRow[]> {
  if (!dates.length) return [];
  const want = new Set(dates);
  const found = new Map<string, SessionRow>();
  for (const c of new Set(cohortIds)) {
    const rows = must(await db.from("clinic_sessions").select("*").contains("cohort_ids", [c]).gte("date", dates[0]!).lte("date", dates[dates.length - 1]!), [] as SessionRow[]);
    for (const r of rows) if (r.status === "scheduled" && want.has(r.date) && hhmm(r.start_time) < end && start < hhmm(r.end_time)) found.set(r.id, r);
  }
  return [...found.values()].sort((a, b) => (a.date + a.start_time).localeCompare(b.date + b.start_time));
}

/** "DAY 1, 9 to 11 am, is already on this day. Add anyway?" */
export function overlapMessage(rows: readonly Pick<SessionRow, "title" | "date" | "start_time" | "end_time">[], repeating: boolean): string {
  const shown = rows.slice(0, 3).map((r) => `${r.title}, ${repeating ? `${fmtDay(r.date)}, ` : ""}${rangeWords(r.start_time, r.end_time)},`);
  const more = rows.length > 3 ? " and others" : "";
  const list = shown.length > 1 ? `${shown.slice(0, -1).join(" ")} and ${shown[shown.length - 1]}` : shown[0];
  return `${list}${more} ${shown.length > 1 || more ? "are" : "is"} already on ${repeating ? "one of these days" : "this day"}. Add anyway?`;
}

/**
 * A new session. Without `repeatUntil`: ONE session on `date` (the default).
 * With it: "Repeat every week", a weekly slot on the date's weekday from
 * `date` until `repeatUntil`, and its sessions. Answers the first session.
 */
export async function createSession(db: Db, body: ClinicSessionBody, actor: string, now: number): Promise<ClinicSessionSaved> {
  if (hhmm(body.end) <= hhmm(body.start)) throw new ApiFail("bad_request", "End must be after start.", { fields: ["end"] });
  if (body.repeatUntil !== undefined) {
    if (body.repeatUntil < body.date) throw new ApiFail("bad_request", "The last day is before the first day.", { fields: ["repeatUntil"] });
    if (daysBetween(body.date, body.repeatUntil) > 366) throw new ApiFail("bad_request", "Repeat for at most a year at a time.", { fields: ["repeatUntil"] });
  }
  await checkCohorts(db, body.cohortIds);
  const dates = body.repeatUntil !== undefined ? dateRange(body.date, body.repeatUntil).filter((d) => weekday(d) === weekday(body.date)) : [body.date];
  if (body.checkOverlap) {
    const clash = await overlapsFor(db, body.cohortIds, dates, hhmm(body.start), hhmm(body.end));
    if (clash.length) throw new ApiFail("conflict", overlapMessage(clash, dates.length > 1), { reason: "overlap" });
  }
  if (body.repeatUntil !== undefined) return createRepeating(db, body, body.repeatUntil, actor, now);
  const row = must(
    await db
      .from("clinic_sessions")
      .insert({
        id: crypto.randomUUID(),
        cohort_ids: [...new Set(body.cohortIds)],
        slot_id: null,
        date: body.date,
        start_time: hhmm(body.start),
        end_time: hhmm(body.end),
        kind: body.kind,
        title: body.title.trim(),
        place: body.place?.trim() || null,
        online_link: body.onlineLink?.trim() || null,
        compulsory: body.compulsory ?? !batchOfKind(body.kind),
        status: "scheduled",
        origin: "one_off",
        note: body.note?.trim() || null,
        moved_from: null,
        created_by: actor,
      })
      .select("*")
      .single(),
    null as SessionRow | null,
  )!;
  const told = body.notify !== false && row.date >= todayOf(now) ? await notifySession(db, row, `New session: ${row.title}`, `${row.title} added on ${when(row)}${row.place ? `, ${row.place}` : ""}.`, actor) : 0;
  return { ...(await setSort(db, toSession(row), body.sort)), told };
}

/** Discussion, Class or Role play, on the session and on the weekly slot that made it. Before the database step it is left out, and nothing fails. */
async function setSort(db: Db, s: ClinicSession, sort: ClinicSessionBody["sort"], wholeSlot = false): Promise<ClinicSession> {
  if (!sort || batchOfKind(s.kind)) return s;
  const r = (await db.from("clinic_sessions").update({ sort }).eq("id", s.id)) as { error: unknown };
  if (r.error) return s;
  if (wholeSlot && s.slotId) {
    await db.from("clinic_timetable_slots").update({ sort }).eq("id", s.slotId);
    await db.from("clinic_sessions").update({ sort }).eq("slot_id", s.slotId);
  }
  return { ...s, sort };
}

async function createRepeating(db: Db, body: ClinicSessionBody, until: string, actor: string, now: number): Promise<ClinicSessionSaved> {
  const slot = must(
    await db
      .from("clinic_timetable_slots")
      .insert({
        id: crypto.randomUUID(),
        cohort_ids: [...new Set(body.cohortIds)],
        weekday: weekday(body.date),
        start_time: hhmm(body.start),
        end_time: hhmm(body.end),
        kind: body.kind,
        title: body.title.trim(),
        place: body.place?.trim() || null,
        online_link: body.onlineLink?.trim() || null,
        compulsory: body.compulsory ?? !batchOfKind(body.kind),
        valid_from: body.date,
        valid_to: until,
        active: true,
        created_by: actor,
      })
      .select("*")
      .single(),
    null as SlotRow | null,
  )!;
  const { sessions } = expandTimetable([slot], body.date, until, []);
  const note = body.note?.trim() || null;
  for (const part of chunk(sessions, 500)) must(await db.from("clinic_sessions").insert(part.map((s) => ({ id: crypto.randomUUID(), ...s, note, created_by: actor }))), null);
  const first = must(await db.from("clinic_sessions").select("*").eq("slot_id", slot.id).order("date").limit(1), [] as SessionRow[])[0];
  if (!first) throw new ApiFail("server_error");
  let told = 0;
  if (body.notify !== false && until >= todayOf(now)) {
    const from = first.date < todayOf(now) ? todayOf(now) : first.date;
    told = await notifySession(db, first, `New weekly session: ${first.title}`, `${first.title} every ${WEEKDAYS[slot.weekday]}, ${rangeWords(first.start_time, first.end_time)}, from ${fmtDay(from)} until ${fmtDay(until)}${first.place ? `, ${first.place}` : ""}.`, actor);
  }
  return { ...(await setSort(db, toSession(first), body.sort, true)), told };
}

/** The slot could make a session on this date again: on, inside its dates, that weekday, and the date not skipped. */
export function slotRemakes(slot: SlotRow | null, date: string): boolean {
  if (!slot || !slot.active || slot.weekday !== weekday(date)) return false;
  if (slot.valid_from && date < slot.valid_from) return false;
  if (slot.valid_to && date > slot.valid_to) return false;
  return !(slot.skip_dates ?? []).includes(date);
}

/**
 * Students can mark this session right now: inside its window (30 minutes
 * before the start to an hour after the end, India time), or tracking was
 * started early and the window has not closed yet. Never deleted then. Once
 * the window has closed, a tracked session nobody marked can go like any other.
 */
export function inMarkWindow(row: SessionRow, now: number): boolean {
  const t = sessionTimes(toSession(row));
  if (now > t.closesAt) return false;
  return now >= t.opensAt || Boolean(trackingOf(row).startedAt);
}

/** Someone has an attendance mark on this session, or a leave request for it that still counts (read fresh). */
async function marksOn(db: Db, id: string): Promise<boolean> {
  const att = must(await db.from("clinic_attendance").select("session_id").eq("session_id", id).limit(1), [] as { session_id: string }[]);
  if (att.length) return true;
  const leaves = must(await db.from("clinic_leave_requests").select("session_ids, status").contains("session_ids", [id]), [] as Pick<LeaveRow, "session_ids" | "status">[]);
  return hasMarks([], leaves, id);
}

/**
 * Deletes ONE session, by id, only if nobody has a mark on it at this moment.
 * After the database step the database itself refuses to delete a session
 * that has marks (23503): that counts as marked too. Answers whether it went.
 */
async function deleteIfUnmarked(db: Db, id: string): Promise<boolean> {
  if (await marksOn(db, id)) return false;
  const r = await db.from("clinic_sessions").delete().eq("id", id);
  if (r.error?.code === "23503") return false;
  must(r, null);
  return true;
}

/** The database step for removed days is in (the slot row has skip_dates). */
const hasSkipDates = (slot: SlotRow) => Array.isArray(slot.skip_dates);

/** Adds days the slot must never make again. False before the database step. */
async function addSkipDates(db: Db, slot: SlotRow, dates: readonly string[], now: number): Promise<boolean> {
  if (!hasSkipDates(slot)) return false;
  if (!dates.length) return true;
  const next = [...new Set([...(slot.skip_dates ?? []), ...dates])].sort();
  const r = await db.from("clinic_timetable_slots").update({ skip_dates: next, updated_at: new Date(now).toISOString() }).eq("id", slot.id);
  if (r.error) {
    if (/skip_dates/.test(r.error.message ?? "") || r.error.code === "42703" || r.error.code === "PGRST204") return false;
    must(r, null);
  }
  slot.skip_dates = next;
  return true;
}

/** Why a removed session must stay as Cancelled instead of going: students can mark it now ("open"), or its weekly slot would make it again (before the database step). */
export function removeKeeps(row: SessionRow, slot: SlotRow | null, now: number): "open" | "repeats" | null {
  if (inMarkWindow(row, now)) return "open";
  if (slotRemakes(slot, row.date) && slot && !hasSkipDates(slot)) return "repeats";
  return null;
}

/** The students given to this OPD (their live day is on it). None for a class. */
async function studentsOnOpd(db: Db, row: SessionRow): Promise<string[]> {
  const batch = batchOfKind(row.kind);
  if (!batch) return [];
  const rows = must(await db.from("clinic_opd_assignments").select("user_id").in("cohort_id", row.cohort_ids).eq("date", row.date).eq("batch", batch).eq("state", "published"), [] as { user_id: string }[]);
  return [...new Set(rows.map((r) => r.user_id))];
}

/**
 * An OPD that students are given to never changes its date or its time of day (morning, evening): their
 * OPD days would stay behind on a day with no session. Called before anything is written.
 */
async function refuseOpdMove(db: Db, moves: readonly { row: SessionRow; date: string; kind: SessionRow["kind"] }[]): Promise<void> {
  const leaving = moves.filter((m) => batchOfKind(m.row.kind) && (m.date !== m.row.date || batchOfKind(m.kind) !== batchOfKind(m.row.kind)));
  const users = new Set<string>();
  for (const part of chunk(leaving, SERIES_AT_ONCE)) for (const ids of await Promise.all(part.map((m) => studentsOnOpd(db, m.row)))) for (const u of ids) users.add(u);
  if (!users.size) return;
  const who = users.size === 1 ? "1 student has an OPD day" : `${users.size} students have an OPD day`;
  throw new ApiFail("conflict", `${who} on ${leaving.length === 1 ? "this session" : "these sessions"}, so nothing was moved. Move the students in the OPD schedule first, then change the session.`, { reason: "opd_students" });
}

/**
 * "Remove this session": a mistaken session nobody has a mark on goes for
 * good (students stop seeing it; nobody can be marked absent for it), and its
 * weekly slot never makes that day again. Kept as Cancelled instead when it is
 * open for scans now, when it is an OPD students are given to, or when its slot would make it again and the database step for
 * removed days is not in yet. With a mark or a leave request: refused (cancel
 * it instead). Students are told only when it was still to come and on.
 */
export async function removeSession(db: Db, id: string, actor: string, now: number): Promise<ClinicRemoveSessionResult> {
  const row = await sandboxRow(must(await db.from("clinic_sessions").select("*").eq("id", id).maybeSingle(), null as SessionRow | null));
  if (!row) throw new ApiFail("not_found");
  const refused = () => new ApiFail("conflict", "Someone already has a mark or a leave request on this session, so it cannot be removed. Cancel it instead.", { reason: "has_marks" });
  if (await marksOn(db, id)) throw refused();
  const slot = row.slot_id ? must(await db.from("clinic_timetable_slots").select("*").eq("id", row.slot_id).maybeSingle(), null as SlotRow | null) : null;
  let keep = removeKeeps(row, slot, now);
  // The day is skipped BEFORE the session goes, so "Make sessions" can never make it again in between.
  // Recorded whenever the step is in, even if the slot would not make that day now (its dates may be stretched later).
  if (!keep && slot && !(await addSkipDates(db, slot, [row.date], now)) && slotRemakes(slot, row.date)) keep = "repeats";
  const upcoming = row.status === "scheduled" && instant(row.date, row.end_time) > now;
  // An OPD students are given to is cancelled, never deleted: they stay listed until they have another day (./needs-day.ts).
  if (keep || (await studentsOnOpd(db, row)).length) {
    if (row.status !== "cancelled") must(await db.from("clinic_sessions").update({ status: "cancelled", updated_at: new Date(now).toISOString() }).eq("id", id), null);
    const notified = upcoming ? await notifySession(db, row, `Cancelled: ${row.title}`, `${row.title} on ${when(row)} is cancelled.`, actor) : 0;
    return { removed: false, cancelled: true, ...(keep ? { keptBecause: keep } : {}), notified };
  }
  if (!(await deleteIfUnmarked(db, id))) throw refused();
  const notified = upcoming ? await notifySession(db, row, `Cancelled: ${row.title}`, `${row.title} on ${when(row)} is cancelled.`, actor) : 0;
  return { removed: true, cancelled: false, notified };
}

/**
 * "Stop repeating": the weekly slot ends, and its sessions still to come that
 * nobody has a mark or leave request on are removed, one at a time, each
 * checked again just before it goes. An OPD students are given to is cancelled,
 * never deleted, as Remove does. Past sessions, any with marks, and any open for
 * scans now stay. Every student of a cancelled day is told, once, with their own
 * days. `dryRun` only counts.
 */
export async function stopRepeating(db: Db, slotId: string, body: { dryRun?: boolean }, actor: string, now: number): Promise<ClinicStopRepeatResult> {
  const slot = await sandboxRow(must(await db.from("clinic_timetable_slots").select("*").eq("id", slotId).maybeSingle(), null as SlotRow | null));
  if (!slot) throw new ApiFail("not_found");
  const today = todayOf(now);
  const rows = must(await db.from("clinic_sessions").select("*").eq("slot_id", slotId).gte("date", today).order("date"), [] as SessionRow[]);
  const coming = rows.filter((r) => instant(r.date, r.end_time) > now);
  const go: SessionRow[] = [];
  const off: SessionRow[] = []; // OPD with students: kept as Cancelled
  for (const r of coming) if (!inMarkWindow(r, now) && !(await marksOn(db, r.id))) ((await studentsOnOpd(db, r)).length ? off : go).push(r);
  const lastPast = must(await db.from("clinic_sessions").select("date").eq("slot_id", slotId).lt("date", today).order("date", { ascending: false }).limit(1), [] as { date: string }[])[0]?.date ?? null;
  const ends = (gone: ReadonlySet<string>) => {
    const stays = rows.filter((r) => !gone.has(r.id)); // today's finished ones count as kept too
    return stays.length ? stays[stays.length - 1]!.date : lastPast;
  };
  if (body.dryRun) return { dryRun: true, removed: go.length, cancelled: off.length, kept: coming.length - go.length - off.length, endsOn: ends(new Set([...go, ...off].map((r) => r.id))) };
  const stamp = new Date(now).toISOString();
  const gone = new Set<string>(); // deleted or cancelled: no longer on
  const removed: SessionRow[] = [];
  const cancelled: SessionRow[] = [];
  const lost = new Map<string, string[]>(); // the days each student loses now
  for (const r of [...go, ...off]) {
    const users = await studentsOnOpd(db, r);
    if (!users.length) {
      if (!(await deleteIfUnmarked(db, r.id))) continue;
      removed.push(r);
    } else {
      if (await marksOn(db, r.id)) continue;
      if (r.status !== "cancelled") {
        must(await db.from("clinic_sessions").update({ status: "cancelled", updated_at: stamp }).eq("id", r.id), null);
        for (const u of users) lost.set(u, [...(lost.get(u) ?? []), r.date]);
      }
      cancelled.push(r);
    }
    gone.add(r.id);
  }
  const ended = [...removed, ...cancelled].map((r) => r.date).sort();
  // The slot ends the day before its first removed or cancelled session (so no such day is ever made again),
  // else on its last session still there, else yesterday; never before it starts.
  const last = ends(gone);
  const end = ended.length ? addDays(ended[0]!, -1) : last && last >= today ? last : addDays(today, -1);
  await addSkipDates(db, slot, ended, now);
  if (slot.valid_from && end < slot.valid_from) must(await db.from("clinic_timetable_slots").update({ active: false, updated_at: stamp }).eq("id", slotId), null);
  else must(await db.from("clinic_timetable_slots").update({ valid_to: slot.valid_to && slot.valid_to < end ? slot.valid_to : end, updated_at: stamp }).eq("id", slotId), null);
  let told = 0;
  // An OPD that was deleted had no students, so only the cancelled ones have someone to tell.
  const shown = removed.filter((r) => r.status === "scheduled" && !batchOfKind(r.kind)).sort((a, b) => a.date.localeCompare(b.date));
  if (shown.length) told += await notifySession(db, shown[0]!, `Cancelled: ${slot.title}`, `${slot.title} no longer repeats every ${WEEKDAYS[slot.weekday]}. It is cancelled from ${fmtDay(shown[0]!.date)}.`, actor, true);
  // Students with the same days share one send.
  const sameDays = new Map<string, string[]>();
  for (const [u, days] of lost) sameDays.set([...days].sort().join("|"), [...(sameDays.get([...days].sort().join("|")) ?? []), u]);
  for (const [key, userIds] of sameDays) {
    const days = key.split("|");
    const list = days.slice(0, 10).map(fmtDay).join("; ");
    const more = days.length > 10 ? `; and ${days.length - 10} more` : "";
    told += await notifyClinic({ userIds, title: `Cancelled: ${slot.title}`, text: `${slot.title} no longer repeats every ${WEEKDAYS[slot.weekday]}. Your OPD is cancelled on: ${list}${more}.`, sentBy: actor });
  }
  return { dryRun: false, removed: removed.length, cancelled: cancelled.length, kept: coming.length - gone.size, endsOn: ends(gone), told };
}

export async function patchSession(db: Db, id: string, patch: ClinicSessionPatch, actor: string, now: number, /** Counts who was told. */ count: { told: number } = { told: 0 }): Promise<ClinicSessionSaved> {
  const tell = async (...a: Parameters<typeof notifySession>) => {
    count.told += await notifySession(...a);
  };
  const found = await sandboxRow(must(await db.from("clinic_sessions").select("*").eq("id", id).maybeSingle(), null as SessionRow | null));
  if (!found) throw new ApiFail("not_found");
  const old = { ...found };
  const next: Partial<SessionRow> & { updated_at: string } = { updated_at: new Date(now).toISOString() };
  if (patch.cohortIds !== undefined) {
    await checkCohorts(db, patch.cohortIds);
    next.cohort_ids = [...new Set(patch.cohortIds)];
  }
  if (patch.date !== undefined) next.date = patch.date;
  if (patch.start !== undefined) next.start_time = hhmm(patch.start);
  if (patch.end !== undefined) next.end_time = hhmm(patch.end);
  if (patch.kind !== undefined) next.kind = patch.kind;
  if (patch.title !== undefined) next.title = patch.title.trim();
  if (patch.place !== undefined) next.place = patch.place?.trim() || null;
  if (patch.onlineLink !== undefined) next.online_link = patch.onlineLink?.trim() || null;
  if (patch.compulsory !== undefined) next.compulsory = patch.compulsory;
  if (patch.note !== undefined) next.note = patch.note?.trim() || null;
  if (patch.status !== undefined) next.status = patch.status;
  const merged = { ...old, ...next } as SessionRow;
  if (hhmm(merged.end_time) <= hhmm(merged.start_time)) throw new ApiFail("bad_request", "End must be after start.", { fields: ["end"] });
  await refuseOpdMove(db, [{ row: old, date: merged.date, kind: merged.kind }]);
  // A weekly session moved to another day leaves its old day empty: the slot must never make that day again.
  if (merged.date !== old.date && old.slot_id) {
    const slot = must(await db.from("clinic_timetable_slots").select("*").eq("id", old.slot_id).maybeSingle(), null as SlotRow | null);
    if (slot && !(await addSkipDates(db, slot, [old.date], now)) && slotRemakes(slot, old.date)) {
      throw new ApiFail("conflict", "This session repeats every week, so moving it to another day would make the old day again. Cancel this day and add a one day session on the new day instead.", { reason: "repeats" });
    }
  }
  const moved = merged.date !== old.date || hhmm(merged.start_time) !== hhmm(old.start_time) || hhmm(merged.end_time) !== hhmm(old.end_time);
  if (moved) next.moved_from = `${old.date} ${hhmm(old.start_time)}`;
  const rows = must(await db.from("clinic_sessions").update(next).eq("id", id).select("*"), [] as SessionRow[]);
  const row = rows[0] ?? merged;
  const upcoming = Math.max(instant(old.date, old.end_time), instant(row.date, row.end_time)) > now;
  const oldCohorts = old.cohort_ids ?? [];
  const newCohorts = row.cohort_ids ?? oldCohorts;
  const dropped = oldCohorts.filter((c) => !newCohorts.includes(c));
  const added = newCohorts.filter((c) => !oldCohorts.includes(c));
  if (patch.notify !== false && upcoming) {
    // Cohorts taken off a session that was on: their students hear it is cancelled for them.
    if (dropped.length && old.status === "scheduled") await tell(db, { ...old, cohort_ids: dropped }, `Cancelled: ${old.title}`, patch.weekly ? `${old.title} is not for you any more from ${fmtDay(old.date)}. Every ${WEEKDAYS[weekday(old.date)]} after that is cancelled for you too.` : `${old.title} on ${when(old)} is cancelled.`, actor, patch.weekly === true);
    const kept = { ...row, cohort_ids: newCohorts.filter((c) => !added.includes(c)) };
    if (patch.weekly && row.status === "scheduled") {
      // One notice for the whole series, never one for each week.
      if (moved || changedForStudents(old, row)) await tell(db, kept, `Changed: ${row.title}`, weeklyLine(row), actor, true);
    } else if (old.status !== "cancelled" && row.status === "cancelled") await tell(db, { ...old, cohort_ids: kept.cohort_ids }, `Cancelled: ${old.title}`, `${old.title} on ${when(old)} is cancelled.`, actor);
    else if (old.status === "cancelled" && row.status === "scheduled") await tell(db, kept, `Back on: ${row.title}`, `${row.title} on ${when(row)} is on again.`, actor);
    else if (moved && row.status === "scheduled") await tell(db, kept, `Moved: ${row.title}`, `${row.title} moved from ${when(old)} to ${when(row)}.`, actor);
    else if (row.status === "scheduled" && changedForStudents(old, row)) await tell(db, kept, `Changed: ${row.title}`, changeLine(old, row), actor);
    // Cohorts newly on it hear about it as a new session.
    if (added.length && row.status === "scheduled") await tell(db, { ...row, cohort_ids: added }, `New session: ${row.title}`, patch.weekly ? weeklyLine(row) : `${row.title} added on ${when(row)}${row.place ? `, ${row.place}` : ""}.`, actor, patch.weekly === true);
  }
  const touched = old.status !== row.status || moved || dropped.length > 0 || added.length > 0 || old.kind !== row.kind;
  if ((batchOfKind(row.kind) || batchOfKind(old.kind)) && touched) for (const c of new Set([...oldCohorts, ...newCohorts])) await markOpdDirty(db, c, "cancelled", now);
  return { ...(await setSort(db, toSession(row), patch.sort)), told: count.told };
}

/** "Case formulation is every Tuesday from now on, 5 to 7 pm, Room 2. It starts on Tue 5 Jan." */
export function weeklyLine(s: Pick<SessionRow, "title" | "date" | "start_time" | "end_time" | "place" | "online_link">): string {
  const where = s.place ?? (s.online_link ? "online" : null);
  return `${s.title} is every ${WEEKDAYS[weekday(s.date)]} from now on, ${rangeWords(s.start_time, s.end_time)}${where ? `, ${where}` : ""}. It starts on ${fmtDay(s.date)}.`;
}

/** Sessions of one series changed at the same time. */
const SERIES_AT_ONCE = 6;

/**
 * "This and all coming ones": the weekly plan and every session of it that is still to come. One that is over or
 * cancelled is never changed: opened from there, the next one that comes starts it (`from`).
 *
 * That first one is changed last and carries the one notice. So a fault in the middle has told nobody, and a second
 * try finds it as it was, finishes the later weeks and tells students once. A session that was moved to another
 * weekday by itself keeps its day.
 */
export async function changeSeries(db: Db, id: string, patch: ClinicSessionPatch, actor: string, now: number): Promise<ClinicSeriesResult> {
  const found = await sandboxRow(must(await db.from("clinic_sessions").select("*").eq("id", id).maybeSingle(), null as SessionRow | null));
  if (!found) throw new ApiFail("not_found");
  const was = { ...found };
  const slot = was.slot_id ? await sandboxRow(must(await db.from("clinic_timetable_slots").select("*").eq("id", was.slot_id).maybeSingle(), null as SlotRow | null)) : null;
  if (!slot) throw new ApiFail("conflict", "The weekly plan of this session is gone. Change only this day.");
  const { date, status: _status, note: _note, notify, weekly: _weekly, ...change } = patch;
  const to = date ?? was.date;
  const all = must(await db.from("clinic_sessions").select("*").eq("slot_id", slot.id).gte("date", was.date < todayOf(now) ? todayOf(now) : was.date).order("date"), [] as SessionRow[]);
  const live = all
    .filter((r) => r.status === "scheduled" && instant(r.date, r.end_time) > now)
    .map((r) => ({ ...r }));
  const anchor = live.find((r) => r.id === id) ?? live[0];
  if (!anchor) throw new ApiFail("conflict", "None of these is still to come, so there is nothing to change.");
  const start = hhmm(change.start ?? anchor.start_time);
  const end = hhmm(change.end ?? anchor.end_time);
  if (end <= start) throw new ApiFail("bad_request", "End must be after start.", { fields: ["end"] });
  if (change.cohortIds) await checkCohorts(db, change.cohortIds);

  const by = daysBetween(was.date, to) % 7;
  const shifts = (r: SessionRow) => by !== 0 && weekday(r.date) === weekday(was.date);
  const first = anchor.id === id ? to : shifts(anchor) ? addDays(anchor.date, by) : anchor.date;
  const later = live.filter((r) => r.id !== anchor.id);
  if (first < todayOf(now)) throw new ApiFail("bad_request", "That day is over. Pick a day that is still to come.", { fields: ["date"] });
  if (later.some((r) => (shifts(r) ? addDays(r.date, by) : r.date) === first)) throw new ApiFail("conflict", "Another one of these is on that day already. Pick another day, or change only this one.", { reason: "overlap_series" });
  // Every week is checked before the first write, so a refusal leaves the whole series as it was.
  await refuseOpdMove(db, live.map((r) => ({ row: r, date: r.id === anchor.id ? first : shifts(r) ? addDays(r.date, by) : r.date, kind: change.kind ?? r.kind })));

  const text = (v: string | null | undefined, old: string | null) => (v === undefined ? old : v?.trim() || null);
  must(
    await db
      .from("clinic_timetable_slots")
      .update({
        cohort_ids: change.cohortIds ? [...new Set(change.cohortIds)] : slot.cohort_ids,
        // Only when the day itself changed: a session moved by itself earlier must not pull the whole plan with it.
        weekday: date && date !== was.date ? weekday(to) : slot.weekday,
        start_time: change.start ? start : slot.start_time,
        end_time: change.end ? end : slot.end_time,
        kind: change.kind ?? slot.kind,
        title: change.title?.trim() ?? slot.title,
        place: text(change.place, slot.place),
        online_link: text(change.onlineLink, slot.online_link),
        compulsory: change.compulsory ?? slot.compulsory,
        updated_at: new Date(now).toISOString(),
      })
      .eq("id", slot.id),
    null,
  );
  // Quiet before its own database step, like setSort.
  if (change.sort) await db.from("clinic_timetable_slots").update({ sort: change.sort }).eq("id", slot.id);
  // A week he cancelled stays cancelled: the plan must not make it again on its new day.
  if (by) await addSkipDates(db, slot, all.filter((r) => r.status === "cancelled" && shifts(r)).map((r) => addDays(r.date, by)), now);
  for (const part of chunk(later, SERIES_AT_ONCE)) await Promise.all(part.map((r) => patchSession(db, r.id, { ...change, ...(shifts(r) ? { date: addDays(r.date, by) } : {}), notify: false }, actor, now)));
  const count = { told: 0 };
  const session = await patchSession(db, anchor.id, { ...change, ...(first !== anchor.date ? { date: first } : {}), notify: notify !== false, weekly: true }, actor, now, count);
  return { session, from: session.date, changed: later.length + 1, told: count.told };
}

/** The name, the place or the online link changed: what students would turn up to is different. */
export function changedForStudents(a: Pick<SessionRow, "title" | "place" | "online_link">, b: Pick<SessionRow, "title" | "place" | "online_link">): boolean {
  return a.title !== b.title || (a.place ?? null) !== (b.place ?? null) || (a.online_link ?? null) !== (b.online_link ?? null);
}

/** "Case formulation on Tue 17 Nov, 10 am to 1 pm: now in Room 2, new online link." */
export function changeLine(a: Pick<SessionRow, "title" | "place" | "online_link">, b: SessionRow): string {
  const parts: string[] = [];
  if (a.title !== b.title) parts.push(`now called ${b.title}`);
  if ((a.place ?? null) !== (b.place ?? null)) parts.push(b.place ? `now in ${b.place}` : "no place set");
  if ((a.online_link ?? null) !== (b.online_link ?? null)) parts.push(b.online_link ? "new online link" : "no online link");
  return `${a.title} on ${when(b)}: ${parts.join(", ")}.`;
}

export async function setDayNote(db: Db, body: { cohortId: string; date: string; note: string }, actor: string, now: number): Promise<{ date: string; note: string | null }> {
  const cohortId = await requireCohort(db, body.cohortId);
  const note = body.note.trim();
  if (!note) {
    must(await db.from("clinic_day_notes").delete().eq("cohort_id", cohortId).eq("date", body.date), null);
    return { date: body.date, note: null };
  }
  must(await db.from("clinic_day_notes").upsert({ cohort_id: cohortId, date: body.date, note, created_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id,date" }), null);
  return { date: body.date, note };
}

/* ------------------------------------------------------------ the code */

/**
 * The QR and 6-character code for now. The Super Admin's first Show code
 * makes the session's secret; a View Admin can show it once it exists.
 */
export async function showSessionCode(db: Db, sessionId: string, actor: string, canWrite: boolean, now: number): Promise<ClinicShowCode> {
  const row = await sandboxRow(must(await db.from("clinic_sessions").select("*").eq("id", sessionId).maybeSingle(), null as SessionRow | null));
  if (!row) throw new ApiFail("not_found");
  const s = toSession(row);
  if (s.status === "cancelled") throw new ApiFail("conflict", "This session was cancelled.");
  if (isOpdKind(row.kind)) throw new ApiFail("conflict", "OPD has no code. The admin marks who came.");
  const tracking = trackingOf(row);
  const gate = scanGate(s, tracking, now).state;
  if (tracking.ready && gate === "not_started") throw new ApiFail("conflict", PRESS_START_MESSAGE, { reason: "not_started" });
  if (gate === "ended") throw new ApiFail("conflict", ENDED_CODE_MESSAGE, { reason: "ended" });
  if (!isOpen(s, now, tracking)) throw new ApiFail("conflict", tracking.ready ? "Marking for this session has closed." : `The code opens 30 minutes before the session and closes an hour after it ends.`);
  let secret = must(await db.from("clinic_session_secrets").select("*").eq("session_id", sessionId).maybeSingle(), null as SecretRow | null);
  if (!secret) {
    if (!canWrite) throw new ApiFail("forbidden", "The owner opens the code first.");
    const r = await db.from("clinic_session_secrets").insert({ session_id: sessionId, secret: newSecret(), opened_by: actor });
    if (r.error && r.error.code !== "23505") must(r, null);
    secret = must(await db.from("clinic_session_secrets").select("*").eq("session_id", sessionId).maybeSingle(), null as SecretRow | null);
    if (!secret) throw new ApiFail("server_error");
  }
  return { sessionId, ...codeNow(secret.secret, sessionId, now) };
}

/* -------------------------------------------------------- attendance */

export function liveRows(b: Bundle, row: SessionRow, people: readonly Person[], now: number): { rows: ClinicAttendanceRow[]; counts: ClinicLiveAttendance["counts"] } {
  const s = toSession(row);
  const batch = s.batch;
  const assigned = new Set(b.assignments.filter((a) => batch && a.date === s.date && a.batch === batch).map((a) => a.user_id));
  const attBy = new Map(b.att.filter((a) => a.session_id === s.id).map((a) => [a.user_id, a]));
  const early = new Map<string, string>();
  const onLeave = new Set<string>();
  for (const l of b.leaves) {
    if (!l.session_ids.includes(s.id)) continue;
    if (approvedLeaveMap([l]).has(s.id)) onLeave.add(l.user_id);
    const at = earlyLeaveMap([l]).get(s.id);
    if (at) early.set(l.user_id, at);
  }
  // Assigned OPD students inside approved days off are on leave too (unless they came): the same rule as their own page.
  if (batch) for (const u of assigned) if (!attBy.get(u)?.in_at && daysOffCovers(b.daysOff, u, s.date)) onLeave.add(u);
  // Online present still waiting for this class to end (a scan in person wins).
  const held = new Set((b.online ?? []).filter((m) => m.session_id === s.id && !m.applied_at).map((m) => m.user_id));
  const rows: ClinicAttendanceRow[] = [];
  const counts = { expected: 0, in: 0, out: 0, late: 0, onLeave: 0, missing: 0 };
  const today = todayOf(now);
  for (const p of people) {
    const kept = attBy.get(p.userId) ?? null;
    // A Leave the student can still take back is not shown yet.
    const att = kept && forAdmin(kept, now, trackingOf(row).endedAt ?? null);
    // Someone who joins later is not expected yet and not on this list.
    if (!att && !countsFrom(p.firstDay, s.date)) continue;
    const required = batch ? assigned.has(p.userId) : s.compulsory;
    if (!required && !att && !onLeave.has(p.userId) && batch) continue; // OPD: only the assigned and anyone who came
    const saidAbsent = Boolean(batch) && b.logs.some((l) => l.user_id === p.userId && l.absent && l.date === s.date);
    const st = myStatus({ session: s, now, required, att, onLeave: onLeave.has(p.userId), waitsForMark: Boolean(batch) && required && !att && !saidAbsent, markedAbsent: Boolean(batch) && required && (att ? !att.in_at : saidAbsent), lateMinutes: b.settings.late_minutes, startedAt: trackingOf(row).startedAt });
    if (required) counts.expected++;
    if (att?.in_at) counts.in++;
    if (att?.out_at) counts.out++;
    if (st.late) counts.late++;
    if (st.status === "on_leave") counts.onLeave++;
    if (required && !att?.in_at && st.status !== "on_leave") counts.missing++;
    rows.push({
      userId: p.userId,
      name: p.name,
      roll: p.roll,
      status: st.status,
      inAt: att?.in_at ?? null,
      outAt: att?.out_at ?? null,
      late: st.late,
      minutes: st.minutes,
      manual: att?.mode !== "online" && (att?.in_method === "manual" || att?.out_method === "manual"),
      ...(!batch && att?.in_at && att.mode !== "online" && (att.in_method === "qr" || att.in_method === "code") ? { how: att.in_method === "qr" ? ("scanned" as const) : ("typed" as const) } : {}),
      note: att?.note ?? null,
      earlyLeaveAt: early.get(p.userId) ?? null,
      mark: markOf({ status: st.status, required, minutes: st.minutes, late: st.late, earlyLeaveAt: early.get(p.userId) ?? null }),
      missedOpd: false,
      ...onTimeOf(att),
      ...(att?.mode === "online" && att.in_at ? { online: true } : {}),
      ...(held.has(p.userId) && !att?.in_at && st.status !== "on_leave" ? { onlineHeld: true } : {}),
      ...(batch && att && !att.in_at ? { markedAbsent: true } : {}),
    });
  }
  const order = (r: ClinicAttendanceRow) => (r.inAt ? 1 : r.status === "on_leave" ? 2 : 0);
  rows.sort((a, b2) => order(a) - order(b2) || (a.name ?? "").localeCompare(b2.name ?? ""));
  return { rows, counts };
}

/** `backs` false: without the Leave presses that were taken back (Today does not show them). */
export async function liveAttendance(db: Db, sessionId: string, now: number, { backs: withBacks = true }: { backs?: boolean } = {}): Promise<ClinicLiveAttendance> {
  const row = await sandboxRow(must(await db.from("clinic_sessions").select("*").eq("id", sessionId).maybeSingle(), null as SessionRow | null));
  if (!row) throw new ApiFail("not_found");
  const cohortId = row.cohort_ids[0]!;
  const b = await loadBundle(db, cohortId, undefined, { now });
  // A session shared by more than one cohort: everyone's rows.
  if (row.cohort_ids.length > 1) {
    for (const c of row.cohort_ids.slice(1)) {
      const o = await loadBundle(db, c, undefined, { now });
      b.assignments.push(...o.assignments);
      b.leaves.push(...o.leaves);
      b.logs.push(...o.logs);
      if (o.online) b.online = [...(b.online ?? []), ...o.online];
    }
  }
  if (!b.sessionById.has(row.id)) b.sessions.push(row);
  b.att = must(await db.from("clinic_attendance").select("*").eq("session_id", sessionId), [] as AttendanceRow[]);
  const people = await studentsOfCohorts(db, row.cohort_ids);
  const { rows, counts } = liveRows(b, row, people, now);
  // OPD: what each student sent for this day, so the admin approves on this one page.
  const batch = batchOfKind(row.kind);
  if (batch) {
    const { sessionVisits } = await import("./visit-cases");
    const visits = await sessionVisits(db, b, row.date, batch, now).catch(() => null);
    for (const r of rows) {
      const v = visits?.get(r.userId);
      if (v) r.visit = v;
    }
  }
  if (!batch && withBacks) {
    const backs = await backsOf(db, sessionId);
    for (const r of rows) if (backs.has(r.userId)) r.backs = backs.get(r.userId);
  }
  // "Counted on time by": the admin's name, not an id.
  const by = await namesOf(db, rows.map((r) => r.onTimeBy).filter((x): x is string => Boolean(x)));
  for (const r of rows) if (r.onTimeBy) r.onTimeBy = by.get(r.onTimeBy)?.name ?? "Admin";
  return { v: 1, session: toSession(row), open: isOpen(toSession(row), now, trackingOf(row)), lateMinutes: b.settings.late_minutes, rows, counts, tracking: trackingWire(row, now, b.settings.late_minutes), endCounts: endCounts(rows) };
}

/**
 * The patch that turns an online row in person: in at `iso` by hand; the planned
 * check-out stays unless it is before the new check-in (then it is cleared).
 */
export function onlineToInPerson(row: Pick<AttendanceRow, "out_at">, iso: string, note: string | null, actor: string, stamp: string) {
  const outBefore = row.out_at !== null && Date.parse(row.out_at) < Date.parse(iso);
  return { mode: "in_person" as const, in_at: iso, in_method: "manual" as const, note, marked_by: actor, updated_at: stamp, ...(outBefore ? { out_at: null, out_method: null } : {}) };
}

export async function manualMark(db: Db, sessionId: string, body: ClinicManualMarkBody, actor: string, now: number): Promise<ClinicLiveAttendance> {
  const row = await sandboxRow(must(await db.from("clinic_sessions").select("*").eq("id", sessionId).maybeSingle(), null as SessionRow | null));
  if (!row) throw new ApiFail("not_found");
  const people = await studentsOfCohorts(db, row.cohort_ids);
  if (!people.some((p) => p.userId === body.userId)) throw new ApiFail("bad_request", "That student is not in this session's cohort.", { fields: ["userId"] });
  const s = toSession(row);
  const t = sessionTimes(s);
  const existing = must(await db.from("clinic_attendance").select("*").eq("session_id", sessionId).eq("user_id", body.userId).maybeSingle(), null as AttendanceRow | null);
  if (body.direction === "clear") {
    // An OPD mark is never lost: its copy is saved first, and nothing is removed when that fails.
    if (existing && isOpdKind(row.kind)) await keepOldMarks(db, [existing], "OPD mark taken back", new Date(now).toISOString());
    if (existing) must(await db.from("clinic_attendance").delete().eq("id", existing.id), null);
    return liveAttendance(db, sessionId, now);
  }
  if (row.date > todayOf(now)) throw new ApiFail("conflict", isOpdKind(row.kind) ? "You can mark this OPD on its day." : "You can mark this class on its day.");
  // OPD attendance is only for students assigned to that day and time of day (cohort membership is not enough).
  if (row.kind === "opd_morning" || row.kind === "opd_evening") {
    const batch = batchOfKind(row.kind);
    const assigned = batch ? must(await db.from("clinic_opd_assignments").select("id").in("cohort_id", row.cohort_ids).eq("user_id", body.userId).eq("date", row.date).eq("batch", batch).eq("state", "published").maybeSingle(), null as { id: string } | null) : null;
    if (!assigned) throw new ApiFail("bad_request", "That student is not assigned to this OPD session. Marking is only for assigned students.", { fields: ["userId"] });
  }
  let at = body.at ? Date.parse(body.at) : body.direction === "in" ? Math.min(Math.max(now, t.startsAt), t.endsAt) : Math.min(Math.max(now, t.startsAt), t.endsAt);
  if (Number.isNaN(at)) throw new ApiFail("bad_request", "That time is not right.", { fields: ["at"] });
  at = Math.round(at / 1000) * 1000;
  const started = trackingOf(row).startedAt;
  if (at < Math.min(t.opensAt, started ? Date.parse(started) : t.opensAt) || at > t.closesAt) throw new ApiFail("bad_request", "Pick a time during the session.", { fields: ["at"] });
  const iso = new Date(at).toISOString();
  const note = body.note?.trim() || existing?.note || null;
  const stamp = new Date(now).toISOString();
  // Online present, then marked IN by hand: they came in person after all. It turns in person at this time,
  // with or without a time picked (an online row's times are only the planned ones).
  if (body.direction === "in" && existing?.mode === "online") {
    must(await db.from("clinic_attendance").update(onlineToInPerson(existing, iso, note, actor, stamp)).eq("id", existing.id), null);
    return { ...(await liveAttendance(db, sessionId, now)), madeMark: false };
  }
  // A mark with no time chosen never replaces a time already there (the student's own scan wins); see hand-mark.ts.
  const plan = body.direction === "in" ? planHandIn(existing, at, Boolean(body.at)) : planHandOut(existing, at, Boolean(body.at));
  if (plan.do === "refuse") throw new ApiFail("bad_request", plan.why === "no_in" ? "Mark them in first." : plan.why === "in_after_out" ? "In must be before out." : "Out must be after in.", plan.why === "no_in" ? undefined : { fields: ["at"] });
  if (body.direction === "in" && !existing?.in_at) await assertPapersFirst(db, row, [body.userId]);
  let made = plan.made;
  if (plan.do === "keep") {
    // The time stays. A typed note is still worth keeping.
    if (existing && body.note?.trim()) must(await db.from("clinic_attendance").update({ note, updated_at: stamp }).eq("id", existing.id), null);
  } else if (body.direction === "in") {
    if (existing) must(await db.from("clinic_attendance").update({ in_at: iso, in_method: "manual", note, marked_by: actor, updated_at: stamp }).eq("id", existing.id), null);
    else {
      const r = (await db.from("clinic_attendance").insert({ session_id: sessionId, user_id: body.userId, in_at: iso, in_method: "manual", note, marked_by: actor, updated_at: stamp })) as { error: { code?: string } | null };
      // The student's own scan landed in the same moment: theirs stays, and this mark made nothing.
      if (r.error?.code === "23505") made = false;
      else must(r as never, null);
    }
  } else {
    must(await db.from("clinic_attendance").update({ out_at: iso, out_method: "manual", note, marked_by: actor, updated_at: stamp }).eq("id", existing!.id), null);
  }
  return { ...(await liveAttendance(db, sessionId, now)), madeMark: made };
}

/* ------------------------------------------------------------- leave */

export async function leaveQueue(db: Db, cohort: string | null | undefined, status: string | null, now: number): Promise<ClinicLeaveQueue & ClinicLeaveQueueDaysOffFields> {
  const cohortId = await requireCohort(db, cohort);
  const b = await loadBundle(db, cohortId);
  const people = await cohortStudents(db, cohortId);
  const want = status === "all" ? null : status && ["pending", "approved", "rejected", "cancelled"].includes(status) ? status : "pending";
  const list = b.leaves.filter((l) => (want ? l.status === want : true));
  // Days off OPD the students asked for (the same place to decide them). Quiet when unreadable.
  const rangeStatus = want === "rejected" ? "declined" : want;
  const ranges = want === "cancelled" ? [] : ((await readRanges(db, cohortId).catch(() => null)) ?? null);
  const studentRanges = (ranges ?? []).filter(shownRange).filter((r) => r.created_by === r.user_id && (rangeStatus ? r.status === rangeStatus : true));
  const names = await namesOf(db, [...list.map((l) => l.user_id), ...studentRanges.map((r) => r.user_id)]);
  const daysOff = studentRanges
    .sort((x, y) => (want === "pending" ? x.created_at.localeCompare(y.created_at) : y.created_at.localeCompare(x.created_at)))
    .map((r) => ({ ...rangeView(r), userId: r.user_id, cohortId: r.cohort_id, name: names.get(r.user_id)?.name ?? null, roll: names.get(r.user_id)?.roll ?? null }));
  const map = new Map(b.sessions.map((s) => [s.id, toSession(s)]));
  const requests = list
    .sort((x, y) => (want === "pending" ? x.created_at.localeCompare(y.created_at) : y.created_at.localeCompare(x.created_at)))
    .map((l) => {
      const bal = balanceOf(b, l.user_id);
      return { ...toLeaveRequest(l, map), name: names.get(l.user_id)?.name ?? null, roll: names.get(l.user_id)?.roll ?? null, balance: bal, overLimitNow: l.status === "pending" ? overLimitOnApprove(bal, l) : l.over_limit };
    });
  return { v: 1, requests, ...(ranges ? { daysOff } : {}) };
}

/**
 * Approve or not approve a leave request. With `change` (round 12) a decision
 * already made can be turned the other way, with a note the student sees and a
 * notice. Older apps never send `change`, so for them a decided request stays
 * "already decided". A request the student cancelled cannot be changed.
 */
export async function decideLeave(db: Db, id: string, body: { decision: "approve" | "reject"; note?: string; change?: boolean }, actor: string, now: number): Promise<ClinicLeaveRequest> {
  return lockedLeave(db, id, () => decideLeaveIn(db, id, body, actor, now));
}

/** The decision and what it does to the OPD days are one step: two admins at the same moment go one after the other. */
async function lockedLeave<T>(db: Db, id: string, work: () => Promise<T>): Promise<T> {
  const row = must(await db.from("clinic_leave_requests").select("cohort_id").eq("id", id).maybeSingle(), null as { cohort_id: string } | null);
  if (!row) return work();
  await assertSandbox([row.cohort_id]);
  return withDaysLock(db, row.cohort_id, work);
}

async function decideLeaveIn(db: Db, id: string, body: { decision: "approve" | "reject"; note?: string; change?: boolean }, actor: string, now: number): Promise<ClinicLeaveRequest> {
  const found = must(await db.from("clinic_leave_requests").select("*").eq("id", id).maybeSingle(), null as LeaveRow | null);
  const row = found ? { ...found } : null;
  if (!row || row.kind === "missed") throw new ApiFail("not_found");
  await assertSandbox([row.cohort_id]);
  const approve = body.decision === "approve";
  const changing = row.status !== "pending";
  if (changing) {
    if (!body.change || (row.status !== "approved" && row.status !== "rejected")) throw new ApiFail("conflict", row.status === "cancelled" ? "The student cancelled this request." : "This request was already decided.");
    if ((row.status === "approved") === approve) throw new ApiFail("conflict", approve ? "This request is already approved." : "This request is already not approved.");
    if (!body.note?.trim()) throw new ApiFail("bad_request", "Write a short note for the student: why it changed.", { fields: ["note"] });
  }
  const b = await loadBundle(db, row.cohort_id, row.user_id);
  if (approve) {
    // Two requests for the same session (a double tap before the fix): only one can be approved.
    const mine = new Set(row.session_ids);
    const covered = b.leaves.some((l) => l.id !== row.id && l.user_id === row.user_id && l.kind === row.kind && l.status === "approved" && l.session_ids.some((x) => mine.has(x)));
    if (covered) throw new ApiFail("conflict", "Another approved request already covers this session. Reject this one instead.");
  }
  // A change: a leave no longer approved is not over the limit; one approved now is checked like a new approval.
  const over = changing ? approve && overLimitOnApprove(balanceOf(b, row.user_id), row) : row.over_limit || (approve && overLimitOnApprove(balanceOf(b, row.user_id), row));
  const patch = { status: approve ? "approved" : "rejected", over_limit: over, decided_by: actor, decided_at: new Date(now).toISOString(), decision_note: body.note?.trim() || null };
  const rows = must(await db.from("clinic_leave_requests").update(patch).eq("id", id).eq("status", row.status).select("*"), [] as LeaveRow[]);
  const done = rows[0];
  if (!done) throw new ApiFail("conflict", "This request was already decided.");
  const map = new Map(b.sessions.map((s) => [s.id, toSession(s)]));
  const view = toLeaveRequest(done, map);
  // Approved leave (or taken back) changes the dates the OPD planner may use. What it does to this student's
  // OPD days is remembered, so taking it back puts them back exactly.
  if (approve) await approveDays(db, done, isOpdLeave(row, b), actor, now);
  const daysBack = !approve && changing ? await unapproveDays(db, row, done, isOpdLeave(row, b), b, now) : null;
  const what = row.kind === "early" ? `Leaving early at ${timeWords(view.leaveAt ?? "")}` : view.sessions.length === 1 ? `Leave for ${view.sessions[0]!.title} on ${fmtDay(view.sessions[0]!.date)}` : `Leave for ${view.sessions.length} sessions`;
  const word = `${changing ? "changed to " : ""}${approve ? "approved" : "not approved"}`;
  const { failed } = await notifyClinicResult({ userIds: [row.user_id], title: changing ? "Leave decision changed" : approve ? "Leave approved" : "Leave not approved", text: `${what}: ${word}.${patch.decision_note ? ` ${patch.decision_note}` : ""}`, sentBy: actor });
  return { ...view, ...(failed > 0 ? { notifyFailed: true } : {}), ...(daysBack ? { daysBack } : {}) };
}

/** The leave covers an OPD session. */
const isOpdLeave = (row: Pick<LeaveRow, "kind" | "session_ids">, b: Pick<Bundle, "sessionById">) => row.kind === "leave" && row.session_ids.some((id) => isOpdKind(b.sessionById.get(id)?.kind ?? "other"));

const LEAVE_DAYS = "leave_days";

/** The published schedule repairs itself after an approval; an OPD leave keeps what changed. */
async function approveDays(db: Db, row: LeaveRow, opd: boolean, actor: string, now: number): Promise<void> {
  if (!opd) return void (await markOpdDirty(db, row.cohort_id, "leave", now));
  const mem = await rememberDays(db, row.cohort_id, row.user_id, () => markOpdDirty(db, row.cohort_id, "leave", now));
  try {
    await keepMemory(db, { cohortId: row.cohort_id, userId: row.user_id, entity: "student", entityId: row.id, action: LEAVE_DAYS, actor, facts: { days: mem } }, now);
  } catch (e) {
    // The leave stands. Only Take back would then not know the days (it says so).
    if (!isEmptyMemory(mem)) console.error("opd leave days not kept:", e instanceof Error ? e.message : e);
  }
}

/**
 * An approval taken back: the OPD days come back as they were. When they cannot, the approval stands
 * and it says why. Answers the new days that stay (the student came) and the days on leave that could
 * not be put back because nothing about them was remembered: the admin is told, never "all undone".
 */
async function unapproveDays(db: Db, before: LeaveRow, done: LeaveRow, opd: boolean, b: Pick<Bundle, "sessionById">, now: number): Promise<NonNullable<ClinicLeaveRequest["daysBack"]> | null> {
  let kept: KeptDay[] = [];
  if (opd) {
    try {
      const facts = await readMemory(db, before.id, LEAVE_DAYS);
      kept = await giveBackDays(db, before.cohort_id, before.user_id, (facts?.days as DayMemory | undefined) ?? null, now);
    } catch (e) {
      const { status, over_limit, decided_by, decided_at, decision_note } = before;
      await db.from("clinic_leave_requests").update({ status, over_limit, decided_by, decided_at, decision_note }).eq("id", before.id).eq("status", done.status);
      throw e;
    }
  }
  await markOpdDirty(db, before.cohort_id, "leave", now);
  if (!opd) return null;
  await closePartnerAsks(db, before.cohort_id, before.user_id, now);
  // Their own OPD days on this leave, still to come: each must be back, or have been swapped for a day they came to.
  const want = [...new Set(before.session_ids.map((id) => b.sessionById.get(id)).filter((s) => s && isOpdKind(s.kind) && s.date > todayOf(now)).map((s) => s!.date))].sort();
  const have = new Set(must(await db.from("clinic_opd_assignments").select("date").eq("cohort_id", before.cohort_id).eq("user_id", before.user_id).eq("state", "published"), [] as { date: string }[]).map((r) => r.date));
  const swapped = new Set(kept.map((k) => k.instead));
  const missing = want.filter((d) => !have.has(d) && !swapped.has(d));
  return missing.length || kept.length ? { missing, kept: kept.map((k) => k.date) } : null;
}

/** How long an admin can take a leave decision back with Undo (after that: "Change to", with a note). */
export const LEAVE_UNDO_MINUTES = 15;

/**
 * Undo: a decision this admin made in the last LEAVE_UNDO_MINUTES goes back to waiting, as if
 * it was never made. The student gets one short notice that it is waiting again.
 */
export async function undoLeaveDecision(db: Db, id: string, actor: string, now: number): Promise<ClinicLeaveRequest> {
  return takeBackLeave(db, id, actor, now, { onlyMineAndFresh: true });
}

/**
 * Take back a decision: the request goes back to waiting as if it was never decided. The leaves
 * used and the attendance follow from the request itself; the OPD days an approval moved come back
 * exactly (./opd-day-memory.ts). The Requests page may do this at any time.
 */
export async function takeBackLeave(db: Db, id: string, actor: string, now: number, opts: { onlyMineAndFresh?: boolean } = {}): Promise<ClinicLeaveRequest> {
  return lockedLeave(db, id, () => takeBackLeaveIn(db, id, actor, now, opts));
}

async function takeBackLeaveIn(db: Db, id: string, actor: string, now: number, opts: { onlyMineAndFresh?: boolean }): Promise<ClinicLeaveRequest> {
  // A copy: a write that follows must not change what was read.
  const found = must(await db.from("clinic_leave_requests").select("*").eq("id", id).maybeSingle(), null as LeaveRow | null);
  const row = found ? { ...found } : null;
  if (!row || row.kind === "missed") throw new ApiFail("not_found", "That request was not found. Reload the list.");
  await assertSandbox([row.cohort_id]);
  if (row.status === "pending") throw new ApiFail("conflict", "This request is already waiting.");
  if (row.status !== "approved" && row.status !== "rejected") throw new ApiFail("conflict", "The student cancelled this request, so there is nothing to undo.");
  const fresh = row.decided_at && now - Date.parse(row.decided_at) <= LEAVE_UNDO_MINUTES * 60_000;
  if (opts.onlyMineAndFresh && (row.decided_by !== actor || !fresh)) throw new ApiFail("conflict", `Undo works for ${LEAVE_UNDO_MINUTES} minutes after your own decision. Use Change to, with a note for the student.`);
  const rows = must(await db.from("clinic_leave_requests").update({ status: "pending", decided_by: null, decided_at: null, decision_note: null }).eq("id", id).eq("status", row.status).select("*"), [] as LeaveRow[]);
  const done = rows[0];
  if (!done) throw new ApiFail("conflict", "This request changed in the meantime. Reload the list.");
  const b = await loadBundle(db, row.cohort_id, row.user_id);
  const view = toLeaveRequest(done, new Map(b.sessions.map((s) => [s.id, toSession(s)])));
  const daysBack = row.status === "approved" ? await unapproveDays(db, row, done, isOpdLeave(row, b), b, now) : null;
  await notifyClinic({ userIds: [row.user_id], title: "Leave request waiting again", text: "The admin took back the decision on your leave request. It is waiting again.", sentBy: actor });
  return daysBack ? { ...view, daysBack } : view;
}

/**
 * Several requests at once (the admin's bulk Approve, Not approve or Undo). Each is decided on
 * its own, exactly as one at a time; one that cannot be (already decided, cancelled) is listed
 * in `failed` with the reason and the rest still go through.
 */
export async function decideLeaves(db: Db, body: ClinicLeaveBulkBody, actor: string, now: number): Promise<ClinicLeaveBulkResult> {
  const done: ClinicLeaveRequest[] = [];
  const failed: ClinicLeaveBulkResult["failed"] = [];
  for (const id of [...new Set(body.ids)]) {
    try {
      done.push(body.decision === "undo" ? await undoLeaveDecision(db, id, actor, now) : await decideLeave(db, id, { decision: body.decision, note: body.note }, actor, now));
    } catch (e) {
      if (!(e instanceof ApiFail)) throw e;
      failed.push({ id, message: e.message });
    }
  }
  return { done, failed };
}

/* -------------------------------------------------------- allowances */

export async function listAllowances(db: Db, cohort: string | null | undefined, now: number): Promise<ClinicAllowances> {
  const cohortId = await requireCohort(db, cohort);
  const b = await loadBundle(db, cohortId);
  const people = await cohortStudents(db, cohortId);
  const log = await fetchAll<AllowanceLogRow>(() => db.from("clinic_leave_allowance_log").select("*").eq("cohort_id", cohortId).order("created_at", { ascending: false }));
  return {
    v: 1,
    cohortId,
    rows: people.map((p) => ({
      userId: p.userId,
      name: p.name,
      roll: p.roll,
      balance: balanceOf(b, p.userId),
      log: log.filter((l) => l.user_id === p.userId).slice(0, 20).map((l) => ({ old: l.old_allowance, new: l.new_allowance, note: l.note, at: l.created_at })),
    })),
  };
}

async function targets(db: Db, cohortId: string, userIds: readonly string[] | undefined): Promise<Person[]> {
  const people = await cohortStudents(db, cohortId);
  if (!userIds) return people;
  const set = new Set(userIds);
  const picked = people.filter((p) => set.has(p.userId));
  if (picked.length !== set.size) throw new ApiFail("bad_request", "One of those students is not in this cohort.", { fields: ["userIds"] });
  return picked;
}

export async function setAllowances(db: Db, body: ClinicAllowanceBody, actor: string, now: number): Promise<{ changed: number }> {
  if ((body.set === undefined) === (body.add === undefined)) throw new ApiFail("bad_request", "Send a number to set or to add.", { fields: ["set", "add"] });
  const cohortId = await requireCohort(db, body.cohortId);
  const people = await targets(db, cohortId, body.userIds);
  if (!people.length) return { changed: 0 };
  const current = new Map<string, number>();
  for (const ids of chunk(people.map((p) => p.userId))) {
    for (const r of must(await db.from("clinic_leave_allowances").select("user_id, allowance").eq("cohort_id", cohortId).in("user_id", ids), [] as { user_id: string; allowance: number }[])) current.set(r.user_id, r.allowance);
  }
  const stamp = new Date(now).toISOString();
  const rows = people.map((p) => {
    const old = current.get(p.userId);
    const next = Math.max(0, Math.min(1000, body.set !== undefined ? body.set : (old ?? 0) + body.add!));
    return { user_id: p.userId, cohort_id: cohortId, allowance: next, old: old ?? null };
  });
  if (body.add !== undefined) return addAllowances(db, cohortId, rows, body.add, body.note?.trim() || null, actor, stamp);
  const changed = rows.filter((r) => r.old !== r.allowance);
  if (!changed.length) return { changed: 0 };
  for (const part of chunk(changed, 500)) {
    must(await db.from("clinic_leave_allowances").upsert(part.map((r) => ({ user_id: r.user_id, cohort_id: r.cohort_id, allowance: r.allowance, updated_by: actor, updated_at: stamp })), { onConflict: "user_id,cohort_id" }), null);
    must(await db.from("clinic_leave_allowance_log").insert(part.map((r) => ({ user_id: r.user_id, cohort_id: r.cohort_id, old_allowance: r.old, new_allowance: r.allowance, note: body.note?.trim() || null, changed_by: actor }))), null);
  }
  return { changed: changed.length };
}

/**
 * "Add N leaves": each student's row moves from the number this call read to
 * that number plus N, and only if it still holds what was read. Two admins
 * adding at once both count (the second re-reads and adds on top), never one
 * overwriting the other.
 */
async function addAllowances(db: Db, cohortId: string, rows: { user_id: string; allowance: number; old: number | null }[], add: number, note: string | null, actor: string, stamp: string): Promise<{ changed: number }> {
  // One student's add (with its own re-read on a clash). 20 students at a time, so a cohort of 300 finishes quickly.
  const one = async (first: (typeof rows)[number]): Promise<boolean> => {
    let old = first.old;
    for (let tries = 0; ; tries++) {
      if (tries >= 5) throw new ApiFail("conflict", "Leaves were being changed at the same time. Try again.");
      const next = Math.max(0, Math.min(1000, (old ?? 0) + add));
      if (next === old) return false;
      let wrote: boolean;
      if (old === null) {
        const r = await db.from("clinic_leave_allowances").insert({ user_id: first.user_id, cohort_id: cohortId, allowance: next, updated_by: actor, updated_at: stamp });
        // Another admin made the row first: read it again below.
        wrote = r.error?.code !== "23505";
        if (wrote) must(r, null);
      } else {
        const r = must(await db.from("clinic_leave_allowances").update({ allowance: next, updated_by: actor, updated_at: stamp }).eq("user_id", first.user_id).eq("cohort_id", cohortId).eq("allowance", old).select("user_id"), [] as { user_id: string }[]);
        wrote = r.length > 0;
      }
      if (wrote) {
        must(await db.from("clinic_leave_allowance_log").insert({ user_id: first.user_id, cohort_id: cohortId, old_allowance: old, new_allowance: next, note, changed_by: actor }), null);
        return true;
      }
      // Someone else changed it in between: read again and add on top.
      const now = must(await db.from("clinic_leave_allowances").select("allowance").eq("user_id", first.user_id).eq("cohort_id", cohortId).maybeSingle(), null as { allowance: number } | null);
      old = now ? now.allowance : null;
    }
    return false;
  };
  let changed = 0;
  for (const part of chunk(rows, 20)) changed += (await Promise.all(part.map(one))).filter(Boolean).length;
  return { changed };
}

/* ------------------------------------------------------ OPD settings */

const toSettings = (r: Awaited<ReturnType<typeof loadSettings>>): ClinicOpdSettings => ({
  cohortId: r.cohort_id,
  seats: r.seats,
  casesPerVisit: r.cases_per_visit,
  startDate: r.start_date,
  endDate: r.end_date,
  lateMinutes: r.late_minutes,
  holidays: [...r.holidays].sort(),
  freezeDays: r.freeze_days,
});

export async function getSettings(db: Db, cohort: string | null | undefined): Promise<ClinicOpdSettings> {
  return toSettings(await loadSettings(db, await requireCohort(db, cohort)));
}

export async function saveSettings(db: Db, body: ClinicOpdSettings, actor: string, now: number): Promise<ClinicOpdSettings> {
  const cohortId = await requireCohort(db, body.cohortId);
  if (body.startDate && body.endDate && body.endDate < body.startDate) throw new ApiFail("bad_request", "The end date is before the start date.", { fields: ["endDate"] });
  const seats: Record<string, { morning?: number; evening?: number }> = {};
  for (const [k, v] of Object.entries(body.seats)) {
    if (!/^[0-6]$/.test(k)) throw new ApiFail("bad_request", "Seats are set per weekday (0 Sunday to 6 Saturday).", { fields: ["seats"] });
    const m = Math.floor(v.morning ?? 0);
    const e = Math.floor(v.evening ?? 0);
    if (m || e) seats[k] = { ...(m ? { morning: m } : {}), ...(e ? { evening: e } : {}) };
  }
  must(
    await db.from("clinic_opd_settings").upsert(
      {
        cohort_id: cohortId,
        seats,
        cases_per_visit: body.casesPerVisit,
        start_date: body.startDate,
        end_date: body.endDate,
        late_minutes: body.lateMinutes,
        holidays: [...new Set(body.holidays)].sort(),
        freeze_days: body.freezeDays,
        updated_by: actor,
        updated_at: new Date(now).toISOString(),
      },
      { onConflict: "cohort_id" },
    ),
    null,
  );
  await markOpdDirty(db, cohortId, "seats", now);
  return getSettings(db, cohortId);
}

/* ------------------------------------------------------------ quotas */

function quotaRow(b: Bundle, p: Person, today: string): ClinicQuotaRow {
  const visits = myVisits(b, p.userId, today);
  return { userId: p.userId, name: p.name, roll: p.roll, batch: batchOf(b, p.userId), quota: quotaFor(b, p.userId, visits), visitsPlanned: visits.filter((v) => v.date >= today && !v.log).length };
}

export async function listQuotas(db: Db, cohort: string | null | undefined, now: number): Promise<ClinicQuotas> {
  const cohortId = await requireCohort(db, cohort);
  const b = await loadBundle(db, cohortId);
  const people = await cohortStudents(db, cohortId);
  const today = todayOf(now);
  return { v: 1, cohortId, casesPerVisit: b.settings.cases_per_visit, rows: people.map((p) => quotaRow(b, p, today)) };
}

export async function setQuotas(db: Db, body: { cohortId: string; userIds?: string[]; base: number }, actor: string, now: number): Promise<{ changed: number }> {
  const cohortId = await requireCohort(db, body.cohortId);
  const people = await targets(db, cohortId, body.userIds);
  const stamp = new Date(now).toISOString();
  for (const part of chunk(people, 500)) {
    must(await db.from("clinic_case_quotas").upsert(part.map((p) => ({ user_id: p.userId, cohort_id: cohortId, base: body.base, updated_by: actor, updated_at: stamp })), { onConflict: "user_id,cohort_id" }), null);
  }
  await markOpdDirty(db, cohortId, "quota", now);
  return { changed: people.length };
}

export async function addExtra(db: Db, body: ClinicExtraBody, actor: string, now: number): Promise<ClinicQuotaRow> {
  const cohortId = await requireCohort(db, body.cohortId);
  const [p] = await targets(db, cohortId, [body.userId]);
  must(await db.from("clinic_case_extras").insert({ user_id: body.userId, cohort_id: cohortId, count: body.count, note: body.note?.trim() || null, added_by: actor }), null);
  await markOpdDirty(db, cohortId, "quota", now);
  const b = await loadBundle(db, cohortId, body.userId);
  return quotaRow(b, p!, todayOf(now));
}

/** Take extra cases away again: that one gift goes, the base stays. */
export async function removeExtra(db: Db, id: string, now: number): Promise<ClinicQuotaRow> {
  const row = must(await db.from("clinic_case_extras").select("*").eq("id", id).maybeSingle(), null as { id: string; user_id: string; cohort_id: string } | null);
  if (!row) throw new ApiFail("not_found", "Those extra cases were already removed. Reload the page.");
  await assertSandbox([row.cohort_id]);
  const { user_id: userId, cohort_id: cohortId } = row;
  must(await db.from("clinic_case_extras").delete().eq("id", id), null);
  await markOpdDirty(db, cohortId, "quota", now);
  const [p] = await targets(db, cohortId, [userId]);
  return quotaRow(await loadBundle(db, cohortId, userId), p!, todayOf(now));
}

export async function setBatch(db: Db, body: { cohortId: string; userId: string; batch: ClinicBatch }, actor: string, now: number): Promise<{ batch: ClinicBatch; sync?: ClinicScheduleSync }> {
  const cohortId = await requireCohort(db, body.cohortId);
  await targets(db, cohortId, [body.userId]);
  await refuseInRoundMode(db, cohortId);
  await refuseInEngineMode(db, cohortId);
  must(await db.from("clinic_opd_prefs").upsert({ user_id: body.userId, cohort_id: cohortId, batch: body.batch, set_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "user_id,cohort_id" }), null);
  // OPD by teams: out of the old team, into a team of the new time of day, then the schedule.
  const sync = await teamsAfterBatchChange(db, cohortId, body.userId, body.batch, actor, now);
  return sync ? { batch: body.batch, sync } : { batch: body.batch };
}

/* --------------------------------------------------------- generator */

function closedKeys(b: Bundle): string[] {
  const out = new Set<string>(b.settings.holidays);
  const byKey = new Map<string, SessionRow[]>();
  for (const s of b.sessions) {
    const batch = batchOfKind(s.kind);
    if (!batch) continue;
    const k = `${s.date}|${batch}`;
    byKey.set(k, [...(byKey.get(k) ?? []), s]);
  }
  for (const [k, list] of byKey) if (list.every((s) => s.status === "cancelled")) out.add(k);
  return [...out];
}

/** OPD by teams: the team schedule updates itself (src/lib/clinic/teams.ts); the case-based plan would undo it. */
async function refuseInTeamMode(db: Db, cohortId: string): Promise<void> {
  if (await teamsActive(db, cohortId)) throw new ApiFail("conflict", "This cohort plans OPD by teams. Open OPD teams and tap Update schedule.");
}

export async function generate(db: Db, cohort: string, actor: string, now: number): Promise<ClinicPlan> {
  const cohortId = await requireCohort(db, cohort);
  await refuseInTeamMode(db, cohortId);
  await refuseInEngineMode(db, cohortId);
  // Make, Review, Publish is the one planner: this older one never writes over its days.
  await refuseInRoundMode(db, cohortId);
  const today = todayOf(now);
  const b = await loadBundle(db, cohortId);
  const people = await cohortStudents(db, cohortId);
  if (!b.settings.start_date || !b.settings.end_date) throw new ApiFail("bad_request", "Set the OPD date range first.");
  const closed = closedKeys(b);
  const days = opdDays({ seats: b.settings.seats, startDate: b.settings.start_date, endDate: b.settings.end_date, holidays: b.settings.holidays, cancelled: closed.filter((k) => k.includes("|")), from: today });
  const coming = b.assignments.filter((a) => a.date >= today).map((a) => a.id);
  const free = new Set(await withoutLogged(db, coming));
  const logged = new Set([...b.logs.map((l) => l.assignment_id), ...coming.filter((id) => !free.has(id))]);
  const students = people.map((p) => {
    const visits = myVisits(b, p.userId, today);
    const leaveDates = new Set<string>();
    for (const l of b.leaves) if (l.user_id === p.userId && l.status === "approved" && l.kind === "leave") for (const id of l.session_ids) {
      const s = b.sessionById.get(id);
      if (s) leaveDates.add(s.date);
    }
    // A day already logged (today) is done: never a second visit on it.
    for (const a of b.assignments) if (a.user_id === p.userId && a.date >= today && logged.has(a.id)) leaveDates.add(a.date);
    return { userId: p.userId, batch: batchOf(b, p.userId), pendingCases: quotaFor(b, p.userId, visits).pending, joinedOn: p.joinedOn, blockedDates: [...leaveDates] };
  });
  const published = b.assignments.filter((a) => a.date >= today && !logged.has(a.id)).map((a) => ({ id: a.id, userId: a.user_id, date: a.date, batch: a.batch }));
  const result = generatePlan({ today, casesPerVisit: b.settings.cases_per_visit, freezeDays: b.settings.freeze_days, days, closed, students, published });
  must(await db.from("clinic_opd_assignments").delete().eq("cohort_id", cohortId).eq("state", "draft"), null);
  for (const part of chunk(result.entries, 500)) {
    must(await db.from("clinic_opd_assignments").insert(part.map((e) => ({ cohort_id: cohortId, user_id: e.userId, date: e.date, batch: e.batch, state: "draft", source: e.source, created_by: actor }))), null);
  }
  return getPlan(db, cohortId, "draft", now);
}

export async function getPlan(db: Db, cohort: string | null | undefined, state: "draft" | "published" | null, now: number): Promise<ClinicPlan> {
  const cohortId = await requireCohort(db, cohort);
  const today = todayOf(now);
  const b = await loadBundle(db, cohortId);
  const drafts = await fetchAll<AssignmentRow>(() => db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "draft").order("date"));
  const hasDraft = drafts.length > 0;
  const st = state ?? (hasDraft ? "draft" : "published");
  const rows = st === "draft" ? drafts : b.assignments;
  const people = await cohortStudents(db, cohortId);
  const names = new Map(people.map((p) => [p.userId, p.name]));
  const missingNames = await namesOf(db, rows.map((r) => r.user_id).filter((id) => !names.has(id)));
  for (const [id, n] of missingNames) names.set(id, n.name);
  const s = b.settings;
  const from = st === "draft" ? today : s.start_date;
  const dates = new Set<string>(rows.map((r) => r.date));
  for (const d of opdDays({ seats: s.seats, startDate: s.start_date, endDate: s.end_date, holidays: s.holidays, cancelled: closedKeys(b).filter((k) => k.includes("|")), from: from ?? today })) dates.add(d.date);
  const list = [...dates].filter((d) => (st === "draft" ? d >= today : true)).sort();
  const days: ClinicPlanDay[] = list.map((date) => {
    const entry = (batch: ClinicBatch) => ({
      seats: s.holidays.includes(date) ? 0 : seatsOn(s.seats, date, batch),
      people: rows
        .filter((r) => r.date === date && r.batch === batch)
        .map((r) => ({ assignmentId: r.id, userId: r.user_id, name: names.get(r.user_id) ?? null, source: r.source }))
        .sort((x, y) => (x.name ?? "").localeCompare(y.name ?? "")),
    });
    return { date, weekday: weekday(date), morning: entry("morning"), evening: entry("evening") };
  });
  const logged = new Set(b.logs.map((l) => l.assignment_id));
  const short: ClinicPlan["short"] = [];
  const noBatch: ClinicPlan["noBatch"] = [];
  // OPD by teams: days follow the team, not the cases left, so nobody is "short" of visits.
  const byTeams = await teamsActive(db, cohortId);
  for (const p of people) {
    if (!batchOf(b, p.userId)) {
      noBatch.push({ userId: p.userId, name: p.name });
      continue;
    }
    if (byTeams) continue;
    const pending = quotaFor(b, p.userId, myVisits(b, p.userId, today)).pending;
    const planned = rows.filter((r) => r.user_id === p.userId && r.date >= today && !logged.has(r.id)).length;
    const gap = visitsNeeded(pending, s.cases_per_visit) - planned;
    if (gap > 0) short.push({ userId: p.userId, name: p.name, visits: gap });
  }
  return { v: 1, cohortId, state: st, hasDraft, from: list[0] ?? null, to: list[list.length - 1] ?? null, days, short, noBatch, ...(byTeams ? { byTeams: true } : {}) };
}

export async function moveAssignment(db: Db, body: ClinicMoveBody, actor: string, now: number): Promise<ClinicPlan> {
  const today = todayOf(now);
  const found = must(await db.from("clinic_opd_assignments").select("*").eq("id", body.assignmentId).maybeSingle(), null as AssignmentRow | null);
  if (!found) throw new ApiFail("not_found");
  await assertSandbox([found.cohort_id]);
  await refuseInTeamMode(db, found.cohort_id);
  await refuseInEngineMode(db, found.cohort_id);
  const a = { ...found };
  if (a.date < today) throw new ApiFail("conflict", "Past OPD days stay as they were.");
  if (body.date < today) throw new ApiFail("bad_request", "Pick today or a later day.", { fields: ["date"] });
  const settings = await loadSettings(db, a.cohort_id);
  const seats = settings.holidays.includes(body.date) ? 0 : seatsOn(settings.seats, body.date, body.batch);
  const same = must(await db.from("clinic_opd_assignments").select("id, user_id, date, batch").eq("cohort_id", a.cohort_id).eq("state", a.state).eq("date", body.date), [] as Pick<AssignmentRow, "id" | "user_id" | "date" | "batch">[]);
  if (same.some((r) => r.user_id === a.user_id && r.id !== a.id)) throw new ApiFail("conflict", "This student already has that day.");
  const used = same.filter((r) => r.batch === body.batch && r.id !== a.id).length;
  if (!body.force && used >= seats) throw new ApiFail("conflict", seats ? "That day is full." : "There is no OPD on that day.", { seats, used });
  // The session first: a student never has a live day with nothing to be marked on or ask leave for.
  if (a.state === "published") await ensureOpdSessions(db, a.cohort_id, [body], timesOf(settings), actor);
  must(await db.from("clinic_opd_assignments").update({ date: body.date, batch: body.batch, source: "moved" }).eq("id", a.id), null);
  if (a.state === "published" && (a.date !== body.date || a.batch !== body.batch)) {
    await notifyClinic({ userIds: [a.user_id], title: "Your OPD day moved", text: `Your OPD day on ${fmtDay(a.date)} (${a.batch}) moved to ${fmtDay(body.date)} (${body.batch}).`, sentBy: actor });
  }
  return getPlan(db, a.cohort_id, a.state, now);
}

export async function publishPlan(db: Db, body: { cohortId: string; notify?: boolean }, actor: string, now: number): Promise<ClinicPublishResult> {
  const cohortId = await requireCohort(db, body.cohortId);
  await refuseInTeamMode(db, cohortId);
  await refuseInEngineMode(db, cohortId);
  await refuseInRoundMode(db, cohortId);
  const today = todayOf(now);
  const drafts = await fetchAll<AssignmentRow>(() => db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "draft"));
  if (!drafts.length) throw new ApiFail("conflict", "Nothing to publish. Generate first.");
  const live = await fetchAll<AssignmentRow>(() => db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "published").gte("date", today));
  // A day with a count or with papers sent (also those he has not read yet) is never taken away.
  const free = new Set(await withoutLogged(db, live.map((a) => a.id)));
  const logged = new Set(live.filter((a) => !free.has(a.id)).map((a) => a.id));
  const replace = live.filter((a) => free.has(a.id));
  // A draft day that clashes with a logged day of the same student is dropped (never two rows for one day).
  const keepDays = new Set(live.filter((a) => logged.has(a.id)).map((a) => `${a.user_id}|${a.date}`));
  const promote = drafts.filter((d) => d.date >= today && !keepDays.has(`${d.user_id}|${d.date}`));
  if (!promote.length) {
    // Every draft day is in the past or on a day already logged: clear those stale drafts, change nothing live.
    for (const ids of chunk(drafts.map((d) => d.id))) must(await db.from("clinic_opd_assignments").delete().in("id", ids).eq("state", "draft"), null);
    throw new ApiFail("conflict", "Nothing new to publish: those days are in the past or already logged.");
  }
  const stamp = new Date(now).toISOString();

  // Order matters (no transaction): new days go live FIRST, old days are removed
  // only after, so a failure half way never leaves students with no OPD days.
  // A draft on the same day as a live row it replaces cannot become a second
  // published row (unique per student, day and state): that live row takes the
  // draft's batch in place and the draft goes.
  const liveDay = new Map(replace.map((a) => [`${a.user_id}|${a.date}`, a]));
  const direct = promote.filter((d) => !liveDay.has(`${d.user_id}|${d.date}`));
  const sameDay = promote.filter((d) => liveDay.has(`${d.user_id}|${d.date}`));

  await ensureOpdSessions(db, cohortId, promote, timesOf(await loadSettings(db, cohortId)), actor);
  // Each write only touches rows still in the state this call read, so a second
  // click (or a second admin) finds nothing left to claim and stops.
  const claimed = new Set<string>();
  for (const ids of chunk(direct.map((d) => d.id))) {
    for (const r of must(await db.from("clinic_opd_assignments").update({ state: "published", published_at: stamp }).in("id", ids).eq("state", "draft").select("id"), [] as { id: string }[])) claimed.add(r.id);
  }
  for (const ids of chunk(sameDay.map((d) => d.id))) {
    for (const r of must(await db.from("clinic_opd_assignments").delete().in("id", ids).eq("state", "draft").select("id"), [] as { id: string }[])) claimed.add(r.id);
  }
  if (!claimed.size) throw new ApiFail("conflict", "This plan was just published. Reload to see it.");
  const merged = sameDay.filter((d) => claimed.has(d.id));
  // The live row of each merged day takes the new batch (grouped: one write per batch).
  for (const batch of ["morning", "evening"] as const) {
    const ids = merged.filter((d) => d.batch === batch).map((d) => liveDay.get(`${d.user_id}|${d.date}`)!.id);
    for (const part of chunk(ids)) must(await db.from("clinic_opd_assignments").update({ batch, published_at: stamp }).in("id", part).eq("state", "published"), null);
  }
  // Now the old days that are no longer planned, then the drafts that were not used.
  const kept = new Set(merged.map((d) => liveDay.get(`${d.user_id}|${d.date}`)!.id));
  // Never a row this call read as a draft (another publish running at once may have just made it live).
  const draftIds = new Set(drafts.map((d) => d.id));
  const drop = replace.filter((a) => !kept.has(a.id) && !draftIds.has(a.id));
  for (const ids of chunk(drop.map((a) => a.id))) must(await db.from("clinic_opd_assignments").delete().in("id", ids).eq("state", "published"), null);
  const leftover = drafts.filter((d) => !promote.includes(d));
  for (const ids of chunk(leftover.map((d) => d.id))) must(await db.from("clinic_opd_assignments").delete().in("id", ids).eq("state", "draft"), null);

  const published = promote.filter((d) => claimed.has(d.id));
  const before = new Map<string, Set<string>>();
  for (const a of replace) before.set(a.user_id, (before.get(a.user_id) ?? new Set()).add(`${a.date}|${a.batch}`));
  const after = new Map<string, string[]>();
  for (const d of published) after.set(d.user_id, [...(after.get(d.user_id) ?? []), `${d.date}|${d.batch}`]);
  const changed: string[] = [];
  for (const u of new Set([...before.keys(), ...after.keys()])) {
    const x = before.get(u) ?? new Set();
    const y = new Set(after.get(u) ?? []);
    if (x.size !== y.size || [...x].some((k) => !y.has(k))) changed.push(u);
  }
  let notified = 0;
  let notifyFailed = 0;
  if (body.notify !== false) {
    for (const u of changed) {
      const list = (after.get(u) ?? []).sort().map((k) => `${fmtDay(k.slice(0, 10))} ${k.slice(11)}`);
      const r = await notifyClinicResult({ userIds: [u], title: "Your OPD days", text: list.length ? `Your OPD days: ${list.join(", ")}.` : "You have no OPD days planned now.", sentBy: actor });
      notified += r.notified;
      notifyFailed += r.failed;
    }
  }
  const removed = [...before].reduce((n, [u, set]) => n + [...set].filter((k) => !(after.get(u) ?? []).includes(k)).length, 0);
  return { published: published.length, removed, notified, notifyFailed };
}

export async function discardDraft(db: Db, cohort: string | null | undefined): Promise<{ deleted: number }> {
  const cohortId = await requireCohort(db, cohort);
  const rows = must(await db.from("clinic_opd_assignments").delete().eq("cohort_id", cohortId).eq("state", "draft").select("id"), [] as { id: string }[]);
  return { deleted: rows.length };
}

/**
 * A notice to everyone who still has to send the cases of an OPD day. Once for each day: the day is claimed first
 * (reminded_at), so a second press, or a second admin in the same moment, sends nothing twice. A new day that is owed,
 * or the same day given for a later date, is new and is told again.
 */
export async function remindLogs(db: Db, cohort: string, actor: string, now: number): Promise<{ notified: number; already?: number }> {
  const cohortId = await requireCohort(db, cohort);
  const today = todayOf(now);
  const b = await loadBundle(db, cohortId);
  const people = await cohortStudents(db, cohortId);
  const last = new Map(b.assignments.map((a) => [a.id, a.reminded_at ?? null]));
  const owed = people.flatMap((p) => myVisits(b, p.userId, today).filter((v) => owesCases(v) || (v.state === "today" && !v.sent && !v.log && localTime(now) >= (v.end ?? "23:59"))).map((v) => ({ userId: p.userId, id: v.assignmentId, date: v.date })));
  const isNew = (v: { id: string; date: string }) => !last.get(v.id) || todayOf(Date.parse(last.get(v.id)!)) < v.date;
  const due = owed.filter(isNew);
  const claimed = new Set<string>();
  const stamp = { reminded_at: new Date(now).toISOString() };
  const claim = async (q: PromiseLike<{ data: unknown; error: { code?: string; message?: string } | null }>, ids: readonly string[]) => {
    const r = await q;
    // Before the database step there is no mark to keep: remind as before.
    if (r.error && (r.error.code === "42703" || r.error.code === "PGRST204")) return void ids.forEach((x) => claimed.add(x));
    for (const x of must(r, []) as { id: string }[]) claimed.add(x.id);
  };
  for (const ids of chunk(due.filter((v) => !last.get(v.id)).map((v) => v.id))) await claim(db.from("clinic_opd_assignments").update(stamp).in("id", ids).is("reminded_at", null).select("id"), ids);
  for (const v of due.filter((x) => last.get(x.id))) await claim(db.from("clinic_opd_assignments").update(stamp).eq("id", v.id).eq("reminded_at", last.get(v.id)!).select("id"), [v.id]);
  const userIds = [...new Set(due.filter((v) => claimed.has(v.id)).map((v) => v.userId))];
  const already = new Set(owed.map((v) => v.userId).filter((u) => !userIds.includes(u))).size;
  const notified = userIds.length ? await notifyClinic({ userIds, title: "Send your OPD cases", text: "Send how many cases you took on your OPD day, with one PDF for each case.", sentBy: actor, link: "/opd?view=papers" }) : 0;
  return { notified, ...(already ? { already } : {}) };
}

/* ---------------------------------------------------------- trackers */

export async function trackers(db: Db, cohort: string | null | undefined, now: number): Promise<ClinicTrackers> {
  const cohortId = await requireCohort(db, cohort);
  const today = todayOf(now);
  const b = adminSees(await loadBundle(db, cohortId, undefined, { now }), now);
  const people = await cohortStudents(db, cohortId);
  const taking = await opdTaking(db, cohortId);
  return { v: 1, cohortId, rows: people.map((p) => withoutOpd(trackerRow(b, p, today, now), taking)), attendanceMin: minOf(b.settings) };
}

export async function studentDetail(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicStudentDetail> {
  const cohortId = await requireCohort(db, cohort);
  const people = await cohortStudents(db, cohortId);
  const p = people.find((x) => x.userId === userId);
  if (!p) throw new ApiFail("not_found", "That student is not in this cohort.");
  const today = todayOf(now);
  const b = adminSees(await loadBundle(db, cohortId, userId, { now }), now);
  const map = new Map(b.sessions.map((s) => [s.id, toSession(s)]));
  const log = must(await db.from("clinic_leave_allowance_log").select("*").eq("cohort_id", cohortId).eq("user_id", userId).order("created_at", { ascending: false }).limit(50), [] as AllowanceLogRow[]);
  const sessions = mySessions(b, userId, b.sessions.filter((s) => s.date <= today), now).filter((s) => s.required || s.my.inAt || s.my.status === "on_leave").reverse();
  return {
    v: 1,
    cohortId,
    row: withoutOpd(trackerRow(b, p, today, now), await opdTaking(db, cohortId)),
    sessions,
    leave: b.leaves.map((l) => toLeaveRequest(l, map)),
    visits: myVisits(b, userId, today),
    allowanceLog: log.map((l) => ({ old: l.old_allowance, new: l.new_allowance, note: l.note, at: l.created_at })),
  };
}

