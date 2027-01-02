import type { AdminNudge, CallResult } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { loadNudge, nudgeSchema, sendNudge } from "@/lib/people/nudge";

export const runtime = "nodejs";
export const maxDuration = 120;

/** GET /api/app/v1/admin/nudge: every running student and what they owe. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<AdminNudge> => loadNudge(isSuperAdmin(user.profile), Date.now()));

/** POST /api/app/v1/admin/nudge: a notice (and an email, if asked) to the picked students. */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<CallResult> => {
  const b = await body(nudgeSchema, 32_768);
  await limitWrite(`nudge:${user.profile.id}`, 6);
  return sendNudge(user.profile.id, b, Date.now());
});
