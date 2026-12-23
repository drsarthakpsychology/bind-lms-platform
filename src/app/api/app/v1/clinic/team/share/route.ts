import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull } from "@/lib/clinic/schemas";
import { teamShareSchema } from "@/lib/clinic/team-schemas";
import { setShare } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** PUT /api/app/v1/clinic/team/share: show my number to my team, yes or no. Only ever for the caller. */
export const PUT = appRoute({ auth: "bearer" }, async ({ user, body, query, limitWrite }) => {
  await limitWrite(`team:${user.profile.id}`, 20);
  const { share } = await body(teamShareSchema);
  return setShare(clinicDb(), user.profile.id, share, idOrNull(query.get("cohort")), Date.now());
});
