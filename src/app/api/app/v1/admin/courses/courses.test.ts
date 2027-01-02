import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID, ADMIN_TOKEN, DEVICE, STUDENT_TOKEN, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";
const COURSE = "55555555-5555-4555-8555-555555555555";
const LESSON = "66666666-6666-4666-8666-666666666666";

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
  create: vi.fn(),
  rename: vi.fn(),
  publish: vi.fn(),
  start: vi.fn(),
  sign: vi.fn(),
  list: vi.fn(),
  finish: vi.fn(),
  arrived: vi.fn(),
  cancel: vi.fn(),
  newLesson: vi.fn(),
  attach: vi.fn(),
  update: vi.fn(),
  task: vi.fn(),
  order: vi.fn(),
}));
vi.mock("@/app/(dashboard)/admin/courses/actions", () => ({ createCourseRecord: h.create, renameCourse: h.rename, setCoursePublished: h.publish }));
vi.mock("@/app/(dashboard)/admin/courses/[courseId]/actions", () => ({
  startVideoUpload: h.start,
  signVideoUploadParts: h.sign,
  listVideoUploadParts: h.list,
  finishVideoUpload: h.finish,
  videoUploadArrived: h.arrived,
  cancelVideoUpload: h.cancel,
  createLessonWithVideo: h.newLesson,
  attachVideoToLesson: h.attach,
  updateLesson: h.update,
  setAssignmentPublished: h.task,
  saveLessonOrder: h.order,
}));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { POST as createCourse } from "./route";
import { PATCH as editCourse } from "./[id]/route";
import { PUT as order } from "./[id]/order/route";
import { POST as newLesson } from "./[id]/lessons/route";
import { POST as upload } from "./[id]/upload/route";
import { PUT as details } from "../lessons/[id]/details/route";
import { POST as task } from "../lessons/[id]/task/route";
import { POST as video } from "../lessons/[id]/video/route";

const asAdmin = { token: ADMIN_TOKEN };
const asView = { token: VIEW_TOKEN };
const id = (x: string) => params({ id: x });

beforeEach(() => {
  for (const f of Object.values(h)) f.mockReset();
  resetGuard({
    admin_audit_log: [],
    courses: [{ id: COURSE, title: "Clinical Psychology in Practice", is_published: true }],
    lessons: [{ id: LESSON, course_id: COURSE, title: "Lecture 1", week: 1, order_index: 1, status: "unlocked", video_storage_path: "x" }],
  });
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", name: "Vik", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: DEVICE, name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  clearDeviceCache();
});

describe("POST /admin/courses", () => {
  it("a Super Admin makes a draft course through the website's action", async () => {
    h.create.mockResolvedValue({ error: null, id: "c-new" });
    const r = await read(await createCourse(appReq("/admin/courses", { ...asAdmin, body: { title: "  Week course  " } }), noParams));
    expect(r.status).toBe(200);
    expect(r.data).toEqual({ id: "c-new", title: "Week course", published: false });
    expect(h.create).toHaveBeenCalledWith("Week course", false);
    expect(G.limits).toContain(`app:course:${ADMIN_ID}`);
  });
  it("refuses a view admin, a student and an empty name", async () => {
    expect((await createCourse(appReq("/admin/courses", { ...asView, body: { title: "X" } }), noParams)).status).toBe(403);
    expect((await createCourse(appReq("/admin/courses", { token: STUDENT_TOKEN, body: { title: "X" } }), noParams)).status).toBe(403);
    expect((await createCourse(appReq("/admin/courses", { ...asAdmin, body: { title: "   " } }), noParams)).status).toBe(400);
    expect(h.create).not.toHaveBeenCalled();
  });
  it("passes the website's words on as they are", async () => {
    h.create.mockResolvedValue({ error: "The course was not made. Try again in a minute." });
    const r = await read(await createCourse(appReq("/admin/courses", { ...asAdmin, body: { title: "X" } }), noParams));
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("The course was not made. Try again in a minute.");
  });
});

describe("PATCH /admin/courses/:id", () => {
  it("renames and publishes", async () => {
    h.rename.mockResolvedValue({ error: null });
    h.publish.mockResolvedValue({ error: null });
    const r = await read(await editCourse(appReq(`/admin/courses/${COURSE}`, { method: "PATCH", ...asAdmin, body: { title: "New", published: false } }), id(COURSE)));
    expect(r.data).toEqual({ id: COURSE, title: "New", published: false });
    expect(h.rename).toHaveBeenCalledWith(COURSE, "New");
    expect(h.publish).toHaveBeenCalledWith(COURSE, false);
  });
  it("refuses an empty body, a bad id, a missing course and a view admin", async () => {
    expect((await editCourse(appReq(`/admin/courses/${COURSE}`, { method: "PATCH", ...asAdmin, body: {} }), id(COURSE))).status).toBe(400);
    expect((await editCourse(appReq("/admin/courses/x", { method: "PATCH", ...asAdmin, body: { title: "A" } }), id("x"))).status).toBe(404);
    const gone = "77777777-7777-4777-8777-777777777777";
    expect((await editCourse(appReq(`/admin/courses/${gone}`, { method: "PATCH", ...asAdmin, body: { title: "A" } }), id(gone))).status).toBe(404);
    expect((await editCourse(appReq(`/admin/courses/${COURSE}`, { method: "PATCH", ...asView, body: { title: "A" } }), id(COURSE))).status).toBe(403);
    expect(h.rename).not.toHaveBeenCalled();
  });
});

describe("PUT /admin/courses/:id/order", () => {
  it("saves the moved lectures", async () => {
    h.order.mockResolvedValue({ error: null });
    const r = await read(await order(appReq(`/admin/courses/${COURSE}/order`, { method: "PUT", ...asAdmin, body: { items: [{ id: LESSON, week: 2, order: 3 }] } }), id(COURSE)));
    expect(r.data).toEqual({ saved: 1 });
    expect(h.order).toHaveBeenCalledWith(COURSE, [{ id: LESSON, week: 2, order: 3 }]);
  });
  it("refuses week 0 and an empty list", async () => {
    expect((await order(appReq(`/admin/courses/${COURSE}/order`, { method: "PUT", ...asAdmin, body: { items: [{ id: LESSON, week: 0, order: 1 }] } }), id(COURSE))).status).toBe(400);
    expect((await order(appReq(`/admin/courses/${COURSE}/order`, { method: "PUT", ...asAdmin, body: { items: [] } }), id(COURSE))).status).toBe(400);
  });
});

describe("POST /admin/courses/:id/upload", () => {
  it("answers signed links for parts; the file never comes here", async () => {
    h.start.mockResolvedValue({ ok: true, mode: "parts", key: "k", uploadId: "u", partSize: 16, partCount: 4 });
    const s = await read(await upload(appReq(`/admin/courses/${COURSE}/upload`, { ...asAdmin, body: { step: "start", fileName: "a.mp4", size: 64, contentType: "video/mp4" } }), id(COURSE)));
    expect(s.data).toEqual({ mode: "parts", key: "k", uploadId: "u", partSize: 16, partCount: 4 });
    h.sign.mockResolvedValue({ ok: true, urls: { 1: "https://r2/1", 2: "https://r2/2" } });
    const g = await read(await upload(appReq(`/admin/courses/${COURSE}/upload`, { ...asAdmin, body: { step: "sign", key: "k", uploadId: "u", parts: [1, 2] } }), id(COURSE)));
    expect(g.data).toEqual({ urls: { "1": "https://r2/1", "2": "https://r2/2" } });
    expect(h.sign).toHaveBeenCalledWith(COURSE, "k", "u", [1, 2]);
  });
  it("refuses too many parts at once, an unknown step and a view admin", async () => {
    const many = Array.from({ length: 13 }, (_, i) => i + 1);
    expect((await upload(appReq(`/admin/courses/${COURSE}/upload`, { ...asAdmin, body: { step: "sign", key: "k", uploadId: "u", parts: many } }), id(COURSE))).status).toBe(400);
    expect((await upload(appReq(`/admin/courses/${COURSE}/upload`, { ...asAdmin, body: { step: "nope" } }), id(COURSE))).status).toBe(400);
    expect((await upload(appReq(`/admin/courses/${COURSE}/upload`, { ...asView, body: { step: "exists", key: "k" } }), id(COURSE))).status).toBe(403);
  });
  it("a refused key reads as the website's words", async () => {
    h.arrived.mockResolvedValue({ ok: false, error: "That upload does not belong to this course." });
    const r = await read(await upload(appReq(`/admin/courses/${COURSE}/upload`, { ...asAdmin, body: { step: "exists", key: "other" } }), id(COURSE)));
    expect(r.status).toBe(400);
  });
});

describe("lectures", () => {
  it("a new lecture with an uploaded video", async () => {
    h.newLesson.mockResolvedValue({ error: null, lessonId: "l-new", notice: null, lessonStatus: "hidden" });
    const r = await read(await newLesson(appReq(`/admin/courses/${COURSE}/lessons`, { ...asAdmin, body: { title: "Lecture 2", week: 1, videoKey: "k" } }), id(COURSE)));
    expect(r.data).toEqual({ id: "l-new", notice: null, status: "hidden" });
    const form = h.newLesson.mock.calls[0][2] as FormData;
    expect(form.get("videoPath")).toBe("k");
  });
  it("edits details, the task switch and the video on a lecture that exists", async () => {
    h.update.mockResolvedValue({ error: null, notice: null });
    h.task.mockResolvedValue({ error: null });
    h.attach.mockResolvedValue({ error: null });
    expect((await read(await details(appReq(`/admin/lessons/${LESSON}/details`, { method: "PUT", ...asAdmin, body: { title: "T", description: "", week: 2 } }), id(LESSON)))).data).toEqual({ id: LESSON, notice: null });
    expect(h.update).toHaveBeenCalledWith(LESSON, COURSE, { title: "T", description: "", week: 2 });
    expect((await read(await task(appReq(`/admin/lessons/${LESSON}/task`, { ...asAdmin, body: { live: true } }), id(LESSON)))).data).toEqual({ id: LESSON, live: true });
    expect((await read(await video(appReq(`/admin/lessons/${LESSON}/video`, { ...asAdmin, body: { videoKey: "k" } }), id(LESSON)))).data).toEqual({ id: LESSON, video: "getting-ready" });
  });
  it("two admins: words changed since the page was opened are not written over", async () => {
    h.update.mockResolvedValue({ error: null, notice: null });
    const put = (seen?: object) => details(appReq(`/admin/lessons/${LESSON}/details`, { method: "PUT", ...asAdmin, body: { title: "T", description: "", week: 2, ...(seen ? { seen } : {}) } }), id(LESSON));
    const r = await read(await put({ title: "Lecture 0", description: null, week: 1 }));
    expect(r.status).toBe(409);
    expect(r.error).toMatchObject({ code: "conflict", details: { changed: true } });
    expect(h.update).not.toHaveBeenCalled();
    expect((await put({ title: "Lecture 1", description: null, week: 1 })).status).toBe(200);
    // An app from before sends nothing of it.
    expect((await put()).status).toBe(200);
  });
  it("a deleted lecture is not found; a view admin cannot write", async () => {
    const gone = "77777777-7777-4777-8777-777777777777";
    expect((await task(appReq(`/admin/lessons/${gone}/task`, { ...asAdmin, body: { live: true } }), id(gone))).status).toBe(404);
    expect((await task(appReq(`/admin/lessons/${LESSON}/task`, { ...asView, body: { live: true } }), id(LESSON))).status).toBe(403);
    h.task.mockResolvedValue({ error: "There is no task on this lecture yet." });
    expect((await task(appReq(`/admin/lessons/${LESSON}/task`, { ...asAdmin, body: { live: true } }), id(LESSON))).status).toBe(404);
  });
});
