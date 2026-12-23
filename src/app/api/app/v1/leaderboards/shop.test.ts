import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { appReq, noParams, read } from "@/lib/app-api/test-kit";

/** The points shop is gone: installed apps get an empty, closed shop, and still their streak and XP. */
const h = vi.hoisted(() => ({ bal: vi.fn(), learn: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/leagues/xp", () => ({ xpBalance: h.bal }));
vi.mock("@/app/(dashboard)/study/actions", () => ({ loadLearnState: h.learn }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { buyItem, wearLook } from "@/app/(dashboard)/leaderboard/actions";
import { GET as shop } from "./shop/route";

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  h.bal.mockResolvedValue({ ready: true, balance: 420, ledger: [] });
  h.learn.mockResolvedValue({ streak: { count: 3, best: 5, lastDay: null, freezes: 0 } });
});

describe("GET /leaderboards/shop", () => {
  it("has nothing to buy, and keeps the numbers the app shows", async () => {
    const r = await read(await shop(appReq("/leaderboards/shop"), noParams));
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ v: 1, ready: false, balance: 420, streak: { count: 3 }, items: [], looks: [] });
  });
  it("needs a sign in, and nothing can be bought or worn any more", async () => {
    expect((await read(await shop(appReq("/leaderboards/shop", { token: null }), noParams))).error?.code).toBe("unauthenticated");
    expect([await buyItem(), await wearLook()]).toEqual([{ error: "The points shop has closed." }, { error: "The points shop has closed." }]);
    expect(G.db.tables.xp_ledger ?? []).toEqual([]);
  });
});
