import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { availabilitySchema } from "@/lib/clinic/engine/schemas";
import { saveAvailability } from "@/lib/clinic/engine/students";
import { getMyOpd } from "@/lib/clinic/student";
import type { ClinicMyOpd, ClinicMyOpdPlanFields } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PUT { cohortId?, shift?, durationKey?, durationWeeks?, away? }: my internship length and time of day (once) and my dates away. Answers my OPD with the plan card. */
export const PUT = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicMyOpd & ClinicMyOpdPlanFields> => {
  const b = await body(availabilitySchema, 8 * 1024);
  await limitWrite(`app:clinic-opd:${user.profile.id}`, 30);
  const db = clinicDb();
  const now = Date.now();
  const plan = await saveAvailability(db, user.profile.id, b, now);
  const opd = await getMyOpd(db, user.profile.id, b.cohortId ?? null, now);
  return { ...opd, plan };
});
