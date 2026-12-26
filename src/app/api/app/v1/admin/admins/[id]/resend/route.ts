import { resendAdminInvite } from "@/app/(dashboard)/admin/management/actions";
import { listAdminPeople } from "@/lib/app-api/admin-r2b";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

/** POST: a fresh login link by email for one admin; the old one stops (the website's resendAdminInvite). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, limitWrite }) => {
  const who = (await listAdminPeople(createAdminClient())).find((p) => p.id === params.id);
  if (!who?.email) throw new ApiFail("not_found", "That admin was not found.");
  await limitWrite(`app:admin-invite:${user.profile.id}`, 10);
  const r = await resendAdminInvite(who.email);
  if (r.error) throw new ApiFail(r.error === "Not authorized." ? "forbidden" : "server_error", r.error);
  return { sent: true };
});
