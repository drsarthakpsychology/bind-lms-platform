import { done } from "@/lib/app-api/admin-colleges";
import type { CollegePage } from "@/lib/app-api/contract-crm";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { changeCollege, collegeChangeShape, deleteCollege, oneCollege } from "@/lib/crm/colleges-store";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** GET: one college with its history. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<CollegePage> => {
  const page = await oneCollege(createAdminClient(), params.id, isSuperAdmin(user.profile));
  if (!page) throw new ApiFail("not_found");
  return page;
});

/** POST: only what is given changes (Super Admin). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }) => {
  const b = await body(collegeChangeShape, 16 * 1024);
  await limitWrite(`app:colleges:${user.profile.id}`, 120);
  done(await changeCollege(createAdminClient(), user.profile.id, params.id, b));
  return { saved: true };
});

/** DELETE: the college, its contact person and its notes (Super Admin). */
export const DELETE = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, limitWrite }) => {
  await limitWrite(`app:colleges:${user.profile.id}`, 120);
  done(await deleteCollege(createAdminClient(), params.id));
  return { deleted: true };
});
