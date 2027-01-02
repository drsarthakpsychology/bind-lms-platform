import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());

import { clearDeviceCache } from "@/lib/app-api/devices";
import { GET as list, POST as add } from "./colleges/route";
import { POST as paste } from "./colleges/paste/route";
import { DELETE as remove, GET as one, POST as change } from "./colleges/[id]/route";

const ID = "3f0c1a52-6f0e-4b0a-9d2c-0a1b2c3d4e5f";
const asAdmin = { token: ADMIN_TOKEN };
const asView = { token: VIEW_TOKEN };
beforeEach(() => {
  resetGuard();
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: "phone-aaaaaaaaaaaaaaaa", name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  clearDeviceCache();
  G.db.tables.crm_colleges = [{ id: ID, name: "Example College", city: "North Town", same_key: "example college|north town", stage: "to_call", contact_name: "Ms. Invented", phone: "9000000001", next_on: null }];
  G.db.tables.crm_college_notes = [];
  G.db.unique.crm_colleges = [["same_key"]];
});

describe("the colleges of the app", () => {
  it("a student sees nothing, a view admin reads and changes nothing", async () => {
    expect((await read(await list(appReq("/admin/colleges"), noParams))).error?.code).toBe("forbidden");
    expect((await read(await one(appReq(`/admin/colleges/${ID}`), params({ id: ID })))).error?.code).toBe("forbidden");
    expect((await read(await list(appReq("/admin/colleges", asView), noParams))).data).toMatchObject({ ready: true, canWrite: false, items: [{ name: "Example College", contact: "Ms. Invented" }] });
    for (const r of [
      add(appReq("/admin/colleges", { ...asView, body: { name: "Sample" } }), noParams),
      paste(appReq("/admin/colleges/paste", { ...asView, body: { text: "Sample", save: true } }), noParams),
      change(appReq(`/admin/colleges/${ID}`, { ...asView, body: { stage: "no" } }), params({ id: ID })),
      remove(appReq(`/admin/colleges/${ID}`, { ...asView, method: "DELETE" }), params({ id: ID })),
    ]) expect((await read(await r)).error?.code).toBe("forbidden");
    expect(G.db.tables.crm_colleges).toHaveLength(1);
  });
  it("the Super Admin changes one; a double names the one that is there", async () => {
    expect((await read(await change(appReq(`/admin/colleges/${ID}`, { ...asAdmin, body: { stage: "meeting", next: "2027-01-09", note: "With the head" } }), params({ id: ID })))).data).toEqual({ saved: true });
    expect((await read(await one(appReq(`/admin/colleges/${ID}`, asAdmin), params({ id: ID })))).data).toMatchObject({ college: { stage: "meeting", next: "2027-01-09" }, canWrite: true });
    expect((await read(await add(appReq("/admin/colleges", { ...asAdmin, body: { name: "example college", city: "North Town" } }), noParams))).error).toMatchObject({ code: "conflict", details: { openId: ID } });
  });
  it("before the database step: the list says so, and a save is not possible yet", async () => {
    G.db.missing.add("crm_colleges");
    expect((await read(await list(appReq("/admin/colleges", asAdmin), noParams))).data).toMatchObject({ ready: false, items: [] });
    expect((await read(await add(appReq("/admin/colleges", { ...asAdmin, body: { name: "Sample" } }), noParams))).error).toMatchObject({ code: "unavailable", details: { missingStep: true } });
  });
});
