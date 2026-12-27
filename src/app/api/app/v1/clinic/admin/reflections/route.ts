import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { idOrNull } from "@/lib/clinic/schemas";
import { isDate } from "@/lib/clinic/time";
import { adminReflections } from "@/lib/clinic/reflections";
import type { AdminReflections } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/reflections?cohort=&user=&date=: reading only. Staff permission "opd.papers.review". */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<AdminReflections> => {
  const date = query.get("date");
  if (date && !isDate(date)) throw new ApiFail("bad_request", "Pick a real date.", { fields: ["date"] });
  return adminReflections(clinicDb(), user.profile, { cohort: idOrNull(query.get("cohort")), user: idOrNull(query.get("user")), date }, Date.now());
});
