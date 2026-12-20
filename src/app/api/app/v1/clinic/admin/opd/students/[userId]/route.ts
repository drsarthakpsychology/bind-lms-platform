import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { studentPatchSchema } from "@/lib/clinic/engine/schemas";
import { studentPatch } from "@/lib/clinic/engine/ops";
import type { ClinicOpdBoardRow } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PATCH { cohortId, priority?, status?, shift?, durationKey?, durationWeeks?, startOverride?, endOverride?, casesPerVisit?, away?, blocked?, note?, unlockDetails?, reason? }: answers the student's board row. */
export const PATCH = appRoute<{ userId: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicOpdBoardRow> => {
  if (!isUuid(params.userId)) throw new ApiFail("not_found");
  const b = await body(studentPatchSchema, 16 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return studentPatch(clinicDb(), user.profile, params.userId, b, Date.now());
});
