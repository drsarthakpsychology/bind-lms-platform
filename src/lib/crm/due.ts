import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/** Enquiries whose follow-up is due by now: the number on admin Home and Today. */
export const followUpsDueNow = (admin: SupabaseClient, nowIso: string) => admin.from("crm_contacts").select("email", { count: "exact", head: true }).lte("next_follow_up_at", nowIso);
