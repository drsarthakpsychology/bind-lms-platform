import "server-only";
import { startsLater } from "@/lib/cohorts/joining";
import { adminSight } from "@/lib/people/sight";
import { createAdminClient } from "@/lib/supabase/server";
import { allRows } from "@/lib/db/all-rows";
import { isTestCohort } from "@/lib/test-mode/rules";
import { buildRows, type Person, type RunRecord, type TeacherRow } from "./teacher-core";

/**
 * Reads lab_runs for the teacher's page, with the service-role client.
 * Callers MUST have checked requireAdmin() first: students can read only their
 * own rows, and no student-readable policy is added for this view.
 */

export type TeacherData =
  | { status: "not-ready" }
  | { status: "error" }
  | { status: "ok"; rows: TeacherRow[]; cohorts: { id: string; name: string }[]; students: Person[] };

/** The table or the schema cache does not know lab_runs yet (the SQL was not pasted). */
export function isMissingTable(e: { code?: string; message?: string } | null | undefined): boolean {
  if (!e) return false;
  return e.code === "42P01" || e.code === "PGRST205" || /does not exist|schema cache|could not find the table/i.test(e.message ?? "");
}

async function people(admin: ReturnType<typeof createAdminClient>): Promise<{ students: Person[]; cohorts: { id: string; name: string }[]; names: Map<string, string> } | null> {
  const [profiles, members, cohorts] = await Promise.all([
    allRows(() => admin.from("profiles").select("id, name, email, is_test").eq("role", "student").order("id")),
    allRows(() => admin.from("cohort_members").select("user_id, cohort_id, added_at").order("user_id").order("cohort_id")),
    admin.from("cohorts").select("id, name, status").order("created_at", { ascending: true }),
  ]);
  if (profiles.error) return null;
  const sight = await adminSight();
  // No cohort tables yet: everyone is simply "No cohort".
  const cohortRows = cohorts.error ? [] : ((cohorts.data ?? []) as { id: string; name: string; status?: string | null }[]).filter((c) => !isTestCohort(c) && !sight.hiddenCohorts.has(c.id));
  const names = new Map(cohortRows.map((c) => [c.id, c.name]));
  const latest = new Map<string, { cohort: string; at: string }>();
  for (const m of members.error ? [] : (members.data ?? [])) {
    if (!names.has(m.cohort_id as string)) continue;
    const at = String(m.added_at ?? "");
    const cur = latest.get(m.user_id as string);
    if (!cur || (at > cur.at && !startsLater(at, Date.now()))) latest.set(m.user_id as string, { cohort: m.cohort_id as string, at });
  }
  const students: Person[] = (profiles.data ?? [])
    .filter((p) => !sight.hiddenPeople.has(String(p.id)))
    .map((p) => ({ id: String(p.id), name: (p.name as string | null) || (p.email as string | null) || "Unnamed student", cohortId: latest.get(String(p.id))?.cohort ?? null }));
  return { students, cohorts: cohortRows.map((c) => ({ id: c.id, name: c.name })), names };
}

export async function loadTeacherData(): Promise<TeacherData> {
  try {
    const admin = createAdminClient();
    const runs = await allRows<RunRecord>(() => admin.from("lab_runs").select("id, user_id, exp_id, cohort_id, mode, variant, created_at, summary").order("created_at", { ascending: false }).order("id"));
    if (runs.error) return isMissingTable(runs.error) ? { status: "not-ready" } : { status: "error" };
    const p = await people(admin);
    if (!p) return { status: "error" };
    return { status: "ok", rows: buildRows(runs.data ?? [], p.students, p.names), cohorts: p.cohorts, students: p.students };
  } catch {
    return { status: "error" };
  }
}

export type StudentRun = RunRecord & { trials: unknown };
export type StudentLab = { status: "ok"; name: string; cohort: string; runs: StudentRun[] } | { status: "not-ready" } | { status: "error" } | { status: "none" };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

/** One student's kept runs of one practical, with their trials. */
export async function loadStudentLab(userId: string, exp: string): Promise<StudentLab> {
  if (!UUID.test(userId)) return { status: "none" };
  try {
    const admin = createAdminClient();
    const r = await admin.from("lab_runs").select("id, user_id, exp_id, cohort_id, mode, variant, created_at, summary, trials").eq("user_id", userId).eq("exp_id", exp).order("created_at", { ascending: false }).limit(10);
    if (r.error) return isMissingTable(r.error) ? { status: "not-ready" } : { status: "error" };
    const runs = (r.data ?? []) as StudentRun[];
    if (!runs.length) return { status: "none" };
    const p = await people(admin);
    const me = p?.students.find((s) => s.id === userId);
    if (!me) return { status: "none" };
    const cohortId = me.cohortId ?? runs[0].cohort_id;
    return { status: "ok", name: me.name, cohort: cohortId ? (p?.names.get(cohortId) ?? "Other cohort") : "No cohort", runs };
  } catch {
    return { status: "error" };
  }
}
