/**
 * The bearer guard checks the token locally with getClaims(): the real
 * supabase-js client, real ES256 signatures, and a stand-in for Supabase Auth
 * that counts every network call. A good token costs no call to Auth (only the
 * public keys, fetched once and kept); bad, expired and wrong-audience tokens
 * are refused.
 */
import { webcrypto } from "node:crypto";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { resetGuard } from "./test-guard";
import { DEVICE, STUDENT_ID, appReq } from "./test-kit";

const net = vi.hoisted(() => ({ calls: [] as string[], jwks: null as unknown, jwksDown: false }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", async () => (await import("./test-guard")).supabaseMock());
vi.mock("@/lib/flags", async () => (await import("./test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("./test-guard")).blocksMock());
vi.mock("@/lib/app-api/supabase", async () => {
  const { createClient } = await import("@supabase/supabase-js");
  const fetchStub = async (input: RequestInfo | URL): Promise<Response> => {
    const url = String(input instanceof Request ? input.url : input);
    net.calls.push(new URL(url).pathname);
    if (url.endsWith("/.well-known/jwks.json")) {
      if (net.jwksDown) throw new TypeError("fetch failed");
      return new Response(JSON.stringify(net.jwks), { status: 200, headers: { "content-type": "application/json" } });
    }
    // Anything else (a /user lookup) refuses: the guard must not need it for a good token.
    return new Response(JSON.stringify({ code: 403, error_code: "bad_jwt", msg: "invalid JWT" }), { status: 403, headers: { "content-type": "application/json" } });
  };
  return {
    createStatelessAuthClient: () =>
      createClient("https://proj.supabase.test", "anon-key", {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
        global: { fetch: fetchStub as typeof fetch },
      }),
  };
});

import { clearDeviceCache } from "./devices";
import { requireAppUser } from "./guard";
import { ApiFail } from "./respond";

const subtle = webcrypto.subtle;
const ALG = { name: "ECDSA", namedCurve: "P-256" } as const;
const KID = "test-kid-1";
let signKey: CryptoKey;
let otherKey: CryptoKey;

const b64 = (v: string | Uint8Array) => Buffer.from(v).toString("base64url");

async function jwt(payload: Record<string, unknown>, opts: { key?: CryptoKey; kid?: string } = {}): Promise<string> {
  const head = b64(JSON.stringify({ alg: "ES256", typ: "JWT", kid: opts.kid ?? KID }));
  const body = b64(JSON.stringify(payload));
  const sig = await subtle.sign({ name: "ECDSA", hash: "SHA-256" }, opts.key ?? signKey, Buffer.from(`${head}.${body}`));
  return `${head}.${body}.${b64(new Uint8Array(sig))}`;
}

const now = () => Math.floor(Date.now() / 1000);
const claims = (over: Record<string, unknown> = {}) => ({ sub: STUDENT_ID, aud: "authenticated", role: "authenticated", email: "asha@example.com", exp: now() + 3600, iat: now(), session_id: "s1", ...over });

async function code(p: Promise<unknown>): Promise<string> {
  try {
    await p;
    return "ok";
  } catch (e) {
    return e instanceof ApiFail ? e.code : String(e);
  }
}

beforeAll(async () => {
  const pair = (await subtle.generateKey(ALG, true, ["sign", "verify"])) as CryptoKeyPair;
  signKey = pair.privateKey;
  otherKey = ((await subtle.generateKey(ALG, true, ["sign", "verify"])) as CryptoKeyPair).privateKey;
  const pub = await subtle.exportKey("jwk", pair.publicKey);
  net.jwks = { keys: [{ ...pub, kid: KID, alg: "ES256", use: "sig", key_ops: ["verify"] }] };
});

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  net.calls = [];
  net.jwksDown = false;
});

describe("bearer guard with local token checks", () => {
  it("a good token gets in with no call to Supabase Auth (keys fetched at most once)", async () => {
    const t = await jwt(claims());
    const u = await requireAppUser(appReq("/home", { token: t, device: DEVICE }));
    expect(u.profile.id).toBe(STUDENT_ID);
    expect(u.context.user.id).toBe(STUDENT_ID);
    expect(u.context.user.email).toBe("asha@example.com");
    expect(net.calls.filter((c) => c.endsWith("/user"))).toEqual([]);
    expect(net.calls.filter((c) => c.endsWith("/jwks.json")).length).toBeLessThanOrEqual(1);

    // The next request: the keys are kept, so no network call at all.
    net.calls = [];
    await requireAppUser(appReq("/home", { token: await jwt(claims()), device: DEVICE }));
    expect(net.calls).toEqual([]);
  });

  it("takes the email from the token, not from the profile copy", async () => {
    const u = await requireAppUser(appReq("/home", { token: await jwt(claims({ email: "login@example.com" })), device: DEVICE }));
    expect(u.profile.email).toBe("login@example.com");
    expect(u.context.profile.email).toBe("login@example.com");
  });

  it("refuses a token signed with another key", async () => {
    const t = await jwt(claims(), { key: otherKey });
    expect(await code(requireAppUser(appReq("/home", { token: t })))).toBe("unauthenticated");
  });

  it("refuses a token whose payload was changed after signing", async () => {
    const good = await jwt(claims());
    const [h, , s] = good.split(".");
    const forged = `${h}.${b64(JSON.stringify(claims({ sub: "33333333-3333-4333-8333-333333333333" })))}.${s}`;
    expect(await code(requireAppUser(appReq("/home", { token: forged })))).toBe("unauthenticated");
  });

  it("an expired token asks the app to refresh", async () => {
    const t = await jwt(claims({ exp: now() - 10 }));
    expect(await code(requireAppUser(appReq("/home", { token: t })))).toBe("token_expired");
  });

  it("refuses a token for another audience", async () => {
    const t = await jwt(claims({ aud: "anon" }));
    expect(await code(requireAppUser(appReq("/home", { token: t })))).toBe("unauthenticated");
  });

  it("refuses a token with no audience", async () => {
    const t = await jwt(claims({ aud: undefined }));
    expect(await code(requireAppUser(appReq("/home", { token: t })))).toBe("unauthenticated");
  });

  it("an unknown key id falls back to asking Supabase Auth, which refuses", async () => {
    const t = await jwt(claims(), { kid: "unknown-kid" });
    expect(await code(requireAppUser(appReq("/home", { token: t })))).toBe("unauthenticated");
    expect(net.calls.some((c) => c.endsWith("/user"))).toBe(true);
  });

  it("keys unreachable (and not yet kept) is our error, never a sign-out", async () => {
    const t = await jwt(claims(), { kid: "fresh-kid-never-cached" });
    net.jwksDown = true;
    expect(await code(requireAppUser(appReq("/home", { token: t })))).toBe("server_error");
  });
});
