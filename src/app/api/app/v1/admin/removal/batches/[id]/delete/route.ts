import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { deleteBatch } from "@/lib/people/end";
import type { RemovalDb } from "@/lib/people/removal";

export const runtime = "nodejs";
export const maxDuration = 120;

const schema = z.object({ confirmName: z.string().min(1).max(300), /** Ticked: the attendance and cases of people who stay go too. Without it such a batch is refused. */ eraseStaying: z.boolean().optional() });
/** Shorter than the app's own wait for an answer. */
const RUN_MS = 12_000;

/**
 * POST /api/app/v1/admin/removal/batches/:id/delete: "End and delete everything
 * for good" (Super Admin, the batch's name typed). Works for a few seconds and
 * answers how many students are left; the app calls again until `done`.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<{ done: boolean; left: number; warning?: string }> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { confirmName, eraseStaying } = await body(schema, 2048);
  await limitWrite(`app:end-batch:${user.profile.id}`, 60);
  const r = await deleteBatch(createAdminClient() as unknown as RemovalDb, user.profile, params.id, confirmName, { until: Date.now() + RUN_MS, eraseStaying });
  if (r.error) throw new ApiFail(/could not be found/.test(r.error) ? "not_found" : "conflict", r.error);
  return { done: r.done, left: r.left, ...(r.warning ? { warning: r.warning } : {}) };
});
