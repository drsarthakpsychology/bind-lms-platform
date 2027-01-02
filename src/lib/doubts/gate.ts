import "server-only";
import { denyUnlessGate } from "@/lib/auth/api-guard";
import type { Profile } from "@/lib/auth/session";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * "Doubts" can be switched off for one student (People, Access). That closes the board, never the way to
 * the school: a private concern can still be written, read and answered by the one who wrote it.
 */
export const DOUBTS_OFF = "Doubts is switched off for your account.";

/** Is the board closed to this person? With a doubt's id: not when that one is their own private concern. */
export async function doubtsClosed(me: Pick<Profile, "id">, doubtId?: string): Promise<boolean> {
  if (!(await denyUnlessGate(me as Profile, { path: "/doubts" }))) return false;
  if (!doubtId) return true;
  const { data } = await createAdminClient().from("doubts").select("user_id, kind").eq("id", doubtId).maybeSingle();
  return !(data && data.user_id === me.id && data.kind === "complaint");
}
