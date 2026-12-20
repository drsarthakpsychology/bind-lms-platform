import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { catchUpRecords, type CatchUpReport } from "@/lib/clinic/papers/records";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/opd/case-logs/catch-up?cohort= : give every case log its case records (safe to repeat; also runs hourly). Super Admin. */
export const POST = appRoute({ auth: "superAdmin" }, async ({ user, query, limitWrite }): Promise<CatchUpReport> => {
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 10);
  return catchUpRecords(clinicDb(), idOrNull(query.get("cohort")), Date.now());
});
