import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { dayRequestSchema } from "@/lib/clinic/team-schemas";
import { requestDay } from "@/lib/clinic/day-requests";
import type { ClinicMyTeam } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/opd/day-request { weekday, reason }: ask to always come on one weekday (the admin decides). */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicMyTeam> => {
  const b = await body(dayRequestSchema, 2048);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return requestDay(clinicDb(), user.profile.id, b, Date.now());
});
