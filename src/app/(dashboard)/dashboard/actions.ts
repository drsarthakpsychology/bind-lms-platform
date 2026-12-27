"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth/guards";
import { createClient } from "@/lib/supabase/server";
import { normalizeMobile } from "@/lib/phone";

/**
 * Save the student's WhatsApp mobile number (Settings, the app, and the page about the number). Only ever
 * updates their OWN row; the protect_profile_columns trigger lets students
 * change mobile_number but nothing privilege-bearing. Accepts a plain Indian
 * number or an international one typed with its country code.
 */
export async function saveMobileNumber(raw: string): Promise<{ error: string | null }> {
  const profile = await requireSession();
  if (!profile) return { error: "Not signed in." };

  const number = normalizeMobile(raw);
  if (!number) return { error: "Enter a valid mobile number. Outside India, include the country code." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ mobile_number: number })
    .eq("id", profile.id);

  if (error) return { error: "Your number was not saved on our side. Try again in a minute." };
  // The details form holds the number too: one number, wherever it is changed. No form yet: nothing to change there.
  const { error: detailsError } = await supabase.from("student_details").update({ phone: number, updated_at: new Date().toISOString() }).eq("user_id", profile.id);
  if (detailsError) console.error("mobile number: details form not updated:", detailsError.message);
  revalidatePath("/dashboard");
  return { error: null };
}

/** "Later" in older apps only. It skips nothing any more: the page about the number (src/lib/profile-number) asks all the same. */
export async function skipMobileNumber(): Promise<{ error: string | null }> {
  const profile = await requireSession();
  if (!profile) return { error: "Not signed in." };

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ mobile_prompt_skipped_at: new Date().toISOString() })
    .eq("id", profile.id);

  if (error) return { error: "That did not close on our side. Try again in a minute." };
  revalidatePath("/dashboard");
  return { error: null };
}
