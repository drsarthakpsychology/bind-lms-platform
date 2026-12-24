import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { auditQuietly } from "@/lib/auth/audit";
import { ADDRESS_RE, correctAddress } from "@/lib/email/waiting";
import { removalOf } from "@/lib/people/removal-rules";
import { DETAILS_ACTION } from "./admin-edit";

/**
 * An admin changing a student's sign-in email or roll number (web and app),
 * one at a time. The email goes through the same safe change as a bounced
 * address (login, profile, invite and waiting emails move together). The
 * history row names the field, never the old or new value, like the other
 * details. The caller has already checked for a Super Admin.
 */
export type SignInChange = { email: string } | { rollNumber: string };
export type SignInResult = { ok: true; changed: boolean; logged: boolean; note: string | null } | { ok: false; code: "not_found" | "invalid" | "failed"; message: string };

/** "vibha-000131 " to "VIBHA-000131". Null when it is not a roll number. Pure. */
export function rollFrom(raw: string): string | null {
  const r = raw.trim().toUpperCase();
  return /^[A-Z0-9](?:[A-Z0-9/-]{1,22})[A-Z0-9]$/.test(r) ? r : null;
}

export const ROLL_LOCKED = "The roll number cannot be changed yet. Run the database update called Change a roll number first, on the System page.";
const NOT_SAVED = "Not saved. Try again in a minute.";

export async function changeSignIn(db: SupabaseClient, actor: { id: string; email: string | null }, userId: string, change: SignInChange): Promise<SignInResult> {
  const { data, error } = await db.from("profiles").select("id, email, role, block_reason, roll_number").eq("id", userId).maybeSingle();
  if (error) return { ok: false, code: "failed", message: NOT_SAVED };
  const p = data as { email: string | null; role: string | null; block_reason: string | null; roll_number?: string | null } | null;
  if (!p || (p.role !== "student" && p.role !== "alumni") || removalOf(p) === "deleted") return { ok: false, code: "not_found", message: "This student could not be found." };
  const log = (field: "email" | "roll_number") => auditQuietly(db, { action: DETAILS_ACTION, targetType: "user", targetId: userId, actor, details: { fields: [field] } });

  if ("email" in change) {
    const email = change.email.trim().toLowerCase();
    if (!ADDRESS_RE.test(email)) return { ok: false, code: "invalid", message: "Type a full email address." };
    if (String(p.email ?? "").trim().toLowerCase() === email) return { ok: true, changed: false, logged: true, note: null };
    const r = await correctAddress(db, userId, email, actor.id);
    if (r.error) {
      // The address can be changed even though its new login link did not go out: that is a change, with something to say.
      const now = await db.from("profiles").select("email").eq("id", userId).maybeSingle();
      if (String(now.data?.email ?? "").toLowerCase() !== email) return { ok: false, code: "invalid", message: r.error };
    }
    return { ok: true, changed: true, logged: await log("email"), note: r.error };
  }

  const roll = rollFrom(change.rollNumber);
  if (!roll) return { ok: false, code: "invalid", message: "Use only letters, numbers and the hyphen, for example VIBHA-000131." };
  if (p.roll_number === roll) return { ok: true, changed: false, logged: true, note: null };
  const taken = await db.from("profiles").select("id").eq("roll_number", roll).limit(1);
  if (taken.error) return { ok: false, code: "failed", message: NOT_SAVED };
  if (taken.data?.length) return { ok: false, code: "invalid", message: "Another student already has that roll number." };
  const saved = await db.from("profiles").update({ roll_number: roll }).eq("id", userId).select("id");
  if (saved.error) {
    if (/immutable/i.test(saved.error.message ?? "")) return { ok: false, code: "failed", message: ROLL_LOCKED };
    if (saved.error.code === "23505") return { ok: false, code: "invalid", message: "Another student already has that roll number." };
    return { ok: false, code: "failed", message: NOT_SAVED };
  }
  if (!saved.data?.length) return { ok: false, code: "failed", message: NOT_SAVED };
  return { ok: true, changed: true, logged: await log("roll_number"), note: null };
}
