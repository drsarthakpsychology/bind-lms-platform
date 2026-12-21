import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { requireCohort } from "@/lib/clinic/data";
import { prefsUndoSchema } from "@/lib/clinic/engine/schemas";
import { undoClearOpdPrefs } from "@/lib/clinic/engine/prefs-refill";
import type { ClinicOpdPrefsUndoResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { cohortId }: within 5 minutes of clearing, every answer and day away goes back and nobody is told. Super Admin only. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdPrefsUndoResult> => {
  const b = await body(prefsUndoSchema, 1024);
  await limitWrite(`app:clinic-prefs-clear:${user.profile.id}`, 5);
  const db = clinicDb();
  await requireCohort(db, b.cohortId);
  return undoClearOpdPrefs(db, b.cohortId, { id: user.profile.id, email: user.profile.email ?? null }, Date.now());
});
