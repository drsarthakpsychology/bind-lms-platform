import "server-only";
import { cache } from "react";
import { createAdminClient } from "@/lib/supabase/server";
import { appContext } from "@/lib/app-api/context";
import { allRows } from "@/lib/db/all-rows";

/**
 * One student's switched-off sections.
 *
 * `ready: true` means the read succeeded (zero rows = nothing is off). A
 * positively-identified missing table also answers `ready: true` with no
 * blocks: the access SQL has not been run yet, so nothing is switched off.
 * `ready: false` means the read failed for any other reason (a timeout, a
 * permission error): callers that gate on the result must deny, never assume
 * "no blocks".
 */
export type BlocksRead = { ready: true; blocked: string[] } | { ready: false; reason: "unavailable" };

/** Postgres "no such table" or PostgREST "not in the schema cache" (the SQL not pasted yet). */
export function blocksTableMissing(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = error.message ?? "";
  return error.code === "42P01" || error.code === "PGRST205" || (/access_blocks/.test(msg) && /does not exist|schema cache|could not find/i.test(msg));
}

/** The block list for display/nav only. An access gate decides admission, not this list. */
export function blockedList(r: BlocksRead | string[]): string[] {
  return Array.isArray(r) ? [...r] : r.ready ? r.blocked : [];
}

/** True when the read failed for a reason other than a missing table: the caller must deny. */
export function blocksUnavailable(r: BlocksRead | string[]): boolean {
  return !Array.isArray(r) && !r.ready;
}

/** Sections switched off for one student. Missing table = nothing off. */
export const loadMyBlocks = cache(async (userId: string): Promise<BlocksRead> => {
  // A mobile-app request reads them once (the guard started the read) and
  // every later caller in the same request reuses that answer.
  const app = appContext();
  if (app && app.profile.id === userId) return (app.blocks ??= readBlocks(userId));
  return readBlocks(userId);
});

async function readBlocks(userId: string): Promise<BlocksRead> {
  const { data, error } = await createAdminClient().from("access_blocks").select("feature").eq("user_id", userId).limit(200);
  if (error) {
    // Only a positively-identified missing table means "no blocks yet" (nothing off).
    if (blocksTableMissing(error)) return { ready: true, blocked: [] };
    return { ready: false, reason: "unavailable" };
  }
  return { ready: true, blocked: (data ?? []).map((r) => r.feature as string) };
}

/** Everyone's switched-off sections, for admin lists. */
export async function loadAllBlocks(): Promise<{ byUser: Map<string, string[]>; ready: boolean }> {
  const admin = createAdminClient();
  const { data, error } = await allRows(() => admin.from("access_blocks").select("user_id, feature").order("user_id").order("feature"));
  const byUser = new Map<string, string[]>();
  for (const r of data ?? []) {
    const list = byUser.get(r.user_id as string);
    if (list) list.push(r.feature as string);
    else byUser.set(r.user_id as string, [r.feature as string]);
  }
  return { byUser, ready: !error };
}
