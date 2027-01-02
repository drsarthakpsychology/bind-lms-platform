import { z } from "zod";
import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isSuperAdmin } from "@/lib/auth/guards";
import { idOrNull } from "@/lib/clinic/schemas";
import { extraSchema } from "@/lib/clinic/schemas";
import { extraCreateSchema } from "@/lib/clinic/extras-schemas";
import { addExtra } from "@/lib/clinic/admin";
import { createExtra, extrasAdmin } from "@/lib/clinic/extras";
import type { ClinicOpdExtrasView, ClinicQuotaRow } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/extras?cohort=: the offered extra days, their slots and interests, and the cohort's students. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<ClinicOpdExtrasView> =>
  extrasAdmin(clinicDb(), { id: user.profile.id, role: user.profile.role }, idOrNull(query.get("cohort"))),
);

// The two POST bodies differ enough to tell them apart: the older paid-cases body has `userId` and
// `count`, the new extra day body has `title` and `slots`.
const createOrAddSchema = z.union([extraCreateSchema, extraSchema]);

/**
 * POST /api/app/v1/clinic/admin/opd/extras
 *   { cohortId, userId, count, note? }  add paid extra cases (Super Admin only, as before).
 *   { cohortId, title, note?, slots }   offer extra days. Staff permission "opd.schedule" (the Super Admin always).
 */
export const POST = appRoute({ auth: "admin", sandbox: true, once: true }, async ({ user, body, limitWrite }): Promise<ClinicOpdExtrasView | ClinicQuotaRow> => {
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 120);
  const b = await body(createOrAddSchema, 256 * 1024);
  const who = { id: user.profile.id, role: user.profile.role };
  if ("slots" in b) return createExtra(clinicDb(), who, b, user.profile.id, Date.now());
  if (!isSuperAdmin(user.profile)) throw new ApiFail("forbidden");
  return addExtra(clinicDb(), b, user.profile.id, Date.now());
});
