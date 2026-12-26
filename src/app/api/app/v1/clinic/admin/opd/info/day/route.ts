import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { infoDaySchema, saveOpdInfoDay } from "@/lib/clinic/opd-info";
import type { AdminOpdInfoDayResult } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** PUT { cohortId, date, batch, bring, tell? }: what to bring for one OPD. `bring` null: the one list again. */
export const PUT = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<AdminOpdInfoDayResult> => {
  const b = await body(infoDaySchema, 8 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return saveOpdInfoDay(clinicDb(), b, user.profile.id, Date.now());
});
