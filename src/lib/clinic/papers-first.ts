import "server-only";
import { z } from "zod";
import type { ClinicPapersFirst } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { assertSandbox, chunk, must, namesOf, requireCohort, type Db } from "./data";
import { softAll } from "./papers/records";
import { isOpdKind } from "./scannable";
import { batchOfKind } from "./timetable";
import type { AssignmentRow, SessionRow } from "./types";

/**
 * "OPD present needs accepted papers" (owner, 26 Dec 2026): a switch of each
 * batch, clinic_opd_settings.opd_papers_first (2026_12_26_day_life.sql), off
 * until the admin turns it on. While it is on, no path by hand marks a student
 * present for an OPD without an accepted PDF, unless the admin chose 0 cases
 * for that day (a case count of 0 written by the admin). A mark already there
 * is never touched, and Accept itself marks present as always.
 */
export const PAPERS_FIRST_NOT_READY = "This is not switched on yet. It starts once the OPD day database update is run.";
export const papersFirstSchema = z.object({ cohortId: z.string().uuid(), on: z.boolean() }).strict();

type SettingRow = { cohort_id: string; opd_papers_first?: boolean | null };

/** The batches among these where the switch is on. A batch with no settings, or before the database step: off. */
export async function papersFirstOn(db: Db, cohortIds: readonly string[]): Promise<Set<string>> {
  const rows = must(await db.from("clinic_opd_settings").select("*").in("cohort_id", [...cohortIds]), [] as SettingRow[]);
  return new Set(rows.filter((r) => r.opd_papers_first === true).map((r) => r.cohort_id));
}

/** Which of these OPD days may be marked present: an accepted PDF, or 0 cases written by the admin. */
async function backed(db: Db, assignmentIds: readonly string[]): Promise<Set<string>> {
  const out = new Set<string>();
  for (const ids of chunk(assignmentIds)) {
    const records = (await softAll<{ id: string; assignment_id: string }>(() => db.from("clinic_case_records").select("id, assignment_id").in("assignment_id", ids).order("id"))) ?? [];
    const dayOf = new Map(records.map((r) => [r.id, r.assignment_id]));
    for (const part of chunk(records.map((r) => r.id))) {
      const papers = (await softAll<{ case_id: string }>(() => db.from("clinic_case_papers").select("id, case_id").in("case_id", part).eq("status", "approved").order("id"))) ?? [];
      for (const p of papers) out.add(dayOf.get(p.case_id)!);
    }
    const logs = must(await db.from("clinic_case_logs").select("*").in("assignment_id", ids), [] as { assignment_id: string; cases: number; absent: boolean; source?: string | null }[]);
    for (const l of logs) if (l.source === "admin" && !l.absent && l.cases === 0) out.add(l.assignment_id);
  }
  return out;
}

const list = (n: readonly string[]) => (n.length < 2 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

async function refuse(db: Db, userIds: readonly string[]): Promise<never> {
  const names = await namesOf(db, userIds);
  const words = userIds.map((u) => names.get(u)?.name?.trim() || "A student");
  const who = words.length > 4 ? `${words.slice(0, 3).join(", ")} and ${words.length - 3} more` : list(words);
  throw new ApiFail("conflict", `Nothing was marked. ${who} ${words.length === 1 ? "has" : "have"} no accepted case papers for this OPD. Accept the papers first. If they saw no patient, set 0 cases for that day.`, { reason: "papers_needed", userIds: [...userIds] });
}

/** Refuses the whole action (nothing is written) when one of these students would become present for this OPD without papers. */
export async function assertPapersFirst(db: Db, row: SessionRow, userIds: readonly string[]): Promise<void> {
  if (!isOpdKind(row.kind) || !userIds.length) return;
  const on = await papersFirstOn(db, row.cohort_ids);
  if (!on.size) return;
  const days = must(await db.from("clinic_opd_assignments").select("*").in("cohort_id", row.cohort_ids).eq("date", row.date).eq("batch", batchOfKind(row.kind)!).eq("state", "published"), [] as AssignmentRow[]);
  const mine = new Map(userIds.map((u) => [u, days.filter((d) => d.user_id === u)]));
  const ok = await backed(db, [...mine.values()].flat().map((d) => d.id));
  const bad = userIds.filter((u) => {
    const d = mine.get(u)!;
    // Planned in a batch where the switch is off: as always. Not planned at all: there can be no papers.
    return d.length ? !d.some((x) => !on.has(x.cohort_id) || ok.has(x.id)) : true;
  });
  if (bad.length) await refuse(db, bad);
}

/** The same for one OPD day, where a count is written by hand with "was there". */
export async function assertPapersForDay(db: Db, a: Pick<AssignmentRow, "id" | "cohort_id" | "user_id">): Promise<void> {
  if (!(await papersFirstOn(db, [a.cohort_id])).size) return;
  if (!(await backed(db, [a.id])).has(a.id)) await refuse(db, [a.user_id]);
}

export async function getPapersFirst(db: Db, cohort: string | null): Promise<ClinicPapersFirst> {
  const cohortId = await requireCohort(db, cohort);
  const r = (await db.from("clinic_opd_settings").select("opd_papers_first").eq("cohort_id", cohortId).maybeSingle()) as { data: { opd_papers_first?: boolean } | null; error: { code?: string; message?: string } | null };
  if (missing(r.error)) return { cohortId, ready: false, on: false };
  return { cohortId, ready: true, on: must(r, null)?.opd_papers_first === true };
}

const missing = (e: { code?: string; message?: string } | null) => Boolean(e) && (e!.code === "42703" || e!.code === "PGRST204" || /opd_papers_first/.test(e!.message ?? ""));

/** Super Admin only (the route checks). */
export async function setPapersFirst(db: Db, body: z.infer<typeof papersFirstSchema>, actor: string, now: number): Promise<ClinicPapersFirst> {
  const cohortId = await requireCohort(db, body.cohortId);
  await assertSandbox([cohortId]);
  const r = await db.from("clinic_opd_settings").upsert({ cohort_id: cohortId, opd_papers_first: body.on, updated_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id" });
  if (missing(r.error)) throw new ApiFail("unavailable", PAPERS_FIRST_NOT_READY, { reason: "not_ready" });
  must(r, null);
  return { cohortId, ready: true, on: body.on };
}
