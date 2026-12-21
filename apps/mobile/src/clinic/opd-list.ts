import type * as W from "@/api/contract";
import { istParts, timeLabel } from "./logic";

/**
 * OPD list and OPD preferences: the reading of the server's answers and the
 * plain words (the app's copy of the website's rules in
 * src/app/(dashboard)/admin/clinic/_ui/opd-list-logic.ts).
 */

const FIELDS: readonly W.ClinicOpdPrefField[] = ["durationKey", "durationWeeks", "shift"];

/** GET /clinic/opd/prefs-check, read safely: anything odd (or an older server) means no pop-up. */
export function readPrefsCheck(v: unknown): W.ClinicOpdPrefsCheck {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const missing = Array.isArray(o.missing) ? (o.missing.filter((m) => FIELDS.includes(m as W.ClinicOpdPrefField)) as W.ClinicOpdPrefField[]) : [];
  return { mustFill: o.mustFill === true, cohortId: typeof o.cohortId === "string" ? o.cohortId : null, missing };
}

const FIELD_WORDS: Record<W.ClinicOpdPrefField, string> = {
  durationKey: "how long your internship is",
  durationWeeks: "how many weeks your internship is",
  shift: "morning or evening",
};

export const MUST_FILL = {
  title: "Fill your OPD preferences",
  line: "We plan your OPD days from these.",
  signOut: "Sign out",
};

/** "Still needed: how long your internship is and which time suits you." */
export function missingLine(missing: readonly W.ClinicOpdPrefField[]): string | null {
  const words = missing.map((m) => FIELD_WORDS[m]).filter(Boolean);
  if (!words.length) return null;
  const list = words.length === 1 ? words[0] : `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`;
  return `Still needed: ${list}.`;
}

/** Emails pasted one per line, or with commas, semicolons or spaces between them. Lower case, no repeats. */
export function parseEmails(text: string): { emails: string[]; bad: string[] } {
  const parts = [...new Set(text.split(/[\s,;]+/).map((x) => x.trim().replace(/^<|>$/g, "").toLowerCase()).filter(Boolean))];
  const ok = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
  return { emails: parts.filter(ok), bad: parts.filter((e) => !ok(e)) };
}

/** "Added 23. Not found: a@b.com (no account). Not in this cohort: c@d.com." */
export function listResultLine(r: Pick<W.ClinicOpdListResult, "changed" | "notFound" | "notInCohort">, onList: boolean, bad: readonly string[] = []): string {
  const parts = [`${onList ? "Added" : "Taken off"} ${r.changed}.`];
  if (r.notFound.length) parts.push(`Not found: ${r.notFound.map((e) => `${e} (no account)`).join(", ")}.`);
  if (r.notInCohort?.length) parts.push(`Not in this cohort: ${r.notInCohort.join(", ")}.`);
  if (bad.length) parts.push(`Not an email: ${bad.join(", ")}.`);
  return parts.join(" ");
}

/** "On the OPD list: 23. Filled: 5. Waiting: 18." */
export const prefsSummaryLine = (s: Pick<W.ClinicOpdPrefsSummary, "onList" | "filled" | "waiting">) => `On the OPD list: ${s.onList}. Filled: ${s.filled}. Waiting: ${s.waiting}.`;

export const nameMatches = (typed: string, name: string) => typed.trim().replace(/\s+/g, " ").toLowerCase() === name.trim().replace(/\s+/g, " ").toLowerCase();

export const CLEAR_WORDS = {
  open: "Clear everyone's preferences",
  warn: (n: number, cohort: string) => `This deletes morning or evening for all ${n} ${n === 1 ? "student" : "students"} of ${cohort}, and the dates away students on the OPD list set. They see the form again at once. They get a notice and an email after 5 minutes. You can Undo for 5 minutes.`,
  type: (cohort: string) => `Type ${cohort} to confirm`,
  go: "Delete and ask again",
  done: (n: number) => `Cleared for ${n} ${n === 1 ? "student" : "students"}. Undo for 5 minutes.`,
  undo: "Undo",
  undone: (n: number) => `Undone. Answers back for ${n} ${n === 1 ? "student" : "students"}. Nobody was told.`,
};

/** Students are not asked until both OPD dates are set (owner, 21 Dec 2026). The website's words in opd-list-logic.ts. */
export const DATES_WORDS = {
  title: "OPD dates",
  missing: "Set the OPD start and end dates first. Students are asked only after that.",
  set: "Set OPD dates",
  start: "OPD starts",
  end: "OPD ends",
  saved: "Saved. Students on the OPD list are asked now.",
};

/** "OPD dates: 22 Dec to 27 Mar." or null when either is missing. */
export function datesLine(s: { startDate?: string | null; endDate?: string | null }, fmt: (d: string) => string): string | null {
  return s.startDate && s.endDate ? `OPD dates: ${fmt(s.startDate)} to ${fmt(s.endDate)}.` : null;
}
export function lockLine(lockOn: string | null | undefined, fmt: (d: string) => string, lockAt?: string | null): string | null {
  const at = lockAt ? Date.parse(lockAt) : NaN;
  if (!Number.isNaN(at)) {
    const p = istParts(at);
    return `Students can change until ${fmt(p.date)}, ${timeLabel(p.time)}.`;
  }
  return lockOn ? `Students can change until ${fmt(lockOn)}.` : null;
}
/** True when the server says a date is missing (an older server sends neither: not shown). */
export const datesMissing = (s: { startDate?: string | null; endDate?: string | null } | null | undefined) => Boolean(s && "startDate" in s && (!s.startDate || !s.endDate));

/** Students who filled OPD preferences but are not ticked. */
export const filledNotListed = <T extends { onList?: boolean | null; prefs?: "filled" | "waiting" }>(rows: readonly T[]): T[] => rows.filter((r) => r.onList !== true && r.prefs === "filled");

/** Read a list answer (an older server sends no notInCohort). */
export function readListResult(v: unknown): W.ClinicOpdListResult {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const strs = (x: unknown) => (Array.isArray(x) ? x.filter((e): e is string => typeof e === "string") : []);
  return { changed: typeof o.changed === "number" ? o.changed : 0, notFound: strs(o.notFound), notInCohort: strs(o.notInCohort), summary: readSummary(o.summary) };
}
export function readSummary(v: unknown): W.ClinicOpdPrefsSummary {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const n = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : 0);
  const d = (x: unknown) => (typeof x === "string" && /^\d{4}-\d{2}-\d{2}/.test(x) ? x.slice(0, 10) : null);
  return {
    cohortId: typeof o.cohortId === "string" ? o.cohortId : "",
    cohortName: typeof o.cohortName === "string" ? o.cohortName : "this cohort",
    students: n(o.students),
    onList: n(o.onList),
    filled: n(o.filled),
    waiting: n(o.waiting),
    // Newer servers only (an older one sends none of them).
    ...("startDate" in o ? { startDate: d(o.startDate), endDate: d(o.endDate), lockOn: d(o.lockOn) } : {}),
    ...("lockAt" in o && typeof o.lockAt === "string" ? { lockAt: o.lockAt } : {}),
  };
}
