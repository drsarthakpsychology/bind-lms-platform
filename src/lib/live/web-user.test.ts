import { beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ token: "tok-a", sub: "11111111-1111-4111-8111-111111111111", session: { status: "ok", profile: { id: "11111111-1111-4111-8111-111111111111", role: "student" } } as object, reads: 0 }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (h.token ? { value: h.token } : undefined) }) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ auth: { getClaims: async () => ({ data: { claims: { sub: h.sub, aud: "authenticated" } }, error: null }) } }) }));
vi.mock("@/lib/auth/session", () => ({ SESSION_COOKIE: "plms_session", getSession: async () => (h.reads++, h.session) }));

import { forgetWebUsers, REMEMBER_MS, webLiveUser } from "./web-user";

const ok = h.session;
beforeEach(() => {
  forgetWebUsers();
  h.token = "tok-a";
  h.session = ok;
  h.reads = 0;
});

it("reads the account once in a while, not at every question, and at once for another browser", async () => {
  for (const t of [0, 10_000, 20_000]) expect(await webLiveUser(t)).toMatchObject({ role: "student" });
  expect(h.reads).toBe(1);
  await webLiveUser(REMEMBER_MS + 1);
  expect(h.reads).toBe(2);
  h.token = "tok-b";
  await webLiveUser(REMEMBER_MS + 2);
  expect(h.reads).toBe(3);
});

it("not checked is ask again; refused is refused, and neither is remembered", async () => {
  h.session = { status: "unavailable" };
  expect(await webLiveUser(0)).toBe("retry");
  h.session = { status: "session_replaced" };
  expect(await webLiveUser(1)).toBeNull();
  expect(await webLiveUser(2)).toBeNull();
  expect(h.reads).toBe(3);
});
