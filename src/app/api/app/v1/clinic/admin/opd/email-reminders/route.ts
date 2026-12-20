import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { requireCohort } from "@/lib/clinic/data";
import { getReminders, putReminders, realSend, remindersSchema } from "@/lib/clinic/papers/email-reminders";
import type { ClinicOpdEmailReminders } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/email-reminders?cohort= : the reminder email settings (off by default). */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicOpdEmailReminders> => {
  const db = clinicDb();
  return getReminders(db, await requireCohort(db, idOrNull(query.get("cohort"))));
});

/** PUT /api/app/v1/clinic/admin/opd/email-reminders { cohortId, enabled?, everyDays?, sendTime?, audience?, subject?, body?, test? }. Staff permission "opd.settings". */
export const PUT = appRoute({ auth: "admin", sandbox: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdEmailReminders> => {
  const b = await body(remindersSchema, 16_384);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  const db = clinicDb();
  await requireCohort(db, b.cohortId);
  return putReminders(db, user.profile, b, Date.now(), realSend(db));
});
