import "server-only";
import { cookies, headers } from "next/headers";
import { createAdminClient, type createClient } from "@/lib/supabase/server";
import { LOCAL_SIGN_OUT, MASTER_COOKIE, SESSION_COOKIE, SESSION_COOKIE_MAX_AGE } from "@/lib/auth/session";
import { allowsManyDevices, browserLabel } from "@/lib/auth/admin-browsers-rules";
import { forgetAdminBrowsers, recordAdminSignIn } from "@/lib/auth/admin-browsers";

/**
 * After Supabase accepted the password: check the account may come in, make
 * this browser its signed-in one and set the cookie. Used by the sign-in page
 * and by account setup. Answers the words to show, or null when signed in.
 */
export async function openSession(supabase: Awaited<ReturnType<typeof createClient>>, userId: string): Promise<string | null> {
  // Check expiry before handing out a session, not just after.
  const { data: profile } = await supabase
    .from("profiles")
    .select("expires_at, role, active_session_token")
    .eq("id", userId)
    .single();

  // Alumni keep permanent read-only access (A10): expiry only gates students.
  if (profile?.expires_at && profile.role !== "alumni" && new Date(profile.expires_at).getTime() <= new Date().getTime()) {
    await supabase.auth.signOut(LOCAL_SIGN_OUT);
    return "This account's access has expired.";
  }

  // Concurrent-session blocking: overwrite the token unconditionally. Any
  // browser holding the previous token gets logged out the next time
  // getSession() runs there (see src/lib/auth/session.ts).
  const sessionToken = crypto.randomUUID();

  const many = allowsManyDevices(profile?.role);
  const previousToken = (profile?.active_session_token as string | null | undefined) ?? null;

  // Students: written with their own sign-in, exactly as before. Admins (Super
  // Admin, View Admin): written by the server, because the own-row rule on
  // profiles refuses rows whose role is admin or view_admin (a View Admin's
  // own write failed, so they could not sign in on the website). The row is
  // the one the password check just verified (userId), never anything
  // the browser sent.
  const writer = many ? (serverWriter() ?? supabase) : supabase;
  const { error: updateError } = await writer
    .from("profiles")
    .update({ active_session_token: sessionToken })
    .eq("id", userId);

  if (updateError) {
    return "Something went wrong signing you in. Try again.";
  }

  if (many) {
    // Admins keep their other browsers: this one joins their list of up to
    // five (the oldest drops off). Only after the write above worked, so a
    // failed sign-in never adds a token nobody holds.
    const recorded = await recordAdminSignIn({
      userId: userId,
      token: sessionToken,
      label: browserLabel((await headers()).get("user-agent")),
      previousToken,
    });
    if (recorded === "failed") {
      // Put the column back, so it never names a browser nobody has.
      await writer.from("profiles").update({ active_session_token: previousToken }).eq("id", userId).eq("active_session_token", sessionToken);
      await supabase.auth.signOut(LOCAL_SIGN_OUT);
      return "Something went wrong signing you in. Try again.";
    }
  } else {
    // A one-device account (student, alumni): forget any admin list from an
    // earlier admin period, so it cannot come back if the account is made an
    // admin again. Best effort; it never blocks the sign-in.
    await forgetAdminBrowsers(userId).catch(() => undefined);
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    // As long as Supabase's own sign-in cookies, so this one never runs out
    // first and looks like "signed in elsewhere". expires_at is the real gate.
    maxAge: SESSION_COOKIE_MAX_AGE,
  });
  // A real sign-in in a browser the admin used with the master password.
  cookieStore.delete(MASTER_COOKIE);
  return null;
}

/** The server-only (service role) client, or null where it is not set up. */
export function serverWriter(): ReturnType<typeof createAdminClient> | null {
  try {
    return process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : null;
  } catch {
    return null;
  }
}
