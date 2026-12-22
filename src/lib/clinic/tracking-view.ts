import type { ClinicAttendanceRow, ClinicLiveAttendance, ClinicTracking } from "@/lib/app-api/contract";
import { MARK_LABEL } from "./attendance";
import { canEnd, canReopen, canStart, onTimeUntil, scanGate, trackingLine, trackingOf, type OnTimeColumns } from "./tracking";
import { isOpdKind } from "./scannable";
import { hhmm, localDate, localTime } from "./time";
import type { SessionRow } from "./types";

export const OPD_BY_ADMIN = "Marked by the admin";

/** The tracking a session answers with (admin screens). Pure: no database. */
export function trackingWire(row: SessionRow, now: number, lateMinutes?: number): ClinicTracking {
  const t = trackingOf(row);
  const s = { date: row.date, start: hhmm(row.start_time), end: hhmm(row.end_time), status: row.status };
  // OPD attendance is marked by the admin: nothing to start, no scans, no code (owner, 23 Dec 2026).
  if (isOpdKind(row.kind)) return { ready: t.ready, state: row.status === "cancelled" ? "cancelled" : "closed", startedAt: null, stoppedAt: null, line: row.status === "cancelled" ? "Cancelled" : OPD_BY_ADMIN, onTimeUntil: null, canStart: false, endedAt: null, canEnd: false, canReopen: false };
  const g = scanGate(s, t, now);
  const until = lateMinutes === undefined ? null : new Date(onTimeUntil(s, lateMinutes, t.startedAt)).toISOString();
  return {
    ready: t.ready,
    state: g.state,
    startedAt: t.startedAt,
    stoppedAt: t.stoppedAt,
    line: trackingLine(t, g),
    onTimeUntil: t.ready && !t.startedAt ? null : until,
    canStart: t.ready && !t.startedAt && canStart(s, now).ok,
    endedAt: t.endedAt ?? null,
    canEnd: canEnd(s, t, now),
    canReopen: canReopen(s, t, now),
  };
}

/** The on-time fields of one live row (ids; liveAttendance swaps in names). */
export function onTimeOf(att: (OnTimeColumns & object) | null): Pick<ClinicAttendanceRow, "onTime" | "onTimeBy" | "onTimeAt"> {
  if (!att || !("on_time" in att)) return {};
  return { onTime: att.on_time === true, onTimeBy: att.on_time ? (att.on_time_by ?? null) : null, onTimeAt: att.on_time ? (att.on_time_at ?? null) : null };
}

/* ------------------------------------------------- who the one-press acts on */

type Live = Pick<ClinicAttendanceRow, "userId" | "status" | "inAt" | "outAt" | "earlyLeaveAt" | "onTime">;
/** Never touched by the one-press actions: approved leave, approved early leave (it keeps its own status). */
const untouchable = (r: Live) => r.status === "on_leave" || Boolean(r.earlyLeaveAt);

/** Check everyone out: checked in, no check-out yet. */
export function checkOutTargets<R extends Live>(rows: readonly R[]): R[] {
  return rows.filter((r) => r.inAt && !r.outAt && !untouchable(r));
}

/** Give full attendance: everyone who checked in, or everyone expected (not "not your day", not cancelled). */
export function fullTargets<R extends Live>(rows: readonly R[], scope: "checked_in" | "expected"): R[] {
  return rows.filter((r) => !untouchable(r) && (scope === "checked_in" ? Boolean(r.inAt) : r.status !== "not_required" && r.status !== "cancelled"));
}

/** The counts the end-of-session presses act on (so every screen shows the server's numbers). */
export function endCounts<R extends Live>(rows: readonly R[]): { checkOut: number; checkedIn: number; expected: number } {
  return { checkOut: checkOutTargets(rows).length, checkedIn: fullTargets(rows, "checked_in").length, expected: fullTargets(rows, "expected").length };
}

/* ----------------------------------------------------------------- CSV */

const cell = (v: string | number | null | undefined): string => {
  const s = v === null || v === undefined ? "" : String(v);
  // A cell that starts like a formula is kept as text in a spreadsheet.
  const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

/** Rows that do not count (yet): the plain word. */
const OTHER: Partial<Record<ClinicAttendanceRow["status"], string>> = { upcoming: "Not yet", in: "In", cancelled: "Cancelled", not_required: "Not required" };

const clock = (iso: string | null) => (iso ? localTime(Date.parse(iso)) : "");

/** "2026-11-16 OPD morning.csv": the session's own title, safe as a file name. */
export function csvName(live: Pick<ClinicLiveAttendance, "session">): string {
  const title = (live.session.title || "Session").replace(/[^A-Za-z0-9 _()-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "Session";
  return `${live.session.date} ${title}.csv`;
}

/** One row per student: in and out times (clinic time), late, by hand, on time by, note. */
export function attendanceCsv(live: ClinicLiveAttendance): string {
  const head = ["Session", "Date", "Day", "Planned", "Started", "Student", "Roll", "Status", "In", "Out", "Minutes", "Late", "By hand", "Counted on time by", "Note", "Online"];
  const s = live.session;
  const started = live.tracking?.startedAt ? `${localDate(Date.parse(live.tracking.startedAt))} ${clock(live.tracking.startedAt)}` : "";
  const lines = [head.map(cell).join(",")];
  for (const r of live.rows) {
    lines.push(
      [
        s.title,
        s.date,
        new Date(`${s.date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", timeZone: "UTC" }),
        `${s.start} to ${s.end}`,
        started,
        r.name ?? "Student",
        r.roll,
        r.mark ? MARK_LABEL[r.mark] : (OTHER[r.status] ?? r.status),
        clock(r.inAt),
        clock(r.outAt),
        r.minutes,
        r.late ? "Yes" : "No",
        r.manual ? "Yes" : "No",
        r.onTime ? `${r.onTimeBy ?? "Admin"}${r.onTimeAt ? ` at ${clock(r.onTimeAt)}` : ""}` : "",
        r.note,
        // Online present (watched the recording) counts as present; "Waiting" until the class is over.
        r.online ? "Yes" : r.onlineHeld ? "Waiting" : "",
      ]
        .map(cell)
        .join(","),
    );
  }
  return `${lines.join("\r\n")}\r\n`;
}
