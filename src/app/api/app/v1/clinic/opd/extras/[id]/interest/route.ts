import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { extraInterestSchema } from "@/lib/clinic/extras-schemas";
import { setInterest } from "@/lib/clinic/extras";
import type { ClinicMyOpdExtras } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PUT /api/app/v1/clinic/opd/extras/:id/interest { interested }: say I'm interested, or take it back. */
export const PUT = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<ClinicMyOpdExtras> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(extraInterestSchema, 1024);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return setInterest(clinicDb(), user.profile.id, params.id, b.interested, Date.now());
});
