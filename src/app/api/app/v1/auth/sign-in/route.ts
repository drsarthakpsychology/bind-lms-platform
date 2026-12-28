import { appSignIn } from "@/lib/app-api/auth";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { signInSchema } from "@/lib/app-api/schemas";
import { emailKey, pairKey, SIGN_IN_PER_EMAIL, SIGN_IN_PER_NETWORK } from "@/lib/auth/sign-in-limits";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimitResult } from "@/lib/rate-limit";

export const runtime = "nodejs";

/**
 * Wrong passwords allowed on the app per hour. The app has no human check, so
 * the minute cap alone allowed 600 guesses an hour. Only failed tries count,
 * and a good sign-in clears them.
 *  - Per email AND network: 20. Someone who knows a student's email can use
 *    up only their own network's tries; the real student on another network
 *    still signs in.
 *  - Per email alone: 100, the backstop against guessing spread over many
 *    networks.
 */
const APP_FAILS_PER_HOUR = 20;
const APP_FAILS_PER_EMAIL_PER_HOUR = 100;
const HOUR_MS = 3_600_000;
/** Sign-in tries per minute from one network (a college wifi is one address for everyone). */
export const NETWORK_SIGN_INS_PER_MINUTE = 300;
const failKey = (email: string) => `login:app:fail:${email}`;
const pairFailKey = (email: string, ip: string) => `login:app:fail:${email}:${ip}`;

/** True when this email (on this network, or over all networks) has used up its wrong-password tries this hour. Reads the counters without adding to them; unreadable counts as not locked. */
async function failsUsedUp(email: string, ip: string): Promise<boolean> {
  try {
    const caps: Record<string, number> = { [pairFailKey(email, ip)]: APP_FAILS_PER_HOUR, [failKey(email)]: APP_FAILS_PER_EMAIL_PER_HOUR };
    const { data, error } = await createAdminClient().from("rate_limits").select("key, count, reset_at").in("key", Object.keys(caps));
    if (error || !Array.isArray(data)) return false;
    return (data as { key?: unknown; count?: unknown; reset_at?: unknown }[]).some((row) => {
      const cap = caps[String(row.key)];
      return cap !== undefined && Number(row.count) >= cap && new Date(String(row.reset_at)).getTime() > Date.now();
    });
  } catch {
    return false;
  }
}

/** POST /api/app/v1/auth/sign-in: email and password for tokens, the account and this phone. */
export const POST = appRoute({ auth: "public" }, async ({ body, ip, limitStrict }) => {
  const input = await body(signInSchema);
  const email = input.email.toLowerCase();
  // Per email and network, then per email alone (the website's own counters),
  // and per network a number a
  // whole cohort on one wifi signing in at the start of a session never
  // reaches (about 150 students in a minute or two). Both on the shared
  // counter (one count over every server).
  await limitStrict(pairKey(email, ip), SIGN_IN_PER_NETWORK);
  await limitStrict(emailKey(email), SIGN_IN_PER_EMAIL);
  await limitStrict(`login:ip:${ip}`, NETWORK_SIGN_INS_PER_MINUTE);
  if (await failsUsedUp(email, ip)) throw new ApiFail("rate_limited", "Too many wrong passwords for this account. Try again in an hour.");
  try {
    const result = await appSignIn(input);
    // A good sign-in clears the wrong tries. Best effort.
    await Promise.resolve(createAdminClient().from("rate_limits").delete().in("key", [failKey(email), pairFailKey(email, ip)])).catch(() => undefined);
    return result;
  } catch (e) {
    if (e instanceof ApiFail && e.code === "invalid_credentials") {
      await rateLimitResult(pairFailKey(email, ip), APP_FAILS_PER_HOUR, HOUR_MS);
      await rateLimitResult(failKey(email), APP_FAILS_PER_EMAIL_PER_HOUR, HOUR_MS);
    }
    throw e;
  }
});
