import type { CourseRecord } from "@/lib/app-api/contract";
import { longDate } from "@/lib/certificates/kinds";
import { cleanText } from "@/lib/certificates/text";
import { BRAND } from "@/lib/brand";

/**
 * A plain first draft of a letter of recommendation, filled with saved facts
 * only. It says nothing about the student's character or how good the work
 * was: that is for the person who signs to add. Pure.
 */
export function draftLetter(r: CourseRecord, ask: { purpose: string; addressedTo: string }): string {
  const name = cleanText(r.name);
  const facts: string[] = [];
  if (r.cases?.done) facts.push(`saw ${r.cases.done} OPD ${r.cases.done === 1 ? "case" : "cases"}`);
  if (r.attendance) facts.push(`attended ${r.attendance.percent}% of the sessions`);
  if (r.assignments) facts.push(`sent ${r.assignments.sent} ${r.assignments.sent === 1 ? "assignment" : "assignments"}`);
  if (r.tests) facts.push(`passed ${r.tests.passed.length} of ${r.tests.total} module tests`);
  const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : (xs[0] ?? ""));
  const when = r.from && r.to ? ` from ${longDate(r.from)} to ${longDate(r.to)}` : r.from ? ` since ${longDate(r.from)}` : "";
  const paras = [
    longDate(r.madeOn),
    `To: ${cleanText(ask.addressedTo)}`,
    `Subject: Letter of recommendation for ${name}`,
    `${name}${r.roll ? ` (roll number ${cleanText(r.roll)})` : ""} has been a student of ${BRAND.name}${r.batch ? `, in ${cleanText(r.batch)}` : ""}${when}.`,
    facts.length ? `During the course, ${name} ${list(facts)}.` : "",
    r.skills.length ? `Our records show practice in ${list(r.skills.map((s) => cleanText(s.name).toLowerCase()))}.` : "",
    `I recommend ${name} for ${cleanText(ask.purpose)}.`,
    "Please contact us if you need anything more.",
  ];
  return paras.filter(Boolean).join("\n\n");
}
