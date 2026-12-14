import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { changeRequestSchema } from "@/lib/clinic/round-schemas";
import { askChange } from "@/lib/clinic/change-requests";
import type { ClinicMyRound } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/opd/change-request { kind, fromDate?, toBatch?, reason }: ask for a change to my published OPD schedule. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicMyRound> => {
  const b = await body(changeRequestSchema, 2048);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return askChange(clinicDb(), user.profile.id, b, Date.now());
});
