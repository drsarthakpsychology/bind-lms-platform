import "server-only";
import type { ClinicAttendanceRangeCsv } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { liveRows } from "./admin";
import { adminCohort, cohortStudents, loadBundle, namesOf, type Db } from "./data";
import { daysBetween, isDate } from "./time";
import { bySchedule, toSession } from "./timetable";
import { attendanceCsv, trackingWire } from "./tracking-view";

/** The longest range one export takes (a semester fits; a bigger file is slow on a phone). */
export const RANGE_MAX_DAYS = 186;

/**
 * Attendance across every session of a cohort between two dates (both
 * included), oldest first: one spreadsheet, the same columns and the same
 * formula-safe cells as one session's CSV. Read only. The routes allow the
 * Super Admin only.
 */
export async function rangeAttendanceCsv(db: Db, cohort: string | null | undefined, from: string | null | undefined, to: string | null | undefined, now: number): Promise<ClinicAttendanceRangeCsv> {
  if (!isDate(from)) throw new ApiFail("bad_request", "Pick a start date.", { fields: ["from"] });
  if (!isDate(to)) throw new ApiFail("bad_request", "Pick an end date.", { fields: ["to"] });
  if (to < from) throw new ApiFail("bad_request", "The end date is before the start date.", { fields: ["to"] });
  if (daysBetween(from, to) > RANGE_MAX_DAYS) throw new ApiFail("bad_request", `Pick ${RANGE_MAX_DAYS} days or fewer.`, { fields: ["to"] });
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  if (!cohortId) throw new ApiFail("not_found", "Make a cohort first.");
  const b = await loadBundle(db, cohortId, undefined, { now });
  const people = await cohortStudents(db, cohortId);
  const rows = bySchedule(b.sessions.filter((r) => r.date >= from && r.date <= to).map((row) => ({ row, date: row.date, start: toSession(row).start })));
  const built = rows.map(({ row }) => ({ row, ...liveRows(b, row, people, now) }));
  // "Counted on time by": the admin's name, not an id (one lookup for the whole file).
  const by = await namesOf(db, [...new Set(built.flatMap((x) => x.rows.map((r) => r.onTimeBy).filter((v): v is string => Boolean(v))))]);
  // Each session's file is its header line, then its rows. Only the first line is cut (the header has no line
  // breaks), so a note with line breaks inside quotes stays whole.
  const cut = (csv: string) => {
    const i = csv.indexOf("\r\n");
    return { head: csv.slice(0, i), body: csv.slice(i + 2) };
  };
  const head = cut(attendanceCsv({ v: 1, session: { id: "", cohortIds: [], date: from, start: "", end: "", kind: "class", title: "", place: null, onlineLink: null, compulsory: false, status: "scheduled", origin: "timetable", note: null, movedFrom: null, batch: null }, open: false, lateMinutes: 0, rows: [], counts: { expected: 0, in: 0, out: 0, late: 0, onLeave: 0, missing: 0 } })).head;
  let body = "";
  for (const x of built) {
    for (const r of x.rows) if (r.onTimeBy) r.onTimeBy = by.get(r.onTimeBy)?.name ?? "Admin";
    body += cut(attendanceCsv({ v: 1, session: toSession(x.row), open: false, lateMinutes: b.settings.late_minutes, rows: x.rows, counts: x.counts, tracking: trackingWire(x.row, now, b.settings.late_minutes) })).body;
  }
  const name = (cohorts.find((c) => c.id === cohortId)?.name ?? "Cohort").replace(/[^A-Za-z0-9 _()-]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 40) || "Cohort";
  return { filename: `${name} attendance ${from} to ${to}.csv`, csv: `${head}\r\n${body}`, sessions: built.length };
}
