import { isSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { cohortDetail } from "@/lib/app-api/admin-round2";
import { appRoute } from "@/lib/app-api/route";
import type { AdminCohortDetail } from "@/lib/app-api/contract-practise-admin";
import { ApiFail } from "@/lib/app-api/respond";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { completeSchema } from "@/lib/clinic/engine/schemas";
import { completeCohort } from "@/lib/clinic/engine/ops";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/cohorts/:id: one cohort's members, numbers and messages (the website's cohort page: loadCohort, the roster, cohortFigures). */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<AdminCohortDetail> => cohortDetail(createAdminClient(), params.id, isSuperAdmin(user.profile)));

/**
 * PATCH /api/app/v1/admin/cohorts/:id { complete: true } | { reopen: true }, reason?: mark the cohort
 * completed (view only: OPD planning, notices and emails stop) or reopen it. Super Admin only (checked
 * inside: this path is a bearer route). Answers the cohort as GET does.
 */
export const PATCH = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<AdminCohortDetail> => {
  if (!isSuperAdmin(user.profile)) throw new ApiFail("forbidden", "Only the Super Admin can complete or reopen a cohort.");
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(completeSchema, 2 * 1024);
  await limitWrite(`app:admin-cohort:${user.profile.id}`, 30);
  await completeCohort(clinicDb(), user.profile, params.id, b, Date.now());
  return cohortDetail(createAdminClient(), params.id, isSuperAdmin(user.profile));
});
