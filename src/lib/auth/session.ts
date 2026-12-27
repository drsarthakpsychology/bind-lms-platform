import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { authFailureCode } from "@/lib/app-api/guard-rules";
import { appContext } from "@/lib/app-api/context";
import { verifyClaims, withLoginEmail } from "./claims";
import { allowsManyDevices } from "./admin-browsers-rules";
import { adminBrowserVerdict } from "./admin-browsers";

export const SESSION_COOKIE = "plms_session";
/**
 * Set only on a browser the admin opened with the master password. That
 * browser shares the student's one-browser token, so its Log out must leave
 * the token alone (the student stays signed in).
 */
export const MASTER_COOKIE = "plms_master";
/**
 * How long the one-browser cookie lives: the same as Supabase's own sign-in
 * cookies (@supabase/ssr keeps them 400 days). When this cookie ran out first
 * (it was 60 days), the still-valid Supabase sign-in looked like "signed in
 * elsewhere" and ended the student's other sign-ins. expires_at is the real gate.
 */
export const SESSION_COOKIE_MAX_AGE = 400 * 24 * 60 * 60;
/** A master-password visit lasts a working day. */
export const MASTER_COOKIE_MAX_AGE = 60 * 60 * 8;

/**
 * Sign out THIS browser only. The default (global) scope ended every session
 * of the account: logging out of one browser, or an old tab noticing it had
 * been replaced, also signed the student out of the phone app (losing unsent
 * saves) and every other browser.
 */
export const LOCAL_SIGN_OUT = { scope: "local" } as const;

export type Profile = {
  id: string;
  /** Left out by older callers and tests. */
  name?: string | null;
  email: string | null;
  role: "admin" | "view_admin" | "student" | "alumni";
  /** Access scope. "lectures_only" locks the account to the lecture list +
   *  player; every other student surface is blocked server-side. Defaults to
   *  "full" when the column is absent (pre-migration rows). */
  scope: "full" | "lectures_only";
  /** Unconditional override: "blocked" rejects the account on EVERY request,
   *  independent of credential/session validity. Defaults to "active" when the
   *  column is absent. */
  status: "active" | "blocked";
  /** Internal-only reason for a block, never shown to the student. */
  block_reason: string | null;
  active_session_token: string | null;
  expires_at: string | null;
  /** The student's WhatsApp mobile (10-digit Indian), captured on first login. */
  mobile_number: string | null;
  /** When the student chose "Later" so the prompt doesn't nag every login. */
  mobile_prompt_skipped_at: string | null;
  /** Permanent institutional roll number (e.g. VIBHA-000001), assigned server-side. */
  roll_number: string | null;
};

export type SessionResult =
  | { status: "ok"; profile: Profile }
  | { status: "blocked"; profile: Profile }
  | { status: "unauthenticated" }
  | { status: "expired" }
  | { status: "session_replaced" }
  /** It could not be checked just now (the database or the sign-in keys did not answer). Nobody gets in, and nobody is signed out: the next request asks again. */
  | { status: "unavailable" };

function isExpired(expiresAt: string | null, role?: string): boolean {
  if (!expiresAt) return false; // no expiry set = doesn't expire
  // Alumni keep permanent read-only access (A10).
  if (role === "alumni") return false;
  return new Date(expiresAt).getTime() <= Date.now();
}

/** Longer than this is no answer. */
const PROFILE_WAIT_MS = 6_000;
const PROFILE_COLUMNS = "id, name, email, role, scope, status, block_reason, active_session_token, expires_at, mobile_number, mobile_prompt_skipped_at, roll_number";
type ProfileAnswer = { data: Record<string, unknown> | null; error: unknown };

/** The person's row. "unknown": no clear answer, also not at a second try. null: the database says there is no such row. */
async function readProfile(supabase: Awaited<ReturnType<typeof createClient>>, id: string): Promise<Profile | null | "unknown"> {
  for (let i = 0; i < 2; i++) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      const late = new Promise<ProfileAnswer>((r) => (timer = setTimeout(() => r({ data: null, error: "timeout" }), PROFILE_WAIT_MS)));
      const r = await Promise.race([(async () => (await supabase.from("profiles").select(PROFILE_COLUMNS).eq("id", id).maybeSingle()) as ProfileAnswer)(), late]);
      if (!r.error) return (r.data as unknown as Profile | null) ?? null;
      if (r.error === "timeout") break;
    } catch {
      /* no connection: once more */
    } finally {
      clearTimeout(timer);
    }
  }
  console.warn("session: the profile could not be read; nobody was signed out");
  return "unknown";
}

/**
 * The authoritative check the blueprint's Part 3.2/3.3 describes as
 * "middleware": deliberately NOT in proxy.ts (see the note there). Wrapped
 * in React's cache() so calling it from a layout and again from a page in
 * the same request reuses one result instead of hitting the DB twice.
 *
 * Signs out only on a clear answer: a fault or a slow database is "unavailable",
 * never "no such person". Signs the Supabase session out immediately for "expired" and
 * "session_replaced" so a stale cookie can't be reused to slip back in.
 */
export const getSession = cache(async (): Promise<SessionResult> => {
  // A mobile-app request: its bearer token, account status and phone were
  // already checked by requireAppUser (src/lib/app-api/guard.ts), with the
  // same rules as below. There is no cookie to compare.
  const app = appContext();
  if (app) return app.session;

  const supabase = await createClient();

  // Checked here with the project's public keys, not by asking Supabase Auth
  // (that was a network call on every page). Revocation is still ours: the
  // profile's status, expiry and one-browser token below, on every request.
  const { claims, error: authError } = await verifyClaims(supabase.auth);

  if (!claims) {
    const why = authError ? authFailureCode(authError as Parameters<typeof authFailureCode>[0]) : "unauthenticated";
    if (why === "server_error" || why === "rate_limited") return { status: "unavailable" };
    return { status: "unauthenticated" };
  }

  const profile = await readProfile(supabase, claims.sub);
  if (profile === "unknown") return { status: "unavailable" };

  if (!profile) {
    // Auth user exists but the profiles row doesn't (shouldn't happen,
    // the on_auth_user_created trigger creates it, but fail closed).
    await supabase.auth.signOut(LOCAL_SIGN_OUT);
    return { status: "unauthenticated" };
  }

  const built = (): Profile =>
    withLoginEmail({
      ...(profile as Omit<Profile, "scope" | "status">),
      // Defensive defaults for rows written before the relevant migrations.
      scope: profile.scope === "lectures_only" ? "lectures_only" : "full",
      status: profile.status === "blocked" ? "blocked" : "active",
      block_reason: (profile.block_reason as string | null) ?? null,
    } as Profile, claims.email);

  // BLOCKED is the unconditional override: checked before expiry/token, so a
  // blocked account is rejected even with a correct password and a valid
  // session. Deliberately does NOT sign out: unblocking then restores access on
  // the very next request with no re-login.
  if (profile.status === "blocked") {
    return { status: "blocked", profile: built() };
  }

  if (isExpired(profile.expires_at, profile.role)) {
    await supabase.auth.signOut(LOCAL_SIGN_OUT);
    return { status: "expired" };
  }

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(SESSION_COOKIE)?.value;

  // The one-browser cookie is gone (it ran out, or a master-password visit
  // ended) while Supabase's sign-in is still here: that is not "signed in
  // elsewhere". End this browser's sign-in and ask for the password again.
  if (!cookieToken) {
    await supabase.auth.signOut(LOCAL_SIGN_OUT);
    return { status: "unauthenticated" };
  }

  // Admins only (Super Admin, View Admin): up to five browsers at once, each
  // with its own token on a server-side list (admin-browsers.ts). The role is
  // read fresh on every request, so an account moved back to student skips
  // this and meets the one-browser rule below at once. Blocked and expired
  // were checked above, for every browser and phone alike.
  if (allowsManyDevices(profile.role)) {
    const verdict = await adminBrowserVerdict(profile.id, cookieToken).catch(() => "unknown" as const);
    if (verdict === "unknown") return { status: "unavailable" };
    if (verdict === "ok") return { status: "ok", profile: { ...built(), active_session_token: cookieToken } };
    if (verdict === "refused") {
      await supabase.auth.signOut(LOCAL_SIGN_OUT);
      return { status: "session_replaced" };
    }
    // "legacy": no list yet (not signed in since this shipped): the old rule.
  }

  // No active_session_token yet (shouldn't happen post-login, but fail
  // closed rather than treating "unset" as a free pass) OR it doesn't match
  // what this browser is carrying. Someone logged in elsewhere.
  if (!profile.active_session_token || cookieToken !== profile.active_session_token) {
    await supabase.auth.signOut(LOCAL_SIGN_OUT);
    return { status: "session_replaced" };
  }

  return { status: "ok", profile: built() };
});
