import { isSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { personDetail } from "@/lib/app-api/admin-round2";
import { appRoute } from "@/lib/app-api/route";
import { deletePerson } from "@/app/(dashboard)/admin/people/actions";
import { emailOfKey, failFrom } from "@/lib/app-api/admin-extras";
import type { AdminPersonDetail } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/people/:key: one person's record with the whole history (the website's person page: loadPipeline, loadTimeline, personFacts). */
export const GET = appRoute<{ key: string }>({ auth: "admin" }, async ({ user, params }): Promise<AdminPersonDetail> => personDetail(createAdminClient(), params.key, isSuperAdmin(user.profile)));

/** DELETE /api/app/v1/admin/people/:key: somebody who only asked, with every note (the website's deletePerson; super admin only). */
export const DELETE = appRoute<{ key: string }>({ auth: "superAdmin" }, async ({ user, params, limitWrite }) => {
  const email = emailOfKey(params.key);
  await limitWrite(`app:people:${user.profile.id}`, 120);
  const r = await deletePerson(email);
  if (r.error) failFrom(r.error);
  return { deleted: true };
});
