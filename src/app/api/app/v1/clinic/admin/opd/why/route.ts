import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { isDate } from "@/lib/clinic/time";
import { why } from "@/lib/clinic/engine/ops";
import type { ClinicOpdWhy } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/why?cohort=&user=&date=&batch=: why this student has this day, who else could have had it, the rules that applied. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicOpdWhy> => {
  const user = query.get("user") ?? "";
  const date = query.get("date") ?? "";
  const batch = query.get("batch");
  if (!isUuid(user) || !isDate(date) || (batch !== "morning" && batch !== "evening")) throw new ApiFail("bad_request", "Pick a student and one of their days.", { fields: ["user", "date", "batch"] });
  return why(clinicDb(), idOrNull(query.get("cohort")), user, date, batch, Date.now());
});
