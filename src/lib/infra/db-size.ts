import "server-only";
import type { createAdminClient } from "@/lib/supabase/server";

/** The usage snapshot is taken every night; one older than this means the job stopped. */
export const SNAPSHOT_MAX_AGE_MS = 2 * 86400000;

const sizeOf = (x: unknown): number | null => {
  const n = (x as { db_size_bytes?: unknown } | null | undefined)?.db_size_bytes;
  return typeof n === "number" && n > 0 ? n : null;
};

/**
 * How big the database is, for a warning line: last night's snapshot, so opening
 * Home does not measure every table. Measured live only when there is no usable
 * snapshot from the last two days. 0 when neither can be read.
 */
export async function recentDbSize(db: ReturnType<typeof createAdminClient>, now = Date.now()): Promise<number> {
  const { data, error } = await db.from("infra_snapshots").select("snapshot, taken_at").order("taken_at", { ascending: false }).limit(1).maybeSingle();
  if (!error && data && now - Date.parse(String(data.taken_at)) <= SNAPSHOT_MAX_AGE_MS) {
    const size = sizeOf(data.snapshot);
    if (size) return size;
  }
  return sizeOf((await db.rpc("infra_metrics")).data) ?? 0;
}
