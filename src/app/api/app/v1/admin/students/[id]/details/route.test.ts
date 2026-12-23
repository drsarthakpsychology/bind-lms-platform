import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, ADMIN_TOKEN, STUDENT_ID, appReq, params, read } from "@/lib/app-api/test-kit";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());

import { GET, POST } from "./route";

const DETAILS = { full_name: "Asha Rao", phone: "9876543210", city: "Ahmedabad", state: "Gujarat", country: "India", qualification: "Bachelor's degree", institution: "Gujarat University", occupation: "Student" };
const EMPTY = { full_name: "Asha Rao", phone: "", city: "", state: "", country: "", qualification: "", institution: "", occupation: "" };

const get = async (token = ADMIN_TOKEN, id = STUDENT_ID) => read(await GET(appReq(`/admin/students/${id}/details`, { token }), params({ id })));
const post = async (body: unknown, token = ADMIN_TOKEN, id = STUDENT_ID) => read(await POST(appReq(`/admin/students/${id}/details`, { token, body }), params({ id })));
const writes = () => G.db.log.filter((w) => w.table !== "app_devices");

beforeEach(() => {
  resetGuard({ student_details: [{ user_id: STUDENT_ID, ...DETAILS, confirmed_at: "2026-11-01T00:00:00Z" }], admin_audit_log: [] });
});

describe("POST /admin/students/:id/details", () => {
  it("saves, updates the account name and mobile, and records field names only", async () => {
    const r = await post({ ...DETAILS, full_name: "Asha R Rao", phone: "+91 91234 56789", city: "Surat" });
    expect(r.status).toBe(200);
    expect(r.data.changed).toEqual(["Full name", "Mobile (WhatsApp)", "City"]);
    expect(r.data.values.city).toBe("Surat");
    expect(G.db.tables.profiles.find((p) => p.id === STUDENT_ID)).toMatchObject({ name: "Asha R Rao", mobile_number: "9123456789", email: "asha@example.com", role: "student" });
    expect(G.db.tables.student_details[0]).toMatchObject({ city: "Surat", confirmed_at: "2026-11-01T00:00:00Z" });
    expect(G.db.tables.admin_audit_log).toHaveLength(1);
    const row = G.db.tables.admin_audit_log[0]!;
    expect(row).toMatchObject({ action: "student.details_edit", target_id: STUDENT_ID, actor_id: ADMIN_ID });
    expect(JSON.stringify(row.details)).not.toMatch(/Surat|9123456789|Asha/);
    expect(G.limits).toContain(`app:student-details:${ADMIN_ID}`);
  });

  it("refuses a student, a view admin and a signed-out request", async () => {
    expect((await read(await POST(appReq(`/admin/students/${STUDENT_ID}/details`, { body: DETAILS }), params({ id: STUDENT_ID })))).status).toBe(403);
    G.db.tables.profiles.find((p) => p.id === ADMIN_ID)!.role = "view_admin";
    expect((await post({ ...DETAILS, city: "Surat" })).status).toBe(403);
    expect((await read(await POST(appReq(`/admin/students/${STUDENT_ID}/details`, { token: null, body: DETAILS }), params({ id: STUDENT_ID })))).status).toBe(401);
    expect(writes()).toEqual([]);
  });

  it("refuses a student's own read, lets a view admin read but not write", async () => {
    const asStudent = await read(await GET(appReq(`/admin/students/${STUDENT_ID}/details`), params({ id: STUDENT_ID })));
    expect(asStudent.status).toBe(403);
    G.db.tables.profiles.find((p) => p.id === ADMIN_ID)!.role = "view_admin";
    const r = await get();
    expect(r.status).toBe(200);
    expect(r.data.canWrite).toBe(false);
  });

  it("refuses a role, email or id in the body", async () => {
    for (const extra of [{ role: "admin" }, { email: "x@y.z" }, { id: ADMIN_ID }, { user_id: ADMIN_ID }]) {
      expect((await post({ ...DETAILS, ...extra })).status).toBe(400);
    }
    expect(writes()).toEqual([]);
  });

  it("answers field errors and writes nothing", async () => {
    const r = await post({ ...DETAILS, full_name: "Asha", state: "Gujrat" });
    expect(r.status).toBe(400);
    expect(Object.keys(r.error?.details?.errors ?? {}).sort()).toEqual(["full_name", "state"]);
    expect(writes()).toEqual([]);
  });

  it("cannot edit an admin account or a deleted person", async () => {
    expect((await post(DETAILS, ADMIN_TOKEN, ADMIN_ID)).status).toBe(404);
    Object.assign(G.db.tables.profiles.find((p) => p.id === STUDENT_ID)!, { status: "blocked", deleted_at: "2026-12-01T00:00:00Z" });
    expect((await post(DETAILS)).status).toBe(404);
  });

  it("changes only name and mobile for a student who has not filled the form", async () => {
    G.db.tables.student_details = [];
    const r = await post({ ...EMPTY, full_name: "Asha Kumari Rao", phone: "9123456789" });
    expect(r.status).toBe(200);
    expect(r.data.changed).toEqual(["Full name", "Mobile (WhatsApp)"]);
    expect(G.db.tables.student_details).toEqual([]);
    expect(G.db.tables.profiles.find((p) => p.id === STUDENT_ID)).toMatchObject({ name: "Asha Kumari Rao", mobile_number: "9123456789" });
  });

  it("writes no history when nothing changed", async () => {
    const r = await post(DETAILS);
    expect(r.data.changed).toEqual([]);
    expect(G.db.tables.admin_audit_log).toEqual([]);
  });

  it("shows the last change with who and which fields", async () => {
    G.db.tables.admin_audit_log = [{ action: "student.details_edit", target_id: STUDENT_ID, actor_email: "owner@example.com", created_at: "2026-12-20T10:00:00Z", details: { fields: ["city"] } }];
    expect((await get()).data.lastChange).toEqual({ at: "2026-12-20T10:00:00Z", by: "owner@example.com", fields: ["City"] });
  });
});
