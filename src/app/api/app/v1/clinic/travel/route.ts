import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { getMyTravel, saveTravel, travelSchema } from "@/lib/clinic/travel";
import type { MyTravel } from "@/lib/forms/travel";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/travel: my days to come and what I said about travelling. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<MyTravel> => getMyTravel(clinicDb(), user.profile.id, idOrNull(query.get("cohort")), Date.now()));

/** POST: travel details for one of my days (sent again, it replaces what was there). */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<MyTravel> => {
  const b = await body(travelSchema, 4096);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return saveTravel(clinicDb(), user.profile.id, b, Date.now());
});
