import "server-only";
import type { NextResponse } from "next/server";
import type { z } from "zod";
import { isAdminLike, isSuperAdmin } from "@/lib/auth/guards";
import { once } from "@/lib/idempotency";
import { rateLimitResult, rateLimitWrite } from "@/lib/rate-limit";
import { rateLimitFast } from "@/lib/rate-limit-fast";
import { runInAppContext } from "./context";
import { assertVersion, requireAppUser, type ApiGate, type AppUser } from "./guard";
import { ApiFail, fail, failUnreachable, ok, okTagged } from "./respond";
import { isDbUnreachable, RETRY_AFTER_SECONDS } from "@/lib/db/unreachable";
import { scopeForProfile } from "@/lib/test-mode/server";
import { TEST_MODE_REFUSED } from "@/lib/test-mode/rules";

/**
 * The wrapper every /api/app/v1 route is written with. It gives each route
 * the same error shape, the minimum-version check, the bearer guard, and it
 * runs the handler inside the app request scope so the website's existing
 * server functions act as the signed-in app user.
 *
 * `sandbox: true` lets an admin in test mode call a write route; only for
 * routes whose code keeps to the test student (src/lib/test-mode).
 *
 * `once: true` for a write that tells people or makes something new: a second
 * try with the same `Idempotency-Key` gets the first answer and does nothing
 * (src/lib/idempotency.ts). The answer is kept for two days, so never on a
 * route that answers with a sign-in link or another secret.
 *
 *   export const GET = appRoute({ auth: "student", gates: { path: "/courses" } }, async ({ user, params }) => {
 *     return await loadSomething(user.profile, params.courseId);   // answered as { ok: true, data }
 *   });
 */

type Auth = "public" | "bearer" | "admin" | "superAdmin";

export type RouteHelpers<P> = {
  req: Request;
  params: P;
  /** The URL's query. */
  query: URLSearchParams;
  /** The caller's network address (for rate limits). */
  ip: string;
  /** Parse and check the JSON body. Answers 400 with the bad fields. */
  body: <S extends z.ZodType>(schema: S, maxBytes?: number) => Promise<z.infer<S>>;
  /** A rate limit that never drops a student's work when the counter is down (rateLimitWrite). */
  limitWrite: (key: string, perMinute: number, windowMs?: number) => Promise<void>;
  /** A strict rate limit for sign-in and public forms: falls back to this server's own counter when the shared one is down. */
  limitStrict: (key: string, perMinute: number) => Promise<void>;
  /** A cheap per-server limit for hot paths. */
  limitFast: (key: string, perMinute: number) => void;
};

type PublicHandler<P> = (h: RouteHelpers<P> & { user: null }) => Promise<unknown>;
type UserHandler<P> = (h: RouteHelpers<P> & { user: AppUser }) => Promise<unknown>;

const MAX_BODY = 256 * 1024;

function helpers<P>(req: Request, params: P): RouteHelpers<P> {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0]?.trim() || "unknown";
  return {
    req,
    params,
    query: new URL(req.url).searchParams,
    ip,
    async body(schema, maxBytes = MAX_BODY) {
      const text = await req.text().catch(() => "");
      if (text.length > maxBytes) throw new ApiFail("too_large");
      let json: unknown;
      try {
        json = text ? JSON.parse(text) : {};
      } catch {
        throw new ApiFail("bad_request", "The request body isn't valid JSON.");
      }
      const parsed = schema.safeParse(json);
      if (!parsed.success) {
        const fields = [...new Set(parsed.error.issues.map((i) => i.path.join(".")).filter(Boolean))];
        throw new ApiFail("bad_request", undefined, fields.length ? { fields } : undefined);
      }
      return parsed.data;
    },
    async limitWrite(key, perMinute, windowMs) {
      if (!(await rateLimitWrite(key, perMinute, windowMs))) throw new ApiFail("rate_limited");
    },
    async limitStrict(key, perMinute) {
      const r = await rateLimitResult(key, perMinute);
      if (r === "limited" || (r === "unavailable" && !rateLimitFast(`fallback:${key}`, perMinute))) throw new ApiFail("rate_limited");
    },
    limitFast(key, perMinute) {
      if (!rateLimitFast(key, perMinute)) throw new ApiFail("rate_limited");
    },
  };
}

type Ctx<P> = { params: Promise<P> };

function finish(req: Request, result: unknown): Response {
  if (result instanceof Response) return result;
  return req.method === "GET" ? okTagged(req, result) : ok(result);
}

/** Exported for its test. */
export function onError(e: unknown, where: string): NextResponse {
  if (e instanceof ApiFail) return e.response();
  // The database could not be reached for a moment: "try again", quietly (a warning, not an error).
  // Still a 500 `server_error`, never a 503 (see failUnreachable for why).
  if (isDbUnreachable(e)) {
    console.warn(`app api ${where}: database not reachable, answered "try again":`, e instanceof Error ? e.message : e);
    return failUnreachable(RETRY_AFTER_SECONDS);
  }
  console.error(`app api ${where} failed:`, e instanceof Error ? e.stack ?? e.message : e);
  return fail("server_error");
}

export function appRoute<P = Record<string, never>>(opts: { auth: "public" }, handler: PublicHandler<P>): (req: Request, ctx: Ctx<P>) => Promise<Response>;
export function appRoute<P = Record<string, never>>(
  opts: { auth: Exclude<Auth, "public">; gates?: ApiGate | readonly ApiGate[]; sandbox?: boolean; once?: boolean },
  handler: UserHandler<P>,
): (req: Request, ctx: Ctx<P>) => Promise<Response>;
export function appRoute<P>(
  opts: { auth: Auth; gates?: ApiGate | readonly ApiGate[]; sandbox?: boolean; once?: boolean },
  handler: PublicHandler<P> | UserHandler<P>,
): (req: Request, ctx: Ctx<P>) => Promise<Response> {
  return async (req, ctx) => {
    const where = `${req.method} ${new URL(req.url).pathname}`;
    try {
      const params = ((await ctx?.params) ?? {}) as P;
      const h = helpers(req, params);
      if (opts.auth === "public") {
        assertVersion(req);
        return finish(req, await (handler as PublicHandler<P>)({ ...h, user: null }));
      }
      const user = await requireAppUser(req, opts.gates ?? []);
      if (opts.auth === "admin" && !isAdminLike(user.profile)) throw new ApiFail("forbidden");
      if (opts.auth === "superAdmin" && !isSuperAdmin(user.profile)) throw new ApiFail("forbidden");
      // Test mode on: admin changes to real data are refused. Routes marked
      // `sandbox` keep to the test student and test cohort themselves.
      if ((opts.auth === "admin" || opts.auth === "superAdmin") && req.method !== "GET" && !opts.sandbox && (await scopeForProfile(user.profile))?.as === "admin") {
        throw new ApiFail("forbidden", TEST_MODE_REFUSED);
      }
      if (user.context) user.context.reading = req.method === "GET";
      const run = () => (handler as UserHandler<P>)({ ...h, user });
      const named = opts.once && req.method !== "GET" ? { req, userId: user.profile.id, scope: where, input: await req.clone().text().catch(() => "") } : null;
      return await runInAppContext(user.context, async () => finish(req, await (named ? once(named, run) : run())));
    } catch (e) {
      return onError(e, where);
    }
  };
}

/** The usual gates. `path` is the website page the route stands for (scope and switched-off sections key on it). */
export const GATES = {
  lectures: { path: "/courses" },
  study: { path: "/study", flag: "learn" },
  doubts: { path: "/doubts" },
  notifications: { path: "/notifications" },
  achievements: { path: "/achievements" },
  journey: { path: "/journey" },
  /** The website's /study/map: requireFeature("learn") plus its own path for blocks and scope. */
  studyMap: { path: "/study/map", flag: "learn" },
} as const satisfies Record<string, ApiGate>;
