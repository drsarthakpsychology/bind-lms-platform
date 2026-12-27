/**
 * Reading a signed-in user from a verified Supabase access token.
 *
 * supabase.auth.getClaims() checks the token's signature here on the server
 * with the project's public signing keys (fetched once and kept for ten
 * minutes), so there is no call to Supabase Auth per request. It used to be
 * getUser(), one network call each time, two or three times per page view.
 *
 * getClaims() checks the signature and the expiry, not who the token is for,
 * so the audience is checked here: only a signed-in user's token
 * ("authenticated") is accepted.
 *
 * What getClaims does not know (it reads the token, not the Auth server):
 * whether that one sign-in was ended early. Our own checks cover that on every
 * request: getSession compares the one-browser token and reads status and
 * expiry from profiles, and the app guard checks the signed-in phone and
 * the same profile fields. A token lives one hour at most.
 *
 * Pure: no server-only import, so proxy.ts and tests can use it.
 */

export const USER_AUDIENCE = "authenticated";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type UserClaims = {
  sub: string;
  email?: string | null;
  phone?: string | null;
  aud?: string | string[];
  role?: string;
  is_anonymous?: boolean;
  app_metadata?: Record<string, unknown>;
  user_metadata?: Record<string, unknown>;
  [key: string]: unknown;
};

function audienceOk(aud: unknown): boolean {
  if (typeof aud === "string") return aud === USER_AUDIENCE;
  if (Array.isArray(aud)) return aud.includes(USER_AUDIENCE);
  return false;
}

/** The claims of a signed-in user's token, or null when they are not one (wrong audience, no user id). */
export function userClaims(claims: unknown): UserClaims | null {
  if (!claims || typeof claims !== "object") return null;
  const c = claims as Record<string, unknown>;
  if (typeof c.sub !== "string" || !UUID.test(c.sub)) return null;
  if (!audienceOk(c.aud)) return null;
  return c as UserClaims;
}

/**
 * The user object other code used to get from getUser(), built from the
 * verified claims: id, email, phone and the metadata the token carries.
 */
export function userFromClaims(c: UserClaims): { id: string; email: string | null } & Record<string, unknown> {
  return {
    id: c.sub,
    email: typeof c.email === "string" && c.email ? c.email : null,
    phone: typeof c.phone === "string" ? c.phone : "",
    aud: Array.isArray(c.aud) ? c.aud[0] : (c.aud ?? USER_AUDIENCE),
    role: typeof c.role === "string" ? c.role : USER_AUDIENCE,
    is_anonymous: c.is_anonymous === true,
    app_metadata: c.app_metadata ?? {},
    user_metadata: c.user_metadata ?? {},
  };
}

/**
 * The profile with the address this person signs in with. `profiles.email` is a
 * copy, and what belongs to an address (certificates, their data file, the mark
 * on a video) is given out by it, so it is taken from the verified token.
 */
export function withLoginEmail<P extends { email?: string | null }>(profile: P, email: string | null | undefined): P {
  const e = typeof email === "string" ? email.trim() : "";
  return e && e.toLowerCase() !== (profile.email ?? "").toLowerCase() ? { ...profile, email: e } : profile;
}

type ClaimsAuth = {
  getClaims: (jwt?: string) => Promise<{ data: { claims: unknown } | null; error: unknown }>;
};

/**
 * Verify a token (or, with no token, the cookie session, refreshing it first
 * when it has run out) and answer the user's claims. A refusal of any kind
 * (bad signature, expired, wrong audience, keys unreachable) answers null
 * claims with the error, when there is one, for the caller to classify.
 */
export async function verifyClaims(auth: ClaimsAuth, jwt?: string): Promise<{ claims: UserClaims | null; error: unknown }> {
  try {
    const { data, error } = await auth.getClaims(jwt);
    if (error || !data) return { claims: null, error: error ?? null };
    return { claims: userClaims(data.claims), error: null };
  } catch (e) {
    // Not a refusal of the token (getClaims answers those as `error`): the
    // check itself broke on our side. Still no user, but reported as our error.
    return { claims: null, error: { name: "AuthUnknownError", message: e instanceof Error ? e.message : String(e) } };
  }
}
