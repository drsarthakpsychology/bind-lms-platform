"use server";

import { revalidatePath } from "next/cache";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { rateLimitWrite } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/server";
import { saveStudentDetails } from "@/lib/profile-details/admin-edit";
import type { Details } from "@/lib/profile-details/fields";

export type EditDetailsState = { error: string | null; errors?: Partial<Record<keyof Details, string>>; note?: string };

/** "Save" in the Edit details box on a student's page. */
export async function editStudentDetails(userId: string, raw: Partial<Details>): Promise<EditDetailsState> {
  const me = await requireSuperAdmin();
  if (!me) return { error: "Not authorized." };
  if (typeof userId !== "string" || !/^[0-9a-f-]{36}$/i.test(userId)) return { error: "This student could not be found." };
  if (!(await rateLimitWrite(`web:student-details:${me.id}`, 30))) return { error: "Slow down a moment and try again." };
  const r = await saveStudentDetails(createAdminClient(), { id: me.id, email: me.email ?? null }, userId, raw ?? {});
  if (!r.ok) return { error: r.message, errors: r.errors };
  if (r.changed.length) revalidatePath("/", "layout");
  return { error: null, note: !r.changed.length ? "Nothing changed." : r.logged ? "Saved." : "Saved, but the change history could not be written." };
}
