import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ send: vi.fn(), push: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/push", () => ({ queuePush: h.push }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/auth/roster", async (orig) => ({ ...(await orig<typeof import("@/lib/auth/roster")>()), sendResendEmail: h.send }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));

import { sendNotifications } from "./send";
import { sendAllWaiting } from "@/lib/email/waiting";

const ids = ["u0", "u1", "u2", "u3"];
const BATCH = "11111111-1111-4111-8111-111111111111";
const msg = { userIds: ids, title: "Tomorrow", html: "<p>Read Mood first.</p>", sentBy: null, alsoEmail: true, batchId: BATCH };
const mail = (s?: string) => db.tables.email_sends.filter((r) => !s || r.status === s);
const to = () => h.send.mock.calls.map((c) => c[0] as string).sort();

beforeEach(() => {
  vi.stubEnv("RESEND_API_KEY", "k");
  vi.stubEnv("RESEND_DAILY_LIMIT", "100");
  vi.stubEnv("VERCEL_ENV", "production");
  h.push.mockReset();
  h.send.mockReset().mockResolvedValue({ ok: true, id: "p" });
  db = fakeDb({ profiles: ids.map((id, i) => ({ id, name: `S${i}`, email: `s${i}@x.co`, status: "active", role: "student", is_test: false })), notifications: [], email_sends: [], certificate_email_queue: [], credential_invites: [], cohorts: [] });
});

describe("a message with an email copy that stopped part way", () => {
  it("carries on with those left, and nobody gets it twice", async () => {
    // The server dies while the second email is being sent.
    h.send.mockResolvedValueOnce({ ok: true, id: "p" }).mockRejectedValueOnce(new Error("stopped"));
    await expect(sendNotifications(msg)).rejects.toThrow("stopped");
    expect(mail()).toHaveLength(4); // every copy was saved first
    const key = (h.send.mock.calls[1]![5] as { idempotencyKey: string }).idempotencyKey;
    // Ten minutes later the clock takes it over.
    for (const r of db.tables.email_sends) if (r.status === "sending") r.claimed_at = new Date(Date.now() - 11 * 60_000).toISOString();
    h.send.mockClear();
    expect(await sendNotifications(msg)).toMatchObject({ error: null, created: 0, alreadySent: true, emailed: 3, emailFailed: 0 });
    expect(to()).toEqual(["s1@x.co", "s2@x.co", "s3@x.co"]);
    // The one it stopped on goes under the same key, so the provider never delivers a second.
    expect(h.send.mock.calls.some((c) => (c[5] as { idempotencyKey: string }).idempotencyKey === key)).toBe(true);
    expect(db.tables.notifications).toHaveLength(4);
    expect(h.push).toHaveBeenCalledTimes(1);
    h.send.mockClear();
    await sendNotifications(msg);
    await sendAllWaiting(db as never, null);
    expect(h.send).not.toHaveBeenCalled();
    expect(mail("sent")).toHaveLength(4);
  });

  it("stopped before any copy was saved: all of them go", async () => {
    await sendNotifications({ ...msg, alsoEmail: false });
    expect(await sendNotifications(msg)).toMatchObject({ created: 0, emailed: 4 });
  });

  it("two runs at once send each copy once", async () => {
    await sendNotifications({ ...msg, alsoEmail: false });
    await Promise.all([sendNotifications(msg), sendNotifications(msg)]);
    expect(to()).toEqual(["s0@x.co", "s1@x.co", "s2@x.co", "s3@x.co"]);
  });

  it("a copy sent by the older version, or a notice from days ago, is never emailed again", async () => {
    await sendNotifications({ ...msg, alsoEmail: false });
    db.tables.email_sends.push({ id: "old", recipient: "s0@x.co", subject: "Tomorrow", template_id: "notification", status: "sent", created_at: new Date().toISOString() });
    db.tables.notifications.find((n) => n.user_id === "u1")!.created_at = new Date(Date.now() - 3 * 86_400_000).toISOString();
    await sendNotifications(msg);
    expect(to()).toEqual(["s2@x.co", "s3@x.co"]);
  });
});

describe("what the sender is told", () => {
  it("bounced addresses are skipped and counted apart; an unreachable provider leaves the email waiting", async () => {
    db.tables.email_sends.push({ id: "b", recipient: "s0@x.co", subject: "x", status: "sent", bounced_at: new Date().toISOString(), created_at: "2026-01-01T00:00:00Z" });
    h.send.mockResolvedValueOnce({ ok: false, error: "Timed out: the email provider did not answer within 15 seconds." }).mockResolvedValueOnce({ ok: false, error: "Mailbox does not exist" });
    expect(await sendNotifications(msg)).toMatchObject({ emailed: 1, emailFailed: 2, emailBounced: 1, emailQueued: 1 });
    expect(to()).toEqual(["s1@x.co", "s2@x.co", "s3@x.co"]);
    expect(mail("pending").map((r) => r.recipient)).toEqual(["s1@x.co"]);
  });
  it("no email key: every copy is a failure", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    expect(await sendNotifications(msg)).toMatchObject({ created: 4, emailed: 0, emailFailed: 4 });
  });
});
