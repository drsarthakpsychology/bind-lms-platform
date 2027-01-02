import { done } from "@/lib/app-api/admin-colleges";
import type { Colleges } from "@/lib/app-api/contract-crm";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { addCollege, collegeAddShape, listColleges } from "@/lib/crm/colleges-store";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** GET: every college. `ready` false before the database step. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<Colleges> => listColleges(createAdminClient(), isSuperAdmin(user.profile)));

/** POST: one college, by hand (Super Admin). The same name in the same city is a conflict that names the one there. */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }) => {
  const b = await body(collegeAddShape, 16 * 1024);
  await limitWrite(`app:colleges:${user.profile.id}`, 120);
  const r = done(await addCollege(createAdminClient(), user.profile.id, b));
  return { id: r.id };
});
