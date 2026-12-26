import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { trackingSchema } from "@/lib/clinic/tracking-schemas";
import { setTracking } from "@/lib/clinic/tracking-admin";
import { sendQuestion } from "@/lib/clinic/session-question";
import type { ClinicLiveAttendance } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/sessions/:id/tracking { action: start | stop | resume | end | reopen }: scans are taken only after Start; End signs everyone out. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<ClinicLiveAttendance> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(trackingSchema, 512);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  const live = await setTracking(clinicDb(), params.id, b, user.profile.id, Date.now());
  // Ended: the students who were in get the one question, when he wrote one.
  if (b.action === "end") await sendQuestion(clinicDb(), params.id, Date.now());
  return live;
});
