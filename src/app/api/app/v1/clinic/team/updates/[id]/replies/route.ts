import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { teamReplySchema } from "@/lib/clinic/team-schemas";
import { reply } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/team/updates/[id]/replies: a member writes to the lead, or the lead answers one member. */
export const POST = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, query, limitWrite }) => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`team:${user.profile.id}`, 20);
  return reply(clinicDb(), user.profile.id, params.id, await body(teamReplySchema), idOrNull(query.get("cohort")), Date.now());
});
