import type { ClinicQuota, ClinicVisit } from "@/lib/app-api/contract";
import type { AssignmentRow, CaseLogRow, ExtraRow } from "./types";

/**
 * Case tallies and OPD visit states.
 *
 * A visit (published OPD day) is, in order:
 *   on_leave  approved leave covers that day's OPD session;
 *   absent    the student logged "I was absent" (counts as a leave);
 *   done      a case log was sent;
 *   missed    the day is over and the admin marked them Absent (counts as a leave);
 *   due       the day is over, came (or sent the case PDF), not accepted yet. Also a day
 *             the admin has not marked yet (`notMarked`): silence never costs the student a leave;
 *   today / upcoming.
 */
export type VisitFacts = {
  assignment: Pick<AssignmentRow, "id" | "date" | "batch" | "kind">;
  today: string;
  log: Pick<CaseLogRow, "cases" | "absent" | "note"> | null;
  /** Scanned in on that day's OPD session. */
  attended: boolean;
  onLeave: boolean;
  /** A case PDF for that day waits for the admin, or was sent back to fix. */
  sent?: "waiting" | "back";
  /** The admin marked the student absent that day. */
  markedAbsent?: boolean;
  /** The day's OPD session (null when none was made or it is cancelled). */
  session: { id: string; start: string; end: string; cancelled: boolean } | null;
};

export function visitState(f: VisitFacts): ClinicVisit["state"] {
  if (f.onLeave) return "on_leave";
  if (f.log?.absent) return "absent";
  if (f.log) return "done";
  if (f.assignment.date > f.today) return "upcoming";
  if (f.assignment.date === f.today) return "today";
  if (f.session?.cancelled) return "on_leave";
  if (f.attended || (f.sent && !f.markedAbsent)) return "due";
  // Only the admin's own Absent is a missed day. Nobody marked, or only others marked: it waits.
  return f.session && f.markedAbsent ? "missed" : "due";
}

/** The day is over and the admin has not marked this student: not missed, no leave used, nothing asked for yet. */
export function waitsForMark(f: VisitFacts): boolean {
  return visitState(f) === "due" && Boolean(f.session) && !f.attended && !f.sent;
}

export function toVisit(f: VisitFacts): ClinicVisit {
  return {
    assignmentId: f.assignment.id,
    date: f.assignment.date,
    batch: f.assignment.batch,
    start: f.session?.start ?? null,
    end: f.session?.end ?? null,
    sessionId: f.session?.id ?? null,
    state: visitState(f),
    log: f.log ? { cases: f.log.cases, absent: f.log.absent, note: f.log.note } : null,
    ...(f.sent === "waiting" && !f.log ? { sent: true as const } : {}),
    ...(waitsForMark(f) ? { notMarked: true as const } : {}),
    extra: f.assignment.kind === "extra" ? true : undefined,
  };
}

/** The student still has to send the cases of this past day (not one that is with the admin, or not marked yet). */
export function owesCases(v: Pick<ClinicVisit, "state" | "sent" | "notMarked">): boolean {
  return v.state === "due" && !v.sent && !v.notMarked;
}

/** Visits that count as a used leave (marked Absent or logged absent, never with approved leave). */
export function countsAsLeave(state: ClinicVisit["state"]): boolean {
  return state === "missed" || state === "absent";
}

/**
 * The quota. done = cases logged (an accepted case PDF logs them) plus the
 * offline cases an admin entered. pending also leaves out `casesPerVisit` for
 * each attended past visit still waiting for its count (so "Generate again"
 * does not plan it twice), and for each day the admin has not marked yet.
 */
export function quotaOf(input: {
  base: number;
  extras: readonly (Pick<ExtraRow, "count" | "note" | "created_at"> & { id?: string })[];
  visits: readonly ClinicVisit[];
  casesPerVisit: number;
  /** Assignment ids the student scanned in on. */
  attended: ReadonlySet<string>;
  /** Cases an admin entered (done offline, or a missing case added): they count at once. */
  offline?: number;
}): ClinicQuota {
  const extras = input.extras.map((e) => ({ ...(e.id ? { id: e.id } : {}), count: e.count, note: e.note, at: e.created_at }));
  const total = Math.max(0, input.base + extras.reduce((n, e) => n + e.count, 0));
  let done = Math.max(0, Math.floor(input.offline ?? 0));
  // Came, PDF not accepted yet: not counted as done, only left out of what still has to be planned.
  let expected = 0;
  for (const v of input.visits) {
    if (v.log && !v.log.absent) done += v.log.cases;
    else if (!v.log && v.state === "due" && (v.sent || v.notMarked || input.attended.has(v.assignmentId))) expected += input.casesPerVisit;
  }
  return { base: input.base, extras, total, done, pending: Math.max(0, total - done - expected) };
}

export function visitTally(visits: readonly ClinicVisit[]): { planned: number; done: number; absent: number; missed: number; due: number } {
  const t = { planned: visits.length, done: 0, absent: 0, missed: 0, due: 0 };
  for (const v of visits) {
    if (v.state === "done") t.done++;
    else if (v.state === "absent") t.absent++;
    else if (v.state === "missed") t.missed++;
    else if (owesCases(v)) t.due++;
  }
  return t;
}
