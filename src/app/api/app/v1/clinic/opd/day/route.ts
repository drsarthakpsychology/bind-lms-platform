import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { dayTapSchema, getOpdDay, tapDay } from "@/lib/clinic/day-life";
import type { ClinicOpdDayAnswer } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/day: my OPD today: what I tapped, who travels with me, and the evening question. */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<ClinicOpdDayAnswer> => getOpdDay(clinicDb(), user.profile.id, Date.now()));

/** POST { action: reached | left | late | undo, date, clientId, tappedAt? }: information only, never attendance. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicOpdDayAnswer> => {
  const b = await body(dayTapSchema, 1024);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return tapDay(clinicDb(), user.profile.id, b, Date.now());
});
