import type { CertStanding, CourseRecord, CourseRequest, CourseRequestKind } from "@/lib/app-api/contract";
import { longDate } from "@/lib/certificates/kinds";

/** The words for the record and the requests, shared by the website's screens, the PDFs and the notices. Pure. */

export const KIND_TITLE: Record<CourseRequestKind, string> = {
  letter: "Internship or recommendation letter",
  certificate: "Certificate",
  data: "Copy of my data",
};

/** "5 November 2026 to 22 February 2027", or "From 5 November 2026" while the batch runs. */
export function recordDates(r: Pick<CourseRecord, "from" | "to">): string | null {
  if (r.from && r.to) return `${longDate(r.from)} to ${longDate(r.to)}`;
  if (r.from) return `From ${longDate(r.from)}`;
  return r.to ? `Until ${longDate(r.to)}` : null;
}

/** "7 of 8 + 2 extra": the number asked does not change when extra ones are given. */
export function casesLine(c: NonNullable<CourseRecord["cases"]>): string {
  if (!c.base && !c.extra) return String(c.done);
  return `${c.done} of ${c.base}${c.extra ? ` + ${c.extra} extra` : ""}`;
}

/** What is done towards the certificate, one line each. The percentage is for the student and the admin; it is never on the certificate. */
export function standingLines(s: CertStanding | null | undefined): { label: string; value: string; met: boolean }[] {
  if (!s) return [];
  const out: { label: string; value: string; met: boolean }[] = [];
  if (s.cases) out.push({ label: "Cases", value: s.cases.needed ? `${s.cases.done} of ${s.cases.needed}` : String(s.cases.done), met: s.cases.done >= s.cases.needed });
  if (s.attendance) out.push({ label: "Attendance", value: `${s.attendance.percent}%, ${s.attendance.needed}% is the standard`, met: s.attendance.percent >= s.attendance.needed });
  return out;
}

/** The record as label and value lines, in reading order. Only parts with something saved. */
export function recordLines(r: CourseRecord): { label: string; value: string }[] {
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

/** Where one request stands, for the student. */
export function stateWords(r: Pick<CourseRequest, "kind" | "status" | "step" | "delivery" | "canDownload">): { word: string; line: string | null } {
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

/** One line on what was asked for. */
export function askedLine(r: Pick<CourseRequest, "kind" | "purpose" | "addressedTo" | "neededBy" | "delivery">): string {
  if (r.kind === "letter") return [r.purpose, r.addressedTo ? `to ${r.addressedTo}` : null, r.neededBy ? `by ${longDate(r.neededBy)}` : null].filter(Boolean).join(", ");
  if (r.kind === "certificate") return r.delivery === "post" ? "By post" : "Collect in person";
  return "Everything kept about you, in one file";
}

/* The two letters. Here and not in ./letter.ts, so a screen does not load the letters' drawing code. */

export const INTERNSHIP_HEADING = "Internship letter";
/** A part only the admin can fill. A letter that still has one is never printed or marked ready. */
const BLANK = /\[Write [^\]]*\]/;
export const hasBlank = (body: string): boolean => BLANK.test(body);
export const FILL_BLANKS = "Fill in every part in square brackets, then save the letter.";
/** Which of the two letters a text is. */
export const letterKind = (body: string): "internship" | "recommendation" => (body.split("\n").some((l) => l.trim() === INTERNSHIP_HEADING) ? "internship" : "recommendation");
