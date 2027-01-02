import { createForm } from "@/app/(dashboard)/admin/forms/actions";
import { isSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { formsList } from "@/lib/app-api/admin-extras";
import { FORM_BODY_MAX, formDraftSchema } from "@/lib/app-api/form-build";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { AdminFormSaved, AdminForms } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/forms: every link form with its answer count (the website's loadForms). */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<AdminForms> => formsList(createAdminClient(), isSuperAdmin(user.profile)));

/** POST /api/app/v1/admin/forms: make a form (the website's own createForm, which checks the caller again). Super Admin only. */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<AdminFormSaved> => {
  const draft = await body(formDraftSchema, FORM_BODY_MAX);
  await limitWrite(`app:forms:${user.profile.id}`, 30);
  const r = await createForm(draft);
  if (r.error || !r.id) throw new ApiFail("bad_request", r.error ?? "Could not save the form. Try again.");
  return { id: r.id };
});
