import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { requireCohort } from "@/lib/clinic/data";
import { opdListSchema } from "@/lib/clinic/engine/schemas";
import { setOpdList } from "@/lib/clinic/engine/prefs-refill";
import type { ClinicOpdListResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { cohortId, onList, userIds?, emails? }: put students on the OPD list or take them off. Super Admin only. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdListResult> => {
  const b = await body(opdListSchema, 64 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  const db = clinicDb();
  await requireCohort(db, b.cohortId);
  return setOpdList(db, b, { id: user.profile.id, email: user.profile.email ?? null }, Date.now());
});
