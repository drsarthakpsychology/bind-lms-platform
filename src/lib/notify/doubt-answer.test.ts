import { beforeEach, describe, expect, it, vi } from "vitest";

/** One answer of the team is one notice and one phone notice, whoever looks again later. */
const h = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/push", () => ({ queuePush: h.push }));
vi.mock("@/lib/app-api/admin-push", () => ({ queueAdminPush: vi.fn() }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/auth/roster", () => ({ sendResendEmail: vi.fn(), logEmailSend: vi.fn(), PREVIEW_GATE: "preview" }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));

import { runDoubtFollowups } from "@/app/api/cron/doubt-followup/followup";
import { notifyAskerOfReply } from "./doubts";

const NOW = Date.parse("2027-01-02T10:00:00Z");
const reply = (id: string, min: number) => ({ id, doubt_id: "d1", user_id: "boss", hidden: false, body: "Yes", created_at: new Date(NOW - min * 60_000).toISOString() });
const answer = (id: string) => notifyAskerOfReply({ doubtId: "d1", replierId: "boss", body: "Yes", teamReplyId: id });

beforeEach(() => {
  h.push.mockReset();
  db = fakeDb({
    doubts: [{ id: "d1", user_id: "asha", title: "About my seat", kind: "complaint", status: "open" }],
    doubt_replies: [reply("r1", 5)],
    doubt_followups: [],
    notifications: [],
    profiles: [{ id: "asha", role: "student", status: "active", email: "a@x.in" }, { id: "boss", role: "admin", status: "active", email: "b@x.in" }],
  });
});

describe("the team answers", () => {
  it("tells the student once, also when the follow-up looks again", async () => {
    await answer("r1");
    await answer("r1");
    await runDoubtFollowups({ now: NOW });
    expect(db.tables.notifications).toHaveLength(1);
    expect(h.push).toHaveBeenCalledTimes(1);
    expect(h.push.mock.calls[0]![0][0]).toMatchObject({ link: "/doubts/d1" });
    expect(h.push.mock.calls[0]![1]).toBe("doubtReplies");
    expect(db.tables.doubt_followups[0]).toMatchObject({ reply_id: "r1", notification_id: db.tables.notifications[0]!.id });
  });

  it("an answer nobody was told about is caught up once, under the same switch", async () => {
    await runDoubtFollowups({ now: NOW });
    await runDoubtFollowups({ now: NOW });
    expect(db.tables.notifications).toHaveLength(1);
    expect(h.push.mock.calls.map((c) => c[1])).toEqual(["doubtReplies"]);
  });

  it("a second answer rings too, but only the first unopened one may become an email", async () => {
    await answer("r1");
    db.tables.doubt_replies.push(reply("r2", 1));
    await answer("r2");
    expect(db.tables.notifications).toHaveLength(2);
    expect(db.tables.doubt_followups.map((f) => f.email_status ?? null)).toEqual([null, "merged"]);
  });
});
