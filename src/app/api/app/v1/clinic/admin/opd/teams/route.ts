import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { buildTeamsSchema, teamEditSchema } from "@/lib/clinic/team-schemas";
import { buildTeamsFor, editTeam, teamsView } from "@/lib/clinic/teams";
import type { ClinicTeamsResult, ClinicTeamsView } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/teams?cohort=: every team, every student and who is waiting for a team. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicTeamsView> => teamsView(clinicDb(), idOrNull(query.get("cohort")), Date.now()));

/** POST { cohortId, batch, leadIds }: make teams (one per lead) from students not in a team; the schedule updates. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicTeamsResult> => {
  const b = await body(buildTeamsSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return buildTeamsFor(clinicDb(), b, user.profile.id, Date.now());
});

/** PATCH { cohortId, action: move | lead | rename, ... }: one change by hand. */
export const PATCH = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicTeamsResult> => {
  const b = await body(teamEditSchema, 2048);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return editTeam(clinicDb(), b, user.profile.id, Date.now());
});
