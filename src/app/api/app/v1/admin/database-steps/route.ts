import { isSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { loadPendingSteps, type PendingSteps, type ProbeDb } from "@/lib/ops/pending-steps";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/**
 * GET /api/app/v1/admin/database-steps: which pending database steps are not
 * pasted yet, in plain words (read only). File names for a Super Admin only.
 */
export const GET = appRoute({ auth: "admin" }, async ({ user, limitFast }): Promise<PendingSteps> => {
  limitFast(`app:db-steps:${user.profile.id}`, 30);
  return loadPendingSteps(createAdminClient() as unknown as ProbeDb, { superAdmin: isSuperAdmin(user.profile) });
});
