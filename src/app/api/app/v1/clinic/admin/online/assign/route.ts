import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { onlineAssignSchema } from "@/lib/clinic/online-schemas";
import { assignOnline, assignOptions } from "@/lib/clinic/online-store";
import type { ClinicOnlineAssignOptions, ClinicOnlineAssignResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/online/assign?cohort=&from=&to=: students, in-person classes in the dates, recent actions (any admin). */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicOnlineAssignOptions> => assignOptions(clinicDb(), idOrNull(query.get("cohort")), query.get("from"), query.get("to"), Date.now()));

/** POST /api/app/v1/clinic/admin/online/assign (Super Admin): mark students online present for classes, past or future. dryRun counts only. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<ClinicOnlineAssignResult> => {
  const b = await body(onlineAssignSchema, 131072);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return assignOnline(clinicDb(), b, user.profile.id, Date.now());
});
