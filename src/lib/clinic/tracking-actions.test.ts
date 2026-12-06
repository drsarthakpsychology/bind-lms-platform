import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  profile: null as null | { id: string; role: string },
  setTracking: vi.fn(async () => ({ v: 1 })),
  bulkMark: vi.fn(async () => ({ changed: 1 })),
  markAllOnTime: vi.fn(async () => ({ changed: 2 })),
  sessionAttendanceList: vi.fn(async () => ({ v: 1, sessions: [] })),
  attendanceCsvFor: vi.fn(async () => ({ filename: "a.csv", csv: "" })),
  checkOutAll: vi.fn(async () => ({ changed: 1 })),
  giveFullAttendance: vi.fn(async () => ({ changed: 1 })),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/guards", () => ({
  requireAdmin: async () => (h.profile && ["admin", "view_admin"].includes(h.profile.role) ? h.profile : null),
  requireSuperAdminSandbox: async () => (h.profile?.role === "admin" ? h.profile : null),
}));
vi.mock("@/lib/rate-limit", () => ({ rateLimitWrite: async () => true }));
vi.mock("./db", () => ({ clinicDb: () => ({}) }));
vi.mock("./tracking-admin", () => h);

import { clinicAttendanceCsv, clinicBulkMark, clinicCheckOutAll, clinicGiveFullAttendance, clinicMarkAllOnTime, clinicSessionAttendanceList, clinicSetTracking } from "./tracking-actions";

const S = "5e5e5e5e-0000-4000-8000-000000000001";
const U = "11111111-1111-4111-8111-111111111111";

beforeEach(() => {
  h.profile = null;
  vi.clearAllMocks();
});

describe("tracking server actions", () => {
  it("students cannot call admin actions; View Admin reads only; the owner writes", async () => {
    for (const role of ["student", "view_admin"]) {
      h.profile = { id: "x", role };
      expect(await clinicSetTracking(S, { action: "start" })).toMatchObject({ ok: false, code: "forbidden" });
      expect(await clinicBulkMark(S, { userIds: [U], action: "in" })).toMatchObject({ ok: false, code: "forbidden" });
      expect(await clinicMarkAllOnTime(S, { scope: "expected" })).toMatchObject({ ok: false, code: "forbidden" });
      expect(await clinicCheckOutAll(S, {})).toMatchObject({ ok: false, code: "forbidden" });
      expect(await clinicGiveFullAttendance(S, { scope: "expected" })).toMatchObject({ ok: false, code: "forbidden" });
    }
    expect(h.checkOutAll).not.toHaveBeenCalled();
    expect(h.giveFullAttendance).not.toHaveBeenCalled();
    h.profile = { id: "x", role: "student" };
    expect(await clinicSessionAttendanceList()).toMatchObject({ ok: false, code: "forbidden" });
    expect(await clinicAttendanceCsv(S)).toMatchObject({ ok: false, code: "forbidden" });
    expect(h.setTracking).not.toHaveBeenCalled();
    expect(h.bulkMark).not.toHaveBeenCalled();
    h.profile = { id: "v", role: "view_admin" };
    expect(await clinicSessionAttendanceList(null, { q: "case" })).toMatchObject({ ok: true });
    h.profile = { id: "a", role: "admin" };
    expect(await clinicSetTracking(S, { action: "start" })).toMatchObject({ ok: true });
    expect(h.setTracking).toHaveBeenCalledWith({}, S, { action: "start" }, "a", expect.any(Number));
  });

  it("checks the body", async () => {
    h.profile = { id: "a", role: "admin" };
    expect(await clinicSetTracking(S, { action: "go" })).toMatchObject({ ok: false, code: "bad_request", fields: ["action"] });
    expect(await clinicBulkMark(S, { userIds: [], action: "in" })).toMatchObject({ ok: false, code: "bad_request" });
    expect(await clinicBulkMark("nope", { userIds: [U], action: "in" })).toMatchObject({ ok: false, code: "not_found" });
  });
});
