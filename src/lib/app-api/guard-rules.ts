/**
 * The pure parts of the app guard (no database, no network), unit tested.
 */

/** The token of an `Authorization: Bearer <token>` header, or null. */
export function bearerToken(header: string | null | undefined): string | null {
  const m = /^Bearer\s+([A-Za-z0-9._~+/=-]{20,4096})$/i.exec((header ?? "").trim());
  return m ? m[1] : null;
}

/**
 * True when the token's own expiry has passed. Read without checking the
 * signature: it is only a shortcut to answer "refresh first" without a network
 * call. A token that is not expired here is still verified with Supabase.
 */
export function jwtExpired(token: string, now: number): boolean {
  try {
    const part = token.split(".")[1];
    if (!part) return false;
    const payload = JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as { exp?: unknown };
    return typeof payload.exp === "number" && payload.exp * 1000 <= now;
  } catch {
    return false;
  }
}

/**
 * The user id a token names (its `sub` claim), read without checking the
 * signature. Only used to start the profile and phone reads while Supabase
 * verifies the token; nothing read with it is used or written unless the
 * verified user has this same id. Null when the token has no readable id.
 */
export function jwtSubject(token: string): string | null {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const payload = JSON.parse(Buffer.from(part, "base64url").toString("utf8")) as { sub?: unknown };
    return typeof payload.sub === "string" && /^[0-9a-f-]{36}$/i.test(payload.sub) ? payload.sub : null;
  } catch {
    return null;
  }
}

/**
 * What a refusal from Supabase Auth means for the app. Only a real refusal
 * (a bad or revoked token) is "unauthenticated", which signs the phone out.
 * Auth being slow, down or busy is not the student's fault: it answers
 * server_error or rate_limited, so the app keeps the sign-in and tries again.
 * (Every Auth hiccup used to sign students out.)
 */
export function authFailureCode(error: { name?: string; status?: number; message?: string } | null | undefined): "token_expired" | "unauthenticated" | "server_error" | "rate_limited" {
  if (!error) return "unauthenticated";
  const status = typeof error.status === "number" ? error.status : 0;
  const name = typeof error.name === "string" ? error.name : "";
  if (status === 429) return "rate_limited";
  if (name === "AuthRetryableFetchError" || name === "AuthUnknownError" || status >= 500) return "server_error";
  if (/expired/i.test(error.message ?? "")) return "token_expired";
  return "unauthenticated";
}

/** What the website and the app show when Supabase could not check a password (busy, down, slow). */
export const SIGN_IN_BUSY = "Sign-in is busy, try again in a minute.";

/**
 * Why a password sign-in failed.
 *  - "wrong_password": Supabase's own "invalid_credentials" (or the older
 *    code-less "Invalid login credentials"). The only case that tries the
 *    admin's master password.
 *  - "refused": any other refusal (access removed, email not confirmed, a bad
 *    request). Shown as a wrong password too, so a removed account is never
 *    revealed, but the master password is not tried.
 *  - "busy": Auth rate limit, Auth down, a timeout or a dropped connection
 *    (the same cases as authFailureCode). It used to read as a wrong password
 *    and spent the shared master-password limit.
 */
export function signInFailure(error: { name?: string; status?: number; code?: string; message?: string } | null | undefined): "wrong_password" | "refused" | "busy" {
  if (!error) return "wrong_password";
  const status = typeof error.status === "number" ? error.status : 0;
  const name = typeof error.name === "string" ? error.name : "";
  if (status === 429) return "busy";
  if (name === "AuthRetryableFetchError" || name === "AuthUnknownError" || status >= 500) return "busy";
  if (error.code === "invalid_credentials") return "wrong_password";
  if (!error.code && /invalid login credentials/i.test(error.message ?? "")) return "wrong_password";
  // No status at all and not an Auth refusal: the request never got an answer.
  if (!status && name !== "AuthApiError" && !error.code) return "busy";
  return "refused";
}

/** Access has ended (students only; alumni keep read access for good). Same rule as getSession. */
export function isExpired(expiresAt: string | null | undefined, role: string | undefined, now: number): boolean {
  if (!expiresAt) return false;
  if (role === "alumni") return false;
  return new Date(expiresAt).getTime() <= now;
}

/** Paused wins over ended, as on the website. */
export function accountProblem(profile: { status?: string; expires_at?: string | null; role?: string }, now: number): "account_blocked" | "account_expired" | null {
  if (profile.status === "blocked") return "account_blocked";
  if (isExpired(profile.expires_at, profile.role, now)) return "account_expired";
  return null;
}
