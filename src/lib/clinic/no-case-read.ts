import "server-only";
import { chunk, type Db } from "./data";
import { softAll } from "./papers/records";
import { fixedId } from "./schedule-lock";

/**
 * "I didn't get a case" (owner, 2 Jan 2027): a student went to the OPD and saw no patient. They send that in place of
 * case PDFs and the admin accepts it or sends it back (./no-case.ts).
 *
 * No table of its own. Every step is one history row (clinic_opd_events) of that OPD day, and the newest one is where it
 * stands. Each row's id is made from the day and its number, so two steps at the same moment can never both be the
 * next one. A claim nobody accepted counts nothing: the count is the day's case log, which only Accept writes (0 cases).
 */
type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

const STEP = { no_case_sent: "waiting", no_case_gone: "gone", no_case_accepted: "accepted", no_case_back: "back", no_case_waiting: "waiting" } as const;
export type NoCaseStep = keyof typeof STEP;
export const NO_CASE_STEPS = Object.keys(STEP) as NoCaseStep[];

export type NoCaseBefore = { papers: { id: string; status: string }[]; records: string[] };
export type NoCase = {
  assignmentId: string;
  cohortId: string;
  userId: string;
  /** The OPD day it was sent for. A day that moved since is another day: then it is not about that one. */
  date: string;
  state: "waiting" | "back" | "accepted" | "gone";
  /** What happened, in the student's words. */
  note: string | null;
  sentAt: string;
  /** The answer that stands. */
  by: string | null;
  at: string | null;
  /** Why it was sent back. */
  backNote: string | null;
  /** The PDFs that were sent back and the cases of the day, which gave way to this: they return when it is taken back. */
  before: NoCaseBefore;
  n: number;
  rowId: string;
  /** What Accept did to the day, to take exactly that back. */
  memory: Record<string, unknown> | null;
};
type Row = { id: string; cohort_id: string; user_id: string; entity_id: string; action: string; actor: string | null; facts: { n?: number; date?: string; note?: string | null; memory?: Record<string, unknown>; before?: NoCaseBefore } | null; created_at: string };
const COLS = "id, cohort_id, user_id, entity_id, action, actor, facts, created_at";

function foldRows(rows: readonly Row[]): Map<string, NoCase> {
  const out = new Map<string, NoCase>();
  for (const r of [...rows].sort((a, b) => (a.facts?.n ?? 0) - (b.facts?.n ?? 0))) {
    const state = STEP[r.action as NoCaseStep];
    if (!state) continue;
    const had = out.get(r.entity_id);
    const sent = r.action === "no_case_sent";
    if (!had && !sent) continue;
    const answer = state === "accepted" || state === "back";
    out.set(r.entity_id, {
      assignmentId: r.entity_id,
      cohortId: r.cohort_id,
      userId: r.user_id,
      date: sent ? (r.facts?.date ?? "") : had!.date,
      state,
      note: sent ? (r.facts?.note ?? null) : had!.note,
      sentAt: sent ? r.created_at : had!.sentAt,
      by: answer ? r.actor : null,
      at: answer || state === "gone" ? r.created_at : null,
      backNote: state === "back" ? (r.facts?.note ?? null) : null,
      before: (sent ? r.facts?.before : had!.before) ?? { papers: [], records: [] },
      n: r.facts?.n ?? 0,
      rowId: r.id,
      memory: state === "accepted" ? (r.facts?.memory ?? null) : null,
    });
  }
  return out;
}

/** Every claim of these batches (of one student), by OPD day. Empty before the history table. */
export async function noCasesOf(db: Db, cohortIds: readonly string[], userId?: string): Promise<Map<string, NoCase>> {
  if (!cohortIds.length) return new Map();
  const rows = await softAll<Row>(() => {
    const q = db.from("clinic_opd_events").select(COLS).in("cohort_id", [...cohortIds]).in("action", NO_CASE_STEPS);
    return (userId ? q.eq("user_id", userId) : q).order("id");
  });
  return foldRows(rows ?? []);
}

/** The claims of these OPD days. */
export async function noCasesOn(db: Db, assignmentIds: readonly string[]): Promise<Map<string, NoCase>> {
  const rows: Row[] = [];
  for (const ids of chunk([...new Set(assignmentIds)])) rows.push(...((await softAll<Row>(() => db.from("clinic_opd_events").select(COLS).in("entity_id", ids).in("action", NO_CASE_STEPS).order("id"))) ?? []));
  return foldRows(rows);
}
export const noCaseOn = async (db: Db, assignmentId: string): Promise<NoCase | null> => (await noCasesOn(db, [assignmentId])).get(assignmentId) ?? null;

/** The claim of this day, when it is about this day and was not taken back. */
export const claimOn = (claims: ReadonlyMap<string, NoCase> | undefined, day: { id: string; date: string }): NoCase | undefined => {
  const c = claims?.get(day.id);
  return c && c.state !== "gone" && c.date === day.date ? c : undefined;
};

/** The ones the admin still has to answer: the day is on the schedule and nobody counted it by hand since. */
export async function waitingNoCases(db: Db, cohortIds: readonly string[]): Promise<NoCase[]> {
  const open = [...(await noCasesOf(db, cohortIds)).values()].filter((c) => c.state === "waiting");
  const out: NoCase[] = [];
  for (const part of chunk(open.map((c) => c.assignmentId))) {
    const days = ((await db.from("clinic_opd_assignments").select("id, date").in("id", part).eq("state", "published")) as Res<{ id: string; date: string }[]>).data ?? [];
    const logs = ((await db.from("clinic_case_logs").select("assignment_id, absent").in("assignment_id", part)) as Res<{ assignment_id: string; absent: boolean }[]>).data ?? [];
    const counted = new Set(logs.filter((l) => !l.absent).map((l) => l.assignment_id));
    const on = new Map(days.map((d) => [d.id, d.date]));
    out.push(...open.filter((c) => on.get(c.assignmentId) === c.date && !counted.has(c.assignmentId)));
  }
  return out;
}

/** Writes the next step. False when another step came first. */
export async function addStep(db: Db, c: { assignmentId: string; cohortId: string; userId: string; n: number }, step: NoCaseStep, actor: string, facts: { date?: string; note?: string | null; before?: NoCaseBefore }, now: number): Promise<{ ok: boolean; rowId: string }> {
  const n = c.n + 1;
  const id = fixedId("no-case", c.assignmentId, String(n));
  const at = new Date(now).toISOString();
  // Told by the decision itself: the senders of day changes skip it.
  const r = (await db.from("clinic_opd_events").insert({ id, cohort_id: c.cohortId, user_id: c.userId, entity: "student", entity_id: c.assignmentId, assignment_id: c.assignmentId, action: step, auto: false, actor, facts: { ...facts, n }, created_at: at, notified_at: at, emailed_at: at, email_key: "none" })) as Res<unknown>;
  if (r.error?.code === "23505") return { ok: false, rowId: id };
  if (r.error) throw new Error(r.error.message ?? "the step could not be saved");
  return { ok: true, rowId: id };
}

/** A claim in the shape of a case paper row, for the readers of what was sent and decided (today/record.ts, today/done.ts). */
export type NoCasePaper = Record<string, unknown> & { id: string; user_id: string; cohort_id: string };
export const asPaperRow = (c: NoCase): NoCasePaper => ({
  id: c.assignmentId,
  user_id: c.userId,
  cohort_id: c.cohortId,
  case_id: c.assignmentId,
  kind: "case",
  status: c.state === "waiting" ? "submitted" : c.state === "accepted" ? "approved" : c.state === "back" ? "changes_requested" : "withdrawn",
  uploaded_at: c.sentAt,
  reviewed_at: c.state === "accepted" || c.state === "back" ? c.at : null,
  reviewer_id: c.by,
  review_note: c.backNote,
  updated_at: c.at ?? c.sentAt,
  no_case: { note: c.note, date: c.date },
});
