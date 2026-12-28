import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("./audience", () => ({ audienceOf: async () => ({ ids: ["u1", "u2"], label: "Cohort 2" }) }));
vi.mock("./send", () => ({ sendNotifications: vi.fn() }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({}) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { NotifyInput, NotifyReport } from "./send";
import { cancelScheduled, listScheduled, nextNine, schedule, sendDue } from "./scheduled";

const NOW = Date.parse("2026-12-26T18:00:00Z"); // 11:30 pm in India
const input = { target: { to: "cohort" as const, toId: "c" }, label: "Cohort 2", title: "Tomorrow", body: "Read Mood first.", alsoEmail: false, askRead: true, by: "admin" };
const world = () => makeTestDb({ message_schedule: [] });
const ok = (i: NotifyInput): NotifyReport => ({ error: null, created: i.userIds.length, emailed: 0, emailFailed: 0, batchId: i.batchId ?? null });

describe("a message for tomorrow at 9", () => {
  it("goes once, at 9 in India, also when two clocks call at the same moment", async () => {
    const db = world();
    const kept = await schedule(input, NOW, db);
    expect(kept.at).toBe("2026-12-27T03:30:00.000Z");
    const nine = Date.parse(kept.at);
    const notify = vi.fn(async (i: NotifyInput) => ok(i));
    expect(await sendDue(nine - 1000, { db, notify })).toMatchObject({ due: 0 });
    await Promise.all([sendDue(nine, { db, notify }), sendDue(nine, { db, notify })]);
    await sendDue(nine + 300_000, { db, notify });
    expect(notify).toHaveBeenCalledTimes(1);
    expect(notify.mock.calls[0]![0]).toMatchObject({ userIds: ["u1", "u2"], title: "Tomorrow", askRead: true, batchId: kept.id });
    expect((await listScheduled(db)).items).toEqual([]);
  });

  it("a failed send is tried again with the same key; taken back it never goes; hours late it is not sent", async () => {
    const db = world();
    const { id, at } = await schedule(input, NOW, db);
    const nine = Date.parse(at);
    const notify = vi.fn(async (i: NotifyInput) => ok(i)).mockResolvedValueOnce({ error: "database", created: 0, emailed: 0, emailFailed: 0, batchId: null });
    expect((await sendDue(nine, { db, notify })).errors).toHaveLength(1);
    await sendDue(nine + 300_000, { db, notify });
    expect(notify.mock.calls.map((c) => c[0].batchId)).toEqual([id, id]);

    const back = await schedule(input, NOW, db);
    await cancelScheduled(back.id, NOW, db);
    await expect(cancelScheduled(back.id, NOW, db)).rejects.toMatchObject({ code: "conflict" });
    await schedule(input, NOW, db);
    await sendDue(nine + 13 * 3_600_000, { db, notify });
    expect(notify).toHaveBeenCalledTimes(2);
    expect((await listScheduled(db)).items).toMatchObject([{ error: expect.stringMatching(/too late/) }]);
    expect(nextNine(Date.parse("2026-12-26T19:00:00Z"))).toBe("2026-12-28T03:30:00.000Z");
  });

  it("emails that did not go out stay in the list with the reason, and it is not sent again", async () => {
    const db = world();
    const { id, at } = await schedule({ ...input, alsoEmail: true }, NOW, db);
    const nine = Date.parse(at);
    const notify = vi.fn(async (i: NotifyInput) => ({ ...ok(i), emailFailed: 3, emailBounced: 1 }));
    await sendDue(nine, { db, notify });
    await sendDue(nine + 300_000, { db, notify });
    expect(notify).toHaveBeenCalledTimes(1);
    expect((await listScheduled(db)).items).toMatchObject([{ id, error: expect.stringMatching(/^2 emails did not go out/) }]);
    await cancelScheduled(id, NOW, db);
    // Only an address already known to bounce: nothing new to say.
    await schedule({ ...input, alsoEmail: true }, NOW, db);
    await sendDue(nine, { db, notify: async (i) => ({ ...ok(i), emailFailed: 1, emailBounced: 1 }) });
    expect((await listScheduled(db)).items).toEqual([]);
  });
});
