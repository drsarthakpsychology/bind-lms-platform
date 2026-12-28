import type * as W from "@/api/contract";
import { dateLabel } from "@/clinic/logic";

/** Words for the record and the requests: the same as the website's (src/lib/course-end/words.ts). Pure. */

export const KIND_TITLE: Record<W.CourseRequestKind, string> = {
  letter: "Internship or recommendation letter",
  certificate: "Certificate",
  data: "Copy of my data",
};

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "14 November 2026" from yyyy-mm-dd. */
export function longDate(day: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(day);
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1] ?? ""} ${m[1]}` : day;
}

export function recordDates(r: Pick<W.CourseRecord, "from" | "to">): string | null {
  if (r.from && r.to) return `${longDate(r.from)} to ${longDate(r.to)}`;
  if (r.from) return `From ${longDate(r.from)}`;
  return r.to ? `Until ${longDate(r.to)}` : null;
}

export function casesLine(c: NonNullable<W.CourseRecord["cases"]>): string {
  if (!c.base && !c.extra) return String(c.done);
  return `${c.done} of ${c.base}${c.extra ? ` + ${c.extra} extra` : ""}`;
}

export function recordLines(r: W.CourseRecord): { label: string; value: string }[] {
  const out: { label: string; value: string }[] = [];
  const dates = recordDates(r);
  if (r.roll) out.push({ label: "Roll number", value: r.roll });
  if (r.batch) out.push({ label: "Batch", value: r.batch });
  if (dates) out.push({ label: "Dates", value: dates });
  if (r.cases) out.push({ label: "OPD cases", value: casesLine(r.cases) });
  if (r.attendance) out.push({ label: "Attendance", value: `${r.attendance.percent}%, ${r.attendance.came} of ${r.attendance.counted} sessions` });
  if (r.assignments) out.push({ label: "Assignments", value: `${r.assignments.sent} sent, ${r.assignments.accepted} accepted` });
  if (r.tests) out.push({ label: "Module tests passed", value: `${r.tests.passed.length} of ${r.tests.total}, pass mark ${r.tests.passMark}%` });
  return out;
}

export function stateWords(r: Pick<W.CourseRequest, "kind" | "status" | "step" | "delivery" | "canDownload">): { word: string; line: string | null } {
  switch (r.status) {
    case "waiting":
      return { word: "Waiting", line: null };
    case "preparing":
      return { word: "Being prepared", line: null };
    case "declined":
      return { word: "Declined", line: null };
    case "withdrawn":
      return { word: "Cancelled", line: null };
    default:
      if (r.kind === "data") return r.canDownload ? { word: "Ready", line: "Download it below." } : { word: "Closed", line: "The download has closed. Ask again for a new copy." };
      if (r.kind === "letter") return { word: "Ready", line: "Collect the signed letter from us." };
      if (r.step === "posted") return { word: "Posted", line: "It is on its way to the address you gave." };
      if (r.step === "collected") return { word: "Collected", line: null };
      return { word: "Ready", line: r.delivery === "post" ? "Printed. We will post it next." : "Printed. Come and collect it." };
  }
}

export function askedLine(r: Pick<W.CourseRequest, "kind" | "purpose" | "addressedTo" | "neededBy" | "delivery">): string {
  if (r.kind === "letter") return [r.purpose, r.addressedTo ? `to ${r.addressedTo}` : null, r.neededBy ? `by ${dateLabel(r.neededBy)}` : null].filter(Boolean).join(", ");
  if (r.kind === "certificate") return r.delivery === "post" ? "By post" : "Collect in person";
  return "Everything kept about you, in one file";
}

/** What is done towards the certificate, one line each (the website's standingLines). */
export function standingLines(s: W.CertStanding | null | undefined): { label: string; value: string; met: boolean }[] {
  if (!s) return [];
  const out: { label: string; value: string; met: boolean }[] = [];
  if (s.cases) out.push({ label: "Cases", value: s.cases.needed ? `${s.cases.done} of ${s.cases.needed}` : String(s.cases.done), met: s.cases.done >= s.cases.needed });
  if (s.attendance) out.push({ label: "Attendance", value: `${s.attendance.percent}%, ${s.attendance.needed}% is the standard`, met: s.attendance.percent >= s.attendance.needed });
  return out;
}
