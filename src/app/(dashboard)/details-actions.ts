"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { normalizeMobile } from "@/lib/phone";
import { checkDetails, type Details } from "@/lib/profile-details/fields";

type Errors = Partial<Record<keyof Details, string>>;

/**
 * Check on the server and save once, with the
 * confirmation time. Also copies the name and mobile onto the account so the
 * admin lists show them.
 */
export async function submitMyDetails(raw: Partial<Details>, confirmed: boolean): Promise<{ error: string | null; errors?: Errors }> {
  const profile = await requireSession();
  if (!profile) return { error: "Please sign in again." };
  if (!confirmed) return { error: "Tick the box to confirm your details are correct." };
  const r = checkDetails(raw);
  if (!r.ok) return { error: "Some details need fixing.", errors: r.errors };
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { error } = await supabase.from("student_details").upsert({ user_id: profile.id, ...r.value, confirmed_at: now, updated_at: now }, { onConflict: "user_id" });
  if (error) return { error: "Your details were not saved on our side. They are still here. Try again in a minute." };
  // Name and mobile onto the account row (students may change these two).
  const mobile = normalizeMobile(r.value.phone);
  await supabase
    .from("profiles")
    .update({ name: r.value.full_name, ...(mobile ? { mobile_number: mobile } : {}) })
    .eq("id", profile.id);
  revalidatePath("/", "layout");
  return { error: null };
}
