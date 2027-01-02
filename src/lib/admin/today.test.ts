import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ load: vi.fn(), calls: vi.fn() }));
vi.mock("@/lib/today/load", () => ({ loadToday: h.load }));
vi.mock("@/lib/notify/hold", () => ({ sendDueHeldSoon: vi.fn() }));
vi.mock("@/lib/clinic/db", () => ({ clinicDb: () => ({}) }));
vi.mock("@/lib/calls/store", () => ({ adminCalls: h.calls }));
vi.mock("@/lib/doubts/data", () => ({ unansweredDoubtCount: async () => 2 }));
vi.mock("@/lib/crm/people", () => ({ loadPipeline: async () => { throw new Error("no"); } }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({ from: () => ({ select: () => ({ is: () => ({ is: async () => ({ count: 0, error: null }) }) }) }) }) }));

import { sampleToday } from "@/app/blocks-fixture/today-sample";
import { ApiFail } from "@/lib/app-api/respond";
import { loadAdminToday } from "./today";

const NOW = Date.parse("2026-12-23T06:30:00Z");
const me = { id: "k", role: "admin" } as never;

beforeEach(() => {
  vi.clearAllMocks();
  h.calls.mockResolvedValue({ today: "2026-12-23", upcoming: [{ startsAt: "2026-12-23T06:45:00Z" }, { startsAt: "2026-12-23T10:00:00Z" }, { startsAt: "2026-12-24T10:00:00Z" }], toMark: [] });
});

describe("the website's Today", () => {
  it("is the phone app's own queue, with calls of later today, doubts and enquiries beside it", async () => {
    const data = sampleToday();
    h.load.mockResolvedValue(data);
    const r = await loadAdminToday(me, NOW);
    expect(h.load).toHaveBeenCalledWith(me, null, NOW, expect.anything());
    expect(r.data).toBe(data);
    // The call in fifteen minutes is in the queue already. Enquiries failed: said, not zero.
    expect(r.also.map((x) => [x.key, x.count])).toEqual([["calls", 1], ["newEnquiries", null], ["enquiries", null], ["doubts", 2]]);
  });

  it("an old link to an ended batch shows everything; a real failure is not an empty list", async () => {
    h.load.mockRejectedValueOnce(new ApiFail("not_found")).mockResolvedValueOnce(sampleToday());
    expect((await loadAdminToday(me, NOW, "gone")).data).not.toBeNull();
    h.load.mockRejectedValue(new Error("down"));
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await loadAdminToday(me, NOW)).data).toBeNull();
  });
});
