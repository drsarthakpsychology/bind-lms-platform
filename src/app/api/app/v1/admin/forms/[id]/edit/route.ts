import { updateForm } from "@/app/(dashboard)/admin/forms/actions";
import { formUrl } from "@/app/(dashboard)/admin/forms/format";
import { FORM_BODY_MAX, formDraftSchema } from "@/lib/app-api/form-build";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { AdminFormEdit, AdminFormSaved } from "@/lib/app-api/contract-practise-admin";
import { countSubmissions, loadForm, usedAnswerKeys } from "@/lib/forms/load";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/forms/:id/edit: the form as it is built, for the app's form maker (Super Admin only, like the website's page). */
export const GET = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ params }): Promise<AdminFormEdit> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const admin = createAdminClient();
  const form = await loadForm(admin, params.id);
  if (!form) throw new ApiFail("not_found");
  const [usedKeys, n] = await Promise.all([usedAnswerKeys(admin, form.id), countSubmissions(admin, form.id)]);
  // An unreadable count still means "people may have answered".
  return { v: 1, id: form.id, title: form.title, description: form.description ?? "", isActive: form.isActive, fields: form.fields, usedKeys, answers: Number.isFinite(n) ? n : 1, url: formUrl(form.slug) };
});

/** PUT /api/app/v1/admin/forms/:id/edit: save it (the website's updateForm: question keys stay, so old answers stay attached). */
export const PUT = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<AdminFormSaved> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const draft = await body(formDraftSchema, FORM_BODY_MAX);
  await limitWrite(`app:forms:${user.profile.id}`, 30);
  const r = await updateForm(params.id, draft);
  if (r.error) throw new ApiFail("bad_request", r.error);
  return { id: params.id };
});
