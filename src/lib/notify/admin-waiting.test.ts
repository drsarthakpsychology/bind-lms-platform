import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/admin-push", () => ({ queueAdminPush: h.push }));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import type { Db } from "@/lib/clinic/data";
import { sendWaiting } from "./admin-waiting";

const NOW = Date.parse("2026-12-24T06:00:00Z");
const MIN = 60_000;
let t: TestDb;
const db = () => t as unknown as Db;
const notices = () => t.tables.notifications as { id: string; user_id: string; title: string; body: string; body_html: string; read_at: string | null }[];
const leave = (id: string, status = "pending") => ({ id, cohort_id: "c1", user_id: "s1", status });

beforeEach(() => {
  h.push.mockReset();
  t = makeTestDb({
    profiles: [
      { id: "a1", role: "admin", status: "active", name: "Owner" },
      { id: "v1", role: "view_admin", status: "active", name: "View" },
      { id: "v2", role: "view_admin", status: "active", name: "May accept" },
      { id: "s1", role: "student", status: "active", name: "Asha" },
      { id: "test", role: "student", status: "active", name: "Test", is_test: true },
    ],
    staff_permissions: [{ user_id: "v2", permission: "opd.papers.review", cohort_id: null }],
    clinic_leave_requests: [leave("l1")],
    clinic_opd_away_ranges: [],
    clinic_day_requests: [],
    clinic_online_requests: [],
    clinic_case_papers: [],
    notifications: [],
  });
});

const ask = (now = NOW, over: Partial<Parameters<typeof sendWaiting>[1]> = {}) => sendWaiting(db(), { kind: "requests_waiting", cohortId: "c1", userId: "s1", what: "leave", ...over }, now);

describe("grouped notices for the admins", () => {
  it("the first request names the student and rings the Super Admin only", async () => {
    expect(await ask()).toEqual({ added: 1, updated: 0, rang: 1 });
    expect(notices()).toHaveLength(1);
    expect(notices()[0]).toMatchObject({ user_id: "a1", title: "Asha asked: leave" });
    expect(notices()[0]!.body_html).toContain('href="/admin/clinic/requests?cohort=c1"');
    expect(h.push).toHaveBeenCalledWith([expect.objectContaining({ user_id: "a1" })], "requests_waiting", "c1");
  });

  it("the next ones change the number in the same notice, and the phone rings at most every ten minutes", async () => {
    await ask();
    notices()[0]!.read_at = null;
    t.tables.clinic_leave_requests!.push(leave("l2"));
    t.tables.clinic_online_requests!.push(leave("o1"));
    expect(await ask(NOW + MIN, { what: "online" })).toEqual({ added: 0, updated: 1, rang: 0 });
    expect(notices()).toHaveLength(1);
    expect(notices()[0]).toMatchObject({ title: "3 requests waiting", body: "Newest: Asha, online." });
    expect(await ask(NOW + 11 * MIN)).toEqual({ added: 0, updated: 1, rang: 1 });
    expect(notices()).toHaveLength(1);
  });

  it("after the admin opened it, the next request is a new notice", async () => {
    await ask();
    notices()[0]!.read_at = new Date(NOW).toISOString();
    expect(await ask(NOW + MIN)).toEqual({ added: 1, updated: 0, rang: 1 });
  });

  it("case PDFs are their own group, for those who may accept them", async () => {
    await ask();
    t.tables.clinic_case_papers!.push({ id: "p1", cohort_id: "c1", kind: "case", status: "submitted" }, { id: "p2", cohort_id: "c1", kind: "case", status: "under_review" }, { id: "p3", cohort_id: "c1", kind: "case", status: "approved" });
    expect(await ask(NOW + MIN, { kind: "case_pdfs" })).toMatchObject({ added: 2, rang: 2 });
    const mine = notices().filter((n) => n.title === "2 case PDFs to accept");
    expect(mine.map((n) => n.user_id).sort()).toEqual(["a1", "v2"]);
  });

  it("nothing for a test student, or when nothing waits any more", async () => {
    expect(await ask(NOW, { userId: "test" })).toMatchObject({ added: 0 });
    t.tables.clinic_leave_requests = [leave("l1", "cancelled")];
    expect(await ask()).toMatchObject({ added: 0 });
    expect(h.push).not.toHaveBeenCalled();
  });
});
