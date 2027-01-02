import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { decideVisit, visitDecideSchema } from "@/lib/clinic/visit-cases";
import type { ClinicVisitDecideResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";
export const maxDuration = 60;

/** POST /api/app/v1/clinic/admin/opd/visits/:paperId { decision: accept | send_back | take_back, note? }: accept counts the cases and gives that day's attendance. Staff permission "opd.papers.review". */
export const POST = appRoute<{ paperId: string }>({ auth: "admin", sandbox: true, once: true }, async ({ user, params, body, limitWrite }): Promise<ClinicVisitDecideResult> => {
  if (!isUuid(params.paperId)) throw new ApiFail("not_found", "That PDF was not found.");
  const b = await body(visitDecideSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 240);
  return decideVisit(clinicDb(), user.profile, params.paperId, b, Date.now());
});
