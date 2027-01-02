import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ me: null as unknown, decide: vi.fn(), undo: vi.fn(), limit: true }));
vi.mock("@/lib/auth/guards", async (orig) => ({ ...(await orig<object>()), requireAdmin: async () => h.me }));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => h.limit }));
vi.mock("@/lib/clinic/db", () => ({ clinicDb: () => ({}) }));
vi.mock("@/lib/today/decide", async (orig) => ({ ...(await orig<object>()), decideToday: h.decide, undoToday: h.undo }));

import { ApiFail } from "@/lib/app-api/respond";
import { decideTodayAction, undoTodayAction } from "./today-actions";

const ID = "11111111-0000-4000-8000-000000000001";
const LEAVE = { door: "request", source: "leave", id: ID, decision: "approve" };

beforeEach(() => {
  vi.clearAllMocks();
  h.me = { id: "k", role: "admin" };
  h.limit = true;
});

describe("the yes and the Undo of Today", () => {
  it("somebody who is not an admin changes nothing", async () => {
    h.me = null;
    expect((await decideTodayAction(LEAVE)).ok).toBe(false);
    expect((await undoTodayAction(ID)).ok).toBe(false);
    expect(h.decide).not.toHaveBeenCalled();
    expect(h.undo).not.toHaveBeenCalled();
  });
  it("passes only what the app's own door takes", async () => {
    h.decide.mockResolvedValue({ key: "x", message: "Approved.", undo: null, newDays: [], stillOwed: [] });
    expect(await decideTodayAction({ ...LEAVE, role: "admin" })).toMatchObject({ ok: false });
    expect(await decideTodayAction({ door: "nothing" })).toMatchObject({ ok: false });
    expect(h.decide).not.toHaveBeenCalled();
    expect(await decideTodayAction(LEAVE)).toEqual({ ok: true, data: { message: "Approved.", undo: null, stillOwed: [] } });
  });
  it("a no from the door is said in its own words", async () => {
    h.decide.mockRejectedValue(new ApiFail("conflict", "This was answered already."));
    expect(await decideTodayAction(LEAVE)).toEqual({ ok: false, error: "This was answered already." });
  });
});
