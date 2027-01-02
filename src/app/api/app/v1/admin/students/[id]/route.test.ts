import { beforeEach, describe, expect, it, vi } from "vitest";
import { resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, STUDENT_ID, appReq, params, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({
  detail: vi.fn(async (): Promise<unknown> => null),
  device: vi.fn(async (): Promise<unknown> => null),
  tasks: vi.fn(async (): Promise<unknown> => null),
  student: vi.fn(async (id: string): Promise<unknown> => (void id, null)),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/analytics/activity", async (orig) => ({ ...(await orig<typeof import("@/lib/analytics/activity")>()), loadStudentDetail: h.detail }));
vi.mock("@/lib/app-api/devices", async (orig) => ({ ...(await orig<typeof import("@/lib/app-api/devices")>()), studentDeviceState: h.device }));
vi.mock("@/lib/admin/submissions-review", async (orig) => ({ ...(await orig<typeof import("@/lib/admin/submissions-review")>()), loadStudentTasks: h.tasks }));
vi.mock("@/lib/app-api/admin", async (orig) => ({ ...(await orig<typeof import("@/lib/app-api/admin")>()), rosterStudent: h.student }));

import { GET } from "./route";

const row = {
  id: STUDENT_ID,
  name: "Asha Rao",
  email: "asha@example.com",
  roll: "R001",
  mobile: null,
  scope: "full",
  blocked: false,
  expiresAt: null,
  account: "active",
  presence: "offline",
  lastSeen: null,
  cohorts: [{ name: "Cohort A" }],
  min7: 0,
  activeDays30: 0,
  lecturesDone: 1,
  lecturesAvailable: 3,
  xp: 0,
  flags: [],
};

beforeEach(() => {
  resetGuard();
  h.detail.mockResolvedValue(null);
  h.device.mockResolvedValue(null);
  h.tasks.mockResolvedValue(null);
  h.student.mockImplementation(async (id) => (id === STUDENT_ID ? row : null));
});

describe("GET /admin/students/:id", () => {
  it("answers the roster row even when every optional read throws", async () => {
    h.detail.mockRejectedValue(new Error("activity table gone"));
    h.device.mockRejectedValue(new Error("devices table gone"));
    h.tasks.mockRejectedValue(new Error("tasks table gone"));
    const r = await read(await GET(appReq("/admin/students/x", { token: ADMIN_TOKEN }), params({ id: STUDENT_ID })));
    expect(r.status).toBe(200);
    expect(r.data.name).toBe("Asha Rao");
    expect(r.data.detail).toBeNull();
    expect(r.data.phone).toBeNull();
    expect(r.data.tasks).toBeUndefined();
  });

  it("answers 404 for a student not in the roster", async () => {
    const r = await read(await GET(appReq("/admin/students/x", { token: ADMIN_TOKEN }), params({ id: "44444444-4444-4444-8444-444444444444" })));
    expect(r.status).toBe(404);
  });
});
