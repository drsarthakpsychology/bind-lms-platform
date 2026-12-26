import { compareAttendance, comparePoints } from "@/lib/admin/compare";
import type { AdminCompare } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { adminCohort } from "@/lib/clinic/data";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull } from "@/lib/clinic/schemas";
import { isDate } from "@/lib/clinic/time";

export const runtime = "nodejs";
export const maxDuration = 60;

/** GET ?what=points|attendance&cohort=&week=: old and new side by side, before anything is switched on. */
export const GET = appRoute({ auth: "admin" }, async ({ query, user, limitFast }): Promise<AdminCompare> => {
  limitFast(`app:compare:${user.profile.id}`, 12);
  const db = clinicDb();
  const { cohortId } = await adminCohort(db, idOrNull(query.get("cohort")));
  if (!cohortId) throw new ApiFail("not_found", "There is no batch yet.");
  const week = query.get("week");
  return query.get("what") === "attendance" ? compareAttendance(db, cohortId, Date.now()) : comparePoints(db, cohortId, week && isDate(week) ? week : null, Date.now());
});
