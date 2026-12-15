import "server-only";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { activeUserId } from "@/lib/auth/active";
import { updateLearnStateChecked } from "@/lib/learn/save-state";
import type { LearnState } from "@/lib/learn/engine";
import { ApiFail } from "./respond";

/**
 * A conditional change to the signed-in student's learn state (the row's
 * updated_at must still be the one read; otherwise it is read again and
 * `change` runs again on the newer copy). `change` must be pure: it can run
 * twice. Written with the service role when configured, as the website's
 * module test does; paused and other-device accounts cannot save.
 */
export async function changeMyLearnState(change: (s: LearnState) => LearnState): Promise<LearnState> {
  const userId = await activeUserId({ full: true });
  if (!userId) throw new ApiFail("forbidden", "Your progress can't be saved on this account.");
  let db: Awaited<ReturnType<typeof createClient>> | ReturnType<typeof createAdminClient>;
  try {
    db = process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : await createClient();
  } catch {
    db = await createClient();
  }
  const r = await updateLearnStateChecked(db, userId, change);
  if (!r.ok) throw new ApiFail("server_error", r.reason === "busy" ? "Too many saves at once. Try again." : "Couldn't save. Try again.");
  return r.state;
}
