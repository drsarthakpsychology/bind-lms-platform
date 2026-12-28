/**
 * The proxy's sign-in work: page views renew and check the sign-in (locally,
 * with getClaims), API routes and Server Action posts skip it entirely (their
 * handlers renew and check it themselves), and a signed-out visit to a
 * protected page still goes to /login.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const h = vi.hoisted(() => ({
  claims: null as Record<string, unknown> | null,
  clients: 0,
  getClaims: 0,
  getUser: 0,
  /** What the check answers when it finds no user. */
  error: null as Record<string, unknown> | null,
  /** Cookies the (stand-in) Supabase client writes while renewing the sign-in. */
  renew: [] as { name: string; value: string; options: Record<string, unknown> }[],
}));

vi.mock("@supabase/ssr", () => ({
  createServerClient: (_url: string, _key: string, opts: { cookies: { setAll: (c: typeof h.renew) => void } }) => {
    h.clients++;
    return {
      auth: {
        getClaims: async () => {
          h.getClaims++;
          if (h.renew.length) opts.cookies.setAll(h.renew);
          return h.claims ? { data: { claims: h.claims }, error: null } : { data: null, error: h.error ?? { name: "AuthSessionMissingError", status: 400, message: "Auth session missing!" } };
        },
        getUser: async () => {
          h.getUser++;
          return { data: { user: null }, error: null };
        },
      },
    };
  },
}));

import { proxy, skipsAuth } from "./proxy";

const ORIGIN = "https://vibhapsychology.com";
const SIGNED_IN = { sub: "11111111-1111-4111-8111-111111111111", aud: "authenticated", role: "authenticated", exp: Math.floor(Date.now() / 1000) + 3600 };

function req(path: string, init: { method?: string; headers?: Record<string, string> } = {}) {
  return new NextRequest(`${ORIGIN}${path}`, { method: init.method ?? "GET", headers: { host: "vibhapsychology.com", ...(init.headers ?? {}) } });
}

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://proj.supabase.test";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key";
  h.claims = null;
  h.clients = 0;
  h.getClaims = 0;
  h.getUser = 0;
  h.error = null;
  h.renew = [];
});

describe("skipsAuth", () => {
  it("skips every API route and every Server Action post", () => {
    expect(skipsAuth("/api/save", new Headers())).toBe(true);
    expect(skipsAuth("/api", new Headers())).toBe(true);
    expect(skipsAuth("/api/app/v1/home", new Headers())).toBe(true);
    expect(skipsAuth("/dashboard", new Headers({ "next-action": "abc123" }))).toBe(true);
  });

  it("does not skip pages (or paths that only start with 'api')", () => {
    expect(skipsAuth("/dashboard", new Headers())).toBe(false);
    expect(skipsAuth("/dashboard", new Headers({ "next-action": "abc123" }), "GET")).toBe(false);
    expect(skipsAuth("/apiary", new Headers())).toBe(false);
    expect(skipsAuth("/login", new Headers())).toBe(false);
  });
});

describe("proxy", () => {
  it("API routes: no Supabase client, no auth call", async () => {
    h.claims = SIGNED_IN;
    const res = await proxy(req("/api/save", { method: "POST" }));
    expect(res.status).toBe(200);
    expect(res.headers.get("location")).toBeNull();
    expect(h.clients).toBe(0);
    expect(h.getClaims + h.getUser).toBe(0);
  });

  it("Server Action posts: no auth call, even on a protected path", async () => {
    const res = await proxy(req("/dashboard", { method: "POST", headers: { "next-action": "7f00aa" } }));
    expect(res.headers.get("location")).toBeNull();
    expect(h.clients).toBe(0);
    expect(h.getClaims + h.getUser).toBe(0);
  });

  it("a signed-out visit to a protected page goes to /login", async () => {
    for (const path of ["/dashboard", "/admin/students", "/courses/x"]) {
      const res = await proxy(req(path));
      expect(res.status).toBe(307);
      expect(new URL(res.headers.get("location")!).pathname).toBe("/login");
    }
  });

  it("a signed-in page view passes, checked locally (getClaims, never getUser)", async () => {
    h.claims = SIGNED_IN;
    const res = await proxy(req("/dashboard"));
    expect(res.headers.get("location")).toBeNull();
    expect(h.getClaims).toBe(1);
    expect(h.getUser).toBe(0);
  });

  it("a token for another audience is treated as signed out", async () => {
    h.claims = { ...SIGNED_IN, aud: "anon" };
    const res = await proxy(req("/dashboard"));
    expect(new URL(res.headers.get("location")!).pathname).toBe("/login");
  });

  it("renewed sign-in cookies are written on the page response (what keeps people signed in)", async () => {
    h.claims = SIGNED_IN;
    h.renew = [{ name: "sb-proj-auth-token", value: "renewed", options: { path: "/", maxAge: 400 * 24 * 60 * 60 } }];
    const res = await proxy(req("/dashboard"));
    expect(res.cookies.get("sb-proj-auth-token")?.value).toBe("renewed");
  });

  it("a failed renew (sign-in ended) sends a protected page visit to /login", async () => {
    h.claims = null;
    h.renew = [{ name: "sb-proj-auth-token", value: "", options: { path: "/", maxAge: 0 } }];
    const res = await proxy(req("/dashboard"));
    expect(new URL(res.headers.get("location")!).pathname).toBe("/login");
  });

  it("a sign-in that could not be checked opens nothing, and the sign-in page is told why", async () => {
    for (const error of [{ name: "AuthRetryableFetchError", status: 0, message: "fetch failed" }, { name: "AuthApiError", status: 503, message: "down" }, { name: "AuthApiError", status: 429, message: "busy" }]) {
      h.error = error;
      for (const path of ["/dashboard", "/admin/students?tab=a", "/courses/x", "/study"]) {
        const res = await proxy(req(path));
        expect(res.status).toBe(307);
        const to = new URL(res.headers.get("location")!);
        expect([to.pathname, to.searchParams.get("why"), to.searchParams.get("next")]).toEqual(["/login", "busy", path]);
      }
    }
  });

  it("a refused sign-in is not called an outage", async () => {
    h.error = { name: "AuthApiError", status: 400, message: "Invalid Refresh Token" };
    const res = await proxy(req("/dashboard"));
    expect(new URL(res.headers.get("location")!).searchParams.get("why")).toBeNull();
  });

  it("public pages pass while signed out", async () => {
    const res = await proxy(req("/login"));
    expect(res.headers.get("location")).toBeNull();
  });
});
