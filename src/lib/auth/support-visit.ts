import "server-only";
import { cookies } from "next/headers";
import { appContext } from "@/lib/app-api/context";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { verifyClaims } from "./claims";
import { MASTER_COOKIE } from "./session";

/** Shown wherever the journal would be, in a support visit. */
export const JOURNAL_PRIVATE = "The journal is private to the student. It stays closed in a support visit.";

/** How this sign-in was made, from the verified token: students always use their password. Pure. */
export function signedInByPassword(claims: Readonly<Record<string, unknown>>): boolean {
  const amr = Array.isArray(claims.amr) ? claims.amr : [];
  return amr.some((m) => (typeof m === "string" ? m : (m as { method?: unknown } | null)?.method) === "password");
}

/**
 * Is this browser a support visit: a member of staff in a student's account
 * (master-login.ts)? Read from the mark on the browser and from the sign-in
 * itself. An admin's own test student is not one. When it cannot be told, the
 * answer is yes, so what is private stays closed. The phone app has no support
 * visits.
 */
export async function isSupportVisit(): Promise<boolean> {
  if (appContext()) return false;
  try {
    if ((await cookies()).get(MASTER_COOKIE)?.value) return true;
    const { claims } = await verifyClaims((await createClient()).auth);
    if (!claims) return true;
    if (signedInByPassword(claims)) return false;
    const { data, error } = await createAdminClient().from("profiles").select("is_test").eq("id", claims.sub).maybeSingle();
    return Boolean(error) || data?.is_test !== true;
  } catch {
    return true;
  }
}
