import { paperState, type PaperStatus } from "./opd-store";
import type { ClinicVisit } from "@/lib/app-api/contract";

/**
 * The one count of cases, and the one answer to "what do I still have to send".
 * Every screen, the planner, the certificate and the reminders ask here, so they
 * can never disagree. Pure: no database, no server.
 *
 * Cases done  = the number on each accepted OPD day (its log) + the cases an admin
 *               entered by hand (done offline, or added). Case records only hold papers.
 * Cases asked = the student's number + the extra cases set for them.
 * To send     = one PDF for each OPD day still owed + one for each offline case.
 */

export type CountedLog = { cases: number | string | null; absent: boolean | null };
export type CountedRecord = { source: string; completion: string };

/** The cases of one accepted OPD day. */
export function casesOnDay(log: CountedLog | null | undefined): number {
  return log && !log.absent ? Math.max(0, Math.floor(Number(log.cases) || 0)) : 0;
}

/** A case an admin entered by hand: it counts at once. */
export const isOfflineCase = (r: CountedRecord): boolean => r.source !== "opd" && r.completion !== "void";

/**
 * A case an admin added as checked is accepted as it is (owner, 2 Jan 2027): no PDF is asked for, whatever
 * last day an older row still carries. The student may add one all the same.
 */
export const isCheckedCase = (r: CountedRecord): boolean => isOfflineCase(r) && r.completion === "verified";

/** The last day for the PDF of a case, or null when none is asked for. Every reader asks here. */
export const paperDueOf = (r: CountedRecord & { paper_due_on?: string | null }): string | null => (isCheckedCase(r) ? null : (r.paper_due_on ?? null));

/** Cases done of one student: pass only their rows. */
export function casesDoneOf(logs: readonly CountedLog[], records: readonly CountedRecord[]): number {
  return logs.reduce((n, l) => n + casesOnDay(l), 0) + records.filter(isOfflineCase).length;
}

/** Cases asked of one student. Extra cases count even when no first number is set. */
export function casesAskedOf(base: number | null | undefined, extras: readonly { count: number | string | null }[]): number {
  return Math.max(0, (Number(base) || 0) + extras.reduce((n, e) => n + (Number(e.count) || 0), 0));
}

type SendRecord = CountedRecord & { id: string; paper_due_on?: string | null };
type SendPaper = { case_id: string; kind: string; status: string; version?: number | null };

/** The student still has to send the cases of this past day (not one that is with the admin, or not marked yet). */
export function owesCases(v: Pick<ClinicVisit, "state" | "sent" | "notMarked">): boolean {
  return v.state === "due" && !v.sent && !v.notMarked;
}

/** PDFs one student still has to send. An OPD day is one PDF however many cases it had. */
export function toSendOf(i: { visits: readonly Pick<ClinicVisit, "state" | "sent" | "notMarked">[]; records: readonly SendRecord[]; papers: readonly SendPaper[]; today: string }): { days: number; due: number; overdue: number; changes: number; total: number } {
  const days = i.visits.filter(owesCases).length;
  const out = { days, due: days, overdue: 0, changes: 0 };
  for (const r of i.records) {
    const checked = isCheckedCase(r);
    if (!isOfflineCase(r) || (!r.paper_due_on && !checked)) continue;
    const mine = i.papers.filter((p) => p.case_id === r.id && p.kind === "case").map((p) => ({ status: p.status as PaperStatus, version: p.version ?? 1 }));
    const state = paperState(mine, paperDueOf(r), i.today);
    // Checked: only a PDF the admin sent back is still to send.
    if (checked && (state === "pending" || state === "overdue")) continue;
    if (state === "pending") out.due++;
    else if (state === "overdue") out.overdue++;
    else if (state === "changes_requested" || state === "rejected") out.changes++;
  }
  return { ...out, total: out.due + out.overdue + out.changes };
}
