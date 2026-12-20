import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { myPaperFile } from "@/lib/clinic/papers/docs";
import { paperStore } from "@/lib/clinic/papers/storage";
import type { ClinicOpdFileLink } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/papers/:id/file?download=1 : a 5 minute private link to my own paper. Anyone else's answers not found. */
export const GET = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, query, limitWrite }): Promise<ClinicOpdFileLink> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "That paper was not found.");
  await limitWrite(`app:clinic-paper-file:${user.profile.id}`, 60);
  return myPaperFile(clinicDb(), paperStore(), user.profile.id, params.id, query.get("download") === "1", Date.now());
});
