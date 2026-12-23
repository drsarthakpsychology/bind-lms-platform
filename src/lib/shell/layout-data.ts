import "server-only";
import { readFlags, type FlagStatus } from "@/lib/flags";
import { blockedList, loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { createClient } from "@/lib/supabase/server";
import { currentTestScope } from "@/lib/test-mode/server";
import { detailsDraft, detailsWaiting } from "@/lib/profile-details/ask";
import type { Details } from "@/lib/profile-details/fields";

/**
 * What the signed-in shell needs on every page, read at the same time instead
 * of one after another: switched-off sections, the first-login details check,
 * the bell count, feature flags and test mode.
 */

export type ShellData = {
  blocked: string[];
  /** False when the student's switched-off sections could not be read: the layout must not guess. */
  blocksReady: boolean;
  /** Set when the first-login details form must show (prefilled). */
  details: Details | null;
  unread: number;
  flags: Record<string, FlagStatus>;
  testScope: Awaited<ReturnType<typeof currentTestScope>>;
};

type Profile = { id: string; role: string; mobile_number?: string | null };

export async function loadShellData(profile: Profile): Promise<ShellData> {
  const student = profile.role === "student";
  const bell = student || profile.role === "alumni";
  const supabase = student || bell ? await createClient() : null;

  const [blocks, waiting, unread, flags, testScope] = await Promise.all([
    student ? loadMyBlocks(profile.id) : Promise.resolve<BlocksRead>({ ready: true, blocked: [] }),
    student && supabase ? detailsWaiting(supabase, profile.id) : Promise.resolve(false),
    bell && supabase
      ? Promise.resolve(supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", profile.id).is("read_at", null)).then((r) => r.count ?? 0)
      : Promise.resolve(0),
    readFlags(),
    currentTestScope(),
  ]);

  const details = waiting && supabase ? await detailsDraft(supabase, profile) : null;
  return { blocked: blockedList(blocks), blocksReady: Array.isArray(blocks) ? true : blocks.ready, details, unread, flags, testScope };
}
