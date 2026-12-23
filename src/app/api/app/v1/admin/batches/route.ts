import { z } from "zod";
import { setBatchSeenAction } from "@/app/(dashboard)/admin/cohorts/batches-actions";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { adminSight } from "@/lib/people/sight";
import type { BatchLine } from "@/lib/people/visible";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/batches: every batch and whether the admin sees it ("Batches I see"). */
export const GET = appRoute({ auth: "admin" }, async (): Promise<{ batches: BatchLine[] }> => ({ batches: (await adminSight()).batches }));

const schema = z.object({ id: uuid, seen: z.boolean() });

/** POST /api/app/v1/admin/batches: tick or untick one batch (super admin only). */
export const POST = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<{ id: string; seen: boolean }> => {
  const { id, seen } = await body(schema, 1024);
  await limitWrite(`app:batches:${user.profile.id}`, 60);
  const r = await setBatchSeenAction(id, seen);
  if (r.error) throw new ApiFail(r.error.startsWith("Only") ? "forbidden" : r.error.includes("not found") ? "not_found" : "unavailable", r.error);
  return { id, seen };
});
