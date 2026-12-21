import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { requireCohort } from "@/lib/clinic/data";
import { idOrNull } from "@/lib/clinic/schemas";
import { prefsClearSchema } from "@/lib/clinic/engine/schemas";
import { clearOpdPrefs, opdPrefsSummary } from "@/lib/clinic/engine/prefs-refill";
import { sendNotifications } from "@/lib/notify/send";
import type { ClinicOpdPrefsClearResult, ClinicOpdPrefsSummary } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET ?cohort=: how many students, filled and waiting (for the confirm step). Super Admin only. */
export const GET = appRoute({ auth: "superAdmin" }, async ({ query }): Promise<ClinicOpdPrefsSummary> => {
  const db = clinicDb();
  return opdPrefsSummary(db, await requireCohort(db, idOrNull(query.get("cohort"))));
});

/** POST { cohortId, confirmName }: delete every student's OPD preferences (and the days away students on the list set) and ask them to fill them again. Undo for 5 minutes (prefs-clear/undo). Super Admin only. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdPrefsClearResult> => {
  const b = await body(prefsClearSchema, 2 * 1024);
  await limitWrite(`app:clinic-prefs-clear:${user.profile.id}`, 5);
  const db = clinicDb();
  await requireCohort(db, b.cohortId);
  return clearOpdPrefs(db, b, { notify: sendNotifications, actor: { id: user.profile.id, email: user.profile.email ?? null } }, Date.now());
});
