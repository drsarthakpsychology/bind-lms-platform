import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { placeSchema } from "@/lib/clinic/round-schemas";
import { placeBoard, placeByHand } from "@/lib/clinic/place-by-hand";
import type { ClinicPlaceBoard, ClinicPlaceResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/round/:id/place: every open OPD session of the published schedule that has not started (also empty ones), and every student to pick from. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<ClinicPlaceBoard> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  return placeBoard(clinicDb(), params.id, Date.now());
});

/** POST { action: add | off, userIds, date, batch, instead?, ok? }: students put on that day by hand, or an extra visit taken off. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, params, body, limitWrite }): Promise<ClinicPlaceResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(placeSchema, 8 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return placeByHand(clinicDb(), params.id, b, user.profile.id, Date.now());
});
