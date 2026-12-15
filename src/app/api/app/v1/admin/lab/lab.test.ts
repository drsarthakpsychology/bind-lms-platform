import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, STUDENT_ID, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";

const h = vi.hoisted(() => ({ data: vi.fn(), student: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/lab/teacher", () => ({ loadTeacherData: h.data, loadStudentLab: h.student }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { PRACTICAL_IDS } from "@/lib/lab/teacher-core";
import { GET as list } from "./route";
import { GET as record } from "./[userId]/[exp]/route";

const EXP = PRACTICAL_IDS[0]!;
const OTHER = "33333333-3333-4333-8333-333333333333";
const row = (over: Record<string, unknown> = {}) => ({
  userId: STUDENT_ID, name: "Asha Rao", cohortId: "c1", cohort: "Cohort 2", exp: EXP, expTitle: "X", runId: "r1", openRunId: "r1", at: "2026-12-10T06:00:00Z",
  mode: "timed", usable: true, key: { label: "k", unit: "ms", value: 42, text: "42 ms" }, runs: 2,
  report: { met: 3, total: 5, text: { aim: "To see how fast", method: "m", results: "Faster on the easy ones", discussion: "d" } }, ...over,
});

beforeEach(() => {
  resetGuard();
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: "phone-aaaaaaaaaaaaaaaa", name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  clearDeviceCache();
  h.data.mockReset();
  h.student.mockReset();
  h.data.mockResolvedValue({
    status: "ok",
    rows: [row(), row({ userId: OTHER, name: "Meera", cohortId: null, cohort: "No cohort", report: null, key: null, usable: false })],
    cohorts: [{ id: "c1", name: "Cohort 2" }],
    students: [{ id: STUDENT_ID, name: "Asha Rao", cohortId: "c1" }, { id: OTHER, name: "Meera", cohortId: null }],
  });
});

describe("GET /admin/lab", () => {
  it("lists every row with the website's words, for an admin", async () => {
    const r = await read(await list(appReq("/admin/lab", { token: ADMIN_TOKEN }), noParams));
    expect(r.status).toBe(200);
    expect(r.data.status).toBe("ok");
    expect(r.data.inScope).toBe(2);
    expect(r.data.practicals.map((p: { id: string }) => p.id)).toEqual([...PRACTICAL_IDS]);
    expect(r.data.rows[0]).toMatchObject({ name: "Asha Rao", key: "42 ms", modeLabel: "Timed", report: { met: 3, total: 5, hasText: true }, snippet: "Faster on the easy ones" });
    expect(r.data.rows[1]).toMatchObject({ name: "Meera", key: null, report: null, snippet: null, usable: false });
    expect(r.data).toMatchObject({ total: 2, next: null });
    expect(r.data.counts[EXP]).toBe(2);
  });

  it("pages long lists 200 at a time, with counts over every page", async () => {
    const many = Array.from({ length: 250 }, (_, i) => row({ userId: `u${String(i).padStart(3, "0")}`, name: `Student ${String(i).padStart(3, "0")}` }));
    h.data.mockResolvedValue({ status: "ok", rows: many, cohorts: [], students: many.map((m) => ({ id: m.userId, name: m.name, cohortId: null })) });
    const p1 = await read(await list(appReq("/admin/lab", { token: ADMIN_TOKEN }), noParams));
    expect(p1.data.rows).toHaveLength(200);
    expect(p1.data).toMatchObject({ total: 250, next: "200", inScope: 250 });
    expect(p1.data.counts[EXP]).toBe(250);
    const p2 = await read(await list(appReq("/admin/lab?cursor=200", { token: ADMIN_TOKEN }), noParams));
    expect(p2.data.rows).toHaveLength(50);
    expect(p2.data.next).toBeNull();
    expect(p2.data.rows[0].name).toBe("Student 200");
  });

  it("filters by cohort and name, and a view-only admin can read it", async () => {
    const r = await read(await list(appReq("/admin/lab?cohort=none", { token: VIEW_TOKEN }), noParams));
    expect(r.status).toBe(200);
    expect(r.data.rows.map((x: { name: string }) => x.name)).toEqual(["Meera"]);
    expect(r.data.inScope).toBe(1);
    const n = await read(await list(appReq("/admin/lab?q=ash", { token: ADMIN_TOKEN }), noParams));
    expect(n.data.rows.map((x: { name: string }) => x.name)).toEqual(["Asha Rao"]);
  });

  it("says not ready when the table is missing, and refuses students", async () => {
    h.data.mockResolvedValueOnce({ status: "not-ready" });
    expect((await read(await list(appReq("/admin/lab", { token: ADMIN_TOKEN }), noParams))).data).toMatchObject({ status: "not_ready", rows: [], next: null });
    expect((await read(await list(appReq("/admin/lab"), noParams))).status).toBe(403);
  });
});

describe("GET /admin/lab/:userId/:exp", () => {
  it("opens the run with a report and gives the report text; no record is \"none\"; an unknown practical is 404", async () => {
    h.student.mockResolvedValue({
      status: "ok",
      name: "Asha Rao",
      cohort: "Cohort 2",
      runs: [
        { id: "r2", user_id: STUDENT_ID, exp_id: EXP, cohort_id: "c1", mode: "sample", variant: null, created_at: "2026-12-11T06:00:00Z", summary: {}, trials: [] },
        { id: "r1", user_id: STUDENT_ID, exp_id: EXP, cohort_id: "c1", mode: "timed", variant: null, created_at: "2026-12-10T06:00:00Z", summary: { report: { met: 2, total: 4, text: { aim: "An aim", method: "", results: "", discussion: "" } } }, trials: [] },
      ],
    });
    const r = await read(await record(appReq(`/admin/lab/${STUDENT_ID}/${EXP}`, { token: VIEW_TOKEN }), params({ userId: STUDENT_ID, exp: EXP })));
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ status: "ok", name: "Asha Rao", run: "r1", numbers: null, report: { met: 2, total: 4 } });
    expect(r.data.runs).toHaveLength(2);
    expect(r.data.report.sections[0]).toEqual({ title: "Aim", text: "An aim" });
    h.student.mockResolvedValueOnce({ status: "none" });
    const none = await read(await record(appReq(`/admin/lab/${STUDENT_ID}/${EXP}`, { token: ADMIN_TOKEN }), params({ userId: STUDENT_ID, exp: EXP })));
    expect(none.status).toBe(200);
    expect(none.data).toEqual({ v: 1, status: "none" });
    expect((await read(await record(appReq(`/admin/lab/${STUDENT_ID}/nope`, { token: ADMIN_TOKEN }), params({ userId: STUDENT_ID, exp: "nope" })))).status).toBe(404);
  });
});
