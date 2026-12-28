import type { CourseRecord } from "@/lib/app-api/contract";
import { longDate } from "@/lib/certificates/kinds";
import { cleanText } from "@/lib/certificates/text";
import { BRAND } from "@/lib/brand";
import type { RecordedHours } from "./record";
import { INTERNSHIP_HEADING } from "./words";

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}` : (xs[0] ?? ""));

/** "42.5" from minutes, rounded down to half an hour. */
const halfHours = (minutes: number) => Math.floor(minutes / 30) / 2;
const hoursWord = (h: number) => `${h} ${h === 1 ? "hour" : "hours"}`;

/** The hours line. Never a guess: when the record is empty or not complete, a blank that says what is known. */
export function hoursLine(h: RecordedHours | null): string {
  const opd = halfHours(h?.opd ?? 0);
  const classes = halfHours(h?.classes ?? 0);
  const total = opd + classes;
  if (!h || (!total && !h.open)) return "Hours: [Write the hours]";
  if (h.open) return `Hours: [Write the hours. The record has ${hoursWord(total)}, and no times for ${h.open} more ${h.open === 1 ? "day or class" : "days or classes"}]`;
  const parts = opd && classes ? `, ${opd} in the OPD and ${classes} in class` : opd ? " in the OPD" : " in class";
  return `Hours: ${hoursWord(total)}${parts}, from the attendance record.`;
}

/**
 * The first draft of the internship letter for a college: name, dates, hours
 * and work done, from saved facts only. What is not saved is a marked blank.
 * It never signs, and says nothing about how good the work was. Pure.
 */
export function draftInternshipLetter(r: CourseRecord, ask: { purpose: string; addressedTo: string }, hours: RecordedHours | null): string {
  const name = cleanText(r.name);
  const done: string[] = [];
  if (r.cases?.done) done.push(`saw ${r.cases.done} OPD ${r.cases.done === 1 ? "case" : "cases"}`);
  if (r.assignments) done.push(`sent ${r.assignments.sent} ${r.assignments.sent === 1 ? "assignment" : "assignments"}`);
  if (r.tests) done.push(`passed ${r.tests.passed.length} of ${r.tests.total} module tests`);
  const from = r.from ? longDate(r.from) : "[Write the first day]";
  // A last day still to come is a plan, not something that has happened.
  const dates = r.to && r.to > r.madeOn ? `Dates: from ${from}. It runs until ${longDate(r.to)}.` : `Dates: ${from} to ${r.to ? longDate(r.to) : "[Write the last day]"}.`;
  return [
    INTERNSHIP_HEADING,
    longDate(r.madeOn),
    `To: ${cleanText(ask.addressedTo)}`,
    `This letter confirms the internship of ${name}${r.roll ? ` (roll number ${cleanText(r.roll)})` : ""} at ${BRAND.name}${r.batch ? `, in ${cleanText(r.batch)}` : ""}.`,
    dates,
    hoursLine(hours),
    done.length ? `Work done: ${name} ${list(done)}.` : r.skills.length ? "" : "Work done: [Write the work done]",
    r.skills.length ? `Skills practised: ${list(r.skills.map((s) => cleanText(s.name).toLowerCase()))}.` : "",
    ask.purpose.trim() ? `Purpose of this letter: ${cleanText(ask.purpose)}.` : "",
    "Please contact us if you need anything more.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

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
