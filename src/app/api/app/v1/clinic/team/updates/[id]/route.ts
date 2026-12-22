import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { teamPostSchema } from "@/lib/clinic/team-schemas";
import { deleteUpdate, editUpdate } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** PATCH /api/app/v1/clinic/team/updates/[id]: the lead changes their update (first minutes only). */
export const PATCH = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, query, limitWrite }) => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`team:${user.profile.id}`, 20);
  const { text } = await body(teamPostSchema);
  return editUpdate(clinicDb(), user.profile.id, params.id, text, idOrNull(query.get("cohort")), Date.now());
});

/** DELETE: the lead deletes their update. */
export const DELETE = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, query, limitWrite }) => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`team:${user.profile.id}`, 20);
  return deleteUpdate(clinicDb(), user.profile.id, params.id, idOrNull(query.get("cohort")), Date.now());
});
