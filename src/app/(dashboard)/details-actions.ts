"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/guards";
import { serverWriter } from "@/lib/auth/open-session";
import { createClient } from "@/lib/supabase/server";
import { normalizeMobile } from "@/lib/phone";
import { checkDetails, type Details } from "@/lib/profile-details/fields";

const NOT_SAVED = "Your details were not saved on our side. They are still here. Try again in a minute.";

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
  // The name is given once. After that only an admin changes it (or asks for the details again).
  const { data: before, error: readError } = await supabase.from("student_details").select("full_name, confirmed_at").eq("user_id", profile.id).maybeSingle();
  if (readError) return { error: NOT_SAVED };
  if (before?.confirmed_at && before.full_name !== r.value.full_name) {
    return { error: "Some details need fixing.", errors: { full_name: "Your name is already saved. Ask us to change it." } };
  }
  // Name and mobile onto the account row first, written by the server for the
  // signed-in person only. If it does not go through, nothing is confirmed and
  // the form stays, so sending it again repairs both.
  const mobile = normalizeMobile(r.value.phone);
  const { error: accountError } = await (serverWriter() ?? supabase)
    .from("profiles")
    .update({ name: r.value.full_name, ...(mobile ? { mobile_number: mobile } : {}) })
    .eq("id", profile.id);
  if (accountError) return { error: NOT_SAVED };
  const now = new Date().toISOString();
  const { error } = await supabase.from("student_details").upsert({ user_id: profile.id, ...r.value, confirmed_at: now, updated_at: now }, { onConflict: "user_id" });
  if (error) return { error: NOT_SAVED };
  revalidatePath("/", "layout");
  return { error: null };
}
