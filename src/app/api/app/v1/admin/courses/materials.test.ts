import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, ADMIN_TOKEN, DEVICE, STUDENT_TOKEN, appReq, params, profileRow, read } from "@/lib/app-api/test-kit";

/**
 * Course materials from the phone: the website's own material actions behind
 * every write. This checks the gate, the body rules, the signed upload the
 * phone sends the file to (never through the website), and that a material
 * from another course is never touched (IDOR).
 */
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";
const COURSE = "55555555-5555-4555-8555-555555555555";
const OTHER_COURSE = "56555555-5555-4555-8555-555555555555";
const MAT = "66666666-6666-4666-8666-666666666666";
const MAT2 = "67666666-6666-4666-8666-666666666666";
const LINK = "68666666-6666-4666-8666-666666666666";
const FOREIGN = "69666666-6666-4666-8666-666666666666";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());

const h = vi.hoisted(() => ({
  prepare: vi.fn(),
  confirm: vi.fn(),
  remove: vi.fn(),
  rename: vi.fn(),
  reorder: vi.fn(),
  replace: vi.fn(),
  restore: vi.fn(),
  replaced: vi.fn(),
  link: vi.fn(),
}));
vi.mock("@/app/(dashboard)/admin/courses/[courseId]/materials-actions", () => ({
  prepareMaterialUpload: h.prepare,
  confirmMaterialUpload: h.confirm,
  deleteMaterial: h.remove,
  renameMaterial: h.rename,
  reorderMaterials: h.reorder,
  replaceMaterialFile: h.replace,
  restoreMaterialPath: h.restore,
  confirmMaterialReplace: h.replaced,
  createLinkMaterial: h.link,
}));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { GET, POST } from "./[id]/materials/route";

const asAdmin = { token: ADMIN_TOKEN };
const asView = { token: VIEW_TOKEN };
const id = params({ id: COURSE });
const post = (body: unknown, who: { token: string } = asAdmin) => POST(appReq(`/admin/courses/${COURSE}/materials`, { ...who, body }), id);

beforeEach(() => {
  for (const f of Object.values(h)) f.mockReset();
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.example.co";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-key";
  resetGuard({
    admin_audit_log: [],
    courses: [{ id: COURSE, title: "Clinical Psychology in Practice", is_published: true }, { id: OTHER_COURSE, title: "Other", is_published: true }],
    materials: [
      { id: MAT, course_id: COURSE, lesson_id: null, title: "Reading list", kind: "document", format: "pdf", size_bytes: 2048, url: null, storage_path: `${COURSE}/a-reading.pdf`, status: "ready", sort_order: 1 },
      { id: LINK, course_id: COURSE, lesson_id: null, title: "DSM site", kind: "link", format: null, size_bytes: null, url: "https://example.org", storage_path: null, status: "ready", sort_order: 2 },
      { id: MAT2, course_id: COURSE, lesson_id: null, title: "Notes", kind: "image", format: "png", size_bytes: 10, url: null, storage_path: `${COURSE}/b-notes.png`, status: "pending", sort_order: 3 },
      { id: FOREIGN, course_id: OTHER_COURSE, lesson_id: null, title: "Not yours", kind: "document", format: "pdf", size_bytes: 1, url: null, storage_path: `${OTHER_COURSE}/x.pdf`, status: "ready", sort_order: 1 },
    ],
  });
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", name: "Vik", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: DEVICE, name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  clearDeviceCache();
});

describe("GET /admin/courses/:id/materials", () => {
  it("lists this course's files and links in order, with the website's file rules", async () => {
    const r = await read(await GET(appReq(`/admin/courses/${COURSE}/materials`, asView), id));
    expect(r.status).toBe(200);
    expect(r.data.items.map((m: { id: string }) => m.id)).toEqual([MAT, LINK, MAT2]);
    expect(r.data.items[0]).toEqual({ id: MAT, title: "Reading list", kind: "document", format: "pdf", sizeBytes: 2048, url: null, status: "ready" });
    expect(r.data.items[1].url).toBe("https://example.org");
    expect(r.data.accept).toContain("pdf");
    expect(r.data.accept).not.toContain("pptx");
    expect(r.data.maxBytes).toBe(100 * 1024 * 1024);
  });
  it("a student cannot read", async () => {
    expect((await GET(appReq(`/admin/courses/${COURSE}/materials`, { token: STUDENT_TOKEN }), id)).status).toBe(403);
  });
});

describe("POST /admin/courses/:id/materials", () => {
  it("refuses a View Admin and a student", async () => {
    expect((await post({ step: "remove", materialId: MAT }, asView)).status).toBe(403);
    expect((await post({ step: "remove", materialId: MAT }, { token: STUDENT_TOKEN })).status).toBe(403);
    expect(h.remove).not.toHaveBeenCalled();
  });
  it("refuses a bad body", async () => {
    expect((await post({ step: "prepare", fileName: "a.pdf", size: 0 })).status).toBe(400);
    expect((await post({ step: "rename", materialId: MAT, title: "  " })).status).toBe(400);
    expect((await post({ step: "order", ids: [] })).status).toBe(400);
    expect((await post({ step: "nope" })).status).toBe(400);
  });
  it("prepare answers a signed storage link and the headers the website's uploader sends", async () => {
    h.prepare.mockResolvedValue({ ok: true, path: `${COURSE}/u-week1.pdf`, token: "tok", materialId: "m-new" });
    const r = await read(await post({ step: "prepare", fileName: "week1.pdf", size: 4096 }));
    expect(r.status).toBe(200);
    expect(h.prepare).toHaveBeenCalledWith(COURSE, null, "week1.pdf", 4096);
    expect(r.data.materialId).toBe("m-new");
    expect(r.data.url).toBe(`https://db.example.co/storage/v1/object/upload/sign/materials/${COURSE}/u-week1.pdf?token=tok`);
    expect(r.data.headers).toMatchObject({ "content-type": "application/pdf", "x-upsert": "false", apikey: "public-key" });
    expect(G.limits).toContain(`app:course-materials:${ADMIN_ID}`);
  });
  it("passes the website's file rule words on", async () => {
    h.prepare.mockResolvedValue({ ok: false, error: "week1.pdf is 300 MB. The limit is 100 MB." });
    const r = await read(await post({ step: "prepare", fileName: "week1.pdf", size: 300 * 1024 * 1024 }));
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("week1.pdf is 300 MB. The limit is 100 MB.");
  });
  it("confirm uses the stored path, never one from the phone", async () => {
    h.confirm.mockResolvedValue({ error: null });
    expect((await read(await post({ step: "confirm", materialId: MAT2 }))).data).toEqual({ done: true, id: MAT2 });
    expect(h.confirm).toHaveBeenCalledWith(COURSE, MAT2, `${COURSE}/b-notes.png`);
  });
  it("never touches another course's material (IDOR)", async () => {
    for (const body of [
      { step: "confirm", materialId: FOREIGN },
      { step: "rename", materialId: FOREIGN, title: "Mine now" },
      { step: "replace", materialId: FOREIGN, fileName: "x.pdf", size: 10 },
      { step: "replaceDone", materialId: FOREIGN, previous: null },
      { step: "remove", materialId: FOREIGN },
      { step: "order", ids: [MAT, FOREIGN] },
    ]) {
      expect((await post(body)).status).toBe(404);
    }
    expect(h.confirm).not.toHaveBeenCalled();
    expect(h.rename).not.toHaveBeenCalled();
    expect(h.replace).not.toHaveBeenCalled();
    expect(h.replaced).not.toHaveBeenCalled();
    expect(h.remove).not.toHaveBeenCalled();
    expect(h.reorder).not.toHaveBeenCalled();
  });
  it("renames, reorders, adds a link and removes with the stored file", async () => {
    h.rename.mockResolvedValue({ error: null });
    h.reorder.mockResolvedValue({ error: null });
    h.link.mockResolvedValue({ error: null, id: "l-new" });
    h.remove.mockResolvedValue({ error: null });
    expect((await post({ step: "rename", materialId: MAT, title: "Readings" })).status).toBe(200);
    expect(h.rename).toHaveBeenCalledWith(COURSE, MAT, "Readings");
    expect((await post({ step: "order", ids: [MAT2, MAT, LINK] })).status).toBe(200);
    expect(h.reorder).toHaveBeenCalledWith(COURSE, [MAT2, MAT, LINK]);
    expect((await read(await post({ step: "link", title: "APA", url: "https://apa.org" }))).data).toEqual({ done: true, id: "l-new" });
    expect(h.link).toHaveBeenCalledWith(COURSE, null, "APA", "https://apa.org");
    expect((await post({ step: "remove", materialId: MAT })).status).toBe(200);
    expect(h.remove).toHaveBeenCalledWith(COURSE, MAT, `${COURSE}/a-reading.pdf`);
  });
  it("a link with a bad address reads as the website's words", async () => {
    h.link.mockResolvedValue({ error: "Link must start with http:// or https://." });
    const r = await read(await post({ step: "link", title: "x", url: "ftp://x" }));
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("Link must start with http:// or https://.");
  });
  it("replace answers the old file; Done removes only this course's old file, never the live one", async () => {
    h.replace.mockResolvedValue({ ok: true, path: `${COURSE}/new.pdf`, token: "t2", materialId: MAT, oldPath: `${COURSE}/a-reading.pdf` });
    const r = await read(await post({ step: "replace", materialId: MAT, fileName: "new.pdf", size: 99 }));
    expect(r.data).toMatchObject({ materialId: MAT, previous: `${COURSE}/a-reading.pdf` });
    expect((await post({ step: "replace", materialId: LINK, fileName: "new.pdf", size: 99 })).status).toBe(400);
    h.replaced.mockResolvedValue({ error: null });
    expect((await post({ step: "replaceDone", materialId: MAT, previous: `${OTHER_COURSE}/x.pdf` })).status).toBe(400);
    expect((await post({ step: "replaceDone", materialId: MAT, previous: `${COURSE}/a-reading.pdf` })).status).toBe(400);
    expect(h.replaced).not.toHaveBeenCalled();
    expect((await post({ step: "replaceDone", materialId: MAT, previous: `${COURSE}/old.pdf` })).status).toBe(200);
    expect(h.replaced).toHaveBeenCalledWith(MAT, `${COURSE}/old.pdf`);
  });
  it("a failed replace puts the old file back and checks it", async () => {
    h.restore.mockResolvedValue({ error: null });
    h.confirm.mockResolvedValue({ error: null });
    expect((await post({ step: "replaceFailed", materialId: MAT, previous: `${COURSE}/old.pdf` })).status).toBe(200);
    expect(h.restore).toHaveBeenCalledWith(MAT, `${COURSE}/old.pdf`);
    expect(h.confirm).toHaveBeenCalledWith(COURSE, MAT, `${COURSE}/old.pdf`);
  });
});
