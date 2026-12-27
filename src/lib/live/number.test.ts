import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const w = vi.hoisted(() => ({ rows: [] as { id: string }[], asked: 0 }));
vi.mock("@/lib/ops/closed", () => ({ closedNow: async () => null, isStaff: (r: string) => r === "admin" }));
vi.mock("@/lib/supabase/server", () => {
  const q = { select: () => q, eq: () => q, gt: async () => (w.asked++, { data: w.rows, error: null }) };
  return { createAdminClient: () => ({ rpc: async () => ({ data: "12-2", error: null }), from: () => q }) };
});
import { liveNumber } from "./number";

describe("the number that says something changed", () => {
  beforeEach(() => void Object.assign(w, { rows: [], asked: 0 }));
  it("moves for the admin when the 5 minutes of a Leave are over; a student's number never knows of it", async () => {
    w.rows = [{ id: "a" }];
    const open = (await liveNumber({ id: "k", role: "admin" })).n;
    w.rows = [];
    expect((await liveNumber({ id: "k", role: "admin" })).n).not.toBe(open);
    w.asked = 0;
    expect((await liveNumber({ id: "s", role: "student" })).n).toBe("12-2");
    expect(w.asked).toBe(0);
  });
});
