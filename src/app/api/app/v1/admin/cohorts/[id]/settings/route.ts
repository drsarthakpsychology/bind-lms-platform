import { createAdminClient } from "@/lib/supabase/server";
import { audit } from "@/lib/auth/audit";
import { cohortEditSchema, editCohortRow } from "@/lib/app-api/admin-ops";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** PATCH /api/app/v1/admin/cohorts/:id/settings: rename a cohort, change its state or its dates (the website's updateCohort). Super Admin only. */
export const PATCH = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<{ id: string }> => {
  const id = String(params.id ?? "");
  if (!UUID.test(id)) throw new ApiFail("not_found");
  const b = await body(cohortEditSchema, 2048);
  await limitWrite(`app:cohort:${user.profile.id}`, 20);
  const admin = createAdminClient();
  const r = await editCohortRow(admin, id, b);
  await audit(admin, { action: "cohort.update", targetType: "cohort", targetId: id, details: { ...b, via: "app" }, actor: { id: user.profile.id, email: user.profile.email ?? null } }).catch(() => undefined);
  return r;
});
