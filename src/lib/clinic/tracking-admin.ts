import "server-only";
import type { ClinicAttendanceCsv, ClinicBulkMarkBody, ClinicBulkMarkResult, ClinicKind, ClinicLiveAttendance, ClinicOnTimeAllBody, ClinicSessionAttendanceList, ClinicTrackingBody } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { liveAttendance, liveRows } from "./admin";
import { adminCohort, assertSandbox, chunk, cohortStudents, loadBundle, must, todayOf, type Db, type Person } from "./data";
import { newSecret } from "./qr";
import { addDays, daysBetween, isDate } from "./time";
import { bySchedule, toSession } from "./timetable";
import { canStart, lateBase, sessionTimes, trackingOf } from "./tracking";
import { attendanceCsv, csvName, trackingWire } from "./tracking-view";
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
  const stamp = new Date(now).toISOString();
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

/* -------------------------------------------------- marks, many at once */

type Mark = AttendanceRow & { on_time?: boolean | null };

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
  const ready = trackingOf(row).ready;
  const wantsOnTime = body.action === "on_time" || body.action === "late_rule" || body.onTime !== undefined;
  if (wantsOnTime && !ready) throw notReady();
  const ids = [...new Set(body.userIds)];
  const people = new Set((await peopleOf(db, row.cohort_ids)).map((p) => p.userId));
  if (!ids.every((id) => people.has(id))) throw new ApiFail("bad_request", "One of those students is not in this session's cohort.", { fields: ["userIds"] });

  const existing = new Map<string, Mark>();
  for (const part of chunk(ids)) for (const a of must(await db.from("clinic_attendance").select("*").eq("session_id", sessionId).in("user_id", part), [] as Mark[])) existing.set(a.user_id, a);

  const at = body.action === "in" || body.action === "out" ? new Date(markTime(row, body.at, now)).toISOString() : null;
  const stamp = new Date(now).toISOString();
  const note = body.note?.trim() || null;
  const onTimePatch = (on: boolean) => (on ? { on_time: true, on_time_by: actor, on_time_at: stamp } : { on_time: false, on_time_by: null, on_time_at: null });

  const one = async (userId: string): Promise<boolean> => {
    const e = existing.get(userId) ?? null;
    switch (body.action) {
      case "clear":
        if (!e) return false;
        must(await db.from("clinic_attendance").delete().eq("id", e.id), null);
        return true;
      case "in": {
        if (e?.out_at && Date.parse(e.out_at) < Date.parse(at!)) return false;
        const patch = { in_at: at, in_method: "manual", note: note ?? e?.note ?? null, marked_by: actor, updated_at: stamp, ...(body.onTime === undefined ? {} : onTimePatch(body.onTime)) };
        if (e) wrote(await db.from("clinic_attendance").update(patch).eq("id", e.id), null);
        else {
          const r = (await db.from("clinic_attendance").insert({ session_id: sessionId, user_id: userId, ...patch })) as Write;
          // The student's own scan landed first: leave it.
          if (r.error?.code === "23505") return false;
          wrote(r, null);
        }
        return true;
      }
      case "out": {
        if (!e?.in_at || Date.parse(e.in_at) > Date.parse(at!)) return false;
        wrote(await db.from("clinic_attendance").update({ out_at: at, out_method: "manual", note: note ?? e.note ?? null, marked_by: actor, updated_at: stamp }).eq("id", e.id), null);
        return true;
      }
      case "on_time":
        if (!e?.in_at) return false;
        wrote(await db.from("clinic_attendance").update({ ...onTimePatch(true), ...(note ? { note } : {}), updated_at: stamp }).eq("id", e.id), null);
        return true;
      case "late_rule":
        if (!e?.on_time) return false;
        wrote(await db.from("clinic_attendance").update({ ...onTimePatch(false), updated_at: stamp }).eq("id", e.id), null);
        return true;
    }
  };

  let changed = 0;
  for (const part of chunk(ids, 20)) changed += (await Promise.all(part.map(one))).filter(Boolean).length;
  return { changed, skipped: ids.length - changed, live: await liveAttendance(db, sessionId, now) };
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
  let changed = 0;
  let skipped = 0;
  if (came.length) {
    const r = await bulkMark(db, sessionId, { userIds: came, action: "on_time", note: body.note }, actor, now);
    changed += r.changed;
    skipped += r.skipped;
  }
  if (body.scope === "expected") {
    // Expected and not in: not on leave, not "not your day", not cancelled.
    const missing = live.rows.filter((r) => !r.inAt && (r.status === "upcoming" || r.status === "absent")).map((r) => r.userId);
    if (missing.length) {
      const s = toSession(row);
      const at = new Date(lateBase(s, t.startedAt)).toISOString();
      const r = await bulkMark(db, sessionId, { userIds: missing, action: "in", at, onTime: true, note: body.note?.trim() || "Marked present by the admin" }, actor, now);
      changed += r.changed;
      skipped += r.skipped;
    }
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
  const b = await loadBundle(db, cohortId);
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
