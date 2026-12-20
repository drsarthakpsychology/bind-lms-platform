import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { pairSchema } from "@/lib/clinic/engine/schemas";
import { addPair } from "@/lib/clinic/engine/ops";
import type { ClinicOpdPairResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { cohortId, userIds?, rolls? }: link two to four students who travel together (admins only; students never can). Also the Undo of an unlink. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdPairResult> => {
  const b = await body(pairSchema, 2 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return addPair(clinicDb(), user.profile, b, Date.now());
});
