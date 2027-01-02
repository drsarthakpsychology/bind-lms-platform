import { isSuperAdmin } from "@/lib/auth/guards";
import { sendWaitingEmailsAction } from "@/app/(dashboard)/admin/emails/waiting-actions";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { waitingSummary, type WaitingRun, type WaitingSummary } from "@/lib/email/waiting";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 300;

/** GET /api/app/v1/admin/emails/waiting: emails left today, what waits, and addresses that do not work. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<WaitingSummary & { canWrite: boolean }> => ({ ...(await waitingSummary(createAdminClient())), canWrite: isSuperAdmin(user.profile) }));

/** POST /api/app/v1/admin/emails/waiting: send what waits, most important first, up to today's allowance (super admin only). */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, limitWrite }): Promise<WaitingRun> => {
  await limitWrite(`app:sendallwaiting:${user.profile.id}`, 5);
  const r = await sendWaitingEmailsAction();
  if (r.error) throw new ApiFail(r.error.startsWith("Only") ? "forbidden" : "unavailable", r.error);
  return r;
});
