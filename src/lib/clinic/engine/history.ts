import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { ClinicBatch, ClinicOpdHistory, ClinicOpdHistoryItem, ClinicOpdWhy } from "@/lib/app-api/contract";
import { namesOf, type Db } from "../data";
import { fmtSeat, explainDay, decidedByText } from "./explain";
import { OPD_NOT_READY, readyOpd, softOpd } from "./guard";
import { loadCohort } from "./load";
import { planOpd } from "./plan";
import type { DecidedBy } from "./types";

/**
 * The OPD history (one table, clinic_opd_events: every automatic and manual
 * change, with who, when, before and after, and the reason) and the admin's
 * "why this day" view.
 */

type Ev = {
  id: string;
  user_id: string | null;
  entity: string;
  action: string;
  code: string | null;
  auto: boolean;
  actor: string | null;
  from_date: string | null;
  from_batch: ClinicBatch | null;
  to_date: string | null;
  to_batch: ClinicBatch | null;
  reason: string | null;
  facts: Record<string, unknown> | null;
  before: unknown;
  after: unknown;
  created_at: string;
};

const seat = (d: string | null, b: ClinicBatch | null) => (d && b ? { date: d, batch: b } : null);

const ACTION_TEXT: Record<string, string> = {
  pinned: "Day fixed by an admin",
  unpinned: "Day no longer fixed",
  priority: "Priority changed",
  start_date: "OPD start date changed",
  end_date: "Internship end date changed",
  status: "Status changed",
  availability: "Availability saved",
  leave_days: "OPD leave approved",
  visit_accepted: "Case PDF accepted",
  visit_number_shown: "Number of cases shown before approving",
  visit_taken_back: "Accepted case PDF taken back",
  visit_sent_back: "Case PDF sent back",
  no_case_sent: "Student sent: went, got no case",
  no_case_gone: "Student took back: went, got no case",
  no_case_accepted: "Went, got no case: accepted",
  no_case_back: "Went, got no case: sent back",
  no_case_waiting: "Went, got no case: decision taken back",
  visit_count_changed: "Student changed a number of cases not accepted yet",
  details: "Internship details changed",
  note: "Note changed",
  cases_per_visit: "Cases per visit changed",
  mode: "Automatic planning changed",
  rules: "Planning rules changed",
  start_rules: "Start dates changed",
  completed: "Cohort completed",
  reopened: "Cohort reopened",
};

/** One plain line for a history row (admin wording; the planner's own reason when it has one). */
export function historyText(e: Pick<Ev, "action" | "code" | "auto" | "from_date" | "from_batch" | "to_date" | "to_batch" | "reason">): string {
  const from = seat(e.from_date, e.from_batch);
  const to = seat(e.to_date, e.to_batch);
  const by = e.auto ? "Planned automatically" : "Changed by an admin";
  if (e.action === "added" && to) return `${by}: added ${fmtSeat(to)}.`;
  if (e.action === "removed" && from) return `${by}: removed ${fmtSeat(from)}.`;
  if (e.action === "moved" && from && to) return `${by}: moved ${fmtSeat(from)} to ${fmtSeat(to)}.`;
  if ((e.action === "pinned" || e.action === "unpinned") && from) return `${ACTION_TEXT[e.action]}: ${fmtSeat(from)}.`;
  return `${ACTION_TEXT[e.action] ?? e.action.replace(/_/g, " ")}.`;
}

/** Writes a history row that is not a day change (a profile, a rule, the mode). Never throws. */
export async function recordEvent(db: Db, row: { cohort_id: string; user_id?: string | null; entity: "student" | "rule" | "cohort" | "run"; action: string; actor: string | null; before?: unknown; after?: unknown; reason?: string | null }): Promise<void> {
  try {
    const { error } = await db.from("clinic_opd_events").insert({
      cohort_id: row.cohort_id,
      user_id: row.user_id ?? null,
      entity: row.entity,
      action: row.action.slice(0, 40),
      auto: false,
      actor: row.actor,
      before: row.before ?? null,
      after: row.after ?? null,
      reason: row.reason?.slice(0, 500) ?? null,
      facts: {},
      // Nothing to tell a student about these.
      notified_at: new Date().toISOString(),
    });
    if (error) console.warn("opd history not saved:", error.code, error.message);
  } catch (e) {
    console.warn("opd history not saved:", e instanceof Error ? e.message : e);
  }
}

/** GET /clinic/admin/opd/history?cohort=&user=&entity=&cursor= (newest first, 50 a page; cursor is the last item's time). */
export async function opdHistory(db: Db, q: { cohortId: string; userId?: string | null; entity?: string | null; cursor?: string | null; limit?: number }): Promise<ClinicOpdHistory> {
  const limit = Math.min(100, Math.max(1, q.limit ?? 50));
  let query = db.from("clinic_opd_events").select("*").eq("cohort_id", q.cohortId).neq("action", "saving"); // the batch's lock (../schedule-lock.ts) is not history
  if (q.userId) query = query.eq("user_id", q.userId);
  if (q.entity) query = query.eq("entity", q.entity);
  if (q.cursor) query = query.lt("created_at", q.cursor);
  const rows = readyOpd(await query.order("created_at", { ascending: false }).limit(limit + 1), [] as Ev[]);
  const page = rows.slice(0, limit);
  const names = await namesOf(db, page.flatMap((r) => [r.user_id, r.actor]).filter((x): x is string => !!x));
  const items: ClinicOpdHistoryItem[] = page.map((r) => ({
    id: r.id,
    at: r.created_at,
    userId: r.user_id,
    name: r.user_id ? (names.get(r.user_id)?.name ?? null) : null,
    action: r.action,
    code: r.code,
    auto: r.auto,
    by: r.auto ? null : r.actor ? (names.get(r.actor)?.name ?? null) : null,
    was: seat(r.from_date, r.from_batch),
    now: seat(r.to_date, r.to_batch),
    text: historyText(r),
    reason: r.reason,
  }));
  return { v: 1, items, cursor: rows.length > limit ? (page[page.length - 1]?.created_at ?? null) : null };
}

/**
 * GET /clinic/admin/opd/why: why this student has this day. The planner is run
 * again on today's facts (it is pure and gives the same answer for the same
 * facts); when this day was not decided by that run, the stored reason of the
 * change that made it is shown.
 */
export async function whyDay(db: Db, q: { cohortId: string; userId: string; date: string; batch: ClinicBatch }, now: number): Promise<ClinicOpdWhy> {
  const loaded = await loadCohort(db, q.cohortId, now);
  if (!loaded) throw new ApiFail("unavailable", OPD_NOT_READY);
  const nameOf = (id: string) => loaded.names.get(id)?.name ?? null;
  const seatRef = { date: q.date, batch: q.batch };
  try {
    const fresh = explainDay(planOpd(loaded.input), q.userId, seatRef, nameOf);
    if (fresh) return fresh;
  } catch {
    /* fall back to the history */
  }
  const day = loaded.input.current.find((d) => d.userId === q.userId && d.date === q.date && d.batch === q.batch);
  const events = softOpd(await db.from("clinic_opd_events").select("*").eq("cohort_id", q.cohortId).eq("user_id", q.userId).eq("to_date", q.date).order("created_at", { ascending: false }).limit(5), [] as Ev[]) ?? [];
  const made = events.find((e) => e.to_batch === q.batch && (e.action === "added" || e.action === "moved"));
  const why: string[] = [];
  const rules: string[] = [];
  if (day?.pinned || day?.origin === "admin") {
    why.push("Fixed by an admin. Automatic planning never moves it.");
    rules.push("Pinned by admin");
  }
  if (made) why.push(made.reason?.trim() || historyText(made));
  if (!made && day) why.push(day.origin === "round" ? "From the preference round, kept as the starting plan." : "Kept from the earlier schedule.");
  if (day?.logged) rules.push("Case log sent");
  if (day && q.date <= loaded.input.today) rules.push("Today or past");
  const runnersUp = (made?.facts?.runnersUp ?? []) as { userId: string; decidedBy: DecidedBy }[];
  const others = runnersUp.map((r) => `Why not ${nameOf(r.userId) ?? "another student"}: ${decidedByText(r.decidedBy)}.`);
  if (!why.length) throw new ApiFail("not_found", "That student has no OPD day then.");
  return { why, others, rules: rules.length ? rules : ["Start date", "Last date", "Time of day", "Dates away", "Seats in the session"] };
}
