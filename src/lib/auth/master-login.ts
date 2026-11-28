import "server-only";
import { cookies } from "next/headers";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { MASTER_COOKIE, MASTER_COOKIE_MAX_AGE, SESSION_COOKIE } from "@/lib/auth/session";
import { rateLimitFast } from "@/lib/rate-limit-fast";
import { rateLimit } from "@/lib/rate-limit";
import { checkMaster } from "./master-hash";
import { loadMaster, loadSupportKeys, saveSupportKeys } from "./master";
import { findSupportKey } from "./support-keys";

/**
 * Sign the admin in to a STUDENT account with the master password (set on
 * System → Admin tools). Never works for admin accounts. Every use is logged.
 * The student's own session is kept (their token is reused), so they are not
 * thrown out while you look.
 */
/** Escape LIKE wildcards so user input matches literally (backslash is Postgres' default escape). */
export function escapeLike(s: string): string {
  return s.replace(/[\\%_]/g, (c) => `\\${c}`);
}

/** Per-minute caps on master-password attempts, held in Postgres (all instances). */
const MASTER_LIMITS = { perEmail: 3, perIp: 5, global: 30 } as const;

export async function tryMasterLogin(email: string, password: string, ip: string): Promise<boolean> {
  const target = email.trim().toLowerCase();
  // PostgREST also treats `*` as a wildcard in like/ilike; no real student
  // email contains `*` or `%`, so refuse them outright.
  if (!target || target.length > 320 || /[*%\\]/.test(target)) return false;
  if (!rateLimitFast(`master:ip:${ip}`, 5)) return false;
  // Durable limits: the in-memory one above is per serverless instance only.
  // Per email and per IP stay in front of the password check (brute force).
  const [byEmail, byIp] = await Promise.all([
    rateLimit(`master:email:${target}`, MASTER_LIMITS.perEmail),
    rateLimit(`master:ip:${ip}`, MASTER_LIMITS.perIp),
  ]);
  if (!byEmail || !byIp) {
    console.warn(`master login throttled (email ${target}, ip ${ip})`);
    return false;
  }
  const admin = createAdminClient();
  // A named support key (System, Support key) or the older single key.
  const { keys } = await loadSupportKeys(admin);
  const key = findSupportKey(password, keys);
  if (!key) {
    const { setting } = await loadMaster(admin);
    if (!checkMaster(password, setting)) return false;
  }
  // The site-wide cap counts only real master sign-ins. It used to count every
  // student typo first, so a busy launch morning could lock the owner out.
  if (!(await rateLimit("master:all", MASTER_LIMITS.global))) {
    console.warn(`master login throttled site-wide (email ${target}, ip ${ip})`);
    return false;
  }

  // Case-insensitive but literal match (wildcards escaped), then an exact
  // lower-case comparison so nothing but the typed address can match.
  const { data: rows } = await admin
    .from("profiles")
    .select("id, email, role, active_session_token")
    .ilike("email", escapeLike(target))
    .limit(5);
  const matches = (rows ?? []).filter((r) => String(r.email ?? "").trim().toLowerCase() === target);
  const profile = matches.length === 1 ? matches[0] : null;
  if (!profile || (profile.role !== "student" && profile.role !== "alumni")) return false;

  const { data: link, error: linkErr } = await admin.auth.admin.generateLink({ type: "magiclink", email: String(profile.email) });
  const tokenHash = link?.properties?.hashed_token;
  if (linkErr || !tokenHash) return false;
  const supabase = await createClient();
  const { error: otpErr } = await supabase.auth.verifyOtp({ type: "magiclink", token_hash: tokenHash });
  if (otpErr) return false;

  let token = (profile.active_session_token as string | null) ?? null;
  if (!token) {
    token = crypto.randomUUID();
    await admin.from("profiles").update({ active_session_token: token }).eq("id", profile.id);
  }
  const jar = await cookies();
  const opts = { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" as const, path: "/", maxAge: MASTER_COOKIE_MAX_AGE };
  jar.set(SESSION_COOKIE, token, opts);
  // Marks this browser as a master-password visit: its Log out leaves the
  // student's token alone. When both cookies run out after the working day,
  // getSession ends this browser's sign-in only (not "signed in elsewhere").
  jar.set(MASTER_COOKIE, "1", opts);
  const { error: logErr } = await admin.from("master_login_events").insert({ user_id: profile.id, email: String(profile.email), ip });
  // "Last used" on the key's row. Best effort: a failed write never blocks the sign-in.
  // Re-read first so a key revoked meanwhile is never written back as live.
  if (key) {
    const now = new Date().toISOString();
    const fresh = await loadSupportKeys(admin).catch(() => null);
    if (fresh?.ready) await saveSupportKeys(admin, fresh.keys.map((k) => (k.id === key.id ? { ...k, lastUsedAt: now } : k)), null).catch(() => null);
  }
  // Audit trail even if the events table is missing (never logs the password).
  console.warn(`master login used for ${String(profile.email)} (user ${profile.id}) from ip ${ip}${key ? ` with support key "${key.label}" (${key.id})` : ""}${logErr ? `; event row not saved: ${logErr.message}` : ""}`);
  return true;
}
