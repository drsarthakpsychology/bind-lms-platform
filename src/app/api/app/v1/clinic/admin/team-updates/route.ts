import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull } from "@/lib/clinic/schemas";
import { adminUpdates } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/team-updates?team=&q=&cohort=: every team's updates and conversations. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }) =>
  adminUpdates(clinicDb(), user.profile.id, { cohort: idOrNull(query.get("cohort")), team: idOrNull(query.get("team")), q: (query.get("q") ?? "").slice(0, 100) }, Date.now()),
);
