import { BATCH_LABEL, LEAVE_STATUS_LABEL, askLine, cases, caseTarget, extraCases } from "@/components/clinic/format";
import type { FindChip } from "@/lib/admin/find";
import { cohortAverage } from "@/lib/clinic/attendance";
import type { ClinicStudentDetail, ClinicTrackerRow, ClinicVisit } from "@/lib/clinic/types";
import { csvCell } from "@/lib/insights/learning";

/**
 * Trackers: the plain parts (totals, the filter chips, the download, the
 * message drafts). A plain file because the server page calls some of these
 * and the list itself is a client component.
 */

export function cohortTotals(rows: ClinicTrackerRow[]) {
  // Students who do not do OPD are left out of the case numbers.
  const sum = (f: (r: ClinicTrackerRow) => number) => rows.reduce((n, r) => n + f(r), 0);
  return {
    attendance: cohortAverage(rows.map((r) => r.attendance)),
    casesDone: sum((r) => (r.opd === false ? 0 : r.cases.done)),
    casesTotal: sum((r) => (r.opd === false ? 0 : r.cases.total)),
    logsDue: sum((r) => r.visits.due),
    noLeaves: rows.filter((r) => r.leave.left <= 0).length,
  };
}

/** `?show=` values: low, logs, noleave. `min`: the attendance this batch needs (the admin sets it). */
export const trackerChips = (min: number): FindChip<ClinicTrackerRow>[] => [
  { id: "all", label: "Everyone" },
  { id: "low", label: `Under ${min}%`, test: (r) => r.attendance.percent !== null && r.attendance.percent < min },
  { id: "logs", label: "Case counts due", test: (r) => r.visits.due > 0 },
  { id: "noleave", label: "No leaves left", test: (r) => r.leave.left <= 0 },
];

/** The list on screen as a spreadsheet file. Names go through csvCell, which stops spreadsheet formulas. */
export function trackerCsv(rows: readonly ClinicTrackerRow[]): string {
  const head = ["Name", "Roll", "Batch", "Attendance %", "Absent", "Leaves left", "Leaves allowed", "Cases done", "Cases total", "OPD visits done", "OPD visits planned", "Case counts due", "Visits missed"];
  const lines = [head.join(",")];
  for (const r of rows) {
    lines.push(
      [r.name ?? "", r.roll ?? "", r.batch ? BATCH_LABEL[r.batch] : "", r.attendance.percent ?? "", r.attendance.absent, r.leave.left, r.leave.allowance, r.opd === false ? "Not doing OPD" : r.cases.done, r.opd === false ? "" : r.cases.total, r.visits.done, r.visits.planned, r.visits.due, r.visits.missed]
        .map((v) => (typeof v === "number" ? String(v) : csvCell(v)))
        .join(","),
    );
  }
  return `${lines.join("\r\n")}\r\n`;
}

/** The first draft of a message to the students under a chip. The admin reads and edits it before it goes. */
export function trackerDraft(chip: string, min: number): { who: string; title: string; text: string } | null {
  if (chip === "low") return { who: `have attendance under ${min}%`, title: "Your clinic attendance", text: `Your clinic attendance is under ${min} percent.\n\nPlease come to the coming sessions. If something is stopping you, tell the staff.` };
  if (chip === "noleave") return { who: "have no leaves left", title: "Your leaves", text: "You have no leaves left for the clinic.\n\nPlease plan to come to every session. Tell the staff if you need help." };
  return null;
}

/** One OPD day in plain words: the case count sent, or what is still open. */
export function visitWords(v: Pick<ClinicVisit, "state" | "log" | "sent" | "notMarked">): string {
  if (v.log) return v.log.absent ? "Absent, counted as a leave" : cases(v.log.cases);
  if (v.state === "upcoming") return "Coming up";
  if (v.state === "missed") return "Missed, counted as a leave";
  if (v.sent) return "Sent, waiting for you";
  if (v.notMarked) return "Not marked yet";
  if (v.state === "due") return "Cases not sent";
  if (v.state === "on_leave") return "On leave";
  if (v.state === "absent") return "Absent";
  return "Today";
}

const clock = (iso: string | null) => (iso ? new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit", hour12: false }) : "");

/** One student's clinic record as a spreadsheet file: the totals, then every session, OPD day and leave. */
export function studentClinicCsv(d: ClinicStudentDetail): string {
  const r = d.row;
  const line = (cells: (string | number | null)[]) => cells.map((v) => (typeof v === "number" ? String(v) : csvCell(v ?? ""))).join(",");
  const out = [
    line(["Name", r.name ?? ""]),
    line(["Roll", r.roll ?? ""]),
    line(["Batch", r.batch ? BATCH_LABEL[r.batch] : ""]),
    line(["Attendance %", r.attendance.percent ?? ""]),
    line(["Came to", r.attendance.countedPresent, "of", r.attendance.counted]),
    line(["Absent", r.attendance.absent]),
    line(["Leaves left", r.leave.left, "of", r.leave.allowance]),
    r.opd === false ? line(["Cases done", "Not doing OPD"]) : line(["Cases done", r.cases.done, "of", caseTarget(r.cases.total, extraCases(r.cases))]),
    line(["OPD visits done", r.visits.done, "of", r.visits.planned]),
    line(["Case counts due", r.visits.due]),
    "",
    line(["Sessions"]),
    line(["Date", "Session", "Status", "In", "Out", "Late"]),
    ...d.sessions.map((s) => line([s.date, s.title, s.my.notMarked ? "not marked yet" : s.my.status.replace(/_/g, " "), clock(s.my.inAt), clock(s.my.outAt), s.my.late ? "Late" : ""])),
    "",
    line(["OPD days"]),
    line(["Date", "Batch", "Status", "Cases"]),
    ...d.visits.map((v) => line([v.date, BATCH_LABEL[v.batch], visitWords(v), v.log && !v.log.absent ? v.log.cases : ""])),
    "",
    line(["Leave"]),
    line(["Asked for", "Sessions", "Status", "Reason"]),
    ...d.leave.map((l) => line([askLine(l), l.sessions.map((s) => s.date).join(" "), LEAVE_STATUS_LABEL[l.status], l.reason ?? ""])),
  ];
  return `${out.join("\r\n")}\r\n`;
}
