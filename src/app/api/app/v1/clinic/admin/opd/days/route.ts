import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { dayActionSchema } from "@/lib/clinic/engine/schemas";
import { dayAction } from "@/lib/clinic/engine/ops";
import type { ClinicOpdDayActionResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { cohortId, action: add|remove|move|pin|unpin|fill|restore, userId, date, batch, toDate?, toBatch?, blockDate?, allowOver?, version, reason?, restore? }. A remove answers `undo`; send it back as action restore to put the day back exactly. 409 with ClinicOpdApplyRefusal in error.details when refused. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdDayActionResult> => {
  const b = await body(dayActionSchema, 4 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return dayAction(clinicDb(), user.profile, b, Date.now());
});
