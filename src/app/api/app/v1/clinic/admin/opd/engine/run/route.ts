import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { runSchema } from "@/lib/clinic/engine/schemas";
import { planNow } from "@/lib/clinic/engine/ops";
import type { ClinicOpdRun } from "@/lib/app-api/contract";

export const runtime = "nodejs";
export const maxDuration = 60;

/** POST { cohortId, version? }: "Plan now". Show me first stores a proposal; On writes it. A refused plan writes nothing and says why. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdRun> => {
  const b = await body(runSchema, 1024);
  await limitWrite(`app:clinic-opd-run:${user.profile.id}`, 10);
  return planNow(clinicDb(), user.profile, b, Date.now());
});
