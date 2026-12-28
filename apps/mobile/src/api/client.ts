import { Platform } from "react-native";

import { config } from "@/lib/config";
import { APP_HEADERS, type ApiErrorCode, type ApiResponse, type AuthTokens, type RefreshResult } from "./contract";
import { ApiFailure } from "./errors";

/**
 * The API client. One small fetch wrapper that speaks the contract
 * (docs/app/API_CONTRACT.md):
 *  - sends the bearer token, device id, app version and platform
 *  - unwraps { ok, data } and turns { ok: false, error } into ApiFailure
 *  - on token_expired refreshes once (one refresh at a time) and repeats
 *  - reports the session-ending codes to whoever is listening (the session)
 * The transport can be swapped: the real server, or the mock server that
 * lives inside the app (EXPO_PUBLIC_API_MODE=mock) so screens work without one.
 */

export type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type RawRequest = { method: Method; path: string; headers: Record<string, string>; body?: unknown; /** This call's own time limit (ms), for slow server jobs; otherwise the transport's. */ timeoutMs?: number };
export type RawResponse = { status: number; json: unknown; /** The answer's ETag header, when it has one (GETs). */ etag?: string | null; /** The server's clock (the Date header), to correct a phone whose clock is wrong. */ date?: string | null };
export type Transport = (req: RawRequest) => Promise<RawResponse>;

export type TokenSource = {
  get: () => AuthTokens | null;
  set: (tokens: AuthTokens) => Promise<void> | void;
  deviceId: () => string;
};

/** Codes that end or pause the session; the session store listens for them. */
export type SessionEvent = { code: Extract<ApiErrorCode, "device_replaced" | "account_expired" | "account_blocked" | "upgrade_required" | "unauthenticated" | "photo_needed" | "number_needed">; message: string; details: Record<string, unknown> };

/** How long the server may take to start answering. React Native's fetch has no time limit of its own, so a stalled
 * mobile connection left a screen on its skeleton for ever. */
export const CALL_TIMEOUT_MS = 30_000;
/**
 * Once the answer has started, how long its body may take to arrive. A big answer (the
 * medicine library, a long section) on a slow but working connection used to run out of the
 * same 30 seconds and fail every time, retries included.
 */
export const BODY_TIMEOUT_MS = 60_000;
/**
 * Time limit for admin jobs the server takes minutes over (bulk email, issuing certificates,
 * giving every badge). With the 30 second limit the app said "too slow" while the server kept
 * sending, and a second tap sent the emails twice. Just under the server's own 300 second limit.
 */
export const SLOW_JOB_TIMEOUT_MS = 290_000;

const SLOW_LINE = "The connection is too slow right now. Check your internet and try again.";

/** The phone's own words for "I found no way to the server": the request never left. Any other failure may have come after it. */
const NO_WAY = /unable to resolve host|no address associated|failed to connect to|network is unreachable|connection refused|internet connection appears to be offline|hostname could not be found|could not connect to the server/i;
/** The network layer keeps an open connection for five minutes and may use it, lose it and look for a new one in one call. */
const OPEN_FOR_MS = 6 * 60_000;

/** A failure carries `sent: false` in its details only when the request surely never reached anybody. */
export function makeFetchTransport(f: typeof fetch = (...a) => fetch(...a), timeoutMs = CALL_TIMEOUT_MS, bodyMs = BODY_TIMEOUT_MS): Transport {
  let going = 0;
  let connectedAt = -Infinity;
  return async (req) => {
    const alone = going === 0;
    going += 1;
    let surelyNot = false;
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const own = typeof req.timeoutMs === "number" && req.timeoutMs > 0 ? req.timeoutMs : null;
    let timer = ctrl ? setTimeout(() => ctrl.abort(), own ?? timeoutMs) : null;
    try {
      let res: Response;
      try {
        res = await f(config.apiUrl + req.path, { method: req.method, headers: req.headers, body: req.body === undefined ? undefined : JSON.stringify(req.body), signal: ctrl?.signal });
      } catch (e) {
        surelyNot = !ctrl?.signal.aborted && alone && Date.now() - connectedAt > OPEN_FOR_MS && NO_WAY.test(e instanceof Error ? e.message : "");
        // `timeout` lets the online check tell "too slow" from "no internet".
        throw ctrl?.signal.aborted ? new ApiFailure("network", SLOW_LINE, 0, { timeout: true }) : new ApiFailure("network", "No internet. Check your connection and try again.", 0, surelyNot ? { sent: false } : {});
      }
      // The server has answered: the body gets its own, longer, time.
      if (timer) clearTimeout(timer);
      timer = ctrl ? setTimeout(() => ctrl.abort(), own ? Math.max(own, bodyMs) : bodyMs) : null;
      let json: unknown = null;
      try {
        json = res.status === 304 ? null : await res.json();
      } catch {
        if (ctrl?.signal.aborted) throw new ApiFailure("network", SLOW_LINE, 0, { timeout: true });
        json = null;
      }
      let etag: string | null = null;
      let date: string | null = null;
      try {
        etag = res.headers?.get?.("ETag") ?? null;
        date = res.headers?.get?.("Date") ?? null;
      } catch {
        etag = null;
      }
      return { status: res.status, json, etag, date };
    } finally {
      going -= 1;
      if (!surelyNot) connectedAt = Date.now();
      if (timer) clearTimeout(timer);
    }
  };
}

export const fetchTransport: Transport = makeFetchTransport();

/**
 * An answer that is not the contract's JSON (an HTML error page, an empty 405).
 * The phone did reach a server, so this never says "check your internet".
 * 404 and 405 mean the server has no such route yet: `not_found`, so the
 * screens' fallbacks and "Coming in the next update" states still work.
 */
export function notJson(status: number): ApiFailure {
  if (status === 404 || status === 405) return new ApiFailure("not_found", "This part is not on the server yet. Update the app, or try again later.", status);
  if (status >= 500) return new ApiFailure("server_error", "Something went wrong on our side. Try again in a minute.", status);
  if (status === 401 || status === 403) return new ApiFailure("forbidden", "The server refused this request. Sign out and in again, or ask us.", status);
  return new ApiFailure("bad_request", "The server gave an answer the app did not understand. If you are on public Wi-Fi, open its sign-in page first, then try again.", status);
}

export type CallOptions = {
  body?: unknown;
  /** False for public routes. */
  auth?: boolean;
  query?: Record<string, string | number | boolean | null | undefined>;
  /** Longer time limit for slow server jobs (SLOW_JOB_TIMEOUT_MS). */
  timeoutMs?: number;
  /**
   * This write's own key (see "Sending a write once" in docs/app/API_CONTRACT.md), for a caller
   * that keeps one itself across tries and restarts (queued writes, the hand-in). Without it
   * the client makes one and keeps it for the next try of the same write.
   */
  key?: string;
};

/** The header that names a write, so the server does it once however often it is sent. */
export const WRITE_KEY_HEADER = "Idempotency-Key";
/** How long a write whose answer was lost is remembered, so "Try again" sends the same key. */
export const UNSURE_MS = 10 * 60_000;
const UNSURE_MAX = 50;
const SIG_MAX = 20_000;

let made = 0;
/** A key unique on this phone (time, a counter and randomness): 8 to 100 of letters, digits and `-`. */
export function newWriteKey(): string {
  made += 1;
  return `w${Date.now().toString(36)}-${made.toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const conflictHandlers = new Set<(path: string) => void>();
/**
 * Called when the server answers a write with 409 `conflict`: it was already done, is still
 * being done, or something changed in the meantime. In every case the right move is the
 * same: read the screen's data again, and do not send the write again by itself.
 */
export function onWriteConflict(fn: (path: string) => void): () => void {
  conflictHandlers.add(fn);
  return () => void conflictHandlers.delete(fn);
}

/** How many GET answers the client keeps with their ETag (most recent first out last). */
export const HELD_MAX = 200;

export function createClient(deps: { transport: Transport; tokens: TokenSource; onSessionEvent?: (e: SessionEvent) => void; version?: string; platform?: string }) {
  let refreshing: Promise<AuthTokens> | null = null;
  /**
   * How far the phone's clock is from the server's (server minus phone, ms), from the Date
   * header of each answer. A phone set hours ahead thought every new token had already run
   * out, so every call renewed the sign-in first; the renewals hit the limit and screens
   * showed "Could not load". Only large gaps count (the header has one-second steps).
   */
  let skew = 0;
  const serverNow = () => Date.now() + skew;
  const noteDate = (d: string | null | undefined) => {
    if (!d) return;
    const t = Date.parse(d);
    if (!Number.isFinite(t)) return;
    const gap = t - Date.now();
    skew = Math.abs(gap) > 60_000 ? gap : 0;
  };
  /**
   * The last answer of each GET address with its ETag (docs/app/API_CONTRACT.md
   * section 1). The next GET of that address sends If-None-Match; an unchanged
   * answer comes back as an empty 304 and the held copy is used, so a repeat
   * open costs a few hundred bytes instead of the whole answer. Kept in memory
   * only, for this sign-in (cleared on sign-out); never written to the phone.
   */
  const held = new Map<string, { etag: string; data: unknown }>();
  const hold = (key: string, etag: string, data: unknown) => {
    held.delete(key);
    held.set(key, { etag, data });
    if (held.size > HELD_MAX) {
      const oldest = held.keys().next().value;
      if (oldest !== undefined) held.delete(oldest);
    }
  };

  /**
   * Writes whose answer never came (no connection, ran out of time, our server stumbled): the
   * server may or may not have done them. Each is remembered by what was sent, with its key,
   * so the person's "Try again" (the same write, sent again) carries the same key and is done
   * once. A write that got a clear answer, yes or no, is forgotten: the next one like it is new.
   */
  const unsure = new Map<string, { key: string; at: number }>();
  const sigOf = (method: Method, path: string, body: unknown): string | null => {
    try {
      const s = `${method} ${path} ${JSON.stringify(body ?? null)}`;
      return s.length <= SIG_MAX ? s : null;
    } catch {
      return null;
    }
  };
  const keyFor = (sig: string | null): string => {
    const seen = sig ? unsure.get(sig) : undefined;
    if (seen && Date.now() - seen.at < UNSURE_MS && Date.now() >= seen.at) return seen.key;
    return newWriteKey();
  };
  const remember = (sig: string | null, key: string) => {
    if (!sig) return;
    unsure.delete(sig);
    unsure.set(sig, { key, at: Date.now() });
    if (unsure.size > UNSURE_MAX) {
      const oldest = unsure.keys().next().value;
      if (oldest !== undefined) unsure.delete(oldest);
    }
  };

  const baseHeaders = (): Record<string, string> => {
    const h: Record<string, string> = {
      Accept: "application/json",
      [APP_HEADERS.appVersion]: deps.version ?? config.appVersion,
      [APP_HEADERS.appBuild]: config.appBuild,
      [APP_HEADERS.platform]: deps.platform ?? (Platform.OS === "ios" ? "ios" : "android"),
      // This build has the profile photo step and the page about the number; older ones never say so and are never asked.
      [APP_HEADERS.can]: "photo, number",
    };
    // Every call says which phone it is. /auth/refresh needs it too, and it is sent
    // without a bearer token: leaving it out made every renewal fail after the
    // first hour, so every screen showed "Could not load".
    let id = "";
    try {
      id = deps.tokens.deviceId();
    } catch {
      id = "";
    }
    if (id) h[APP_HEADERS.deviceId] = id;
    return h;
  };

  async function send<T>(method: Method, path: string, opts: CallOptions, token: string | null): Promise<T> {
    const headers = baseHeaders();
    if (opts.body !== undefined) headers["Content-Type"] = "application/json";
    if (token) headers[APP_HEADERS.authorization] = `Bearer ${token}`;
    if (opts.key) headers[WRITE_KEY_HEADER] = opts.key;
    const q = opts.query
      ? Object.entries(opts.query)
          .filter(([, v]) => v !== undefined && v !== null && v !== "")
          .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
          .join("&")
      : "";
    const full = q ? `${path}?${q}` : path;
    const mine = method === "GET" ? held.get(full) : undefined;
    if (mine) headers["If-None-Match"] = mine.etag;
    const limit = opts.timeoutMs ? { timeoutMs: opts.timeoutMs } : {};
    let res = await deps.transport({ method, path: full, headers, body: opts.body, ...limit });
    noteDate(res.date);
    if (res.status === 304) {
      // Unchanged: the copy we hold is the answer.
      if (mine) {
        hold(full, mine.etag, mine.data);
        return mine.data as T;
      }
      // A 304 for a copy we no longer hold: ask again without the header.
      delete headers["If-None-Match"];
      res = await deps.transport({ method, path: full, headers, body: opts.body, ...limit });
    }
    const json = res.json as ApiResponse<T> | null;
    if (json && typeof json === "object" && "ok" in json) {
      if (json.ok) {
        if (method === "GET") {
          if (res.etag) hold(full, res.etag, json.data);
          else held.delete(full);
        }
        return json.data;
      }
      // An error answer without its error part (a proxy, an older server) is still a plain failure, never a TypeError.
      const err = (json as { error?: Partial<{ code: ApiErrorCode; message: string; details: Record<string, unknown> }> }).error;
      if (!err || typeof err.code !== "string") throw notJson(res.status);
      throw new ApiFailure(err.code, typeof err.message === "string" && err.message ? err.message : notJson(res.status).message, res.status, err.details && typeof err.details === "object" ? err.details : {});
    }
    throw notJson(res.status);
  }

  function refresh(): Promise<AuthTokens> {
    if (refreshing) return refreshing;
    const current = deps.tokens.get();
    if (!current) return Promise.reject(new ApiFailure("unauthenticated", "Sign in again.", 401));
    refreshing = send<RefreshResult>("POST", "/auth/refresh", { body: { refreshToken: current.refreshToken } }, null)
      .then(async (r) => {
        // Always save what came back: the old refresh token is used up the moment the
        // server renews it, and using it again later ends the sign-in.
        await deps.tokens.set(r.tokens);
        // Renewed, but the account is paused: same as before, the paused screen shows
        // (with the new tokens saved, so unpausing works without signing in again).
        if (r.problem === "account_blocked") throw new ApiFailure("account_blocked", "Your account is paused.", 403);
        return r.tokens;
      })
      .catch((e: unknown) => {
        // No internet: keep the session and let the screen offer Try again.
        // A server without the renewal route (a broken deploy answering 404) is not a refused sign-in either.
        if (e instanceof ApiFailure && (e.code === "network" || e.code === "server_error" || e.code === "rate_limited" || e.code === "not_found")) throw e;
        // The session codes (phone replaced, account paused) pass through as they are.
        if (e instanceof ApiFailure && (e.code === "device_replaced" || e.code === "account_expired" || e.code === "account_blocked" || e.code === "upgrade_required")) throw e;
        // Anything else means the saved sign-in cannot be renewed: sign in again, never a stuck app.
        throw new ApiFailure("unauthenticated", "Please sign in again.", 401);
      })
      .finally(() => {
        refreshing = null;
      });
    return refreshing;
  }

  function report(e: unknown): void {
    if (!(e instanceof ApiFailure)) return;
    if (e.code === "device_replaced" || e.code === "account_expired" || e.code === "account_blocked" || e.code === "upgrade_required" || e.code === "unauthenticated" || e.code === "photo_needed" || e.code === "number_needed") {
      deps.onSessionEvent?.({ code: e.code, message: e.message, details: e.details });
    }
  }

  async function call<T>(method: Method, path: string, given: CallOptions = {}): Promise<T> {
    const auth = given.auth !== false;
    // Every write is named once here, so the renewal-and-send-again below and the person's own
    // "Try again" all carry the same key.
    const write = method === "POST" || method === "PUT" || method === "PATCH";
    const sig = write && !given.key ? sigOf(method, path, given.body) : null;
    const opts: CallOptions = write ? { ...given, key: given.key ?? keyFor(sig) } : given;
    try {
      const out = await attempt<T>(method, path, opts, auth);
      if (sig) unsure.delete(sig);
      return out;
    } catch (e) {
      if (write) {
        const lost = e instanceof ApiFailure && (e.code === "network" || e.code === "server_error" || e.code === "unavailable");
        if (lost && opts.key) remember(sig, opts.key);
        else if (sig) unsure.delete(sig);
        if (e instanceof ApiFailure && e.code === "conflict") for (const fn of conflictHandlers) fn(path);
      }
      throw e;
    }
  }

  async function attempt<T>(method: Method, path: string, opts: CallOptions, auth: boolean): Promise<T> {
    try {
      let tokens = auth ? deps.tokens.get() : null;
      if (auth && !tokens) throw new ApiFailure("unauthenticated", "Sign in again.", 401);
      // Refresh a little early so a request does not fail just to learn the token ran out
      // (by the server's clock). When that early renewal cannot get through, the token may
      // still be good for a few seconds: try with it rather than fail at once.
      if (tokens && Date.parse(tokens.expiresAt) - serverNow() < 30_000) {
        try {
          tokens = await refresh();
        } catch (e) {
          // Only the renewal went out, not this call.
          if (e instanceof ApiFailure) e.details.sent = false;
          const stillGood = Date.parse(tokens.expiresAt) - serverNow() > 0;
          if (!(stillGood && e instanceof ApiFailure && (e.code === "network" || e.code === "server_error" || e.code === "rate_limited"))) throw e;
        }
      }
      try {
        return await send<T>(method, path, opts, tokens?.accessToken ?? null);
      } catch (e) {
        if (auth && e instanceof ApiFailure && e.code === "token_expired") {
          const next = await refresh().catch((x: unknown) => {
            if (x instanceof ApiFailure) x.details.sent = false;
            throw x;
          });
          return await send<T>(method, path, opts, next.accessToken);
        }
        throw e;
      }
    } catch (e) {
      // A failed public call (wrong password) is not a session event.
      if (auth || (e instanceof ApiFailure && e.code === "upgrade_required")) report(e);
      throw e;
    }
  }

  return {
    get: <T,>(path: string, opts?: Omit<CallOptions, "body">) => call<T>("GET", path, opts),
    post: <T,>(path: string, body?: unknown, opts?: Omit<CallOptions, "body">) => call<T>("POST", path, { ...opts, body: body ?? {} }),
    put: <T,>(path: string, body?: unknown, opts?: Omit<CallOptions, "body">) => call<T>("PUT", path, { ...opts, body: body ?? {} }),
    patch: <T,>(path: string, body?: unknown, opts?: Omit<CallOptions, "body">) => call<T>("PATCH", path, { ...opts, body: body ?? {} }),
    del: <T,>(path: string, opts?: Omit<CallOptions, "body">) => call<T>("DELETE", path, opts),
    /** Drop every held answer (sign-out: the next account never gets this one's copies). */
    forgetHeld: () => {
      held.clear();
      unsure.clear();
    },
    /** The server's time now, as best the client knows it (ms). */
    serverNow,
  };
}

export type ApiClient = ReturnType<typeof createClient>;
