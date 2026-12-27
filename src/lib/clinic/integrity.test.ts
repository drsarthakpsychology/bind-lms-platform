import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
const h = vi.hoisted(() => ({ notices: [] as { userIds: readonly string[]; title: string }[] }));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null }));
vi.mock("@/lib/notify/clinic", () => ({
  notifyClinic: async (n: { userIds: readonly string[]; title: string }) => (h.notices.push(n), n.userIds.length),
  notifyClinicResult: async (n: { userIds: readonly string[]; title: string }) => (h.notices.push(n), { notified: n.userIds.length, failed: 0 }),
}));

import { ApiFail } from "@/lib/app-api/respond";
import { decideLeave, publishPlan, setAllowances } from "./admin";
import { qrText, tokenFor, windowOf } from "./qr";
import { leaveRequestId, requestLeave, scan } from "./student";
import type { Db } from "./data";

const C = "c0c0c0c0-0000-4000-8000-000000000001";
const U = "11111111-1111-4111-8111-111111111111";
const V = "22222222-2222-4222-8222-222222222222";
const S1 = "5e5e5e5e-0000-4000-8000-000000000001";
const S2 = "5e5e5e5e-0000-4000-8000-000000000002";
const NOW = Date.parse("2026-11-16T09:30:00+05:30");
const TODAY = "2026-11-16";

let t: TestDb;
const db = () => t as unknown as Db;
const session = (id: string, date: string) => ({ id, cohort_ids: [C], slot_id: null, date, start_time: "08:00:00", end_time: "10:00:00", kind: "class", title: `Class ${id.slice(-1)}`, place: null, online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null });
const leave = (id: string, status: string, sessionIds = [S2]) => ({ id, user_id: U, cohort_id: C, kind: "leave", session_ids: sessionIds, leave_at: null, reason: "ill", status, over_limit: false, assignment_id: null, decided_by: null, decided_at: null, decision_note: null, created_at: "2026-11-15T00:00:00Z" });

beforeEach(() => {
  h.notices = [];
  t = makeTestDb(
    {
      cohorts: [{ id: C, name: "Cohort 2", created_at: "2026-11-01T00:00:00Z" }],
      cohort_members: [{ cohort_id: C, user_id: U, added_at: "2026-11-01T00:00:00Z" }, { cohort_id: C, user_id: V, added_at: "2026-11-01T00:00:00Z" }],
      profiles: [{ id: U, name: "Asha", roll_number: "R1", role: "student", email: "asha@x.org", is_test: false }, { id: V, name: "Ravi", roll_number: "R2", role: "student", email: "ravi@x.org", is_test: false }],
      clinic_sessions: [session(S1, TODAY), session(S2, "2026-11-17")],
      clinic_session_secrets: [{ session_id: S1, secret: "a".repeat(43) }],
      clinic_attendance: [],
      clinic_leave_requests: [],
      clinic_leave_allowances: [],
      clinic_leave_allowance_log: [],
      clinic_opd_assignments: [],
      clinic_case_logs: [],
    },
    [],
    { clinic_leave_allowances: [["user_id", "cohort_id"]], clinic_leave_requests: [["id"]] },
  );
});

describe("leave requests sent twice at once (integrity-9)", () => {
  it("two identical requests at once store one, both answer it", async () => {
    const body = { sessionIds: [S2], reason: "Family function" };
    const [a, b] = await Promise.all([requestLeave(db(), U, body, NOW), requestLeave(db(), U, body, NOW)]);
    expect(t.tables.clinic_leave_requests).toHaveLength(1);
    expect(a.id).toBe(b.id);
    expect(a.id).toBe(leaveRequestId(U, "leave", [S2]));
  });
  it("asking again after cancelling is a new request", async () => {
    t.tables.clinic_leave_requests.push({ ...leave(leaveRequestId(U, "leave", [S2]), "cancelled") });
    const r = await requestLeave(db(), U, { sessionIds: [S2], reason: "Again" }, NOW);
    expect(t.tables.clinic_leave_requests).toHaveLength(2);
    expect(r.status).toBe("pending");
  });
  it("the same form sent again after it was cancelled is not a new request", async () => {
    const body = { sessionIds: [S2], reason: "Again", clientId: "form-00000001" };
    const id = leaveRequestId(U, "leave", [S2], null, body.clientId);
    t.tables.clinic_leave_requests.push({ ...leave(id, "cancelled") });
    const r = await requestLeave(db(), U, body, NOW);
    expect(r).toMatchObject({ id, status: "cancelled" });
    expect(t.tables.clinic_leave_requests).toHaveLength(1);
  });
  it("the id is the same for the same sessions in any order, different per student", () => {
    expect(leaveRequestId(U, "leave", [S1, S2])).toBe(leaveRequestId(U, "leave", [S2, S1]));
    expect(leaveRequestId(U, "leave", [S1])).not.toBe(leaveRequestId(V, "leave", [S1]));
    expect(leaveRequestId(U, "leave", [S1])).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
  it("an admin cannot approve a second request covering a session already on approved leave", async () => {
    t.tables.clinic_leave_requests.push(leave("l1", "approved"), leave("l2", "pending"));
    await expect(decideLeave(db(), "l2", { decision: "approve" }, "admin", NOW)).rejects.toMatchObject({ code: "conflict" });
    expect(t.tables.clinic_leave_requests.find((l) => l.id === "l2")!.status).toBe("pending");
    // Rejecting it is still fine.
    expect((await decideLeave(db(), "l2", { decision: "reject" }, "admin", NOW)).status).toBe("rejected");
  });
});

describe("adding leaves (integrity-13)", () => {
  it("two admins adding at once: both additions count", async () => {
    t.tables.clinic_leave_allowances.push({ user_id: U, cohort_id: C, allowance: 5 });
    await Promise.all([setAllowances(db(), { cohortId: C, userIds: [U], add: 2 }, "a1", NOW), setAllowances(db(), { cohortId: C, userIds: [U], add: 2 }, "a2", NOW)]);
    expect(t.tables.clinic_leave_allowances[0].allowance).toBe(9);
    expect(t.tables.clinic_leave_allowance_log.map((l) => [l.old_allowance, l.new_allowance])).toEqual([[5, 7], [7, 9]]);
  });
  it("two adds at once for someone with no row yet", async () => {
    await Promise.all([setAllowances(db(), { cohortId: C, userIds: [V], add: 3 }, "a1", NOW), setAllowances(db(), { cohortId: C, userIds: [V], add: 3 }, "a2", NOW)]);
    expect(t.tables.clinic_leave_allowances).toHaveLength(1);
    expect(t.tables.clinic_leave_allowances[0].allowance).toBe(6);
  });
});

describe("adding leaves to a big cohort", () => {
  it("every student gets it (worked through 20 at a time)", async () => {
    const ids = Array.from({ length: 45 }, (_, i) => `33333333-3333-4333-8333-${String(i).padStart(12, "0")}`);
    t.tables.cohort_members.push(...ids.map((user_id) => ({ cohort_id: C, user_id, added_at: "2026-11-01T00:00:00Z" })));
    t.tables.profiles.push(...ids.map((id, i) => ({ id, name: `S${i}`, roll_number: null, role: "student", email: `s${i}@x.org`, is_test: false })));
    expect(await setAllowances(db(), { cohortId: C, add: 1 }, "a1", NOW)).toEqual({ changed: 47 });
    expect(t.tables.clinic_leave_allowances.every((r) => r.allowance === 1)).toBe(true);
  });
});

describe("publish with only stale drafts", () => {
  it("says nothing new and clears the stale drafts", async () => {
    t.tables.clinic_opd_assignments.push({ id: "past", cohort_id: C, user_id: U, date: "2026-11-10", batch: "morning", state: "draft", source: "new", published_at: null });
    await expect(publishPlan(db(), { cohortId: C }, "admin", NOW)).rejects.toMatchObject({ code: "conflict", message: "Nothing new to publish: those days are in the past or already logged." });
    expect(t.tables.clinic_opd_assignments).toEqual([]);
  });
});

describe("scan from two phones at once (integrity-14)", () => {
  const qr = (now: number) => qrText(S1, windowOf(now), tokenFor("a".repeat(43), S1, windowOf(now)));
  it("the losing phone answers the time that was really saved", async () => {
    t.tables.clinic_attendance.push({ id: "att1", session_id: S1, user_id: U, in_at: new Date(NOW - 3600_000).toISOString(), out_at: null, in_method: "qr", out_method: null });
    const later = NOW + 5000;
    const [a, b] = await Promise.all([scan(db(), U, { token: qr(NOW), direction: "out" }, NOW), scan(db(), U, { token: qr(later), direction: "out" }, later)]);
    const stored = t.tables.clinic_attendance[0].out_at;
    expect(a.at).toBe(stored);
    expect(b.at).toBe(stored);
  });
});

describe("publishing the OPD plan (integrity-6)", () => {
  const opd = (id: string, user: string, date: string, state: string, batch = "morning") => ({ id, cohort_id: C, user_id: user, date, batch, state, source: "new", published_at: null });
  beforeEach(() => {
    t.tables.clinic_opd_assignments.push(
      opd("old-u-18", U, "2026-11-18", "published"),
      opd("old-v-19", V, "2026-11-19", "published"),
      opd("d-u-18", U, "2026-11-18", "draft", "evening"), // same day as a live one: takes its place
      opd("d-u-20", U, "2026-11-20", "draft"),
      opd("d-v-21", V, "2026-11-21", "draft"),
    );
  });
  const rows = () => t.tables.clinic_opd_assignments.map((a) => `${a.user_id === U ? "u" : "v"}|${a.date}|${a.batch}|${a.state}`).sort();

  it("new days go live, dropped days go, one row per day", async () => {
    const r = await publishPlan(db(), { cohortId: C }, "admin", NOW);
    expect(rows()).toEqual([`u|2026-11-18|evening|published`, `u|2026-11-20|morning|published`, `v|2026-11-21|morning|published`]);
    expect(r.published).toBe(3);
    expect(h.notices.map((n) => n.userIds[0]).sort()).toEqual([U, V].sort());
  });
  it("a double click publishes once and notifies once", async () => {
    const both = await Promise.allSettled([publishPlan(db(), { cohortId: C }, "admin", NOW), publishPlan(db(), { cohortId: C }, "admin", NOW)]);
    expect(both.filter((x) => x.status === "fulfilled")).toHaveLength(1);
    const lost = both.find((x) => x.status === "rejected") as PromiseRejectedResult;
    expect(lost.reason).toBeInstanceOf(ApiFail);
    expect(rows()).toEqual([`u|2026-11-18|evening|published`, `u|2026-11-20|morning|published`, `v|2026-11-21|morning|published`]);
    expect(h.notices).toHaveLength(2); // one per student, from one publish
  });
  it("a failure while removing old days leaves the new days live (never no days)", async () => {
    const realFrom = t.from;
    t.from = (table: string) => {
      const q = realFrom(table) as unknown as Record<string, (...a: unknown[]) => unknown>;
      if (table !== "clinic_opd_assignments") return q as never;
      const del = q.delete.bind(q);
      q.delete = () => {
        const d = del() as Record<string, (...a: unknown[]) => unknown>;
        const eq = d.eq.bind(d);
        d.eq = (c: unknown, v: unknown) => (v === "published" ? { then: (ok: (x: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "08006", message: "lost" } }).then(ok) } : eq(c, v));
        return d;
      };
      return q as never;
    };
    await expect(publishPlan(db(), { cohortId: C }, "admin", NOW)).rejects.toBeInstanceOf(ApiFail);
    t.from = realFrom;
    const live = t.tables.clinic_opd_assignments.filter((a) => a.state === "published").map((a) => a.id).sort();
    expect(live).toEqual(expect.arrayContaining(["d-u-20", "d-v-21", "old-u-18"]));
  });
});
