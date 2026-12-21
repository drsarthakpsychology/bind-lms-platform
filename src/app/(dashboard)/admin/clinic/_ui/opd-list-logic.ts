import type { ClinicOpdListResult, ClinicOpdPrefsSummary } from "@/lib/app-api/contract";
import { clock } from "@/components/clinic/format";
import { localDate, localTime } from "@/lib/clinic/time";

/**
 * The OPD list and preferences words (website admin). The app keeps the same
 * rules in apps/mobile/src/clinic/opd-list.ts.
 */

/** Emails pasted one per line, or with commas, semicolons or spaces between them. Lower case, no repeats. */
export function parseEmails(text: string): { emails: string[]; bad: string[] } {
  const parts = [...new Set(text.split(/[\s,;]+/).map((x) => x.trim().replace(/^<|>$/g, "").toLowerCase()).filter(Boolean))];
  const ok = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  return { emails: parts.filter(ok), bad: parts.filter((e) => !ok(e)) };
}

/** "Added 23. Not found: a@b.com (no account). Not in this cohort: c@d.com." */
export function listResultLine(r: Pick<ClinicOpdListResult, "changed" | "notFound" | "notInCohort">, onList: boolean, bad: readonly string[] = []): string {
  const parts = [`${onList ? "Added" : "Taken off"} ${r.changed}.`];
  if (r.notFound.length) parts.push(`Not found: ${r.notFound.map((e) => `${e} (no account)`).join(", ")}.`);
  if (r.notInCohort?.length) parts.push(`Not in this cohort: ${r.notInCohort.join(", ")}.`);
  if (bad.length) parts.push(`Not an email: ${bad.join(", ")}.`);
  return parts.join(" ");
}

/** "On the OPD list: 23. Filled: 5. Waiting: 18." */
export function prefsSummaryLine(s: Pick<ClinicOpdPrefsSummary, "onList" | "filled" | "waiting">): string {
  return `On the OPD list: ${s.onList}. Filled: ${s.filled}. Waiting: ${s.waiting}.`;
}

/** The typed name must match the cohort's name (spacing and case do not count). Same rule as the server. */
export const nameMatches = (typed: string, name: string) => typed.trim().replace(/\s+/g, " ").toLowerCase() === name.trim().replace(/\s+/g, " ").toLowerCase();

export const CLEAR_WORDS = {
  title: "Clear OPD preferences and ask students to fill them again",
  open: "Clear everyone's preferences",
  warn: (n: number, cohort: string) => `This deletes morning or evening for all ${n} ${n === 1 ? "student" : "students"} of ${cohort}, and the dates away students on the OPD list set. They see the form again at once. They get a notice and an email after 5 minutes. You can Undo for 5 minutes.`,
  type: (cohort: string) => `Type ${cohort} to confirm`,
  go: "Delete and ask again",
  done: (n: number) => `Cleared for ${n} ${n === 1 ? "student" : "students"}. Undo for 5 minutes.`,
  undo: "Undo",
  undone: (n: number) => `Undone. Answers back for ${n} ${n === 1 ? "student" : "students"}. Nobody was told.`,
};

/** Step 1 and OPD home (owner, 21 Dec 2026): students are not asked until both OPD dates are set. */
export const DATES_WORDS = {
  title: "OPD dates",
  missing: "Set the OPD start and end dates first. Students are asked only after that.",
  set: "Set OPD dates",
  start: "OPD starts",
  end: "OPD ends",
  saved: "Saved. Students on the OPD list are asked now.",
};

/** "OPD dates: Tue 22 Dec to Sat 27 Mar." or null when either is missing. */
export function datesLine(s: { startDate?: string | null; endDate?: string | null }, fmt: (d: string) => string): string | null {
  return s.startDate && s.endDate ? `OPD dates: ${fmt(s.startDate)} to ${fmt(s.endDate)}.` : null;
}

/** "Students can change until Thu 24 Dec, 6 pm." (with the time, India); a date only before the lock-time database step. Null: no last day. */
export function lockLine(lockOn: string | null | undefined, fmt: (d: string) => string, lockAt?: string | null): string | null {
  const at = lockAt ? Date.parse(lockAt) : NaN;
  if (!Number.isNaN(at)) return `Students can change until ${fmt(localDate(at))}, ${clock(localTime(at))}.`;
  return lockOn ? `Students can change until ${fmt(lockOn)}.` : null;
}

/** True when the summary says the OPD dates are missing (an older server sends neither: not shown). */
export const datesMissing = (s: { startDate?: string | null; endDate?: string | null } | null | undefined) => Boolean(s && "startDate" in s && (!s.startDate || !s.endDate));
