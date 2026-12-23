import { isSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { appRoute } from "@/lib/app-api/route";
import { loadEndBatches, type EndBatch } from "@/lib/people/end";
import { loadRemovalData, type RemovalData, type RemovalDb } from "@/lib/people/removal";

export const runtime = "nodejs";

/** `batches`: every real batch, running ones first (missing on older servers). */
export type RemovalAnswer = RemovalData & { canWrite: boolean; batches: EndBatch[] };

/** GET /api/app/v1/admin/removal: everyone who can be removed (students and staff), and the app's deletion requests. Any admin reads; only a Super Admin acts. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<RemovalAnswer> => {
  const db = createAdminClient() as unknown as RemovalDb;
  const [data, batches] = await Promise.all([loadRemovalData(db, user.profile), loadEndBatches(db).catch(() => [])]);
  return { ...data, batches, canWrite: isSuperAdmin(user.profile) };
});
