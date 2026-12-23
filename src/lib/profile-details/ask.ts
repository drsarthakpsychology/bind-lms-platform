import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Details } from "./fields";

/** The first details after joining: are they still to be given, and what is known already. Website and app. */

const COLS = "full_name, phone, city, state, country, qualification, institution, occupation, confirmed_at";

/** Small on purpose (every page asks): the full row is read only when the form shows. "No row yet" is not an error; a missing table is, and then nobody is asked. */
export async function detailsWaiting(db: SupabaseClient, userId: string): Promise<boolean> {
  const { data, error } = await db.from("student_details").select("confirmed_at").eq("user_id", userId).maybeSingle();
  if (error && error.code !== "PGRST116") return false;
  return !data?.confirmed_at;
}

/** The form's first answers: what the row or the account already says. */
export async function detailsDraft(db: SupabaseClient, profile: { id: string; mobile_number?: string | null }): Promise<Details> {
  const [{ data: d }, { data: me }] = await Promise.all([
    db.from("student_details").select(COLS).eq("user_id", profile.id).maybeSingle(),
    db.from("profiles").select("name").eq("id", profile.id).maybeSingle(),
  ]);
  return {
    full_name: d?.full_name ?? (me?.name as string | null) ?? "",
    phone: d?.phone ?? profile.mobile_number ?? "",
    city: d?.city ?? "",
    state: d?.state ?? "",
    country: d?.country ?? "India",
    qualification: d?.qualification ?? "",
    institution: d?.institution ?? "",
    occupation: d?.occupation ?? "",
  };
}
