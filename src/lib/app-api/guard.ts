import "server-only";
import type { Profile } from "@/lib/auth/session";
import { evaluate, type ApiGate } from "@/lib/auth/api-guard";
import { createAdminClient } from "@/lib/supabase/server";
import { buildTooOld, tooOld, minSupportedVersion, storeUrls } from "./config";
import { type AppRequestContext } from "./context";
import { checkDevice, DEVICE_ID_RE } from "./devices";
import { assertOpen, closedNow } from "@/lib/ops/closed";
import { beforeStartLine, firstDayAhead, openBeforeStart } from "./first-day";
import { ApiFail } from "./respond";
import { createStatelessAuthClient } from "./supabase";
import { loadMyBlocks, type BlocksRead } from "@/lib/access/blocks";
import { readFlags } from "@/lib/flags";
import { gatesNeedFlags } from "@/lib/auth/api-gate";
import { accountProblem, authFailureCode, bearerToken, jwtExpired, jwtSubject } from "./guard-rules";
import { userFromClaims, verifyClaims, withLoginEmail } from "@/lib/auth/claims";
import { APP_CAN_HEADER, appCan, appCanPhoto, freeAppRequest } from "@/lib/profile-photo/rules";
import { freeWorkRead, NUMBER_CAN } from "@/lib/profile-number/rules";
import { forgetOldApp, noteOldApp, numberAskFor } from "@/lib/profile-number/store";
import { photoAskFor } from "@/lib/profile-photo/store";

export type { ApiGate } from "@/lib/auth/api-guard";

export type AppUser = {
  profile: Profile;
  /** Display name (profiles.name), when set. */
  name: string | null;
  accessToken: string;
  deviceId: string;
  platform: "android" | "ios";
  appVersion: string | null;
  context: AppRequestContext;
};

const PROFILE_COLS = "id, email, role, scope, status, block_reason, active_session_token, expires_at, mobile_number, mobile_prompt_skipped_at, roll_number";

type ProfileRow = Record<string, unknown> & { id: string };

/** The profile row for a verified user id, read with the service role (the id comes from the verified token, never from the app). */
export async function loadProfileRow(userId: string): Promise<{ profile: Profile; name: string | null } | null> {
  const db = createAdminClient();
  // `name` is read separately-tolerant: an older database without the column still signs in.
  let res = await db.from("profiles").select(`${PROFILE_COLS}, name`).eq("id", userId).maybeSingle();
  if (res.error) res = (await db.from("profiles").select(PROFILE_COLS).eq("id", userId).maybeSingle()) as typeof res;
  // The database did not answer (a timeout, a blip): that is our error, not "no such account".
  // Answering null here signed the student out of the app.
  if (res.error) throw new ApiFail("server_error");
  const row = res.data as ProfileRow | null;
  if (!row) return null;
  const profile = {
    ...(row as unknown as Profile),
    scope: row.scope === "lectures_only" ? "lectures_only" : "full",
    status: row.status === "blocked" ? "blocked" : "active",
    block_reason: (row.block_reason as string | null) ?? null,
  } as Profile;
  const name = typeof row.name === "string" && row.name.trim() ? row.name.trim() : null;
  return { profile, name };
}

/** Refuse app versions, and Android builds, below the minimum (426). A missing header passes. */
export function assertVersion(req: Request): void {
  const asking = { build: req.headers.get("x-app-build"), platform: req.headers.get("x-app-platform") };
  if (tooOld(req.headers.get("x-app-version")) || buildTooOld(asking)) {
    throw new ApiFail("upgrade_required", undefined, { minVersion: minSupportedVersion(), storeUrl: storeUrls(process.env, asking) });
  }
}

export function platformOf(req: Request): "android" | "ios" {
  return (req.headers.get("x-app-platform") ?? "").toLowerCase() === "ios" ? "ios" : "android";
}

export function deviceIdOf(req: Request): string {
  const id = (req.headers.get("x-app-device-id") ?? "").trim();
  if (!DEVICE_ID_RE.test(id)) throw new ApiFail("device_required");
  return id;
}

/**
 * The account and phone checks shared by every signed-in route and by
 * /auth/refresh: paused, ended, and "is this still the signed-in phone".
 */
export async function assertAccountAndDevice(profile: Profile, deviceId: string, platform: "android" | "ios", opts: { fresh?: boolean } = {}): Promise<void> {
  const problem = accountProblem(profile, Date.now());
  if (problem) throw new ApiFail(problem);
  const device = await checkDevice({ userId: profile.id, role: profile.role, deviceId, platform, fresh: opts.fresh });
  if (device === "replaced") throw new ApiFail("device_replaced");
}

/**
 * The bearer-token guard for the mobile app: the same rules as the website
 * session (getSession + requireStudentApi), for a request that carries
 * `Authorization: Bearer <access token>` instead of cookies.
 *
 *  1. The token is a real, unexpired Supabase access token (401 otherwise;
 *     `token_expired` tells the app to refresh and repeat).
 *  2. The account is not paused (403 account_blocked) and has not ended
 *     (403 account_expired; alumni never end).
 *  3. This phone is still the signed-in one (401 device_replaced). The
 *     website's one-browser cookie is not involved: app and browser are
 *     separate sessions.
 *  4. The gates: lectures-only scope, sections switched off for this student
 *     and feature flags, decided by the website's own decideApiAccess.
 *  5. The profile photo is in (403 photo_needed; only builds with the photo step).
 *  6. They have a number and saw the page about it (403 number_needed; only builds with that page).
 *  7. Their first day has come (403 access_block, "This opens on ..."): a
 *     student added ahead reaches only what `openBeforeStart` names.
 *
 * Throws ApiFail; the route wrapper turns it into the JSON error.
 */
export async function requireAppUser(req: Request, gates: ApiGate | readonly ApiGate[] = []): Promise<AppUser> {
  assertVersion(req);
  const token = bearerToken(req.headers.get("authorization"));
  if (!token) throw new ApiFail("unauthenticated");
  if (jwtExpired(token, Date.now())) throw new ApiFail("token_expired");
  const deviceId = deviceIdOf(req);
  const platform = platformOf(req);
  const list = Array.isArray(gates) ? (gates as readonly ApiGate[]) : [gates as ApiGate];

  // The token check is local: getClaims() checks the signature with the
  // project's public keys (kept in memory for ten minutes), the expiry, and
  // here the audience. No call to Supabase Auth per request (it was getUser(),
  // one network call each time). A sign-in ended early is still refused: the
  // app's sign-out turns this phone off (device_replaced below), and a removed
  // account is blocked in profiles.
  //
  // The profile row, this phone's row and the switched-off sections start at
  // the same time, keyed by the id the token names. Every answer below is
  // still taken in the old order, and only once the token is verified for
  // that same id; the phone check writes nothing until the account has passed
  // (see checkDevice).
  const sub = jwtSubject(token);
  const userP = verifyClaims(createStatelessAuthClient().auth, token);
  const profileP = sub ? loadProfileRow(sub) : null;
  const path = new URL(req.url).pathname.replace(/^\/api\/app\/v1/, "");
  const firstDayP = sub && !openBeforeStart(path) ? firstDayAhead(sub, Date.now()) : null;
  const closedP = closedNow();
  const blocksP = sub && list.length ? loadMyBlocks(sub) : (null as Promise<BlocksRead> | null);
  if (list.length && gatesNeedFlags(list)) void readFlags().catch(() => undefined);

  let admitted!: (role: string) => void;
  let refused!: (e: unknown) => void;
  const roleOk = new Promise<string>((ok, bad) => {
    admitted = ok;
    refused = bad;
  });
  roleOk.catch(() => undefined);
  const deviceP = sub ? checkDevice({ userId: sub, role: roleOk, deviceId, platform }) : null;
  // Answers nobody waits for after an early refusal must not become unhandled rejections.
  for (const p of [profileP, blocksP, deviceP]) p?.catch(() => undefined);

  try {
    const { claims, error } = await userP;
    if (!claims) {
      // A token for someone else (wrong audience, no user id) is a plain refusal.
      throw new ApiFail(error ? authFailureCode(error as Parameters<typeof authFailureCode>[0]) : "unauthenticated");
    }
    const user = userFromClaims(claims);
    const sameId = sub !== null && user.id === sub;
    const loaded = await (sameId && profileP ? profileP : loadProfileRow(user.id));
    // Auth user without a profile row: fail closed, as the website does.
    if (!loaded) throw new ApiFail("unauthenticated");
    const { name } = loaded;
    const profile = withLoginEmail(loaded.profile, user.email);
    const problem = accountProblem(profile, Date.now());
    if (problem) throw new ApiFail(problem);

    if (sameId && deviceP) {
      admitted(profile.role);
      if ((await deviceP) === "replaced") throw new ApiFail("device_replaced");
    } else {
      refused(new ApiFail("unauthenticated"));
      await assertAccountAndDevice(profile, deviceId, platform);
    }

    if (profile.role === "student") {
      const day = await (sameId || openBeforeStart(path) ? firstDayP : firstDayAhead(user.id, Date.now()));
      if (day) throw new ApiFail("access_block", beforeStartLine(day), { startsOn: day });
    }

    // Closed for repairs: students only. Admins are never asked.
    await assertOpen(profile.role, req.method, path, closedP);

    const blocks = sameId && blocksP ? blocksP : null;
    const decision = await evaluate(profile, list, blocks ? { blocks: () => blocks } : {});
    if (!decision.ok) throw new ApiFail(decision.reason === "account_blocked" ? "account_blocked" : decision.reason);

    // The page about their number, before the photo: only for builds that have it, never in the way of sending work or of work on screen.
    const hasPage = appCan(req.headers.get(APP_CAN_HEADER), NUMBER_CAN);
    // Every app asks for the account when it opens: enough to know that this one is older.
    if (!hasPage && profile.role === "student" && path === "/me" && req.method === "GET") noteOldApp(profile.id);
    if (hasPage && !freeAppRequest(req.method, path) && !freeWorkRead(path)) {
      const ask = await numberAskFor(profile);
      if (ask) forgetOldApp(profile.id);
      if (ask) throw new ApiFail("number_needed", undefined, ask);
    }

    // The profile photo comes first, but only in builds that have the photo step, and never in the way of sending work,
    // marking attendance or an exam (src/lib/profile-photo/rules.ts).
    if (appCanPhoto(req.headers.get(APP_CAN_HEADER)) && !freeAppRequest(req.method, path) && (await photoAskFor(profile))) throw new ApiFail("photo_needed");

    const context: AppRequestContext = {
      accessToken: token,
      user,
      session: { status: "ok", profile },
      profile,
      deviceId,
      ...(blocks && profile.role === "student" ? { blocks } : {}),
    };
    return { profile, name, accessToken: token, deviceId, platform, appVersion: req.headers.get("x-app-version"), context };
  } catch (e) {
    refused(e);
    throw e;
  }
}
