import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { changeDecisionSchema } from "@/lib/clinic/round-schemas";
import { decideDayRequest } from "@/lib/clinic/day-requests";
import type { ClinicDayRequest } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/day-requests/:id { decision, note?, change?, apply? }: approve or reject (the student is told; the schedule updates). `apply` is for change requests. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, params, body, limitWrite }): Promise<ClinicDayRequest> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(changeDecisionSchema, 2048);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return decideDayRequest(clinicDb(), params.id, b, user.profile.id, Date.now());
});
