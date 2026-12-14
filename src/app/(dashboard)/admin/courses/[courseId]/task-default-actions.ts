"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, requireSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { BUILT_IN_TASK_DEFAULT, loadTaskDefault, saveTaskDefault, type TaskDefault } from "@/lib/course/task-default";

type SettingsDb = Parameters<typeof loadTaskDefault>[0];

/** The task new lectures start from (any admin may read it; the settings table is server-key only). */
export async function loadDefaultForPage(): Promise<TaskDefault> {
  if (!(await requireAdmin())) return { ...BUILT_IN_TASK_DEFAULT };
  try {
    return await loadTaskDefault(createAdminClient() as unknown as SettingsDb);
  } catch {
    return { ...BUILT_IN_TASK_DEFAULT };
  }
}

/** Save the "Default task" panel. Super Admin only. Lectures already uploaded are not changed. */
export async function saveTaskDefaultAction(value: TaskDefault): Promise<{ error: string | null; saved?: TaskDefault }> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  const r = await saveTaskDefault(createAdminClient() as unknown as SettingsDb, value, me.id);
  if (!r.error) revalidatePath("/admin/courses", "layout");
  return r;
}
