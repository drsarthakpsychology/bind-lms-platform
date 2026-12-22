import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull } from "@/lib/clinic/schemas";
import { teamPostSchema } from "@/lib/clinic/team-schemas";
import { postUpdate } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/team/updates: the team lead writes to their own team. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, query, limitWrite }) => {
  await limitWrite(`team:${user.profile.id}`, 20);
  const { text } = await body(teamPostSchema);
  return postUpdate(clinicDb(), user.profile.id, text, idOrNull(query.get("cohort")), Date.now());
});
