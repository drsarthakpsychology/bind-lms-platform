import { z } from "zod";
import { addAdmin } from "@/app/(dashboard)/admin/management/actions";
import type { AdminAddResult } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { once } from "@/lib/idempotency";
import { createAdminClient } from "@/lib/supabase/server";
import { listAdminPeople, type AdminPerson } from "@/lib/app-api/admin-r2b";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/admins: every Super Admin and view-only admin. Super Admin only (as the website's Admins page). */
export const GET = appRoute({ auth: "superAdmin" }, async ({ user }): Promise<{ v: 1; me: string; items: AdminPerson[] }> => ({ v: 1, me: user.profile.id, items: await listAdminPeople(createAdminClient()) }));

const addSchema = z.object({ email: z.string().trim().toLowerCase().email().max(200), role: z.enum(["admin", "view_admin"]), studentToo: z.boolean().optional() }).strict();

/**
 * POST { email, role, studentToo? }: add an admin (the website's addAdmin).
 * An address that belongs to a student is asked about first, never silently
 * made an admin: 409 `is_student`, and it is sent again with studentToo.
 */
export const POST = appRoute({ auth: "superAdmin" }, async ({ req, user, body, limitWrite }): Promise<AdminAddResult> => {
  const b = await body(addSchema, 1024);
  await limitWrite(`app:admin-invite:${user.profile.id}`, 10);
  const { data: had, error } = await createAdminClient().from("profiles").select("id, name, role").eq("email", b.email).maybeSingle();
  if (error) throw new ApiFail("server_error");
  if (had?.role === "admin" || had?.role === "view_admin") throw new ApiFail("conflict", "This person is an admin already.", { reason: "is_admin" });
  if (had && !b.studentToo) {
    const name = String(had.name ?? "").trim() || b.email;
    throw new ApiFail("conflict", `${name} is a student here. Make them an admin?`, { reason: "is_student", name });
  }
  return once({ req, userId: user.profile.id, scope: "admin-add", input: b }, async (): Promise<AdminAddResult> => {
    const r = await addAdmin(b.email, b.role, b.studentToo ? (had?.id as string | undefined) : undefined);
    if (r.error) throw new ApiFail(r.error === "Not authorized." ? "forbidden" : "bad_request", r.error);
    return { added: true, ...(r.setupUrl ? { setupUrl: r.setupUrl } : {}) };
  });
});
