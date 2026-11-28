import { appSignIn } from "@/lib/app-api/auth";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { signInSchema } from "@/lib/app-api/schemas";
import { createAdminClient } from "@/lib/supabase/server";
import { rateLimitResult } from "@/lib/rate-limit";

export const runtime = "nodejs";

/**
 * Wrong passwords allowed per account per hour on the app. The app has no
 * human check, so the minute cap alone allowed 600 guesses an hour. Only
 * failed tries count, and a good sign-in clears them, so knowing a student's
 * email is not enough to lock them out.
 */
const APP_FAILS_PER_HOUR = 20;
const HOUR_MS = 3_600_000;
const failKey = (email: string) => `login:app:fail:${email}`;

/** True when this account has used up its wrong-password tries this hour. Reads the counter without adding to it; unreadable counts as not locked. */
async function failsUsedUp(email: string): Promise<boolean> {
  try {
    const { data, error } = await createAdminClient().from("rate_limits").select("count, reset_at").eq("key", failKey(email)).maybeSingle();
    if (error || !data) return false;
    const row = data as { count?: unknown; reset_at?: unknown };
    return Number(row.count) >= APP_FAILS_PER_HOUR && new Date(String(row.reset_at)).getTime() > Date.now();
  } catch {
    return false;
  }
}

/** POST /api/app/v1/auth/sign-in: email and password for tokens, the account and this phone. */
export const POST = appRoute({ auth: "public" }, async ({ body, ip, limitStrict, limitFast }) => {
  const input = await body(signInSchema);
  const email = input.email.toLowerCase();
  // The same counters as the website login: 10 tries a minute per email
  // (lower-cased, shared by all servers) and 60 a minute per network.
  await limitStrict(`login:${email}`, 10);
  limitFast(`login:ip:${ip}`, 60);
  if (await failsUsedUp(email)) throw new ApiFail("rate_limited", "Too many wrong passwords for this account. Try again in an hour.");
  try {
    const result = await appSignIn(input);
    // A good sign-in clears the wrong tries. Best effort.
    await Promise.resolve(createAdminClient().from("rate_limits").delete().eq("key", failKey(email))).catch(() => undefined);
    return result;
  } catch (e) {
    if (e instanceof ApiFail && e.code === "invalid_credentials") await rateLimitResult(failKey(email), APP_FAILS_PER_HOUR, HOUR_MS);
    throw e;
  }
});
