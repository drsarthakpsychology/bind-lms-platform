import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, appReq, noParams, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({
  roster: vi.fn(),
  hidden: vi.fn(async () => new Set<string>()),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
// admin.ts (which the students route imports realRoster/studentRow/filterStudents
// from) also imports these loaders, even though the students route never calls them.
vi.mock("@/lib/people/roster-data", () => ({ loadRoster: h.roster }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: h.hidden }));
vi.mock("@/lib/analytics/live", () => ({ loadLive: async () => [] }));
vi.mock("@/lib/analytics/activity", () => ({ loadActivity: async () => ({ rows: [] }), loadStudentDetail: async () => null }));
vi.mock("@/lib/admin/overview", () => ({ loadAdminOverview: async () => ({}) }));

import { GET } from "./route";

const rosterRow = (id: string, over: Record<string, unknown> = {}) => ({
  id,
  name: `Name ${id}`,
  email: `${id}@x.org`,
  roll: null,
  mobile: null,
  scope: "full",
  blocked: false,
  expiresAt: null,
  createdAt: null,
  account: "active",
  presence: "week",
  lastSeen: null,
  cohorts: [{ id: "c1", name: "Cohort 2" }],
  min7: 30,
  min30: 90,
  activeDays30: 4,
  lecturesDone: 1,
  lecturesStarted: 2,
  lecturesAvailable: 6,
  watchMin: 40,
  xp: 10,
  detailsDone: true,
  flags: [],
  ...over,
});

beforeEach(() => {
  resetGuard();
  h.roster.mockResolvedValue({
    rows: [rosterRow("s1", { flags: ["behind"] }), rosterRow("robot")],
    cohorts: [{ id: "c1", name: "Cohort 2", status: "active" }],
    publishedLectures: 6,
  });
  h.hidden.mockResolvedValue(new Set<string>(["robot"]));
});

describe("GET /admin/students", () => {
  it("answers the roster rows and cohorts, leaving test accounts out", async () => {
    const r = await read(await GET(appReq("/admin/students", { token: ADMIN_TOKEN }), noParams));
    expect(r.status).toBe(200);
    expect(r.data.items.map((x: { id: string }) => x.id)).toEqual(["s1"]);
    expect(r.data.total).toBe(1);
    expect(r.data.cohorts).toEqual([{ id: "c1", name: "Cohort 2" }]);
    expect(r.data.items[0]).toMatchObject({ id: "s1", name: "Name s1", status: "active" });
  });

  it("answers the roster rows even when the hidden-ids read throws", async () => {
    h.hidden.mockRejectedValue(new Error("profiles read failed"));
    const r = await read(await GET(appReq("/admin/students", { token: ADMIN_TOKEN }), noParams));
    expect(r.status).toBe(200);
    expect(r.data.items.map((x: { id: string }) => x.id)).toEqual(["s1", "robot"]);
    expect(r.data.total).toBe(2);
  });
});
