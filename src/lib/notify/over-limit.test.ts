import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ send: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/push", () => ({ queuePush: vi.fn() }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/auth/roster", async (orig) => ({ ...(await orig<typeof import("@/lib/auth/roster")>()), sendResendEmail: h.send }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));

import { sendNotifications } from "./send";
import { sendAllWaiting, waitingSummary } from "@/lib/email/waiting";

const people = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `u${i}`, name: `S${i}`, email: `s${i}@x.co`, status: "active", role: "student", is_test: false, block_reason: null }));
const mail = (s?: string) => db.tables.email_sends.filter((r) => !s || r.status === s);
const send = (n: number) => sendNotifications({ userIds: people(n).map((p) => p.id), title: "Your OPD schedule is ready", html: "<p>See your days.</p>", sentBy: null, alsoEmail: true });

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "k");
  vi.stubEnv("RESEND_DAILY_LIMIT", "2");
  vi.stubEnv("VERCEL_ENV", "production");
  h.send.mockReset().mockResolvedValue({ ok: true, id: "p" });
  db = fakeDb({ profiles: people(4), notifications: [], email_sends: [], certificate_email_queue: [], credential_invites: [], cohorts: [] });
});

describe("emails past the daily limit", () => {
  it("are saved as waiting, never only counted as failed (22 Dec: 4 schedule emails lost)", async () => {
    const r = await send(4);
    expect(r).toMatchObject({ created: 4, emailed: 2, emailQueued: 2, emailFailed: 0 });
    expect(mail("sent")).toHaveLength(2);
    expect(mail("pending").map((m) => m.recipient).sort()).toEqual(["s2@x.co", "s3@x.co"]);
    expect(await waitingSummary(db as never)).toMatchObject({ limit: 2, left: 0, waiting: 2, kinds: [{ label: "Schedule and day changes", count: 2 }] });
  });

  it("the provider saying the day is used up queues that one and the rest", async () => {
    vi.stubEnv("RESEND_DAILY_LIMIT", "100");
    h.send.mockResolvedValueOnce({ ok: true, id: "p" }).mockResolvedValue({ ok: false, status: 429, code: "daily_quota_exceeded", error: "You have reached your daily email sending quota." });
    expect(await send(4)).toMatchObject({ emailed: 1, emailQueued: 3, emailFailed: 0 });
    expect(h.send).toHaveBeenCalledTimes(2);
  });

  it("Send waiting emails sends each once, and a second press sends nothing", async () => {
    await send(4);
    vi.stubEnv("RESEND_DAILY_LIMIT", "100");
    h.send.mockClear();
    expect(await sendAllWaiting(db as never, null)).toMatchObject({ error: null, sent: 2, left: 0 });
    expect(h.send).toHaveBeenCalledTimes(2);
    expect(await sendAllWaiting(db as never, null)).toMatchObject({ sent: 0, left: 0 });
    expect(h.send).toHaveBeenCalledTimes(2);
  });

  it("two presses at once never send one twice", async () => {
    await send(4);
    vi.stubEnv("RESEND_DAILY_LIMIT", "100");
    h.send.mockClear();
    await Promise.all([sendAllWaiting(db as never, null), sendAllWaiting(db as never, null)]);
    expect(h.send).toHaveBeenCalledTimes(2);
  });

  it("skips an address that bounced and lists the person", async () => {
    await send(4);
    db.tables.email_sends.push({ id: "b", recipient: "s3@x.co", status: "sent", subject: "x", bounced_at: new Date().toISOString(), complained_at: null, created_at: "2026-01-01T00:00:00Z", sent_at: "2026-01-01T00:00:00Z" });
    vi.stubEnv("RESEND_DAILY_LIMIT", "100");
    h.send.mockClear();
    expect(await sendAllWaiting(db as never, null)).toMatchObject({ sent: 1, failed: 1 });
    expect((await waitingSummary(db as never)).bounced).toMatchObject([{ userId: "u3", email: "s3@x.co", why: "bounced" }]);
  });
});
