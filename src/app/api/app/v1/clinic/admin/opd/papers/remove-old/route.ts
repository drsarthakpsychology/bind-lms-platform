import { z } from "zod";
import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { requireCohort } from "@/lib/clinic/data";
import { oldPapers, removeOldPapers } from "@/lib/clinic/papers/docs";
import { paperStore } from "@/lib/clinic/papers/storage";
import type { ClinicOpdOldPapers, ClinicOpdRemoveOldPapersResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/papers/remove-old?cohort= : how many papers "Remove old papers" would remove, and from when. Super Admin. */
export const GET = appRoute({ auth: "superAdmin" }, async ({ user, query }): Promise<ClinicOpdOldPapers> => {
  const db = clinicDb();
  return oldPapers(db, user.profile, await requireCohort(db, idOrNull(query.get("cohort"))), Date.now());
});

const bodySchema = z.object({ cohortId: z.string().uuid(), confirmCount: z.number().int().min(0).max(1_000_000) }).strict();

/** POST /api/app/v1/clinic/admin/opd/papers/remove-old { cohortId, confirmCount }: removes the files for good (after the confirm that names the count). */
export const POST = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<ClinicOpdRemoveOldPapersResult> => {
  const b = await body(bodySchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 10);
  const db = clinicDb();
  await requireCohort(db, b.cohortId);
  return removeOldPapers(db, paperStore(), user.profile, b.cohortId, b.confirmCount, Date.now());
});
