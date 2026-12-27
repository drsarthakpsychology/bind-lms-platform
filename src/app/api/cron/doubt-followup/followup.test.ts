import { beforeEach, describe, expect, it, vi } from "vitest";

const { send } = vi.hoisted(() => ({ send: vi.fn<(...a: unknown[]) => Promise<{ ok: boolean; id?: string; error?: string; status?: number; code?: string }>>() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/notify/send", () => ({ sendNotifications: vi.fn() }));
vi.mock("@/lib/auth/roster", () => ({ sendResendEmail: send, logEmailSend: vi.fn(async () => {}), PREVIEW_GATE: "preview" }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));

import { runDoubtFollowups } from "./followup";
import { CLAIM_STALE_MS } from "./rules";

const NOW = Date.parse("2026-11-28T10:00:00Z");
const iso = (ms: number) => new Date(ms).toISOString();
const row = (id: string, extra: Record<string, unknown> = {}) => ({ reply_id: id, doubt_id: "d1", user_id: "u1", notification_id: `n-${id}`, notified_at: iso(NOW - 72 * 3600_000), email_claimed_at: null, emailed_at: null, email_status: null, ...extra });

beforeEach(() => {
  send.mockReset();
  send.mockImplementation(async () => {
    await new Promise((r) => setTimeout(r, 1));
    return { ok: true, id: "re_1" };
  });
  db = fakeDb({
    doubt_replies: [],
    doubt_followups: [row("r1"), row("r2")],
    notifications: [{ id: "n-r1", title: "Your doubt has an answer", body: "x" }, { id: "n-r2", title: "Your doubt has an answer", body: "y" }],
    profiles: [{ id: "u1", email: "a@x.co", name: "A", status: "active" }],
    doubts: [{ id: "d1", title: "Why?", status: "answered" }],
    email_sends: [],
  });
});

describe("doubt follow-up email", () => {
  it("two runs at once (cron + an admin page) send each email once", async () => {
    const [a, b] = await Promise.all([runDoubtFollowups({ now: NOW }), runDoubtFollowups({ now: NOW })]);
    expect(send).toHaveBeenCalledTimes(2);
    expect(a.emailed + b.emailed).toBe(2);
    expect(db.tables.doubt_followups.every((f) => f.email_status === "sent")).toBe(true);
    expect((send.mock.calls[0][5] as { idempotencyKey: string }).idempotencyKey).toMatch(/^doubt-followup\//);
  });

  it("a claim left by a dead run is taken over after 10 minutes; a fresh one is left", async () => {
    db.tables.doubt_followups = [row("r1", { email_claimed_at: iso(NOW - CLAIM_STALE_MS - 1000) }), row("r2", { email_claimed_at: iso(NOW - 60_000) })];
    const r = await runDoubtFollowups({ now: NOW });
    expect(r.emailed).toBe(1);
    expect(db.tables.doubt_followups[0].email_status).toBe("sent");
    expect(db.tables.doubt_followups[1].email_status).toBeNull();
  });

  it("a used-up allowance hands the claim back (not marked failed)", async () => {
    send.mockResolvedValue({ ok: false, status: 429, code: "daily_quota_exceeded", error: "quota" });
    const r = await runDoubtFollowups({ now: NOW });
    expect(r.emailed).toBe(0);
    expect(send).toHaveBeenCalledTimes(1);
    expect(db.tables.doubt_followups.map((f) => [f.email_status, f.email_claimed_at])).toEqual([[null, null], [null, null]]);
  });

  it("does not email someone whose every batch has ended", async () => {
    db.tables.cohorts = [{ id: "co", status: "ended", completed_at: iso(NOW - 86_400_000) }];
    db.tables.cohort_members = [{ user_id: "u1", cohort_id: "co" }];
    await runDoubtFollowups({ now: NOW });
    expect(send).not.toHaveBeenCalled();
    expect(db.tables.doubt_followups.every((f) => f.email_status === "skipped")).toBe(true);
  });

  it("the email about a private concern says only that there is a reply", async () => {
    db.tables.doubts = [{ id: "d1", title: "About my partner", status: "open", kind: "complaint" }];
    db.tables.notifications = [{ id: "n-r1", title: "New answer: About my partner", body: "He will move" }, { id: "n-r2", title: "New answer: About my partner", body: "He will move" }];
    await runDoubtFollowups({ now: NOW });
    expect(send).toHaveBeenCalledTimes(2);
    expect(send.mock.calls[0]![1]).toBe("The VIBHA team replied to your message");
    expect(JSON.stringify(send.mock.calls)).not.toMatch(/partner|He will move/);
  });

  it("does not email an address that bounced", async () => {
    db.tables.email_sends = [{ id: "e", recipient: "a@x.co", subject: "x", status: "sent", bounced_at: iso(NOW - 3600_000), created_at: iso(NOW - 3600_000) }];
    await runDoubtFollowups({ now: NOW });
    expect(send).not.toHaveBeenCalled();
    expect(db.tables.doubt_followups[0].email_status).toBe("skipped");
  });
});
