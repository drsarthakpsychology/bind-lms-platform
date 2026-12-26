import "server-only";
import { planHandIn, planHandOut } from "./hand-mark";
import type { ClinicAttendanceCsv, ClinicBulkMarkBody, ClinicCheckOutAllBody, ClinicBulkMarkResult, ClinicKind, ClinicLiveAttendance, ClinicOnTimeAllBody, ClinicSessionAttendanceList, ClinicTrackingBody } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { liveAttendance, liveRows, onlineToInPerson } from "./admin";
import { adminCohort, assertSandbox, chunk, cohortStudents, loadBundle, must, todayOf, type Db, type Person } from "./data";
import { tellAfterStart, undoStart } from "./session-steps";
import { backTo, keepOldMarks, type Mark } from "./old-marks";
import { assertPapersFirst } from "./papers-first";
import { newSecret } from "./qr";
import { clockAt } from "./scan-flow";
import { addDays, daysBetween, isDate, localDate } from "./time";
import { isOpdKind } from "./scannable";
import { batchOfKind, bySchedule, toSession } from "./timetable";
import { canEnd, canReopen, canStart, lateBase, sessionTimes, trackingOf } from "./tracking";
import { attendanceCsv, checkOutTargets, csvName, fullTargets, trackingWire } from "./tracking-view";
import type { AttendanceRow, SessionRow } from "./types";

/**
 * The admin's attendance controls: Start / Stop tracking, marks for many
 * students at once, "mark everyone on time", and attendance listed by session.
 * Callers check the role first (reads: any admin; writes: the Super Admin).
 *
 * Before the database step (2026_12_06_attendance_tracking.sql) Start and the
 * on-time choices answer one plain "not ready yet"; marks by hand still work.
 */

export const NOT_READY = "This is not ready yet. It turns on once the database update is run.";
const notReady = () => new ApiFail("conflict", NOT_READY, { reason: "not_ready" });

/** The database has no tracking or on-time columns yet. */
function columnMissing(e: { code?: string; message?: string } | null | undefined): boolean {
  return Boolean(e) && (e!.code === "42703" || e!.code === "PGRST204") && /tracking_|on_time/.test(e!.message ?? "");
}

type Write = { data?: unknown; error: { code?: string; message?: string } | null };
function wrote<T>(r: Write, fallback: T): T {
  if (columnMissing(r.error)) throw notReady();
  return must(r as never, fallback);
}

async function sessionRow(db: Db, sessionId: string): Promise<SessionRow> {
  const row = must(await db.from("clinic_sessions").select("*").eq("id", sessionId).maybeSingle(), null as SessionRow | null);
  if (!row) throw new ApiFail("not_found");
  // With test mode on, only the test cohort's sessions.
  await assertSandbox(row.cohort_ids);
  return row;
}

async function peopleOf(db: Db, cohortIds: readonly string[]): Promise<Person[]> {
  const seen = new Map<string, Person>();
  for (const c of cohortIds) for (const p of await cohortStudents(db, c)) seen.set(p.userId, p);
  return [...seen.values()];
}

/* ------------------------------------------------------ start and stop */

export async function setTracking(db: Db, sessionId: string, body: ClinicTrackingBody, actor: string, now: number): Promise<ClinicLiveAttendance> {
  const row = await sessionRow(db, sessionId);
  const t = trackingOf(row);
  if (!t.ready) throw notReady();
  const s = toSession(row);
  if (isOpdKind(row.kind)) throw new ApiFail("conflict", "OPD attendance is marked by the admin. There is nothing to start or stop.");
  const stamp = new Date(now).toISOString();
  if (body.action === "end") return endSession(db, row, actor, now, body.at);
  if (body.action === "reopen") return reopenSession(db, row, actor, now);
  if (body.action === "undo_start") {
    await undoStart(db, row);
    return liveAttendance(db, sessionId, now);
  }
  // Ended: only Reopen takes scans again (so End's sign-outs are cleared the same way every time).
  if (t.endedAt && body.action !== "stop") throw new ApiFail("conflict", "This session has ended. Press Reopen first.", { reason: "ended" });
  if (body.action === "start") {
    if (t.startedAt) {
      // A second press (another phone, a double tap): nothing moves. After a stop, Start means start check-in again.
      if (t.stoppedAt && now > sessionTimes(s).closesAt) throw new ApiFail("conflict", "This session is over. Mark students by hand instead.");
      if (t.stoppedAt) wrote(await db.from("clinic_sessions").update({ tracking_stopped_at: null, tracking_stopped_by: null }).eq("id", sessionId), null);
      return liveAttendance(db, sessionId, now);
    }
    const ok = canStart(s, now);
    if (!ok.ok) throw new ApiFail("conflict", ok.message);
    // Only the first press counts: the start time never moves once set.
    wrote(await db.from("clinic_sessions").update({ tracking_started_at: stamp, tracking_started_by: actor, tracking_stopped_at: null, tracking_stopped_by: null }).eq("id", sessionId).is("tracking_started_at", null), null);
    // The code is ready the moment tracking starts.
    const secret = await db.from("clinic_session_secrets").select("session_id").eq("session_id", sessionId).maybeSingle();
    if (!must(secret, null)) {
      const r = await db.from("clinic_session_secrets").insert({ session_id: sessionId, secret: newSecret(), opened_by: actor });
      if (r.error && r.error.code !== "23505") must(r, null);
    }
    // Students hear it after 10 seconds, when it still runs (off until switched on).
    tellAfterStart(db, sessionId);
  } else if (body.action === "stop") {
    if (!t.startedAt) throw new ApiFail("conflict", "Tracking has not started.");
    if (!t.stoppedAt) wrote(await db.from("clinic_sessions").update({ tracking_stopped_at: stamp, tracking_stopped_by: actor }).eq("id", sessionId).is("tracking_stopped_at", null), null);
  } else {
    if (!t.startedAt) throw new ApiFail("conflict", "Tracking has not started.");
    if (now > sessionTimes(s).closesAt) throw new ApiFail("conflict", "This session is over. Mark students by hand instead.");
    if (t.stoppedAt) wrote(await db.from("clinic_sessions").update({ tracking_stopped_at: null, tracking_stopped_by: null }).eq("id", sessionId), null);
  }
  return liveAttendance(db, sessionId, now);
}

/* ----------------------------------------------------- end and reopen */

/**
 * End session, in one call: tracking stops (no IN and no OUT scans after it)
 * and everyone still signed in is signed out now, by hand, by this admin.
 * Students on approved leave or early leave are left as they are (the same
 * people "Check everyone out" leaves). A second press changes nothing but
 * signs out anyone the first press missed, at the same time.
 * The End moment is kept exact (never rounded): never before the Start press,
 * and every sign-out End writes carries that same moment, which is how Reopen
 * finds them. A sign-out is written only where the row still has no
 * check-out, in the update itself, so a student's own scan out is never
 * overwritten.
 * `at` (26 Dec 2026): the time it really ended, never later than now and never
 * before someone scanned in. Sent again with another time after End, it corrects
 * the end and the sign-outs End made; scans, Leave taps and other marks stay.
 * Before the End database step: check-in stops and everyone is signed out,
 * with no "Ended" state and no Reopen.
 */
export async function endSession(db: Db, row: SessionRow, actor: string, now: number, at0?: string): Promise<ClinicLiveAttendance> {
  const t = trackingOf(row);
  if (!t.ready || (at0 && !t.endReady)) throw notReady();
  const s = toSession(row);
  if (s.status === "cancelled") throw new ApiFail("conflict", "This session was cancelled.");
  if (!t.startedAt) throw new ApiFail("conflict", "Tracking has not started.");
  const asked = at0 ? await endTime(db, row, at0, now) : null;
  if (!t.endedAt && asked === null && !canEnd(s, t, now)) throw new ApiFail("conflict", "This session is over. Mark students by hand instead.");
  if (t.endedAt && asked !== null && asked !== Date.parse(t.endedAt)) {
    await moveEnd(db, row, t.endedAt, asked, actor, now);
    return endSession(db, await sessionRow(db, row.id), actor, now);
  }
  let endedMs = t.endedAt ? Date.parse(t.endedAt) : (asked ?? Math.max(now, Date.parse(t.startedAt)));
  if (!t.endedAt) {
    const stamp = new Date(endedMs).toISOString();
    const stop = t.stoppedAt ? {} : { tracking_stopped_at: stamp, tracking_stopped_by: actor };
    if (t.endReady) {
      // Only the first press counts: the end time never moves once set.
      wrote(await db.from("clinic_sessions").update({ tracking_ended_at: stamp, tracking_ended_by: actor, ...stop }).eq("id", row.id).is("tracking_ended_at", null), null);
      const fresh = trackingOf(await sessionRow(db, row.id));
      if (fresh.endedAt) endedMs = Date.parse(fresh.endedAt);
    } else if (!t.stoppedAt) {
      wrote(await db.from("clinic_sessions").update(stop).eq("id", row.id).is("tracking_stopped_at", null), null);
    }
  }
  const live = await liveAttendance(db, row.id, now);
  const who = new Set(checkOutTargets(live.rows).map((r) => r.userId));
  const open = must(await db.from("clinic_attendance").select("*").eq("session_id", row.id).is("out_at", null).not("in_at", "is", null), [] as AttendanceRow[]);
  const at = new Date(endedMs).toISOString();
  const stamp = new Date(now).toISOString();
  const targets = open.filter((a) => who.has(a.user_id) && a.in_at && Date.parse(a.in_at) <= endedMs);
  for (const part of chunk(targets, 20)) {
    await Promise.all(part.map(async (a) => wrote(await db.from("clinic_attendance").update({ out_at: at, out_method: "manual", marked_by: actor, updated_at: stamp }).eq("id", a.id).is("out_at", null), null)));
  }
  return liveAttendance(db, row.id, now);
}

/** The end time the admin chose, checked. */
async function endTime(db: Db, row: SessionRow, at: string, now: number): Promise<number> {
  const ms = Date.parse(at);
  const bad = (m: string) => new ApiFail("bad_request", m, { fields: ["at"] });
  if (Number.isNaN(ms)) throw bad("That time is not right.");
  if (ms > now) throw bad("Pick a time that has already passed.");
  if (ms > sessionTimes(toSession(row)).closesAt) throw bad("Pick a time during the session.");
  if (ms < Date.parse(trackingOf(row).startedAt!)) throw bad("Pick a time after you pressed Start.");
  const marks = must(await db.from("clinic_attendance").select("*").eq("session_id", row.id).not("in_at", "is", null), [] as AttendanceRow[]);
  const last = Math.max(0, ...marks.filter((m) => m.mode !== "online").map((m) => Date.parse(m.in_at!)));
  if (ms < last) throw bad(`A student came in at ${clockAt(last)}. Pick a time after that.`);
  return ms;
}

/** Moves End to another time, with the sign-outs End made. Marks first, so a second try finishes what a failed one began. */
async function moveEnd(db: Db, row: SessionRow, was: string, ms: number, actor: string, now: number): Promise<void> {
  const to = new Date(ms).toISOString();
  const marks = must(await db.from("clinic_attendance").select("*").eq("session_id", row.id).eq("out_method", "manual").not("out_at", "is", null), [] as AttendanceRow[]);
  for (const m of marks) {
    if (m.mode === "online" || Date.parse(m.out_at!) !== Date.parse(was)) continue;
    wrote(await db.from("clinic_attendance").update({ out_at: to, marked_by: actor, updated_at: new Date(now).toISOString() }).eq("id", m.id).eq("out_at", m.out_at!), null);
  }
  const stopped = trackingOf(row).stoppedAt;
  const stop = !stopped || Date.parse(stopped) === Date.parse(was) || Date.parse(stopped) > ms ? { tracking_stopped_at: to, tracking_stopped_by: actor } : {};
  wrote(await db.from("clinic_sessions").update({ tracking_ended_at: to, tracking_ended_by: actor, ...stop }).eq("id", row.id).eq("tracking_ended_at", was), null);
}

/**
 * Reopen an ended session the same day: tracking resumes (check-in and
 * check-out open again) and the sign-outs End made are cleared: a check-out
 * by hand at exactly the End moment. Scans and other hand-made check-outs
 * stay. Marks are never deleted; only that check-out time is emptied.
 */
export async function reopenSession(db: Db, row: SessionRow, actor: string, now: number): Promise<ClinicLiveAttendance> {
  const t = trackingOf(row);
  if (!t.ready || !t.endReady) throw notReady();
  const s = toSession(row);
  if (!t.endedAt) return liveAttendance(db, row.id, now);
  if (!canReopen(s, t, now)) throw new ApiFail("conflict", s.date !== localDate(now) ? "You can reopen a session only on its own day." : now > sessionTimes(s).closesAt ? "This session is over. Mark students by hand instead." : "This session cannot be reopened.");
  const endedAt = t.endedAt;
  wrote(await db.from("clinic_sessions").update({ tracking_ended_at: null, tracking_ended_by: null, tracking_stopped_at: null, tracking_stopped_by: null }).eq("id", row.id).eq("tracking_ended_at", endedAt), null);
  const stamp = new Date(now).toISOString();
  const marks = must(await db.from("clinic_attendance").select("*").eq("session_id", row.id).eq("out_method", "manual").not("out_at", "is", null), [] as AttendanceRow[]);
  const endMs = Date.parse(endedAt);
  for (const part of chunk(marks.filter((m) => m.mode !== "online" && m.out_at && Date.parse(m.out_at) === endMs), 20)) {
    await Promise.all(part.map(async (m) => wrote(await db.from("clinic_attendance").update({ out_at: null, out_method: null, marked_by: actor, updated_at: stamp }).eq("id", m.id).eq("out_at", m.out_at!), null)));
  }
  return liveAttendance(db, row.id, now);
}

/* -------------------------------------------------- marks, many at once */


/** The time a mark by hand is saved at: the one chosen, else now kept inside the session. */
function markTime(row: SessionRow, at: string | undefined, now: number): number {
  const s = toSession(row);
  const t = sessionTimes(s);
  let ms = at ? Date.parse(at) : Math.min(Math.max(now, t.startsAt), t.endsAt);
  if (Number.isNaN(ms)) throw new ApiFail("bad_request", "That time is not right.", { fields: ["at"] });
  ms = Math.round(ms / 1000) * 1000;
  const started = trackingOf(row).startedAt;
  const earliest = Math.min(t.opensAt, started ? Date.parse(started) : t.opensAt);
  if (ms < earliest || ms > t.closesAt) throw new ApiFail("bad_request", "Pick a time during the session.", { fields: ["at"] });
  return ms;
}

/**
 * One action for each student picked. Students for whom it makes no sense
 * (OUT with no IN, an IN after their OUT, on time with no IN) are skipped and
 * counted, never an error for the whole list.
 */
export async function bulkMark(db: Db, sessionId: string, body: ClinicBulkMarkBody, actor: string, now: number): Promise<ClinicBulkMarkResult> {
  const row = await sessionRow(db, sessionId);
  const ids = [...new Set(body.userIds)];
  const made = new Set<string>();
  const opdMark = body.action === "present" || body.action === "absent";
  // Approved leave and approved days off stay as they are, unless the admin chose to mark that one student anyway.
  if (body.overrideLeave && (!opdMark || ids.length !== 1)) throw new ApiFail("bad_request", "Mark one student on leave at a time.", { fields: ["overrideLeave"] });
  const picked = new Set(ids);
  const onLeave = opdMark && !body.overrideLeave && isOpdKind(row.kind) ? (await liveAttendance(db, sessionId, now)).rows.filter((r) => picked.has(r.userId) && r.status === "on_leave" && !r.missedOpd).map((r) => r.userId) : [];
  const left = ids.filter((u) => !onLeave.includes(u));
  const changed = left.length ? await markMany(db, row, { ...body, userIds: left }, actor, now, made) : new Set<string>();
  return {
    changed: changed.size,
    skipped: ids.length - changed.size,
    live: await liveAttendance(db, sessionId, now),
    made: [...made],
    ...(opdMark ? { onLeave, ...(changed.size && isOpdKind(row.kind) ? { undoId: new Date(now).toISOString() } : {}) } : {}),
  };
}

/** The note on a row that says "marked absent". */
export const ABSENT_NOTE = "Marked absent by the admin";

const REPLACED = "OPD mark replaced";

/** A write that lands only while the row is still as it was read (another admin's newer mark stays). */
async function ifSame(db: Db, e: Mark, patch: Record<string, unknown> | null): Promise<boolean> {
  const t = db.from("clinic_attendance");
  let q = (patch ? t.update(patch) : t.delete()).eq("id", e.id);
  if (e.updated_at) q = q.eq("updated_at", e.updated_at);
  return wrote((await q.select("id")) as Write, [] as { id: string }[]).length > 0;
}

/**
 * Undo of one Present, Absent or Everyone came, from the server's own record. `undoId` is that
 * action's moment, written on every row it changed: only rows still exactly as this admin's action
 * left them are touched, so a mark made or changed since stays. Each goes back to the exact row it
 * replaced (times, how, note, who, on time), or goes away when there was none.
 */
export async function undoOpdMarks(db: Db, sessionId: string, undoId: string, actor: string, now: number): Promise<ClinicBulkMarkResult> {
  const row = await sessionRow(db, sessionId);
  if (!isOpdKind(row.kind)) throw new ApiFail("bad_request", "Undo here is for OPD marks.");
  const at = new Date(Date.parse(undoId)).toISOString();
  const mine = must(await db.from("clinic_attendance").select("*").eq("session_id", sessionId).eq("marked_by", actor).eq("updated_at", at), [] as Mark[]);
  const old = must(await db.from("clinic_attendance_removed").select("*").eq("session_id", sessionId).eq("removed_at", at).eq("why", REPLACED), [] as Mark[]);
  const oldBy = new Map(old.map((e) => [e.user_id, e]));
  if (mine.length) await keepOldMarks(db, mine, "OPD mark undone", new Date(now).toISOString());
  let changed = 0;
  for (const e of mine) {
    const o = oldBy.get(e.user_id);
    const back = o ? backTo(o, e) : null;
    if (await ifSame(db, e, back)) changed++;
  }
  return { changed, skipped: mine.length - changed, live: await liveAttendance(db, sessionId, now) };
}

/** The marks themselves: the ids of the students whose row changed. */
async function markMany(db: Db, row: SessionRow, body: ClinicBulkMarkBody, actor: string, now: number, made?: Set<string>): Promise<Set<string>> {
  const sessionId = row.id;
  const ready = trackingOf(row).ready;
  const wantsOnTime = body.action === "on_time" || body.action === "late_rule" || body.onTime !== undefined;
  if (wantsOnTime && !ready) throw notReady();
  const ids = [...new Set(body.userIds)];
  const people = new Set((await peopleOf(db, row.cohort_ids)).map((p) => p.userId));
  if (!ids.every((id) => people.has(id))) throw new ApiFail("bad_request", "One of those students is not in this session's cohort.", { fields: ["userIds"] });

  const existing = new Map<string, Mark>();
  for (const part of chunk(ids)) for (const a of must(await db.from("clinic_attendance").select("*").eq("session_id", sessionId).in("user_id", part), [] as Mark[])) existing.set(a.user_id, a);

  const opd = isOpdKind(row.kind);
  const planned = sessionTimes(toSession(row));
  let assigned: Set<string> | null = null;
  // Five students were marked in for a class four days early, and one could not ask for leave (25 Dec 2026).
  if ((body.action === "in" || body.action === "out") && row.date > todayOf(now)) throw new ApiFail("conflict", opd ? "You can mark this OPD on its day." : "You can mark this class on its day.");
  if (body.action === "present" || body.action === "absent") {
    if (!opd && body.action === "absent") throw new ApiFail("bad_request", "Absent is for OPD. In a class, a student with no check-in is absent.");
    if (row.status === "cancelled") throw new ApiFail("conflict", "This session was cancelled.");
    if (row.date > todayOf(now)) throw new ApiFail("conflict", opd ? "You can mark this OPD on its day." : "You can mark this class on its day.");
    const rows = !opd ? ids.map((user_id) => ({ user_id })) : must(await db.from("clinic_opd_assignments").select("user_id").in("cohort_id", row.cohort_ids).eq("date", row.date).eq("batch", batchOfKind(row.kind)!).eq("state", "published"), [] as { user_id: string }[]);
    assigned = new Set(rows.map((r) => r.user_id));
  }
  // Mark present: the planned times, or the ones the admin typed. Planned times for a class are never rounded into "now".
  const presentIn = body.action === "present" && body.at ? markTime(row, body.at, now) : planned.startsAt;
  const presentOut = body.action === "present" && body.outAt ? markTime(row, body.outAt, now) : planned.endsAt;
  if (body.action === "present" && presentOut < presentIn) throw new ApiFail("bad_request", "Out must be after in.", { fields: ["outAt"] });
  const at = body.action === "in" || body.action === "out" ? new Date(markTime(row, body.at, now)).toISOString() : null;
  const stamp = new Date(now).toISOString();
  const note = body.note?.trim() || null;
  const onTimePatch = (on: boolean) => (on ? { on_time: true, on_time_by: actor, on_time_at: stamp } : { on_time: false, on_time_by: null, on_time_at: null });

  // The batch asks for accepted papers first: checked before anything is written, for everyone who would become present.
  if (opd && (body.action === "present" || body.action === "in")) {
    await assertPapersFirst(db, row, ids.filter((u) => !existing.get(u)?.in_at && existing.get(u)?.mode !== "online" && (body.action === "in" || existing.has(u) || assigned?.has(u))));
  }

  /** OPD: only assigned students (or one who already has a mark), never a row made online. */
  const mayMark = (e: Mark | null, userId: string) => (Boolean(e) || Boolean(assigned?.has(userId))) && e?.mode !== "online";
  const saveOpd = async (e: Mark | null, userId: string, patch: Record<string, unknown>): Promise<boolean> => {
    if (e) return ifSame(db, e, patch);
    const r = (await db.from("clinic_attendance").insert({ session_id: sessionId, user_id: userId, ...patch })) as Write;
    // Another admin marked them in the same moment: theirs stays.
    if (r.error?.code === "23505") return false;
    wrote(r, null);
    return true;
  };
  if (opd && (body.action === "present" || body.action === "absent" || body.action === "clear")) {
    const goes = [...existing.values()].filter((e) => body.action === "clear" || (mayMark(e, e.user_id) && (body.action === "present" ? !(e.in_at && e.out_at) : Boolean(e.in_at))));
    await keepOldMarks(db, goes, body.action === "clear" ? "OPD mark taken back" : REPLACED, stamp);
  }

  const one = async (userId: string): Promise<boolean> => {
    const e = existing.get(userId) ?? null;
    switch (body.action) {
      case "present": {
        // They came. The planned times (on time); a mark already there is only completed.
        if (!mayMark(e, userId) || (e?.in_at && e.out_at)) return false;
        const patch = {
          in_at: e?.in_at ?? new Date(e?.out_at ? Math.min(presentIn, Date.parse(e.out_at)) : presentIn).toISOString(),
          in_method: e?.in_at ? (e.in_method ?? "manual") : "manual",
          out_at: e?.out_at ?? new Date(Math.max(presentOut, e?.in_at ? Date.parse(e.in_at) : 0)).toISOString(),
          out_method: e?.out_at ? (e.out_method ?? "manual") : "manual",
          note: note ?? (e?.note === ABSENT_NOTE ? null : (e?.note ?? null)),
          marked_by: actor,
          updated_at: stamp,
          // A class scan that was late stays late; a check-in the admin gives is on time.
          ...(ready && (opd || (!e?.in_at && !body.at)) ? onTimePatch(true) : {}),
        };
        if (!(await saveOpd(e, userId, patch))) return false;
        if (!e?.in_at) made?.add(userId);
        return true;
      }
      case "absent":
        // OPD: they did not come. A row with no times says so, by whom and when.
        if (!mayMark(e, userId) || (e && !e.in_at)) return false;
        return saveOpd(e, userId, { in_at: null, in_method: null, out_at: null, out_method: null, note: note ?? ABSENT_NOTE, marked_by: actor, updated_at: stamp, ...(ready ? onTimePatch(false) : {}) });
      case "clear":
        if (!e) return false;
        if (opd) return ifSame(db, e, null);
        must(await db.from("clinic_attendance").delete().eq("id", e.id), null);
        return true;
      case "in": {
        // Online present, marked IN by hand: they came in person. It turns in person, time picked or not.
        if (e?.mode === "online") {
          wrote(await db.from("clinic_attendance").update({ ...onlineToInPerson(e, at!, note ?? e.note ?? null, actor, stamp), ...(body.onTime === undefined ? {} : onTimePatch(body.onTime)) }).eq("id", e.id), null);
          return true;
        }
        const plan = planHandIn(e, Date.parse(at!), Boolean(body.at));
        if (plan.do === "refuse") return false;
        if (plan.do === "keep") {
          // No time was chosen and a check-in is already there (their own scan): the time stays. "On time" and a note are still saved.
          const extra = { ...(body.onTime === undefined ? {} : onTimePatch(body.onTime)), ...(note ? { note } : {}) };
          if (!Object.keys(extra).length) return false;
          wrote(await db.from("clinic_attendance").update({ ...extra, updated_at: stamp }).eq("id", e!.id), null);
          return true;
        }
        const patch = { in_at: at, in_method: "manual", note: note ?? e?.note ?? null, marked_by: actor, updated_at: stamp, ...(body.onTime === undefined ? {} : onTimePatch(body.onTime)) };
        if (e) wrote(await db.from("clinic_attendance").update(patch).eq("id", e.id), null);
        else {
          const r = (await db.from("clinic_attendance").insert({ session_id: sessionId, user_id: userId, ...patch })) as Write;
          // The student's own scan landed first: leave it.
          if (r.error?.code === "23505") return false;
          wrote(r, null);
        }
        if (plan.made) made?.add(userId);
        return true;
      }
      case "out": {
        const plan = planHandOut(e, Date.parse(at!), Boolean(body.at));
        if (plan.do !== "set" || !e) return false;
        wrote(await db.from("clinic_attendance").update({ out_at: at, out_method: "manual", note: note ?? e.note ?? null, marked_by: actor, updated_at: stamp }).eq("id", e.id), null);
        if (plan.made) made?.add(userId);
        return true;
      }
      case "on_time":
        if (!e?.in_at) return false;
        wrote(await db.from("clinic_attendance").update({ ...onTimePatch(true), ...(note ? { note } : {}), updated_at: stamp }).eq("id", e.id), null);
        return true;
      case "clear_out":
        // Only a check-out added by hand or with the Leave button; the student's own scan in stays.
        // Online present keeps its times (Clear removes it instead).
        if (!e?.out_at || (e.out_method !== "manual" && e.out_method !== "tap") || e.mode === "online") return false;
        // With `note` sent (even empty), the note goes back to it: Undo of a check-out takes the note typed with it away too.
        wrote(await db.from("clinic_attendance").update({ out_at: null, out_method: null, marked_by: actor, updated_at: stamp, ...(body.note === undefined ? {} : { note }) }).eq("id", e.id), null);
        return true;
      case "late_rule":
        if (!e?.on_time) return false;
        wrote(await db.from("clinic_attendance").update({ ...onTimePatch(false), updated_at: stamp }).eq("id", e.id), null);
        return true;
    }
  };

  const changed = new Set<string>();
  for (const part of chunk(ids, 20)) (await Promise.all(part.map(async (id) => ((await one(id)) ? id : null)))).forEach((id) => id && changed.add(id));
  return changed;
}

/**
 * Everyone present and on time, in one press. "checked_in": every student
 * with an IN is counted on time. "expected": also every expected student with
 * no IN gets one at the start (the Start press, else the planned start).
 * Who did it and when is saved on each row. Undo: Use the late rule, or Clear.
 */
export async function markAllOnTime(db: Db, sessionId: string, body: ClinicOnTimeAllBody, actor: string, now: number): Promise<ClinicBulkMarkResult> {
  const row = await sessionRow(db, sessionId);
  const t = trackingOf(row);
  if (!t.ready) throw notReady();
  const live = await liveAttendance(db, sessionId, now);
  const came = live.rows.filter((r) => r.inAt && !r.onTime).map((r) => r.userId);
  // Expected and not in: not on leave, not "not your day", not cancelled.
  const missing = body.scope === "expected" ? live.rows.filter((r) => !r.inAt && (r.status === "upcoming" || r.status === "absent")).map((r) => r.userId) : [];
  await assertPapersFirst(db, row, missing);
  let changed = 0;
  let skipped = 0;
  if (came.length) {
    const r = await bulkMark(db, sessionId, { userIds: came, action: "on_time", note: body.note }, actor, now);
    changed += r.changed;
    skipped += r.skipped;
  }
  if (missing.length) {
    const s = toSession(row);
    const at = new Date(lateBase(s, t.startedAt)).toISOString();
    const r = await bulkMark(db, sessionId, { userIds: missing, action: "in", at, onTime: true, note: body.note?.trim() || "Marked present by the admin" }, actor, now);
    changed += r.changed;
    skipped += r.skipped;
  }
  return { changed, skipped, live: await liveAttendance(db, sessionId, now) };
}

/* ------------------------------------------------ attendance by session */

const KINDS: readonly ClinicKind[] = ["opd_morning", "opd_evening", "class", "online_class", "early_class", "other"];

/**
 * Every session of a cohort between two dates (default: the last 30 days and
 * the next 7), newest first, each by the title the admin gave it, with its
 * counts and tracking. `q` finds a title; `kind` keeps one kind.
 */
export async function sessionAttendanceList(db: Db, cohort: string | null | undefined, opts: { from?: string | null; to?: string | null; q?: string | null; kind?: string | null }, now: number): Promise<ClinicSessionAttendanceList> {
  const today = todayOf(now);
  const from = opts.from && isDate(opts.from) ? opts.from : addDays(today, -30);
  const to = opts.to && isDate(opts.to) ? opts.to : addDays(today, 7);
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  if (!cohortId) return { v: 1, cohorts, cohortId: null, from, to, sessions: [] };
  if (to < from) throw new ApiFail("bad_request", "The end date is before the start date.", { fields: ["to"] });
  if (daysBetween(from, to) > 400) throw new ApiFail("bad_request", "Pick a shorter date range.");
  const b = await loadBundle(db, cohortId, undefined, { now });
  const people = await cohortStudents(db, cohortId);
  const needle = (opts.q ?? "").trim().toLowerCase();
  const kind = KINDS.includes(opts.kind as ClinicKind) ? (opts.kind as ClinicKind) : null;
  const rows = b.sessions.filter((r) => r.date >= from && r.date <= to && (!kind || r.kind === kind) && (!needle || r.title.toLowerCase().includes(needle)));
  const sessions = bySchedule(rows.map((row) => ({ ...toSession(row), tracking: trackingWire(row, now, b.settings.late_minutes), counts: liveRows(b, row, people, now).counts }))).reverse();
  return { v: 1, cohorts, cohortId, from, to, sessions };
}

export async function attendanceCsvFor(db: Db, sessionId: string, now: number): Promise<ClinicAttendanceCsv> {
  const live = await liveAttendance(db, sessionId, now);
  return { filename: csvName(live), csv: attendanceCsv(live) };
}

/* ------------------------------------------- check everyone out, full */

/**
 * Check everyone out: every student checked in with no check-out gets one by
 * hand, at `at` (default: the planned end, or now while the session is still
 * running), saved with who did it and when. Nobody ends as "No scan out".
 * Students on approved leave or approved early leave are left as they are.
 * Needs no new columns, so it works before the database step too.
 */
export async function checkOutAll(db: Db, sessionId: string, body: ClinicCheckOutAllBody, actor: string, now: number): Promise<ClinicBulkMarkResult> {
  const row = await sessionRow(db, sessionId);
  const live = await liveAttendance(db, sessionId, now);
  const ids = checkOutTargets(live.rows).map((r) => r.userId);
  const skipped = live.rows.filter((r) => r.inAt && !r.outAt).length - ids.length;
  if (!ids.length) return { changed: 0, skipped, live };
  const end = sessionTimes(toSession(row)).endsAt;
  const at = body.at ?? new Date(Math.min(now, end)).toISOString();
  const changed = await markMany(db, row, { userIds: ids, action: "out", at, ...(body.note ? { note: body.note } : {}) }, actor, now);
  return { changed: changed.size, skipped: skipped + ids.length - changed.size, live: await liveAttendance(db, sessionId, now) };
}

/**
 * Give full attendance: for the students chosen (who checked in, or everyone
 * expected), a check-in at the planned start if missing, a check-out at the
 * planned end if missing, and counted on time, all by hand with who and when.
 * Approved leave and approved early leave are never touched. Before the
 * database step the times are still filled; only "on time" waits
 * (`onTimeSaved: false`).
 */
export async function giveFullAttendance(db: Db, sessionId: string, body: ClinicOnTimeAllBody, actor: string, now: number): Promise<ClinicBulkMarkResult> {
  const row = await sessionRow(db, sessionId);
  const ready = trackingOf(row).ready;
  const s0 = toSession(row);
  if (s0.status === "cancelled") throw new ApiFail("conflict", "This session was cancelled.");
  if (s0.date > todayOf(now) || now < sessionTimes(s0).startsAt) throw new ApiFail("conflict", "This session has not started yet. Give full attendance once it has.");
  const live = await liveAttendance(db, sessionId, now);
  const targets = fullTargets(live.rows, body.scope);
  const left = (body.scope === "checked_in" ? live.rows.filter((r) => r.inAt) : live.rows.filter((r) => r.status !== "not_required" && r.status !== "cancelled")).length - targets.length;
  const s = toSession(row);
  const t = sessionTimes(s);
  const note = body.note?.trim() || undefined;
  const changed = new Set<string>();
  const add = (x: Set<string>) => x.forEach((id) => changed.add(id));
  const noIn = targets.filter((r) => !r.inAt).map((r) => r.userId);
  if (noIn.length) add(await markMany(db, row, { userIds: noIn, action: "in", at: new Date(t.startsAt).toISOString(), ...(ready ? { onTime: true } : {}), note: note ?? "Full attendance by the admin" }, actor, now));
  const late = targets.filter((r) => r.inAt && !r.onTime).map((r) => r.userId);
  if (ready && late.length) add(await markMany(db, row, { userIds: late, action: "on_time" }, actor, now));
  // Still running: no check-out in the future. They are left for the end (Check everyone out then).
  const running = now < t.endsAt;
  const noOut = running ? [] : targets.filter((r) => !r.outAt).map((r) => r.userId);
  if (noOut.length) add(await markMany(db, row, { userIds: noOut, action: "out", at: new Date(t.endsAt).toISOString(), ...(note ? { note } : {}) }, actor, now));
  return { changed: changed.size, skipped: left + targets.length - changed.size, live: await liveAttendance(db, sessionId, now), onTimeSaved: ready, ...(running ? { outLater: true } : {}) };
}
