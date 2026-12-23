"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { setBatchSeen } from "@/lib/people/sight";

/** "Batches I see": tick or untick one batch for the whole admin side. Students keep everything they can open. */
export async function setBatchSeenAction(cohortId: string, seen: boolean): Promise<{ error: string | null }> {
  if (!(await requireSuperAdmin())) return { error: "Only the Super Admin can change this." };
  const error = await setBatchSeen(cohortId, seen);
  if (!error) revalidatePath("/admin", "layout");
  return { error };
}
