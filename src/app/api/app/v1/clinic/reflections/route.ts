import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { refusedInApp } from "@/lib/app-api/patient";
import { idOrNull } from "@/lib/clinic/schemas";
import { myReflections, reflectionSchema, saveReflection } from "@/lib/clinic/reflections";
import type { MyReflections, ReflectionSaved } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/reflections?cohort=: my cases with and without a reflection. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<MyReflections> => myReflections(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()));

/** PUT { caseId, answers, clientId, writtenAt?, falseAlarm? }: write or change one. Sending it again is safe. */
export const PUT = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ReflectionSaved> => {
  const b = await body(reflectionSchema, 16 * 1024);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return saveReflection(clinicDb(), user.profile.id, b, Date.now()).catch(refusedInApp);
});
