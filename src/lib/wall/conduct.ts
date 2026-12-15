import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { CONDUCT_LINK, CONDUCT_RULES, CONDUCT_TITLE, type ConductState } from "./conduct-rules";

export type { ConductState };

/**
 * Has this student agreed to the posting rules? Stored on the profile
 * (profiles.conduct_accepted_at, supabase/migrations_pending/2026_12_15_conduct_acceptance.sql).
 *
 * Before that SQL is pasted nothing can be stored: `accepted` stays false, so
 * the rules show before every post, and posting is never blocked by this.
 * Admins never see the rules step.
 */
function state(accepted: boolean): ConductState {
  return { accepted, title: CONDUCT_TITLE, rules: [...CONDUCT_RULES], link: CONDUCT_LINK };
}

export async function loadConduct(profile: { id: string; role?: string | null }): Promise<ConductState> {
  if (profile.role === "admin" || profile.role === "view_admin") return state(true);
  try {
    const { data, error } = await createAdminClient().from("profiles").select("conduct_accepted_at").eq("id", profile.id).maybeSingle();
    if (error) return state(false);
    return state(Boolean((data as { conduct_accepted_at?: string | null } | null)?.conduct_accepted_at));
  } catch {
    return state(false);
  }
}

/** Record the agreement (the first time only). `saved` is false before the SQL is pasted or on a failure. */
export async function acceptConduct(userId: string): Promise<{ saved: boolean }> {
  try {
    const { error } = await createAdminClient().from("profiles").update({ conduct_accepted_at: new Date().toISOString() }).eq("id", userId).is("conduct_accepted_at", null);
    if (error) return { saved: false };
    return { saved: true };
  } catch {
    return { saved: false };
  }
}
