import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: vi.fn(async () => 1), notifyClinicResult: vi.fn(async () => ({ sent: 1, failed: 0 })) }));

import { balanceOf, loadBundle } from "./data";
import { adminAddRange, adminPatchRange, adminRemoveRange } from "./engine/away-ranges";
import { ADMIN, COHORT, seedOpd, sid } from "./engine/server-testkit";
import { decideLeave } from "./admin";
import { askOpdLeave, getMyLeave } from "./student";

const NOW = Date.parse("2026-12-20T06:00:00Z");
const PUBLISHED = "2026-12-10T00:00:00Z";
const [A, B] = [sid(0), sid(1)];

function db(ranges: object[] = []) {
  const day = (id: string, u: string) => ({ id, cohort_id: COHORT, user_id: u, date: "2026-12-29", batch: "morning", state: "published", kind: "regular", pinned: false, origin: "admin", created_at: PUBLISHED });
  return seedOpd({
    students: 2,
    settings: { engine_mode: "off" },
    extra: {
      clinic_opd_rounds: [{ id: "r1", cohort_id: COHORT, status: "published", start_date: "2026-12-15", end_date: "2027-01-31", created_at: "2026-12-05T00:00:00Z", published_at: PUBLISHED }],
      clinic_opd_away_ranges: ranges as Record<string, unknown>[],
      clinic_leave_allowances: [A, B].map((u) => ({ user_id: u, cohort_id: COHORT, allowance: 3 })),
      clinic_sessions: [{ id: "s1", title: "OPD", kind: "opd_morning", date: "2026-12-29", start_time: "09:00:00", end_time: "12:00:00", cohort_ids: [COHORT], status: "scheduled", compulsory: false }],
      clinic_opd_assignments: [day("a1", A), day("b1", B)],
      staff_permissions: [],
    },
  });
}
const left = async (d: ReturnType<typeof db>, u: string) => balanceOf(await loadBundle(d, COHORT, undefined, { now: NOW }), u).left;
const own = async (d: ReturnType<typeof db>, u: string) => (await getMyLeave(d, u, COHORT, NOW)).balance.left;

describe("one price for an OPD day a student cannot come", () => {
  it("after publishing, OPD leave and days off cost the same one leave; the student and the admin read the same number", async () => {
    const d = db();
    const ask = await askOpdLeave(d, A, { cohortId: COHORT, from: "2026-12-29", to: "2026-12-29", reason: "Exam" }, NOW);
    await decideLeave(d, ask.id, { decision: "approve" } as never, ADMIN, NOW);
    const r = await adminAddRange(d, ADMIN, { cohortId: COHORT, userId: B, from: "2026-12-28", to: "2026-12-30" }, NOW);
    expect([await left(d, A), await left(d, B)]).toEqual([2, 2]);
    expect([await own(d, A), await own(d, B)]).toEqual([2, 2]);
    // Taken away: the leave comes back. Nothing is deleted.
    await adminRemoveRange(d, ADMIN, r.range.id, COHORT, NOW);
    expect(await left(d, B)).toBe(3);
    expect(d.tables.clinic_leave_requests).toHaveLength(2);
    // Undo: the same stretch, the same one leave.
    await adminPatchRange(d, ADMIN, r.range.id, { cohortId: COHORT, status: "approved" }, NOW);
    expect(await left(d, B)).toBe(2);
    expect(d.tables.clinic_leave_requests).toHaveLength(2);
  });

  it("days given before publishing cost nothing, also when approved later", async () => {
    const d = db([{ id: "w", cohort_id: COHORT, user_id: B, from_date: "2026-12-28", to_date: "2026-12-30", status: "pending", reason: null, created_by: B, decided_by: null, decided_at: null, created_at: "2026-12-06T00:00:00Z" }]);
    await adminPatchRange(d, ADMIN, "w", { cohortId: COHORT, status: "approved" }, NOW);
    expect([await left(d, B), await own(d, B)]).toEqual([3, 3]);
  });
});
