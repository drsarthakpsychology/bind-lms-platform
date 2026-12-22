import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull } from "@/lib/clinic/schemas";
import { teamPage } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/team: my team, shared numbers and my lead's updates. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }) => teamPage(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()));
