import { appSignIn } from "@/lib/app-api/auth";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { signInSchema } from "@/lib/app-api/schemas";
import { rateLimitResult } from "@/lib/rate-limit";

export const runtime = "nodejs";

/** Tries per account per hour on the app. The app has no human check, so a minute's cap alone allowed 600 guesses an hour. */
const APP_SIGN_IN_PER_HOUR = 20;

/** POST /api/app/v1/auth/sign-in: email and password for tokens, the account and this phone. */
export const POST = appRoute({ auth: "public" }, async ({ body, ip, limitStrict, limitFast }) => {
  const input = await body(signInSchema);
  const email = input.email.toLowerCase();
  // The same counters as the website login: 10 tries a minute per email
  // (lower-cased, shared by all servers) and 60 a minute per network.
  await limitStrict(`login:${email}`, 10);
  limitFast(`login:ip:${ip}`, 60);
  // And a slower one per account. When the counter cannot be read, sign-in still goes ahead.
  if ((await rateLimitResult(`login:app:hour:${email}`, APP_SIGN_IN_PER_HOUR, 3_600_000)) === "limited") {
    throw new ApiFail("rate_limited", "Too many tries for this account. Try again in an hour.");
  }
  return appSignIn(input);
});
