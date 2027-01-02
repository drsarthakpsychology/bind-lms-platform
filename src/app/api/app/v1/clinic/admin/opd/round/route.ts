import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { idOrNull } from "@/lib/clinic/schemas";
import { roundOpenSchema } from "@/lib/clinic/round-schemas";
import { openRound, roundAdmin } from "@/lib/clinic/rounds";
import type { ClinicRoundAdmin } from "@/lib/app-api/contract";

// 128 KB: room for a pasted list of a thousand emails or more.
export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/round?cohort=: the round, who answered, the lead estimate and the defaults for Make schedule. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<ClinicRoundAdmin> => roundAdmin(clinicDb(), idOrNull(query.get("cohort")), isSuperAdmin(user.profile), Date.now()));

/** POST { cohortId, startDate, endDate, closesAt? | closesOn + closesTime?, maxUnavailable?, copyFromRoundId?, notify? }: open preferences (students are told once). */
export const POST = appRoute({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<ClinicRoundAdmin> => {
  const b = await body(roundOpenSchema, 128 * 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  return openRound(clinicDb(), b, user.profile.id, Date.now());
});
