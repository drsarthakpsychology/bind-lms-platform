import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { Db } from "./data";
import { softOpd } from "./engine/guard";

/**
 * Who may do what in OPD. The Super Admin may do everything. A View Admin
 * reads everything and may do more only with a granted permission
 * (public.staff_permissions, supabase/migrations_pending/2026_12_20_opd_permissions.sql),
 * for one cohort or, with no cohort, for every cohort. Students and alumni
 * never. Before that update a View Admin has no extra permissions.
 *
 *   opd.papers.review  open, approve, ask for changes on, or refuse case papers
 *   opd.schedule       add, move, pin and remove OPD days; run the planner
 *   opd.cases          enter offline cases and correct case counts
 *   opd.settings       change the planner rules and reminder emails
 *   cohorts.manage     mark a cohort completed or reopen it
 */
export type OpdPermission = "opd.papers.review" | "opd.schedule" | "opd.cases" | "opd.settings" | "cohorts.manage";

export type Who = { id: string; role: string } | null | undefined;

export async function can(db: Db, who: Who, permission: OpdPermission, cohortId: string | null): Promise<boolean> {
  if (!who) return false;
  if (who.role === "admin") return true;
  if (who.role !== "view_admin") return false;
  const rows = softOpd(await db.from("staff_permissions").select("permission, cohort_id").eq("user_id", who.id).eq("permission", permission), [] as { permission: string; cohort_id: string | null }[]);
  return Boolean(rows?.some((r) => r.cohort_id === null || r.cohort_id === cohortId));
}

/** Refuses (403) unless `can`. */
export async function requireCan(db: Db, who: Who, permission: OpdPermission, cohortId: string | null): Promise<void> {
  if (!(await can(db, who, permission, cohortId))) throw new ApiFail("forbidden", "You can view this, but changing it needs the Super Admin or a permission from them.");
}
