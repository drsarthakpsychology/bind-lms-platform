import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { getPapersFirst, papersFirstSchema, setPapersFirst } from "@/lib/clinic/papers-first";
import type { ClinicPapersFirst } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET ?cohort=: does OPD present need accepted papers in this batch? */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicPapersFirst> => getPapersFirst(clinicDb(), idOrNull(query.get("cohort"))));

/** PUT { cohortId, on }. */
export const PUT = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicPapersFirst> => {
  const b = await body(papersFirstSchema, 512);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return setPapersFirst(clinicDb(), b, user.profile.id, Date.now());
});
