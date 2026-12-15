import { instant, localDate, localTime } from "./time";

/**
 * Attendance tracking the admin controls: THE rules for when a session takes
 * scans and when a student is late. Every screen, route and export asks here
 * (through attendance.ts), so they never disagree.
 *
 *   Before the database step (supabase/migrations_pending/2026_12_06_attendance_tracking.sql)
 *   the session rows have no tracking columns: scanning opens 30 minutes before
 *   the planned start and closes 60 minutes after the end, and lateness counts
 *   from the planned start. Nothing changes for anyone.
 *
 *   After it: no scans until the admin presses Start tracking. Late means IN
 *   more than the cohort's grace minutes after that press or the planned start,
 *   whichever is later (the planned start when nobody pressed it). Stop tracking ends
 *   IN; OUT stays open until the usual close (60 minutes after the end).
 *   Start can be pressed any time on the session's day before it closes, however
 *   early; students can scan in straight away and anyone in before the planned
 *   start is on time.
 *   End session (2026_12_14_attendance_end_session.sql) ends IN and OUT at once:
 *   the session is "ended" and takes no scans until the admin presses Reopen.
 *   An admin's "count as on time" on a student's row always wins.
 *
 * No server-only imports: the website's client screens read these too.
 */

/** Scanning opens 30 minutes before start and closes 60 minutes after end (before tracking is ready). */
export const OPEN_BEFORE_MIN = 30;
export const CLOSE_AFTER_MIN = 60;

export const NOT_STARTED_MESSAGE = "Attendance has not started yet. Wait for your teacher to start it.";
/** The admin's Show code before Start (no word about the old 30 minute window). */
export const PRESS_START_MESSAGE = "Attendance has not started yet. Press Start tracking first.";
export const STOPPED_MESSAGE = "Check-in has ended for this session. Ask the admin to mark you.";
/** A student's scan after End session. */
export const ENDED_MESSAGE = "This session has ended, so scanning is closed. Ask the admin if you need a change.";
/** The admin's Show code after End session. */
export const ENDED_CODE_MESSAGE = "This session has ended. Press Reopen to take scans again.";

type Times = { date: string; start: string; end: string };

export function sessionTimes(s: Times) {
  const startsAt = instant(s.date, s.start);
  const endsAt = instant(s.date, s.end);
  return { startsAt, endsAt, opensAt: startsAt - OPEN_BEFORE_MIN * 60_000, closesAt: endsAt + CLOSE_AFTER_MIN * 60_000 };
}

/** A session's tracking, read from its row. `ready` is false before the database step. */
export type SessionTracking = {
  ready: boolean;
  startedAt: string | null;
  startedBy: string | null;
  stoppedAt: string | null;
  stoppedBy: string | null;
  /** End session pressed (null before the End database step, or when not ended). */
  endedAt?: string | null;
  endedBy?: string | null;
  /** The End columns are there (the End database step ran). */
  endReady?: boolean;
};

export const NO_TRACKING: SessionTracking = { ready: false, startedAt: null, startedBy: null, stoppedAt: null, stoppedBy: null, endedAt: null, endedBy: null, endReady: false };

/** The new session columns (all null until the admin presses Start). */
export type TrackingColumns = {
  tracking_started_at?: string | null;
  tracking_started_by?: string | null;
  tracking_stopped_at?: string | null;
  tracking_stopped_by?: string | null;
  tracking_ended_at?: string | null;
  tracking_ended_by?: string | null;
};

/**
 * The tracking of a session row read with select("*"). The database answers
 * every column, null or not, so a row without the key means the column is
 * not there yet (the SQL has not run).
 */
export function trackingOf(row: object | null | undefined): SessionTracking {
  if (!row || !("tracking_started_at" in row)) return NO_TRACKING;
  const r = row as TrackingColumns;
  return {
    ready: true,
    startedAt: r.tracking_started_at ?? null,
    startedBy: r.tracking_started_by ?? null,
    stoppedAt: r.tracking_stopped_at ?? null,
    stoppedBy: r.tracking_stopped_by ?? null,
    endedAt: r.tracking_ended_at ?? null,
    endedBy: r.tracking_ended_by ?? null,
    endReady: "tracking_ended_at" in row,
  };
}

/** The attendance row's own "count as on time" (after the database step). */
export type OnTimeColumns = { on_time?: boolean | null; on_time_by?: string | null; on_time_at?: string | null };

/* ------------------------------------------------------------ lateness */

/**
 * The moment lateness counts from: whichever is later, the Start press or the
 * planned start. A late Start moves it later; an early Start never makes
 * anyone late before the planned start.
 */
export function lateBase(s: Pick<Times, "date" | "start">, startedAt?: string | null): number {
  const planned = instant(s.date, s.start);
  const pressed = startedAt ? Date.parse(startedAt) : NaN;
  return Number.isNaN(pressed) ? planned : Math.max(pressed, planned);
}

/** The last IN time that is still on time. */
export function onTimeUntil(s: Pick<Times, "date" | "start">, lateMinutes: number, startedAt?: string | null): number {
  return lateBase(s, startedAt) + Math.max(0, lateMinutes) * 60_000;
}

/**
 * THE late rule. Late only with an IN time more than the grace minutes after
 * the base, and never when the admin counted the student as on time.
 */
export function lateAt(x: { inAt: string | null; session: Pick<Times, "date" | "start">; lateMinutes: number; startedAt?: string | null; onTime?: boolean | null }): boolean {
  if (!x.inAt || x.onTime === true) return false;
  return Date.parse(x.inAt) > onTimeUntil(x.session, x.lateMinutes, x.startedAt);
}

/* ------------------------------------------------------------- scanning */

/**
 * Where a session stands for marking now:
 *   legacy: before the database step (the old 30/60 minute window);
 *   not_started, tracking, stopped (IN ended, OUT still open), ended (End session:
 *   no scans at all), closed, cancelled.
 */
export type TrackingState = "legacy" | "not_started" | "tracking" | "stopped" | "ended" | "closed" | "cancelled";

export type ScanGate = { state: TrackingState; in: boolean; out: boolean };

export function scanGate(s: Times & { status: "scheduled" | "cancelled" }, t: SessionTracking | null | undefined, now: number): ScanGate {
  if (s.status === "cancelled") return { state: "cancelled", in: false, out: false };
  const { opensAt, closesAt } = sessionTimes(s);
  if (!t?.ready) {
    const open = now >= opensAt && now <= closesAt;
    return { state: open ? "legacy" : now > closesAt ? "closed" : "legacy", in: open, out: open };
  }
  if (now > closesAt) return { state: "closed", in: false, out: false };
  if (!t.startedAt) return { state: "not_started", in: false, out: false };
  const started = Date.parse(t.startedAt);
  if (now < started) return { state: "not_started", in: false, out: false };
  const ended = t.endedAt ? Date.parse(t.endedAt) : NaN;
  if (!Number.isNaN(ended) && now >= ended) return { state: "ended", in: false, out: false };
  const stopped = t.stoppedAt ? Date.parse(t.stoppedAt) : NaN;
  if (!Number.isNaN(stopped) && now >= stopped) return { state: "stopped", in: false, out: true };
  return { state: "tracking", in: true, out: true };
}

/** Takes any scan now (IN or OUT). */
export function gateOpen(g: ScanGate): boolean {
  return g.in || g.out;
}

/**
 * May the admin press Start now? Any time on the session's day (clinic time),
 * however early, until the close. Never on a later day than today.
 */
export function canStart(s: Times & { status: "scheduled" | "cancelled" }, now: number): { ok: true } | { ok: false; message: string } {
  if (s.status === "cancelled") return { ok: false, message: "This session was cancelled." };
  const { closesAt } = sessionTimes(s);
  if (s.date > localDate(now)) return { ok: false, message: "You can start tracking on the day of the session." };
  if (now > closesAt) return { ok: false, message: "This session is over. Mark students by hand instead." };
  return { ok: true };
}

/** "9:40 am" in India time. */
function clock(iso: string): string {
  const [h, m] = localTime(Date.parse(iso)).split(":").map(Number) as [number, number];
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

/**
 * What a student is told when the admin stopped check-in or ended the session
 * (round 15). Null otherwise, so the field is left out. No dashes.
 */
export function studentCheckIn(t: SessionTracking, g: ScanGate, my: { inAt: string | null; outAt: string | null }): { state: "stopped" | "ended"; at: string; line: string } | null {
  if (g.state === "ended" && t.endedAt) return { state: "ended", at: t.endedAt, line: `The admin ended this session at ${clock(t.endedAt)}.` };
  if (g.state === "stopped" && t.stoppedAt) {
    const tail = my.inAt ? (my.outAt ? "" : " You can still scan OUT.") : " If you are here, tell the admin.";
    return { state: "stopped", at: t.stoppedAt, line: `Check-in closed at ${clock(t.stoppedAt)}.${tail}` };
  }
  return null;
}

/** "Tracking since 8:12 am", "Not started", "Ended at 9:40 am": the admin's one line. */
export function trackingLine(t: SessionTracking, g: ScanGate): string {
  if (g.state === "cancelled") return "Cancelled";
  if (!t.ready) return "Opens 30 minutes before the start";
  if (g.state === "tracking" && t.startedAt) return `Tracking since ${clock(t.startedAt)}`;
  if (g.state === "ended" && t.endedAt) return `Ended at ${clock(t.endedAt)}`;
  if (g.state === "stopped" && t.stoppedAt) return `Check-in ended at ${clock(t.stoppedAt)}, check-out still open`;
  if (g.state === "closed") return t.startedAt ? `Ended${t.endedAt ? ` at ${clock(t.endedAt)}` : t.stoppedAt ? ` at ${clock(t.stoppedAt)}` : ""}` : "Not tracked";
  return "Not started";
}

/** May the admin press End session now? Tracking started, not ended, not over, not cancelled. */
export function canEnd(s: Times & { status: "scheduled" | "cancelled" }, t: SessionTracking, now: number): boolean {
  if (s.status === "cancelled" || !t.ready || !t.startedAt || t.endedAt) return false;
  return now <= sessionTimes(s).closesAt;
}

/** May the admin press Reopen now? Ended, still the session's own day (clinic time) and not past the close. */
export function canReopen(s: Times & { status: "scheduled" | "cancelled" }, t: SessionTracking, now: number): boolean {
  if (s.status === "cancelled" || !t.endReady || !t.endedAt) return false;
  return localDate(now) === s.date && now <= sessionTimes(s).closesAt;
}
