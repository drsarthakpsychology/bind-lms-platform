import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { scheduleSyncSchema } from "@/lib/clinic/team-schemas";
import { teamSchedule, updateSchedule } from "@/lib/clinic/teams";
import type { ClinicScheduleSync, ClinicTeamSchedule } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/schedule?cohort=: the team schedule by day and what "Update schedule" would change. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicTeamSchedule> => teamSchedule(clinicDb(), idOrNull(query.get("cohort")), Date.now()));

/** POST { cohortId, notify? }: Update schedule (never changes days inside the freeze window that someone already has). */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<{ sync: ClinicScheduleSync; schedule: ClinicTeamSchedule }> => {
  const b = await body(scheduleSyncSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return updateSchedule(clinicDb(), b, user.profile.id, Date.now());
});
