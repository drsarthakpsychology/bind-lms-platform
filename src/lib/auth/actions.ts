"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminClient, createClient } from "@/lib/supabase/server";
import { LOCAL_SIGN_OUT, MASTER_COOKIE, SESSION_COOKIE, SESSION_COOKIE_MAX_AGE } from "@/lib/auth/session";
import { SIGN_IN_BUSY, signInFailure } from "@/lib/app-api/guard-rules";
import { rateLimitResult } from "@/lib/rate-limit";
import { rateLimitFast } from "@/lib/rate-limit-fast";
import { tryMasterLogin } from "@/lib/auth/master-login";
import { allowsManyDevices, browserLabel } from "@/lib/auth/admin-browsers-rules";
import { endThisAdminBrowser, forgetAdminBrowsers, recordAdminSignIn } from "@/lib/auth/admin-browsers";

/** `email` comes back with an error so the box keeps what was typed (React empties a form after its action). */
export type LoginState = { error: string | null; email?: string };

export async function login(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  // Every failure below hands the typed email back.
  const fail = (error: string): LoginState => ({ error, email: email.slice(0, 200) });

  if (!email || !password) {
    return fail("Enter your email and password.");
  }

  // Rate limit login attempts per email (brute-force protection). The key is
  // LOWERCASED: Supabase matches email case-insensitively, so a case-sprayed
  // variant (`Admin@x.com`, `ADMIN@x.com`) used to mint its own fresh bucket
  // against the same account, defeating the cap.
  // 10 tries a minute per email. If the shared counter can't be read (for
  // example a test database without the rate_limits step), fall back to this
  // server's own counter instead of locking everyone out with "Too many
  // attempts" on their first try.
  const limit = await rateLimitResult(`login:${email.toLowerCase()}`, 10);
  if (limit === "limited" || (limit === "unavailable" && !rateLimitFast(`login:email:${email.toLowerCase()}`, 10))) {
    return fail("Too many attempts. Try again in a minute.");
  }

  // Per-IP limiter in parallel: the per-email cap alone is bypassable from a
  // botnet of addresses against many accounts. In-process and generous; it's a
  // coarse abuse throttle, not a hard boundary.
  const ip = ((await headers()).get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  if (!rateLimitFast(`login:ip:${ip}`, 60)) {
    return fail("Too many attempts from this network. Try again in a minute.");
  }

  // Cloudflare Turnstile verification (only when a secret key is configured).
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret) {
    const token = String(formData.get("cf-turnstile-response") ?? "");
    if (!token) return fail("Please complete the human check.");
    try {
      const res = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: token,
          }),
        },
      );
      const json = (await res.json()) as { success?: boolean };
      if (!json.success) return fail("Human check failed. Try again.");
    } catch {
      // Fail closed if verification can't be reached.
      return fail("Could not verify the human check. Try again.");
    }
  }

  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    // Supabase busy, down or slow: say so, and keep the shared master-password
    // limit for real attempts (every hiccup used to spend it).
    const why = signInFailure(error);
    if (why === "busy") return fail(SIGN_IN_BUSY);
    // The admin's master password opens any student account (logged). Only on
    // a real wrong password; other refusals (access removed) read the same.
    if (why === "wrong_password" && (await tryMasterLogin(email, password, ip))) redirect("/dashboard");
    return fail("Incorrect email or password.");
  }

  // Check expiry before handing out a session, not just after.
  const { data: profile } = await supabase
    .from("profiles")
    .select("expires_at, role, active_session_token")
    .eq("id", data.user.id)
    .single();

  // Alumni keep permanent read-only access (A10): expiry only gates students.
  if (profile?.expires_at && profile.role !== "alumni" && new Date(profile.expires_at).getTime() <= new Date().getTime()) {
    await supabase.auth.signOut(LOCAL_SIGN_OUT);
    return fail("This account's access has expired.");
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
  // the one the password check just verified (data.user.id), never anything
  // the browser sent.
  const writer = many ? (serverWriter() ?? supabase) : supabase;
  const { error: updateError } = await writer
    .from("profiles")
    .update({ active_session_token: sessionToken })
    .eq("id", data.user.id);

  if (updateError) {
    return fail("Something went wrong signing you in. Try again.");
  }

  if (many) {
    // Admins keep their other browsers: this one joins their list of up to
    // five (the oldest drops off). Only after the write above worked, so a
    // failed sign-in never adds a token nobody holds.
    const recorded = await recordAdminSignIn({
      userId: data.user.id,
      token: sessionToken,
      label: browserLabel((await headers()).get("user-agent")),
      previousToken,
    });
    if (recorded === "failed") {
      // Put the column back, so it never names a browser nobody has.
      await writer.from("profiles").update({ active_session_token: previousToken }).eq("id", data.user.id).eq("active_session_token", sessionToken);
      await supabase.auth.signOut(LOCAL_SIGN_OUT);
      return fail("Something went wrong signing you in. Try again.");
    }
  } else {
    // A one-device account (student, alumni): forget any admin list from an
    // earlier admin period, so it cannot come back if the account is made an
    // admin again. Best effort; it never blocks the sign-in.
    await forgetAdminBrowsers(data.user.id).catch(() => undefined);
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

  // /dashboard is the front door: the single course view (or course grid).
  redirect("/dashboard");
}

/** The server-only (service role) client, or null where it is not set up. */
function serverWriter(): ReturnType<typeof createAdminClient> | null {
  try {
    return process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : null;
  } catch {
    return null;
  }
}

export async function logout(): Promise<void> {
  const supabase = await createClient();
  const cookieStore = await cookies();
  const mine = cookieStore.get(SESSION_COOKIE)?.value ?? null;
  const master = Boolean(cookieStore.get(MASTER_COOKIE)?.value);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Clear the DB-side token too, so the cookie we're about to delete couldn't
  // be replayed even if someone kept a copy of it. Only when it is still THIS
  // browser's token (a newer sign-in elsewhere is left alone), and never for a
  // master-password visit: that browser borrows the student's own token, and
  // clearing it signed the student out.
  if (user && mine && !master) {
    const { data: me } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    const many = allowsManyDevices(me?.role as string | undefined);
    // Admins: written by the server (the own-row rule refuses admin rows), for
    // the signed-in user only. Students: their own sign-in, as before.
    const writer = many ? (serverWriter() ?? supabase) : supabase;
    await writer.from("profiles").update({ active_session_token: null }).eq("id", user.id).eq("active_session_token", mine);
    // An admin's other browsers stay signed in: only this browser leaves their list.
    if (many) await endThisAdminBrowser(user.id, mine).catch(() => undefined);
  }

  // This browser only: the student's phone app and other sign-ins stay.
  await supabase.auth.signOut(LOCAL_SIGN_OUT);

  cookieStore.delete(SESSION_COOKIE);
  cookieStore.delete(MASTER_COOKIE);

  redirect("/login");
}
