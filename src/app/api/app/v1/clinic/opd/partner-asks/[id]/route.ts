import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { answerPartnerAsk, partnerAnswerSchema } from "@/lib/clinic/partner-asks";
import type { PartnerAnswerResult } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** POST { answer: alone | move }. The same answer again is safe. */
export const POST = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<PartnerAnswerResult> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(partnerAnswerSchema, 256);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return answerPartnerAsk(clinicDb(), user.profile.id, params.id, b.answer, Date.now());
});
