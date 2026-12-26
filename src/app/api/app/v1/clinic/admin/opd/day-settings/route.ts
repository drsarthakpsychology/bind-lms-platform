import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { daySettingsSchema, getDaySettings, saveDaySettings } from "@/lib/clinic/day-settings";
import type { OpdDaySettings } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET ?cohort=: reflections, papers by themselves, asking the travel partner, seats. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<OpdDaySettings> => getDaySettings(clinicDb(), idOrNull(query.get("cohort"))));

/** PUT { cohortId, ... }: only what changes. */
export const PUT = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<OpdDaySettings> => {
  const b = await body(daySettingsSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return saveDaySettings(clinicDb(), b, user.profile.id, Date.now());
});
