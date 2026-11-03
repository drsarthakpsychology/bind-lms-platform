"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * Marks the "share on LinkedIn" remaining task as done for the current student.
 * Once set, the dashboard reminder stops appearing across sessions.
 */
export async function markLinkedinTaskDone(): Promise<{ ok: boolean }> {
  const me = await requireSession();
  if (!me) return { ok: false };
  const admin = createAdminClient();
  const { error } = await admin.from("profiles").update({ linkedin_task_done: true }).eq("id", me.id);
  revalidatePath("/dashboard");
  return { ok: !error };
}
