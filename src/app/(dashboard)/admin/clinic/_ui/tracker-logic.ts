import { BATCH_LABEL } from "@/components/clinic/format";
import type { FindChip } from "@/lib/admin/find";
import { cohortAverage } from "@/lib/clinic/attendance";
import type { ClinicTrackerRow } from "@/lib/clinic/types";
import { csvCell } from "@/lib/insights/learning";

/**
 * Trackers: the plain parts (totals, the filter chips, the download, the
 * message drafts). A plain file because the server page calls some of these
 * and the list itself is a client component.
 */

export function cohortTotals(rows: ClinicTrackerRow[]) {
  const sum = (f: (r: ClinicTrackerRow) => number) => rows.reduce((n, r) => n + f(r), 0);
  return {
    attendance: cohortAverage(rows.map((r) => r.attendance)),
    casesDone: sum((r) => r.cases.done),
    casesTotal: sum((r) => r.cases.total),
    logsDue: sum((r) => r.visits.due),
    noLeaves: rows.filter((r) => r.leave.left <= 0).length,
  };
}

export const LOW_ATTENDANCE = 75;

/** `?show=` values: low, logs, noleave. */
export const TRACKER_CHIPS: FindChip<ClinicTrackerRow>[] = [
  { id: "all", label: "Everyone" },
  { id: "low", label: `Under ${LOW_ATTENDANCE}%`, test: (r) => r.attendance.percent !== null && r.attendance.percent < LOW_ATTENDANCE },
  { id: "logs", label: "Case counts due", test: (r) => r.visits.due > 0 },
  { id: "noleave", label: "No leaves left", test: (r) => r.leave.left <= 0 },
];

/** The list on screen as a spreadsheet file. Names go through csvCell, which stops spreadsheet formulas. */
export function trackerCsv(rows: readonly ClinicTrackerRow[]): string {
  const head = ["Name", "Roll", "Batch", "Attendance %", "Absent", "Leaves left", "Leaves allowed", "Cases done", "Cases total", "OPD visits done", "OPD visits planned", "Case counts due", "Visits missed"];
  const lines = [head.join(",")];
  for (const r of rows) {
    lines.push(
      [r.name ?? "", r.roll ?? "", r.batch ? BATCH_LABEL[r.batch] : "", r.attendance.percent ?? "", r.attendance.absent, r.leave.left, r.leave.allowance, r.cases.done, r.cases.total, r.visits.done, r.visits.planned, r.visits.due, r.visits.missed]
        .map((v) => (typeof v === "number" ? String(v) : csvCell(v)))
        .join(","),
    );
  }
  return `${lines.join("\r\n")}\r\n`;
}

/** The first draft of a message to the students under a chip. The admin reads and edits it before it goes. */
export function trackerDraft(chip: string): { who: string; title: string; text: string } | null {
  if (chip === "low") return { who: `have attendance under ${LOW_ATTENDANCE}%`, title: "Your clinic attendance", text: `Your clinic attendance is under ${LOW_ATTENDANCE} percent.\n\nPlease come to the coming sessions. If something is stopping you, tell the staff.` };
  if (chip === "noleave") return { who: "have no leaves left", title: "Your leaves", text: "You have no leaves left for the clinic.\n\nPlease plan to come to every session. Tell the staff if you need help." };
  return null;
}
