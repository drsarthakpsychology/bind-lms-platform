"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { deleteBatch, loadEndBatches, previewBatchDelete, previewStudentDelete, type BatchDeleteResult, type EndBatch, type EndPreview } from "@/lib/people/end";
import { setCohortCompleted } from "../cohorts/actions";
import { declineDeletionRequest, deleteAccount, loadRemovalData, removeAccess, restoreAccess, type Outcome, type RemovalData, type RemovalDb } from "@/lib/people/removal";

/**
 * Remove people from VIBHA (website admin). Each action checks the Super
 * Admin here, and the rules again inside src/lib/people/removal.ts, so a call
 * made around the page is refused the same way. View admins can read only.
 */

const db = () => createAdminClient() as unknown as RemovalDb;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const NOT_ALLOWED: Outcome = { error: "Only a Super Admin can do this." };

function refresh() {
  revalidatePath("/admin", "layout");
  // Wall, boards and team lists that students see.
  revalidatePath("/", "layout");
}

async function guarded(id: string, run: (me: NonNullable<Awaited<ReturnType<typeof requireSuperAdmin>>>) => Promise<Outcome>): Promise<Outcome> {
  const me = await requireSuperAdmin();
  if (!me) return NOT_ALLOWED;
  if (!UUID.test(id)) return { error: "That person could not be found." };
  try {
    const r = await run(me);
    if (!r.error) refresh();
    return r;
  } catch (e) {
    console.error("remove action failed:", e instanceof Error ? e.message : e);
    return { error: "Something went wrong. Nothing was changed. Try again." };
  }
}

export async function loadRemoval(): Promise<RemovalData | null> {
  const me = await requireAdmin();
  if (!me) return null;
  return loadRemovalData(db(), me);
}

export async function removePersonAccess(userId: string, note?: string): Promise<Outcome> {
  return guarded(userId, (me) => removeAccess(db(), me, userId, typeof note === "string" ? note : null));
}

export async function restorePersonAccess(userId: string): Promise<Outcome> {
  return guarded(userId, (me) => restoreAccess(db(), me, userId));
}

export async function deletePersonAccount(userId: string, typedName: string, requestId?: string | null, keepCertificates?: boolean): Promise<Outcome> {
  return guarded(userId, (me) => deleteAccount(db(), me, userId, String(typedName ?? "").slice(0, 300), { requestId: requestId && UUID.test(requestId) ? requestId : null, keepCertificates: typeof keepCertificates === "boolean" ? keepCertificates : undefined }));
}

export async function declineDeletion(requestId: string, reason?: string): Promise<Outcome> {
  return guarded(requestId, (me) => declineDeletionRequest(db(), me, requestId, { reason: typeof reason === "string" ? reason : null }));
}

/* ------------------------------------------------- batches, and the counts */

export async function loadBatchesToEnd(): Promise<EndBatch[]> {
  if (!(await requireAdmin())) return [];
  return loadEndBatches(db()).catch(() => []);
}

/** End a batch and keep everything, or bring an ended one back. */
export async function endBatchKeep(cohortId: string): Promise<Outcome> {
  return guarded(cohortId, () => setCohortCompleted(cohortId, true));
}
export async function reopenBatch(cohortId: string): Promise<Outcome> {
  return guarded(cohortId, () => setCohortCompleted(cohortId, false));
}

const COUNT_FAILED = { error: "Could not count what would be deleted. Check your internet, then try again." };

/** What "End and delete everything for good" would remove. Reads only. */
export async function previewDelete(kind: "student" | "batch", id: string): Promise<EndPreview | { error: string }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: NOT_ALLOWED.error! };
  if (!UUID.test(id)) return COUNT_FAILED;
  try {
    return await (kind === "batch" ? previewBatchDelete(db(), me, id) : previewStudentDelete(db(), me, id));
  } catch (e) {
    console.error("delete preview failed:", e instanceof Error ? e.message : e);
    return COUNT_FAILED;
  }
}

/** One run works for this long, then answers how many are left; the screen calls again. */
const RUN_MS = 40_000;

export async function deleteBatchForGood(cohortId: string, typedName: string, eraseStaying?: boolean): Promise<BatchDeleteResult> {
  const me = await requireSuperAdmin();
  if (!me) return { error: NOT_ALLOWED.error, left: 0, done: false };
  if (!UUID.test(cohortId)) return { error: "That batch could not be found.", left: 0, done: false };
  try {
    const r = await deleteBatch(db(), me, cohortId, String(typedName ?? "").slice(0, 300), { until: Date.now() + RUN_MS, eraseStaying: eraseStaying === true });
    if (r.done) refresh();
    return r;
  } catch (e) {
    console.error("batch delete failed:", e instanceof Error ? e.message : e);
    return { error: "It stopped part way. The batch stays ended and hidden. Press Delete again to finish.", left: 0, done: false };
  }
}
