import { describe, expect, it } from "vitest";
import { accountProblem, authFailureCode, bearerToken, isExpired, jwtExpired, signInFailure } from "./guard-rules";
import { countRecentChanges, DEVICE_ID_RE, isExempt, nextChangeAt } from "./device-rules";
import { buildConfig, buildTooOld, compareVersions, latestVersion, minSupportedVersion, storeUrls, tooOld, updateFor } from "./config";
import { toAppTarget } from "./target";
import { STATUS, MESSAGE, fail, ok } from "./respond";

const DAY = 86_400_000;
const NOW = Date.parse("2026-11-15T10:00:00Z");
const ago = (days: number) => new Date(NOW - days * DAY).toISOString();
const jwt = (exp: number) => `h.${Buffer.from(JSON.stringify({ exp })).toString("base64url")}.s`;

describe("bearer token", () => {
  it("reads a bearer header and nothing else", () => {
    expect(bearerToken(`Bearer ${"a".repeat(40)}`)).toBe("a".repeat(40));
    expect(bearerToken(`bearer   ${"a".repeat(40)}`)).toBe("a".repeat(40));
    expect(bearerToken("Basic abc")).toBeNull();
    expect(bearerToken("Bearer short")).toBeNull();
    expect(bearerToken(`Bearer ${"a".repeat(30)} extra`)).toBeNull();
    expect(bearerToken(null)).toBeNull();
  });
  it("knows an expired token without asking the network", () => {
    expect(jwtExpired(jwt(NOW / 1000 - 1), NOW)).toBe(true);
    expect(jwtExpired(jwt(NOW / 1000 + 60), NOW)).toBe(false);
    expect(jwtExpired("not-a-jwt", NOW)).toBe(false);
  });
});

describe("account rules (the same as the website session)", () => {
  it("paused wins over ended", () => {
    expect(accountProblem({ status: "blocked", expires_at: ago(1), role: "student" }, NOW)).toBe("account_blocked");
  });
  it("an ended student is refused, an alumnus never ends", () => {
    expect(accountProblem({ status: "active", expires_at: ago(1), role: "student" }, NOW)).toBe("account_expired");
    expect(accountProblem({ status: "active", expires_at: ago(1), role: "alumni" }, NOW)).toBeNull();
    expect(isExpired(null, "student", NOW)).toBe(false);
    expect(isExpired(ago(-1), "student", NOW)).toBe(false);
  });
});

describe("phone-change rule", () => {
  it("counts only switches inside 30 days", () => {
    const rows = [
      { kind: "switch", created_at: ago(40) },
      { kind: "switch", created_at: ago(10) },
      { kind: "switch", created_at: ago(1) },
    ];
    expect(countRecentChanges(rows, NOW)).toBe(2);
    expect(countRecentChanges(rows.slice(0, 2), NOW)).toBe(1);
  });
  it("an admin reset clears the changes before it", () => {
    const rows = [
      { kind: "switch", created_at: ago(10) },
      { kind: "switch", created_at: ago(5) },
      { kind: "admin_reset", created_at: ago(2) },
      { kind: "switch", created_at: ago(1) },
    ];
    expect(countRecentChanges(rows, NOW)).toBe(1);
    expect(nextChangeAt(rows, NOW)).toBeNull();
  });
  it("says when the next change frees up", () => {
    const rows = [
      { kind: "switch", created_at: ago(20) },
      { kind: "switch", created_at: ago(3) },
    ];
    expect(nextChangeAt(rows, NOW)).toBe(new Date(NOW + 10 * DAY).toISOString());
    expect(nextChangeAt([rows[1]], NOW)).toBeNull();
  });
  it("admins are exempt, students are not", () => {
    expect(isExempt("admin")).toBe(true);
    expect(isExempt("view_admin")).toBe(true);
    expect(isExempt("student")).toBe(false);
    expect(isExempt("alumni")).toBe(false);
  });
  it("accepts only sane device ids", () => {
    expect(DEVICE_ID_RE.test("a1b2c3d4-e5f6-4a7b-8c9d-0123456789ab")).toBe(true);
    expect(DEVICE_ID_RE.test("short")).toBe(false);
    expect(DEVICE_ID_RE.test("has space in the device id")).toBe(false);
    expect(DEVICE_ID_RE.test("x".repeat(81))).toBe(false);
  });
});

describe("app versions", () => {
  it("compares number by number", () => {
    expect(compareVersions("1.2.0", "1.10.0")).toBe(-1);
    expect(compareVersions("2.0", "1.9.9")).toBe(1);
    expect(compareVersions("1.0", "1.0.0")).toBe(0);
  });
  it("refuses versions below the minimum, passes a missing header", () => {
    const env = { APP_MIN_VERSION: "1.2.0" };
    expect(tooOld("1.1.9", env)).toBe(true);
    expect(tooOld("1.2.0", env)).toBe(false);
    expect(tooOld(null, env)).toBe(false);
    expect(tooOld("garbage", env)).toBe(false);
  });
  it("refuses an Android build below APP_MIN_BUILD, and nobody without that setting", () => {
    const on = (build: string | null, platform: string | null = "android") => ({ build, platform });
    const env = { APP_MIN_BUILD: "400" };
    expect(buildTooOld(on("399"), env)).toBe(true);
    expect(buildTooOld(on("400"), env)).toBe(false);
    expect(buildTooOld(on("1000"), env)).toBe(false);
    // No number sent, or not one: not refused.
    for (const b of [null, "", "abc", "-1"]) expect(buildTooOld(on(b), env)).toBe(false);
    // iPhone builds have their own, much lower numbers.
    expect(buildTooOld(on("12", "ios"), env)).toBe(false);
    for (const min of [undefined, "", " ", "0", "latest", "4e2"]) expect(buildTooOld(on("1"), { APP_MIN_BUILD: min })).toBe(false);
  });
  it("website builds (below 10000) and Google Play builds (from 10000) each have their own minimum", () => {
    const on = (build: string) => ({ build, platform: "android" });
    const site = { APP_MIN_BUILD: "394" };
    const play = { APP_MIN_BUILD_PLAY: "10005" };
    expect(["393", "394", "10001", "10004"].map((b) => buildTooOld(on(b), site))).toEqual([true, false, false, false]);
    expect(["1", "393", "9999", "10000", "10004", "10005", "10400"].map((b) => buildTooOld(on(b), play))).toEqual([false, false, false, true, true, false, false]);
    expect(["393", "10004", "394", "10005"].map((b) => buildTooOld(on(b), { ...site, ...play }))).toEqual([true, true, false, false]);
    // The number of the other kind in a setting stops nobody.
    for (const b of ["1", "399", "9999", "10001"]) expect(buildTooOld(on(b), { APP_MIN_BUILD: "10005", APP_MIN_BUILD_PLAY: "394" })).toBe(false);
  });
  it("ignores unreadable settings and never reports latest below minimum", () => {
    expect(minSupportedVersion({ APP_MIN_VERSION: "nope" })).toBe("1.0.0");
    expect(latestVersion({ APP_MIN_VERSION: "2.0.0", APP_LATEST_VERSION: "1.5.0" })).toBe("2.0.0");
  });
  it("builds the config the contract promises", () => {
    const c = buildConfig(new Date(NOW), { APP_NOTICE: "Back at 6" });
    expect(c.apiVersion).toBe("v1");
    expect(c.notice).toBe("Back at 6");
    expect(c.security.pinLength).toBe(4);
    expect(c.device).toEqual({ onePhoneAtATime: true, changesPerMonth: 2 });
    expect(c.storeUrl.android).toMatch(/\/app$/);
    // The iPhone address appears once the App Store number is set on Vercel.
    expect(c.storeUrl.ios).toBeNull();
    expect(buildConfig(new Date(), { APPLE_APP_ID: "id6740000000" }).storeUrl.ios).toBe("https://apps.apple.com/app/id6740000000");
    expect(buildConfig(new Date(), { APPLE_APP_ID: "com.vibhapsychology.app" }).storeUrl.ios).toBeNull();
    expect(c.support.whatsapp).toMatch(/^https:\/\/wa\.me\/\d+$/);
    expect(c.now).toBe(new Date(NOW).toISOString());
  });
});

describe("a newer version of the app", () => {
  const on = (build: string | null, platform = "android") => ({ build, platform });
  it("is offered only when a newer build can be downloaded now", () => {
    expect(updateFor(on("305"), 306, {})).toEqual({ build: 306, url: expect.stringMatching(/\/app$/) });
    expect(updateFor(on("306"), 306, {})).toBeNull();
    expect(updateFor(on("400"), 306, {})).toBeNull();
    expect(updateFor(on("305"), null, {})).toBeNull();
  });
  it("build 304 and older send no number: nothing changes for them", () => expect(updateFor(on(null), 306, {})).toBeNull());
  it("a Google Play build is never offered a website build, and is sent to Google Play to update", () => {
    for (const published of [399, 9999, 20_000]) expect(updateFor(on("10001"), published, {})).toBeNull();
    expect(storeUrls({}, on("10001")).android).toContain("play.google.com");
    expect(storeUrls({}, on("399")).android).toMatch(/\/app$/);
    expect(storeUrls({}, on("10001", "ios")).android).toMatch(/\/app$/);
  });
  it("never on iPhone, and not once Play updates the app itself", () => {
    expect(updateFor(on("1", "ios"), 306, {})).toBeNull();
    expect(updateFor(on("1"), 306, { APP_PLAY_LIVE: "1" })).toBeNull();
  });
  it("the store addresses: our page until Play is live, and only a real App Store address", () => {
    expect(storeUrls({ APP_PLAY_LIVE: "1" }).android).toContain("play.google.com");
  });
});

describe("website paths become app screens", () => {
  it("maps the screens the app has", () => {
    expect(toAppTarget("/dashboard")).toMatchObject({ screen: "home" });
    expect(toAppTarget("/courses/c1/lessons/l1?tab=assignment")).toEqual({ screen: "lecture", courseId: "c1", lessonId: "l1", tab: "assignment", web: "/courses/c1/lessons/l1?tab=assignment" });
    expect(toAppTarget("/courses/c1/materials/m1")).toMatchObject({ screen: "material", courseId: "c1", materialId: "m1" });
    expect(toAppTarget("/courses/c1")).toMatchObject({ screen: "course", courseId: "c1" });
    expect(toAppTarget("/study/brain/2-3")).toMatchObject({ screen: "studySection", moduleId: "brain", sectionId: "2-3" });
    expect(toAppTarget("/study/brain/checkpoint/2")).toMatchObject({ screen: "studyCheckpoint", moduleId: "brain", n: 2 });
    expect(toAppTarget("/study/brain#steps")).toMatchObject({ screen: "studyModule", moduleId: "brain" });
    expect(toAppTarget("/study/notes/mse")).toMatchObject({ screen: "studyNote", noteId: "mse" });
    expect(toAppTarget("/doubts/d1")).toMatchObject({ screen: "doubt", doubtId: "d1" });
    expect(toAppTarget("/notifications/n1")).toMatchObject({ screen: "notification", notificationId: "n1" });
    expect(toAppTarget("/practice/daily?from=/dashboard")).toMatchObject({ screen: "practice", tool: "daily" });
    expect(toAppTarget("/games/blitz")).toMatchObject({ screen: "game", game: "blitz" });
  });
  it("sends an app from before the five games to the screen it has, and keeps the new address for newer ones", () => {
    expect(toAppTarget("/revise")).toEqual({ screen: "practice", tool: "prep", web: "/revise" });
    expect(toAppTarget("/games/quiz")).toEqual({ screen: "practice", tool: null, web: "/games/quiz" });
    expect(toAppTarget("/games/quiz?topic=medicines")).toEqual({ screen: "game", game: "rx", web: "/games/quiz?topic=medicines" });
    expect(toAppTarget("/games/quiz?topic=words")).toEqual({ screen: "practice", tool: "terms", web: "/games/quiz?topic=words" });
  });
  it("only Settings and Me themselves are Settings: a letter or certificate notice keeps its own page", () => {
    expect(toAppTarget("/settings")).toMatchObject({ screen: "settings" });
    expect(toAppTarget("/me")).toMatchObject({ screen: "settings" });
    expect(toAppTarget("/me/requests")).toEqual({ screen: "unknown", web: "/me/requests" });
    expect(toAppTarget("/me/record")).toEqual({ screen: "unknown", web: "/me/record" });
  });
  it("keeps the path for anything else", () => {
    expect(toAppTarget("/wall")).toEqual({ screen: "unknown", web: "/wall" });
    expect(toAppTarget(null)).toMatchObject({ screen: "home" });
  });
});

describe("answer shape", () => {
  it("wraps data and errors the same way everywhere", async () => {
    expect(await ok({ a: 1 }).json()).toEqual({ ok: true, data: { a: 1 } });
    const r = fail("device_replaced");
    expect(r.status).toBe(401);
    expect(await r.json()).toEqual({ ok: false, error: { code: "device_replaced", message: "Signed out: opened on another device." } });
    expect((await fail("bad_request", "No.", { fields: ["x"] }).json()).error.details).toEqual({ fields: ["x"] });
  });
  it("has a status and a message for every code", () => {
    expect(Object.keys(STATUS).sort()).toEqual(Object.keys(MESSAGE).sort());
  });
});

describe("signInFailure", () => {
  it("only Supabase's invalid_credentials answer is a wrong password", () => {
    expect(signInFailure({ name: "AuthApiError", status: 400, code: "invalid_credentials", message: "Invalid login credentials" })).toBe("wrong_password");
    expect(signInFailure({ name: "AuthApiError", status: 400, message: "Invalid login credentials" })).toBe("wrong_password");
  });
  it("rate limits, outages and timeouts are busy, never a wrong password", () => {
    expect(signInFailure({ name: "AuthApiError", status: 429, code: "over_request_rate_limit", message: "Request rate limit reached" })).toBe("busy");
    expect(signInFailure({ name: "AuthApiError", status: 500, message: "Database error" })).toBe("busy");
    expect(signInFailure({ name: "AuthRetryableFetchError", status: 0, message: "The operation was aborted" })).toBe("busy");
    expect(signInFailure({ name: "AuthUnknownError", message: "Unexpected token <" })).toBe("busy");
    expect(signInFailure({ name: "TypeError", message: "fetch failed" })).toBe("busy");
  });
  it("any other refusal reads as a wrong password (a removed account is never revealed) but is not a master-password try", () => {
    expect(signInFailure({ name: "AuthApiError", status: 400, code: "user_banned", message: "User is banned" })).toBe("refused");
    expect(signInFailure({ name: "AuthApiError", status: 400, code: "email_not_confirmed", message: "Email not confirmed" })).toBe("refused");
    expect(signInFailure({ name: "AuthApiError", status: 422, code: "validation_failed", message: "bad email" })).toBe("refused");
  });
});

describe("authFailureCode", () => {
  it("signs out only on a real refusal; Auth being down or busy keeps the sign-in", () => {
    expect(authFailureCode({ name: "AuthApiError", status: 403, message: "invalid JWT: token is expired" })).toBe("token_expired");
    expect(authFailureCode({ name: "AuthApiError", status: 401, message: "invalid JWT" })).toBe("unauthenticated");
    expect(authFailureCode({ name: "AuthApiError", status: 400, message: "Invalid Refresh Token: Already Used" })).toBe("unauthenticated");
    expect(authFailureCode({ name: "AuthRetryableFetchError", status: 0, message: "fetch failed" })).toBe("server_error");
    expect(authFailureCode({ name: "AuthUnknownError", message: "Unexpected token <" })).toBe("server_error");
    expect(authFailureCode({ name: "AuthApiError", status: 502, message: "Bad gateway" })).toBe("server_error");
    expect(authFailureCode({ name: "AuthApiError", status: 429, message: "Too many" })).toBe("rate_limited");
    expect(authFailureCode(null)).toBe("unauthenticated");
  });
});
