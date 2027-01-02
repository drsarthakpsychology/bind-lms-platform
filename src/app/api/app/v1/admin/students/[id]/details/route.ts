import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { loadEditableDetails, saveStudentDetails } from "@/lib/profile-details/admin-edit";
import { assertSeen, revOf } from "@/lib/ops/seen";
import { adminTeamNumber } from "@/lib/profile-number/store";
import { OCCUPATIONS, QUALIFICATIONS, STATES } from "@/lib/profile-details/fields";
import type { AdminStudentDetails, AdminStudentDetailsSaved } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

const choices = () => ({ states: [...STATES], qualifications: [...QUALIFICATIONS], occupations: [...OCCUPATIONS] });

/** GET /api/app/v1/admin/students/:id/details: the eight personal details, the choices, and the last change. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<AdminStudentDetails> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const d = await loadEditableDetails(createAdminClient(), params.id);
  if (!d) throw new ApiFail("not_found");
  return { v: 1, ...d, rev: revOf(d.values), canWrite: isSuperAdmin(user.profile), choices: choices(), teamNumber: await adminTeamNumber(params.id) };
});

const field = z.string().max(160);
/** Only these eight fields and `rev` (what the page had read): anything else in the body (a role, an id, an email) refuses the whole request. */
const schema = z.strictObject({ full_name: field, phone: field, city: field, state: field, country: field, qualification: field, institution: field, occupation: field, rev: z.string().max(64).optional() });

/** POST /api/app/v1/admin/students/:id/details: change them for the student (Super Admin only). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<AdminStudentDetailsSaved> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { rev, ...raw } = await body(schema, 4096);
  await limitWrite(`app:student-details:${user.profile.id}`, 30);
  const db = createAdminClient();
  if (rev) assertSeen(rev, (await loadEditableDetails(db, params.id))?.values);
  const r = await saveStudentDetails(db, { id: user.profile.id, email: user.profile.email ?? null }, params.id, raw);
  if (!r.ok) {
    if (r.code === "invalid") throw new ApiFail("bad_request", r.message, { fields: Object.keys(r.errors ?? {}), errors: r.errors });
    throw new ApiFail(r.code === "not_found" ? "not_found" : "server_error", r.message);
  }
  if (r.changed.length) revalidatePath("/", "layout");
  const d = await loadEditableDetails(db, params.id);
  if (!d) throw new ApiFail("not_found");
  return { v: 1, ...d, rev: revOf(d.values), canWrite: true, choices: choices(), changed: r.changed, logged: r.logged };
});
