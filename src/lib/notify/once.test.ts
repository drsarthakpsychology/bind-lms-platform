import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/push", () => ({ queuePush: h.push }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids }));
vi.mock("@/lib/auth/roster", () => ({ sendResendEmail: vi.fn(), logEmailSend: vi.fn() }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));

import { batchIdFor, sendNotifications } from "./send";
import { inChunks } from "@/lib/leagues/jobs";

vi.mock("@/lib/standing/board", () => ({ loadStanding: vi.fn(), loadStandingFresh: vi.fn() }));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: vi.fn(), ensureBadgeCatalog: vi.fn() }));
vi.mock("@/lib/achievements/merit", () => ({ issueMeritCertificate: vi.fn(), meritAchievement: vi.fn() }));

beforeEach(() => {
  db = fakeDb({ profiles: [{ id: "u1", email: "a@x.co", status: "active" }, { id: "u2", email: "b@x.co", status: "active" }], notifications: [] });
  h.push.mockClear();
});

describe("once-per-day notices (standing update re-run)", () => {
  it("the same key always gives the same batch id, a different day a different one", () => {
    expect(batchIdFor("standing:2026-11-28")).toBe(batchIdFor("standing:2026-11-28"));
    expect(batchIdFor("standing:2026-11-28")).not.toBe(batchIdFor("standing:2026-11-29"));
    expect(batchIdFor("x")).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it("a second run with the same batch sends no second notice and no second push", async () => {
    const batchId = batchIdFor("standing:2026-11-28");
    const msg = { userIds: ["u1"], title: "Your league", html: "<p>Up 2 places</p>", sentBy: null, batchId };
    const first = await sendNotifications(msg);
    const again = await sendNotifications(msg);
    expect(first.created).toBe(1);
    expect(again).toMatchObject({ error: null, created: 0, alreadySent: true });
    expect(db.tables.notifications).toHaveLength(1);
    expect(h.push).toHaveBeenCalledTimes(1);
    // Someone new in the same batch still gets theirs.
    expect((await sendNotifications({ ...msg, userIds: ["u1", "u2"] })).created).toBe(1);
  });

  it("without a batch id every send is new (admin messages unchanged)", async () => {
    const msg = { userIds: ["u1"], title: "Hi", html: "<p>x</p>", sentBy: null };
    await sendNotifications(msg);
    await sendNotifications(msg);
    expect(db.tables.notifications).toHaveLength(2);
  });
});

describe("inChunks", () => {
  it("returns every failure instead of hiding it, and still runs the rest", async () => {
    const done: number[] = [];
    const errors = await inChunks([1, 2, 3, 4], 2, async (n) => {
      if (n % 2 === 0) throw new Error(`bad ${n}`);
      done.push(n);
    });
    expect(done).toEqual([1, 3]);
    expect(errors).toEqual(["bad 2", "bad 4"]);
  });
});
