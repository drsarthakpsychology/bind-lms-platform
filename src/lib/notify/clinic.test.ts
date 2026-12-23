import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ push: vi.fn(), failInsert: false, throwInsert: false, inserted: [] as unknown[][] }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/push", () => ({ queuePush: h.push }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadRemovedIds: async () => new Set(["ended"]) }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: readonly string[]) => [...new Set(ids)] }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({
    from: () => ({
      insert: async (rows: unknown[]) => {
        if (h.throwInsert) throw new Error("db down");
        if (h.failInsert) return { error: { message: "db down" } };
        h.inserted.push(rows);
        return { error: null };
      },
    }),
  }),
}));

import { notifyClinic, notifyClinicResult } from "./clinic";

beforeEach(() => {
  h.push.mockReset();
  h.failInsert = false;
  h.throwInsert = false;
  h.inserted = [];
});

describe("notifyClinicResult", () => {
  it("nobody to tell is not a failure", async () => {
    expect(await notifyClinicResult({ userIds: [], title: "T", text: "x", sentBy: "admin" })).toEqual({ notified: 0, failed: 0 });
    expect(h.inserted).toHaveLength(0);
    expect(h.push).not.toHaveBeenCalled();
  });

  it("someone who has ended is told nothing", async () => {
    expect(await notifyClinicResult({ userIds: ["ended"], title: "T", text: "x", sentBy: "admin" })).toEqual({ notified: 0, failed: 0 });
    expect(await notifyClinicResult({ userIds: ["ended", "u1"], title: "T", text: "x", sentBy: "admin" })).toEqual({ notified: 1, failed: 0 });
    expect((h.inserted.flat() as { user_id: string }[]).map((r) => r.user_id)).toEqual(["u1"]);
  });

  it("a successful write reports every recipient and no failures", async () => {
    expect(await notifyClinicResult({ userIds: ["u1", "u2"], title: "T", text: "x", sentBy: "admin" })).toEqual({ notified: 2, failed: 0 });
    expect(h.inserted.flat()).toHaveLength(2);
    expect(h.push).toHaveBeenCalledTimes(1);
  });

  it("a write that fails is reported as failed, not zero notified", async () => {
    h.failInsert = true;
    expect(await notifyClinicResult({ userIds: ["u1", "u2"], title: "T", text: "x", sentBy: "admin" })).toEqual({ notified: 0, failed: 2 });
    expect(h.push).not.toHaveBeenCalled();
  });

  it("a throw is reported as failed", async () => {
    h.throwInsert = true;
    expect(await notifyClinicResult({ userIds: ["u1"], title: "T", text: "x", sentBy: "admin" })).toEqual({ notified: 0, failed: 1 });
  });
});

describe("notifyClinic backward compatibility", () => {
  it("still returns the notified count", async () => {
    expect(await notifyClinic({ userIds: ["u1", "u2"], title: "T", text: "x", sentBy: "admin" })).toBe(2);
    h.failInsert = true;
    expect(await notifyClinic({ userIds: ["u1"], title: "T", text: "x", sentBy: "admin" })).toBe(0);
  });
});
