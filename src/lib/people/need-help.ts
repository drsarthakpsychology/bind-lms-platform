/**
 * "Students who need help": the four reasons the owner named (23 Dec 2026), as
 * pure rules so they can be tested. The data is read in need-help-data.ts.
 * Admins only: students never see any of this.
 */
import type { AdminNeedHelpStudent, NeedHelpDraft, NeedHelpReason } from "@/lib/app-api/contract-practise-admin";

export const QUIET_DAYS = 7;
/** A certificate's attendance rule when the batch has nothing saved (the same 80 as src/lib/clinic/attendance-min.ts). */
export const DEFAULT_ATTENDANCE = 80;
/** Someone the admin wrote to is at the end of the list for this many days. */
export const MESSAGED_DAYS = 3;
const DAY_MS = 86_400_000;

export const NEED_HELP_REASONS: readonly { key: NeedHelpReason; name: string }[] = [
  { key: "attendance", name: "Low attendance" },
  { key: "quiet", name: "Not opened for 7 days" },
  { key: "cases", name: "OPD cases behind" },
  { key: "assignments", name: "Assignments not sent" },
];

/** The batch's required attendance (clinic_opd_settings.attendance_min), else 80. */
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

/* ------------------------------------------------- who was messaged */

const IST_MS = 5.5 * 3_600_000;
const dayNo = (ms: number) => Math.floor((ms + IST_MS) / DAY_MS);

/** "Messaged today", "Messaged yesterday", "Messaged 3 days ago" (days as in India); null after 3 days. */
export function messagedLine(at: string | null | undefined, now: number): string | undefined {
  const ms = at ? Date.parse(at) : NaN;
  if (Number.isNaN(ms)) return undefined;
  const days = dayNo(now) - dayNo(ms);
  if (days > MESSAGED_DAYS) return undefined;
  return days <= 0 ? "Messaged today" : days === 1 ? "Messaged yesterday" : `Messaged ${days} days ago`;
}

export type SentRow = { user_id: string; batch_id: string | null; created_at: string };
/** More people than this in one message, and at least half of everyone: news for the batch, not a word to a student. */
const NEWS_OVER = 5;

/** The newest message an admin wrote to each student. A message to (nearly) the whole batch is news and does not count. */
export function lastMessaged(rows: readonly SentRow[], everyone: number): Map<string, string> {
  const size = new Map<string, number>();
  for (const r of rows) if (r.batch_id) size.set(r.batch_id, (size.get(r.batch_id) ?? 0) + 1);
  const out = new Map<string, string>();
  for (const r of rows) {
    const n = r.batch_id ? size.get(r.batch_id)! : 0;
    if (!r.batch_id || (n > NEWS_OVER && n * 2 >= everyone)) continue;
    if (!out.has(r.user_id) || out.get(r.user_id)! < r.created_at) out.set(r.user_id, r.created_at);
  }
  return out;
}

/* ----------------------------------------------------- ready texts */

/** For several students at once: no numbers, they differ. */
export const NEED_HELP_DRAFTS: Record<NeedHelpReason | "mixed", NeedHelpDraft> = {
  attendance: { title: "Your attendance", text: "Your attendance is lower than you need for the certificate. Can we talk?" },
  quiet: { title: "Is everything fine?", text: "You have not opened VIBHA for some time. Is something stopping you? Can we talk?" },
  cases: { title: "Your OPD cases", text: "Some of your OPD cases are not sent yet. Send them from your OPD day. If something is stopping you, tell us." },
  assignments: { title: "Your assignments", text: "Some of your assignments are not sent yet. Please send them. If you need help, tell us." },
  mixed: { title: "Checking in", text: "We want to know how you are doing. Is something stopping you? Can we talk?" },
};

/** One student, one reason: with their own number. More than one reason: the neutral text. */
export function draftFor(reasons: AdminNeedHelpStudent["reasons"]): NeedHelpDraft {
  if (reasons.length !== 1) return NEED_HELP_DRAFTS.mixed;
  const { key, label } = reasons[0]!;
  const n = (label.match(/\d+/g) ?? []).map(Number);
  const base = NEED_HELP_DRAFTS[key];
  if (key === "attendance" && n.length === 2) return { ...base, text: `Your attendance is ${n[0]}%. You need ${n[1]}%. Can we talk?` };
  if (key === "quiet" && n[0]) return { ...base, text: `You have not opened VIBHA for ${n[0]} days. Is something stopping you? Can we talk?` };
  if (key === "quiet") return { ...base, text: "You have not opened VIBHA yet. Do you need help to sign in?" };
  if (key === "cases" && n[0]) return { ...base, text: `You are ${n[0]} OPD ${n[0] === 1 ? "case" : "cases"} behind. Send them from your OPD day. If something is stopping you, tell us.` };
  if (key === "assignments" && n[0]) return { ...base, text: `${n[0]} of your assignments ${n[0] === 1 ? "is" : "are"} not sent yet. Please send ${n[0] === 1 ? "it" : "them"}. If you need help, tell us.` };
  return base;
}

/** Those written to in the last days come last; then most reasons first, then by name. */
export function sortNeedHelp(list: AdminNeedHelpStudent[]): AdminNeedHelpStudent[] {
  return list.sort((a, b) => Number(Boolean(a.messaged)) - Number(Boolean(b.messaged)) || b.reasons.length - a.reasons.length || a.name.localeCompare(b.name));
}
