import "server-only";
import type { BatchEndCheck } from "@/lib/app-api/contract-day";
import { ApiFail } from "@/lib/app-api/respond";
import { cohortStudents, must, requireCohort, todayOf, type Db, type Person } from "./data";
import type { DayRes } from "./day-settings";
import { waitingNoCases } from "./no-case-read";
import { softAll } from "./papers/records";

/**
 * A batch cannot end while case papers wait (owner, 26 Dec 2026): ending stops
 * every write, so those cases would never count. Only papers he can still open
 * and decide are counted, or a paper nobody can reach would block it for good.
 */
async function waitingPapers(db: Db, cohortId: string): Promise<Map<Person, number>> {
  const papers = await softAll<{ case_id: string; user_id: string }>(() => db.from("clinic_case_papers").select("id, case_id, user_id").eq("cohort_id", cohortId).in("status", ["submitted", "under_review"]).order("id"));
  const empty = await waitingNoCases(db, [cohortId]).catch(() => []);
  if (!papers?.length && !empty.length) return new Map();
  const [records, days, people] = await Promise.all([
    softAll<{ id: string; source: string; assignment_id: string | null; completion: string }>(() => db.from("clinic_case_records").select("id, source, assignment_id, completion").eq("cohort_id", cohortId).neq("completion", "void").order("id")),
    softAll<{ id: string }>(() => db.from("clinic_opd_assignments").select("id").eq("cohort_id", cohortId).eq("state", "published").order("id")),
    cohortStudents(db, cohortId),
  ]);
  const live = new Set((days ?? []).map((d) => d.id));
  const open = new Set((records ?? []).filter((r) => r.source !== "opd" || (r.assignment_id && live.has(r.assignment_id))).map((r) => r.id));
  const out = new Map<Person, number>();
  for (const p of people) {
    const n = (papers ?? []).filter((x) => x.user_id === p.userId && open.has(x.case_id)).length + empty.filter((c) => c.userId === p.userId).length;
    if (n) out.set(p, n);
  }
  return out;
}

const sum = (m: Map<Person, number>) => [...m.values()].reduce((a, b) => a + b, 0);
const words = (n: number) => `${n} case ${n === 1 ? "paper still waits" : "papers still wait"}. Read ${n === 1 ? "it" : "them"} first, then end the batch.`;

/** Every way of ending a batch asks this first (./engine/ops.ts completeCohort). */
export async function refuseWithPapers(db: Db, cohortId: string): Promise<void> {
  const n = sum(await waitingPapers(db, cohortId));
  if (n) throw new ApiFail("conflict", words(n), { reason: "papers_waiting", count: n });
}

/** GET /admin/cohorts/:id/end-check */
export async function batchEndCheck(db: Db, id: string, now: number): Promise<BatchEndCheck> {
  const cohortId = await requireCohort(db, id);
  const count = async (table: string, at?: string) => {
    const q = db.from(table).select("id").eq("cohort_id", cohortId);
    const r = (await (at ? q.eq("state", "published").gte("date", at) : q.eq("status", "pending"))) as DayRes<{ id: string }[]>;
    return r.error ? 0 : must(r, []).length;
  };
  const [papers, leave, dayChanges, daysAhead] = await Promise.all([waitingPapers(db, cohortId), count("clinic_leave_requests"), count("clinic_day_requests"), count("clinic_opd_assignments", todayOf(now))]);
  const n = sum(papers);
  return { v: 1, canEnd: !n, papersWaiting: n, people: [...papers].map(([p, k]) => ({ userId: p.userId, name: p.name, roll: p.roll, papers: k })), open: { leave, dayChanges, daysAhead }, message: n ? words(n) : null };
}
