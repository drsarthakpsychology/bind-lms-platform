import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { adminOpdInfo, infoSchema, saveOpdInfo } from "@/lib/clinic/opd-info";
import { photoStore } from "@/lib/clinic/step-photos";
import type { AdminOpdInfo } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET: what students read before an OPD, one text for every batch. */
export const GET = appRoute({ auth: "admin" }, async (): Promise<AdminOpdInfo> => adminOpdInfo(clinicDb(), photoStore(), Date.now()));

/** PUT { bring?, first?, steps?, stepsOn? }: only what changes. */
export const PUT = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<AdminOpdInfo> => {
  const b = await body(infoSchema, 32 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return saveOpdInfo(clinicDb(), photoStore(), b, user.profile.id, Date.now());
});
