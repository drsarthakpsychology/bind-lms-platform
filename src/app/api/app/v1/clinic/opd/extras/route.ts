import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { myExtras } from "@/lib/clinic/extras";
import type { ClinicMyOpdExtras } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/extras?cohort=: open extra day opportunities, my interest and my written extra days. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<ClinicMyOpdExtras> =>
  myExtras(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()),
);
