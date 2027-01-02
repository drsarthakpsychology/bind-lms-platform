import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { idOrNull } from "@/lib/clinic/schemas";
import { decidePapersMissing, papersMissing, papersMissingSchema } from "@/lib/clinic/papers-missing";
import type { PapersMissingList, PapersMissingResult } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/papers-missing?cohort=: OPD days without papers that wait for him. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<PapersMissingList> => papersMissing(clinicDb(), idOrNull(query.get("cohort")), isSuperAdmin(user.profile), Date.now()));

/** POST { assignmentId, action: more_days | leave_it | undo, days? }. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<PapersMissingResult> => {
  const b = await body(papersMissingSchema, 512);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return decidePapersMissing(clinicDb(), b, user.profile.id, Date.now());
});
