import { createAdminClient } from "@/lib/supabase/server";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { previewStudentDelete, type EndPreview } from "@/lib/people/end";
import type { RemovalDb } from "@/lib/people/removal";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/removal/:id/preview: what "End and delete everything for good" would remove for one person, in counts (Super Admin; reads only). */
export const GET = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params }): Promise<EndPreview> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const r = await previewStudentDelete(createAdminClient() as unknown as RemovalDb, user.profile, params.id);
  if ("error" in r) throw new ApiFail("not_found", r.error);
  return r;
});
