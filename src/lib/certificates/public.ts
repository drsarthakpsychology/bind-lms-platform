import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isHiddenAccount } from "@/lib/people/hidden";
import { DELETED_MARK } from "@/lib/people/removal-rules";
import { loadCredential, type CredentialRecord } from "./server";

/**
 * One certificate for the public check (the /verify page and the app's
 * check): "found", "none" (the database answered: there is no such one to
 * confirm) or "failed" (it could not be read, which is never "none"). A test
 * or robot account's certificate, and one of a deleted person, is "none".
 */
export type PublicCredential = { state: "found"; cred: CredentialRecord } | { state: "none" } | { state: "failed" };

export async function publicCredential(admin: SupabaseClient, credentialId: string): Promise<PublicCredential> {
  if (!credentialId) return { state: "none" };
  try {
    const cred = await loadCredential(admin, credentialId);
    if (!cred || (cred.status === "revoked" && cred.revoke_reason === DELETED_MARK)) return { state: "none" };
    if (cred.user_id) {
      const owner = await admin.from("profiles").select("*").eq("id", cred.user_id).maybeSingle();
      if (owner.error) throw new Error(owner.error.message);
      if (owner.data && isHiddenAccount(owner.data)) return { state: "none" };
    }
    return { state: "found", cred };
  } catch (e) {
    console.error("certificate check failed:", e instanceof Error ? e.message : e);
    return { state: "failed" };
  }
}
