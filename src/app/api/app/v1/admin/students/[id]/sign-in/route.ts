import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { AdminSignInSaved } from "@/lib/app-api/contract-practise-admin";
import { changeSignIn } from "@/lib/profile-details/admin-sign-in";

export const runtime = "nodejs";

/** One change at a time, and nothing else in the body. */
const schema = z.union([z.strictObject({ email: z.string().min(3).max(254) }), z.strictObject({ rollNumber: z.string().min(1).max(40) })]);

/** POST /api/app/v1/admin/students/:id/sign-in: change a student's sign-in email or roll number (Super Admin only). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<AdminSignInSaved> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const change = await body(schema, 1024);
  await limitWrite(`app:student-sign-in:${user.profile.id}`, 20);
  const r = await changeSignIn(createAdminClient(), { id: user.profile.id, email: user.profile.email ?? null }, params.id, change);
  if (!r.ok) throw new ApiFail(r.code === "not_found" ? "not_found" : r.code === "invalid" ? "bad_request" : "server_error", r.message);
  if (r.changed) revalidatePath("/", "layout");
  return { changed: r.changed, logged: r.logged, note: r.note };
});
