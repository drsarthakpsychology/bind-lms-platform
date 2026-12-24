import { createECDH, randomBytes } from "node:crypto";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ tables: {} as Record<string, Record<string, unknown>[]>, dropped: [] as unknown[] }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: (t: string) => ({ delete: () => ({ in: async (_: string, ids: unknown[]) => void h.dropped.push(...ids) }), select: () => ({ limit: async () => ({ error: h.tables[t] ? null : { message: "no table" } }) }) }) }) }));
vi.mock("@/lib/db/all-rows", () => ({
  allRowsIn: async (ids: string[], build: (c: string[]) => unknown) => {
    let table = "";
    const chain: Record<string, unknown> = {};
    for (const m of ["select", "in", "order"]) chain[m] = () => chain;
    void build;
    table = h.tables.next?.length ? String(h.tables.next.shift()!.t) : "";
    return { data: (h.tables[table] ?? []).filter((r) => ids.includes(String(r.user_id ?? r.id))), error: null };
  },
}));

import { noticeText, sendWebNotices, sessionHash, webNoticeKey, webTargets } from "./server";

const browser = () => {
  const k = createECDH("prime256v1");
  k.generateKeys();
  return { p256dh: k.getPublicKey().toString("base64url"), auth: randomBytes(16).toString("base64url") };
};
beforeEach(() => {
  vi.stubEnv("WEB_PUSH_PRIVATE_KEY", "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw");
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "x");
  h.tables = {};
  h.dropped = [];
});
afterEach(() => vi.unstubAllEnvs());

it("is off without the key, and without the database step", async () => {
  expect(await webNoticeKey()).toBeNull();
  h.tables.web_push_browsers = [];
  expect(await webNoticeKey()).toMatch(/^B/);
  vi.stubEnv("WEB_PUSH_PRIVATE_KEY", "");
  expect(await webNoticeKey()).toBeNull();
  expect(await webTargets(["a"])).toEqual([]);
});
it("reaches only a browser whose sign-in is still the student's own", async () => {
  const row = (id: string, user_id: string, tok: string) => ({ id, user_id, endpoint: `https://web.push.apple.com/${id}`, ...browser(), session_hash: sessionHash(tok) });
  h.tables = { b: [row("1", "asha", "now"), row("2", "asha", "older"), row("3", "dev", "t"), row("4", "out", "t")], p: [{ id: "asha", status: "active", active_session_token: "now" }, { id: "dev", status: "blocked", active_session_token: "t" }, { id: "out", status: "active", active_session_token: null }], next: [{ t: "b" }, { t: "p" }] };
  expect((await webTargets(["asha", "dev", "out"])).map((t) => t.id)).toEqual(["1"]);
});
it("sends each notice to its own student and forgets a browser that is gone", async () => {
  const t = (id: string, userId: string) => ({ id, userId, endpoint: `https://fcm.googleapis.com/fcm/send/${id}`, ...browser() });
  const f = vi.fn(async (url: string | URL | Request) => new Response(null, { status: String(url).endsWith("gone") ? 410 : 201 }));
  const sent = await sendWebNotices([{ userId: "asha", title: "OPD moved", body: "Tuesday", href: "/clinic" }], [t("ok", "asha"), t("gone", "asha"), t("other", "dev")], 60, f as never);
  expect(sent).toBe(1);
  expect(f).toHaveBeenCalledTimes(2);
  expect(h.dropped).toEqual(["gone"]);
});
it("a notice opens only our own pages", () => {
  const url = (href: string) => JSON.parse(noticeText({ title: "a", body: "b", href })).url;
  expect([url("/clinic"), url("https://evil.test"), url("//evil.test"), url("/\\evil.test")]).toEqual(["/clinic", "/notifications", "/notifications", "/notifications"]);
});
