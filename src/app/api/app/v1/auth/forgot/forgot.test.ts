import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TestDb } from "@/lib/app-api/test-db";
import { STUDENT_ID, appReq, noParams, profileRow, read, seedDb } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({
  db: null as unknown as TestDb,
  limited: new Set<string>(),
  away: new Set<string>(),
  asked: [] as [string, number, number | undefined][],
  later: [] as (() => Promise<void>)[],
  mails: [] as { to: string; subject: string; text: string }[],
  reply: null as null | { status: number; body: unknown },
  signOut: vi.fn(),
  update: vi.fn(),
}));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined, unstable_cache: (f: unknown) => f }));
vi.mock("next/server", async (real) => ({ ...(await real<typeof import("next/server")>()), after: (f: () => Promise<void>) => void h.later.push(f) }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({ from: (t: string) => h.db.from(t), auth: { admin: { signOut: h.signOut, updateUserById: h.update } } }),
  createClient: async () => ({ from: (t: string) => h.db.from(t) }),
}));
vi.mock("@/lib/rate-limit", async (real) => ({
  ...(await real<typeof import("@/lib/rate-limit")>()),
  rateLimitResult: async (key: string, limit: number, ms?: number) => (h.asked.push([key, limit, ms]), h.away.has(key) ? "unavailable" : h.limited.has(key) ? "limited" : "allowed"),
}));

import { checkSetupToken } from "@/lib/auth/setup";
import { FORGOT_ALL_DAY, FORGOT_PER_ADDRESS, FORGOT_PER_NETWORK } from "@/lib/auth/forgot";
import { RESET_SUBJECT } from "@/lib/auth/roster";
import { POST } from "./route";

const KNOWN = "asha@example.com";
const ask = async (email: unknown = KNOWN, ip = "10.0.0.1") => read(await POST(appReq("/auth/forgot", { token: null, body: { email }, headers: { "x-forwarded-for": ip } }), noParams));
const afterwards = async () => {
  for (const f of h.later.splice(0)) await f();
};
const student = (over: Record<string, unknown> = {}) => void (h.db = seedDb({ profiles: [profileRow({ id: STUDENT_ID, email: KNOWN, ...over })], credential_invites: [], account_setup_tokens: [], email_sends: [] }));
const rows = (t: string) => h.db.tables[t] ?? [];

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "test");
  vi.stubEnv("VERCEL_ENV", "production");
  vi.stubEnv("RESEND_DAILY_LIMIT", "5");
  vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://x.test");
  h.limited.clear();
  h.away.clear();
  for (const list of [h.asked, h.later, h.mails]) list.length = 0;
  h.reply = null;
  h.signOut.mockClear();
  h.update.mockClear();
  student();
  vi.stubGlobal("fetch", async (_: string, init: { body: string }) => {
    const m = JSON.parse(init.body) as { to: string[]; subject: string; text: string };
    if (h.reply) return Response.json(h.reply.body, { status: h.reply.status });
    h.mails.push({ to: m.to[0]!, subject: m.subject, text: m.text });
    return Response.json({ id: "mail-1" });
  });
  vi.spyOn(console, "info").mockImplementation(() => undefined);
});

describe("POST /auth/forgot", () => {
  it("answers the same for an address we know and one we do not, before it has looked", async () => {
    const reads = vi.spyOn(h.db, "from");
    const known = await ask();
    const other = await ask("nobody@example.com", "10.0.0.2");
    expect(known).toEqual(other);
    expect(known).toMatchObject({ status: 200, ok: true, data: { ok: true, mailed: true } });
    // Nothing that depends on the address has run yet.
    expect(reads.mock.calls.map(([t]) => t)).not.toContain("profiles");
    expect(h.mails).toEqual([]);
    await afterwards();
    expect(h.mails.map((m) => m.to)).toEqual([KNOWN]);
  });

  it("sends the one-time link, which works, and lists the email where admins see it", async () => {
    await ask(" Asha@Example.com ");
    await afterwards();
    const token = /https:\/\/x\.test\/setup\?t=(\S+)/.exec(h.mails[0]!.text)![1]!;
    expect(await checkSetupToken(token)).toMatchObject({ valid: true, email: KNOWN });
    expect(h.mails[0]!.text).toContain("You asked for a new password");
    expect(rows("email_sends")).toHaveLength(1);
    expect(rows("email_sends")[0]).toMatchObject({ recipient: KNOWN, subject: h.mails[0]!.subject, status: "sent", template_id: "credential" });
    // The link itself is kept nowhere.
    expect(JSON.stringify(h.db.tables)).not.toContain(token);
  });

  it("changes no password and ends no sign-in", async () => {
    await ask();
    await afterwards();
    expect(h.signOut).not.toHaveBeenCalled();
    expect(h.update).not.toHaveBeenCalled();
    expect(rows("profiles")[0]!.active_session_token).toBe("web-token");
  });

  it.each([
    ["paused", { status: "blocked" }],
    ["removed", { status: "blocked", block_reason: "[removed]" }],
    ["ended", { expires_at: "2020-01-01T00:00:00Z" }],
  ])("a %s account gets the same answer and no link; it is only logged, without the address", async (_, over) => {
    student(over);
    expect((await ask()).data).toEqual({ ok: true, mailed: true });
    await afterwards();
    expect(h.mails).toEqual([]);
    expect(rows("account_setup_tokens")).toEqual([]);
    const said = vi.mocked(console.info).mock.calls.flat().join(" ");
    expect(said).toContain("no link for");
    expect(said).not.toContain(KNOWN);
  });

  it("mailed is false only when no email can go out to anybody: no service, or the day is used up", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect((await ask()).data).toEqual({ ok: true, mailed: false });
    expect((await ask("nobody@example.com")).data).toEqual({ ok: true, mailed: false });
    vi.stubEnv("RESEND_API_KEY", "test");
    const now = new Date().toISOString();
    h.db.tables.email_sends = Array.from({ length: 5 }, (_, i) => ({ id: `e${i}`, recipient: "x@example.com", status: "sent", created_at: now, sent_at: now }));
    expect((await ask()).data).toEqual({ ok: true, mailed: false });
    expect((await ask("nobody@example.com")).data).toEqual({ ok: true, mailed: false });
    // The link that somebody may still hold stays good.
    await afterwards();
    expect(rows("account_setup_tokens")).toEqual([]);
  });

  it("one internet address may ask only so often", async () => {
    await ask();
    expect(h.asked[0]).toEqual(["forgot:ip:10.0.0.1", FORGOT_PER_NETWORK, 3_600_000]);
    h.limited.add("forgot:ip:10.0.0.1");
    expect(await ask()).toMatchObject({ status: 429, error: { code: "rate_limited" } });
    expect(await ask("nobody@example.com")).toMatchObject({ status: 429, error: { code: "rate_limited" } });
  });

  it.each([`forgot:${KNOWN}`, `forgot:again:${KNOWN}`, `forgot:day:${KNOWN}`])("one email address gets only so many links (%s), and the answer does not tell", async (key) => {
    h.limited.add(key);
    expect((await ask()).data).toEqual({ ok: true, mailed: true });
    await afterwards();
    expect(h.mails).toEqual([]);
    expect(rows("account_setup_tokens")).toEqual([]);
    expect(FORGOT_PER_ADDRESS).toBeLessThanOrEqual(5);
  });

  it("when the counter is away, no new link ends the one somebody holds", async () => {
    h.away.add(`forgot:day:${KNOWN}`);
    await ask();
    await afterwards();
    expect(rows("account_setup_tokens")).toEqual([]);
  });

  it("these emails use only a part of the day, so logins and certificates always have theirs", async () => {
    vi.stubEnv("RESEND_DAILY_LIMIT", "100");
    const now = new Date().toISOString();
    h.db.tables.email_sends = Array.from({ length: FORGOT_ALL_DAY }, (_, i) => ({ id: `e${i}`, recipient: "x@example.com", subject: RESET_SUBJECT, status: "sent", created_at: now, sent_at: now }));
    expect((await ask()).data).toEqual({ ok: true, mailed: false });
    expect((await ask("nobody@example.com")).data).toEqual({ ok: true, mailed: false });
  });

  it("no new link for an inbox that sends our emails back; admins see why", async () => {
    h.db.tables.email_sends = [{ id: "b", recipient: KNOWN, status: "sent", created_at: "2026-12-01T00:00:00Z", bounced_at: new Date().toISOString() }];
    await ask();
    await afterwards();
    expect(h.mails).toEqual([]);
    expect(rows("account_setup_tokens")).toEqual([]);
    expect(rows("email_sends").at(-1)).toMatchObject({ recipient: KNOWN, status: "failed", error_reason: expect.stringContaining("bounced") });
  });

  it("a provider that fails is listed as failed, and nobody outside hears of it", async () => {
    h.reply = { status: 422, body: { message: "Invalid", name: "validation_error" } };
    expect((await ask()).status).toBe(200);
    await afterwards();
    expect(rows("email_sends")[0]).toMatchObject({ status: "failed", error_reason: "Invalid" });
  });

  it.each(["", "asha", "a@b.co, c@d.co", 7])("says so when it is no full address: %s", async (x) => {
    expect((await ask(x)).status).toBe(400);
    expect(h.later).toEqual([]);
  });
});
