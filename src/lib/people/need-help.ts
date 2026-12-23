/**
 * "Students who need help": the four reasons the owner named (23 Dec 2026), as
 * pure rules so they can be tested. The data is read in need-help-data.ts.
 * Admins only: students never see any of this.
 */
import type { AdminNeedHelpStudent, NeedHelpReason } from "@/lib/app-api/contract-practise-admin";

export const QUIET_DAYS = 7;
/** A certificate's attendance rule when the batch has nothing saved. */
export const DEFAULT_ATTENDANCE = 75;
const DAY_MS = 86_400_000;

export const NEED_HELP_REASONS: readonly { key: NeedHelpReason; name: string }[] = [
  { key: "attendance", name: "Low attendance" },
  { key: "quiet", name: "Not opened for 7 days" },
  { key: "cases", name: "OPD cases behind" },
  { key: "assignments", name: "Assignments not sent" },
];

/** The batch's required attendance (clinic_opd_settings.attendance_min), else 75. */
export function attendanceNeeded(settings: unknown): number {
  const n = (settings as { attendance_min?: unknown } | null | undefined)?.attendance_min;
  return typeof n === "number" && Number.isInteger(n) && n >= 0 && n <= 100 ? n : DEFAULT_ATTENDANCE;
}

export function attendanceTag(percent: number | null, needed: number): string | null {
  return percent !== null && percent < needed ? `Attendance ${percent}%, needs ${needed}%` : null;
}

/**
 * Not opened for a week. Someone who never opened it counts only once their
 * account is a week old, so a student added yesterday is not listed.
 */
export function quietTag(lastSeen: string | null, createdAt: string | null, now: number): string | null {
  if (lastSeen) {
    const days = Math.floor((now - Date.parse(lastSeen)) / DAY_MS);
    return days >= QUIET_DAYS ? `Not opened for ${days} days` : null;
  }
  const age = createdAt ? now - Date.parse(createdAt) : NaN;
  return age >= QUIET_DAYS * DAY_MS ? "Never opened" : null;
}

export type OpdDay = { assignmentId: string; date: string; state: string; extra?: boolean; notMarked?: boolean };

/**
 * How many OPD cases a student is behind, judged only on the days already given
 * (never on the final 8): every past day asks for `perVisit` cases, up to the
 * student's total. Not counted against them: days on approved leave or days
 * off, voluntary extra days, days the admin has not marked yet, today, and days whose cases are sent and waiting
 * for the admin.
 */
export function casesBehind(input: {
  visits: readonly OpdDay[];
  today: string;
  perVisit: number;
  /** Total cases asked of them; null when no number is set for them. */
  total: number | null;
  done: number;
  waiting: ReadonlySet<string>;
}): number {
  let days = 0;
  let waiting = 0;
  for (const v of input.visits) {
    if (v.date >= input.today || v.state === "on_leave" || v.extra || v.notMarked) continue;
    days++;
    if (input.waiting.has(v.assignmentId) && v.state !== "done") waiting++;
  }
  let expected = days * input.perVisit;
  if (input.total !== null) expected = Math.min(expected, input.total);
  return Math.max(0, expected - waiting * input.perVisit - input.done);
}

export const casesTag = (behind: number): string | null => (behind > 0 ? `${behind} OPD ${behind === 1 ? "case" : "cases"} behind` : null);
export const assignmentsTag = (n: number): string | null => (n > 0 ? `${n} ${n === 1 ? "assignment" : "assignments"} not sent` : null);

/** Most reasons first, then by name. */
export function sortNeedHelp(list: AdminNeedHelpStudent[]): AdminNeedHelpStudent[] {
  return list.sort((a, b) => b.reasons.length - a.reasons.length || a.name.localeCompare(b.name));
}
