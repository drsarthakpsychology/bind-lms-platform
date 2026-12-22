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

vi.mock("@/app/(dashboard)/study/actions", async () => {
  const { normalise } = await import("@/lib/learn/engine");
  return { loadLearnState: async () => ({ ...normalise(null), owner: "x" }), saveLearnState: async () => ({ ok: true, clamped: false }) };
});

import { clearDeviceCache } from "@/lib/app-api/devices";
import { clearLabMarksCache } from "@/lib/lab/marks-server";
import { GET as labHome } from "../../../lab/route";
import { GET as practical } from "../../../lab/[id]/practical/route";
import { GET, POST } from "./route";

const list = (token = ADMIN_TOKEN) => GET(appReq("/admin/lab/experiments", { token }), noParams).then(read);
const set = (body: unknown, token = ADMIN_TOKEN) => POST(appReq("/admin/lab/experiments", { token, body }), noParams).then(read);

beforeEach(() => {
  resetGuard();
  clearLabMarksCache();
  G.flags = { learn: "unlocked", lab: "unlocked" };
  G.db.tables.admin_settings = [];
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: "phone-aaaaaaaaaaaaaaaa", name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  clearDeviceCache();
});

describe("hiding one Lab experiment", () => {
  it("starts with nothing hidden and nothing checked", async () => {
    const r = await list();
    expect(r.data.canWrite).toBe(true);
    expect(r.data.items.length).toBeGreaterThan(10);
    expect(r.data.items.some((x: { hidden: boolean; checked: boolean }) => x.hidden || x.checked)).toBe(false);
  });

  it("hides it from students only, and one mark leaves the other alone", async () => {
    expect((await set({ id: "stroop", checked: true })).data).toMatchObject({ id: "stroop", hidden: false, checked: true });
    expect((await set({ id: "stroop", hidden: true })).data).toMatchObject({ hidden: true, checked: true });
    const student = await read(await labHome(appReq("/lab?practicals=2"), noParams));
    expect(student.data.experiments.map((e: { id: string }) => e.id)).not.toContain("stroop");
    expect(student.data.practicals).not.toContain("stroop");
    expect(student.data.experiments.map((e: { id: string }) => e.id)).toContain("digit-span");
    expect(student.data.marks).toBeUndefined();
    expect((await read(await practical(appReq("/lab/stroop/practical"), params({ id: "stroop" })))).status).toBe(404);
    const admin = await read(await labHome(appReq("/lab?practicals=2", { token: ADMIN_TOKEN }), noParams));
    expect(admin.data.experiments.map((e: { id: string }) => e.id)).toContain("stroop");
    expect(admin.data.marks.stroop).toEqual({ hidden: true, checked: true });
  });

  it("a view-only admin reads but cannot change; a student gets neither", async () => {
    expect((await list(VIEW_TOKEN)).data.canWrite).toBe(false);
    expect((await set({ id: "stroop", hidden: true }, VIEW_TOKEN)).status).toBe(403);
    expect((await read(await GET(appReq("/admin/lab/experiments"), noParams))).status).toBe(403);
  });

  it("refuses an unknown experiment and an empty change", async () => {
    expect((await set({ id: "nope", hidden: true })).status).toBe(404);
    expect((await set({ id: "stroop" })).status).toBe(400);
  });
});

describe("Spot the change for old and new app builds", () => {
  const plan = async (q: string) => (await read(await practical(appReq(`/lab/change-detection/practical${q}`), params({ id: "change-detection" })))).data;
  it("sends one square back only to builds that can draw it", async () => {
    const text = async (q: string) => JSON.stringify((await plan(q)).spec);
    expect(await text("?probe=1")).toContain('"probe":true');
    expect(await text("")).not.toContain('"probe":true');
    expect(await text("")).toContain("When the squares come back");
  });
});
