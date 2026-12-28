import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { once } from "@/lib/idempotency";
import { idOrNull, sessionSchema } from "@/lib/clinic/schemas";
import { createSession, listSessions } from "@/lib/clinic/admin";
import type { ClinicSessionSaved } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/sessions?cohort=&from=&to=: sessions and day notes (default this week). */
export const GET = appRoute({ auth: "admin" }, async ({ query }) => listSessions(clinicDb(), idOrNull(query.get("cohort")), query.get("from"), query.get("to"), Date.now()));

/** POST /api/app/v1/clinic/admin/sessions: a one-off session (students are told unless notify is false). Sent again with the same Idempotency-Key it answers the first session: no second one, no second notice. */
export const POST = appRoute({ auth: "superAdmin", sandbox: true }, async ({ req, user, body, limitWrite }): Promise<ClinicSessionSaved> => {
  const b = await body(sessionSchema, 8192);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return once({ req, userId: user.profile.id, scope: "clinic-session", input: b }, () => createSession(clinicDb(), b, user.profile.id, Date.now()));
});
