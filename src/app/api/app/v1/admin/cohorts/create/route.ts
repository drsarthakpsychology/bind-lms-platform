import { createAdminClient } from "@/lib/supabase/server";
import { audit } from "@/lib/auth/audit";
import { cohortCreateSchema, createCohortRow } from "@/lib/app-api/admin-ops";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/** POST /api/app/v1/admin/cohorts/create: make a cohort (the website's createCohort). Super Admin only; refused in test mode. */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<{ id: string }> => {
  const b = await body(cohortCreateSchema, 2048);
  await limitWrite(`app:cohort:${user.profile.id}`, 20);
  const admin = createAdminClient();
  const r = await createCohortRow(admin, b);
  await audit(admin, { action: "cohort.create", targetType: "cohort", targetId: r.id, details: { name: b.name.trim(), via: "app" }, actor: { id: user.profile.id, email: user.profile.email ?? null } }).catch(() => undefined);
  return r;
});
