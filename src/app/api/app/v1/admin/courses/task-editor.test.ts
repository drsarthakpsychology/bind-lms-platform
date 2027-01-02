import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, DEVICE, STUDENT_TOKEN, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

/**
 * The app's task editor routes run the website's own actions here
 * (loadLessonTask, saveLessonTask, loadDefaultForPage, saveTaskDefaultAction)
 * against the test database; only the new-task notice is faked. A save from
 * the app must leave exactly the rows the website's lecture page leaves.
 */
const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";
const COURSE = "55555555-5555-4555-8555-555555555555";
const OTHER_COURSE = "56555555-5555-4555-8555-555555555555";
const LESSON = "66666666-6666-4666-8666-666666666666";
const GONE = "77777777-7777-4777-8777-777777777777";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
const notify = vi.hoisted(() => vi.fn(async () => ({ sent: 0 })));
vi.mock("@/lib/notify/tasks", () => ({ notifyTaskLive: notify }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { appRoute } from "@/lib/app-api/route";
import { saveLessonTask } from "@/app/(dashboard)/admin/courses/[courseId]/assignment-actions";
import type { LessonTaskSetup } from "@/lib/app-api/contract";
import { GET as readTask, PUT as saveTask } from "../lessons/[id]/task/route";
import { GET as readDefault, PUT as saveDefault } from "../task-default/route";

const asAdmin = { token: ADMIN_TOKEN };
const asView = { token: VIEW_TOKEN };
const id = params({ id: LESSON });
const url = `/admin/lessons/${LESSON}/task`;

function seed() {
  resetGuard({
    admin_audit_log: [],
    admin_settings: [],
    courses: [
      { id: COURSE, title: "Clinical Psychology in Practice", is_published: true },
      { id: OTHER_COURSE, title: "Other", is_published: true },
    ],
    lessons: [{ id: LESSON, course_id: COURSE, title: "Lecture 1", week: 1, order_index: 1, status: "unlocked", video_storage_path: "x", requires_assignment: false }],
    assignments: [],
    assignment_quizzes: [],
    submissions: [],
  });
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", name: "Vik", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: DEVICE, name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  clearDeviceCache();
}

beforeEach(() => {
  notify.mockClear();
  seed();
});

const quizSetup = (): LessonTaskSetup => ({
  on: true,
  kind: "quiz",
  parts: [],
  instructions: "Answer each question, then send your answers.",
  dueHours: null,
  dueMoved: true,
  dueAt: "2027-01-05T12:30:00.000Z",
  allowLate: false,
  required: true,
  lockWatched: true,
  objectives: "",
  prompts: [],
  guidelines: "",
  minWords: null,
  maxWords: null,
  rubric: "",
  maxMarks: 10,
  resubmit: "once",
  quiz: [
    { id: "q-a", q: "Which comes first in a mental state examination?", options: ["Appearance and behaviour", "Cognition"], answer: 0, why: "It is seen before any question." },
    { id: "q-b", q: "Pick the mood word", options: ["Euthymic", "Tangential", "Concrete"], answer: 0, why: "" },
  ],
});

const omit = (r: Record<string, unknown>, keys: string[]) => Object.fromEntries(Object.entries(r).filter(([k]) => !keys.includes(k)));

/** The rows a save leaves, without the times it was made at. */
function rows() {
  const a = G.db.tables.assignments.map((r) => omit(r, ["id", "created_at", "updated_at"]));
  const q = G.db.tables.assignment_quizzes.map((r) => omit(r, ["assignment_id", "updated_at", "id"]));
  const l = G.db.tables.lessons.map((x) => ({ requires_assignment: x.requires_assignment }));
  return { a, q, l };
}

describe("GET /admin/lessons/:id/task", () => {
  it("a lecture with no task starts as No task, from the default", async () => {
    const r = await read(await readTask(appReq(url, asAdmin), id));
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ id: LESSON, exists: false, live: false, hasHandIns: false, lectureOpen: true });
    expect(r.data.setup).toMatchObject({ on: false, kind: "linkedin", dueHours: 72, quiz: [] });
  });
  it("refuses a view admin and a student (it carries the quiz answers)", async () => {
    expect((await readTask(appReq(url, asView), id)).status).toBe(403);
    expect((await readTask(appReq(url, { token: STUDENT_TOKEN }), id)).status).toBe(403);
  });
  it("a deleted lecture or a bad id is not found", async () => {
    expect((await readTask(appReq(`/admin/lessons/${GONE}/task`, asAdmin), params({ id: GONE }))).status).toBe(404);
    expect((await readTask(appReq("/admin/lessons/x/task", asAdmin), params({ id: "x" }))).status).toBe(404);
  });
});

describe("PUT /admin/lessons/:id/task", () => {
  it("saves a quiz and answers it as the website's editor reads it back", async () => {
    const r = await read(await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup: quizSetup() } }), id));
    expect(r.status).toBe(200);
    expect(r.data).toMatchObject({ id: LESSON, notice: null, wentLive: true });
    expect(r.data.task).toMatchObject({ exists: true, live: true });
    expect(r.data.task.setup).toMatchObject({ kind: "quiz", dueMoved: true, dueAt: "2027-01-05T12:30:00.000Z", allowLate: false, lockWatched: true, maxMarks: 10, resubmit: "once" });
    expect(r.data.task.setup.quiz).toEqual([
      { id: "q-a", q: "Which comes first in a mental state examination?", options: ["Appearance and behaviour", "Cognition"], answer: 0, why: "It is seen before any question." },
      { id: "q-b", q: "Pick the mood word", options: ["Euthymic", "Tangential", "Concrete"], answer: 0, why: "" },
    ]);
    expect(notify).toHaveBeenCalledTimes(1);
    expect(G.limits).toContain(`app:lesson:22222222-2222-4222-8222-222222222222`);
  });

  it("leaves exactly the rows the website's own save leaves", async () => {
    const setup = quizSetup();
    await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup } }), id);
    const fromApp = rows();
    seed();
    // The website's lecture page: saveLessonTask(courseId, lessonId, "", setup), as the same Super Admin.
    const website = appRoute<{ id: string }>({ auth: "superAdmin" }, async () => saveLessonTask(COURSE, LESSON, "", setup));
    const w = await read(await website(appReq(url, { method: "PUT", ...asAdmin, body: {} }), id));
    expect(w.data.error).toBeNull();
    expect(rows()).toEqual(fromApp);
    expect(fromApp.a[0]).toMatchObject({ lesson_id: LESSON, submission_type: "quiz", instructions: setup.instructions, prompt_text: setup.instructions, is_published: true, allow_late: false, max_marks: 10, resubmit: "once" });
    expect(fromApp.l).toEqual([{ requires_assignment: true }]);
    expect(fromApp.q).toEqual([expect.objectContaining({ questions: [expect.objectContaining({ id: "q-a", answer: 0 }), expect.objectContaining({ id: "q-b", answer: 0, why: null })] })]);
  });

  it("uses the lecture's own course, never one sent with it", async () => {
    const r = await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup: quizSetup(), courseId: OTHER_COURSE } }), id);
    expect(r.status).toBe(400);
    expect(G.db.tables.assignments).toHaveLength(0);
  });

  it("passes the website's words on: a quiz with no right answer is refused and nothing is saved", async () => {
    const setup = quizSetup();
    setup.quiz[1]!.answer = null;
    const r = await read(await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup } }), id));
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("Pick the right option for question 2.");
    expect(G.db.tables.assignments).toHaveLength(0);
  });

  it("refuses fields over the caps, a sixth option and a missing field", async () => {
    const long = { ...quizSetup(), instructions: "x".repeat(4001) };
    expect((await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup: long } }), id)).status).toBe(400);
    const six = quizSetup();
    six.quiz[0]!.options = ["a", "b", "c", "d", "e", "f"];
    expect((await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup: six } }), id)).status).toBe(400);
    const missing = omit(quizSetup(), ["quiz"]);
    expect((await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup: missing } }), id)).status).toBe(400);
    expect(G.db.tables.assignments).toHaveLength(0);
  });

  it("No task hides it and keeps the row", async () => {
    await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup: quizSetup() } }), id);
    const r = await read(await saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup: { ...quizSetup(), on: false } } }), id));
    expect(r.status).toBe(200);
    expect(r.data.task).toMatchObject({ exists: true, live: false });
    expect(G.db.tables.assignments).toHaveLength(1);
    expect(G.db.tables.assignments[0]!.is_published).toBe(false);
  });

  it("refuses a view admin and a student, and a lecture that is gone", async () => {
    expect((await saveTask(appReq(url, { method: "PUT", ...asView, body: { setup: quizSetup() } }), id)).status).toBe(403);
    expect((await saveTask(appReq(url, { method: "PUT", token: STUDENT_TOKEN, body: { setup: quizSetup() } }), id)).status).toBe(403);
    expect((await saveTask(appReq(`/admin/lessons/${GONE}/task`, { method: "PUT", ...asAdmin, body: { setup: quizSetup() } }), params({ id: GONE }))).status).toBe(404);
    expect(G.db.tables.assignments).toHaveLength(0);
  });
});

describe("/admin/task-default", () => {
  const value = { on: true, kind: "text", parts: [], dueHours: 48, allowLate: false, required: true, lockWatched: false, instructions: "Write what you learned." };
  it("any admin reads it; only a Super Admin may write", async () => {
    const v = await read(await readDefault(appReq("/admin/task-default", asView), noParams));
    expect(v.status).toBe(200);
    expect(v.data).toMatchObject({ canWrite: false, value: { kind: "linkedin", dueHours: 72 } });
    expect((await saveDefault(appReq("/admin/task-default", { method: "PUT", ...asView, body: { value } }), noParams)).status).toBe(403);
    expect((await readDefault(appReq("/admin/task-default", { token: STUDENT_TOKEN }), noParams)).status).toBe(403);
  });
  it("saves through the website's action, and new lectures start from it", async () => {
    const r = await read(await saveDefault(appReq("/admin/task-default", { method: "PUT", ...asAdmin, body: { value } }), noParams));
    expect(r.status).toBe(200);
    expect(r.data.value).toEqual(value);
    expect(G.db.tables.admin_settings).toEqual([expect.objectContaining({ key: "lecture_task_default", value })]);
    const t = await read(await readTask(appReq(url, asAdmin), id));
    expect(t.data.setup).toMatchObject({ kind: "text", dueHours: 48, allowLate: false, instructions: "Write what you learned." });
  });
  it("refuses a quiz default, and the website's own words for a custom task with nothing ticked", async () => {
    expect((await saveDefault(appReq("/admin/task-default", { method: "PUT", ...asAdmin, body: { value: { ...value, kind: "quiz" } } }), noParams)).status).toBe(400);
    const r = await read(await saveDefault(appReq("/admin/task-default", { method: "PUT", ...asAdmin, body: { value: { ...value, kind: "custom", parts: [] } } }), noParams));
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("Tick at least one thing students can send.");
  });
});

describe("two admins on one task", () => {
  it("the second save is refused, nothing is written over, and an older app still saves", async () => {
    const seen = (await read(await readTask(appReq(url, asAdmin), id))).data.rev as string;
    expect(seen).toBeTruthy();
    const put = (setup: LessonTaskSetup, rev?: string) => saveTask(appReq(url, { method: "PUT", ...asAdmin, body: { setup, ...(rev ? { rev } : {}) } }), id);
    const first = await read(await put(quizSetup(), seen));
    expect(first.status).toBe(200);
    const was = rows();
    const second = await read(await put({ ...quizSetup(), instructions: "Something else" }, seen));
    expect(second.status).toBe(409);
    expect(second.error!.details).toEqual({ changed: true });
    expect(rows()).toEqual(was);
    expect((await put({ ...quizSetup(), instructions: "Something else" }, first.data.task.rev)).status).toBe(200);
    expect((await put(quizSetup())).status).toBe(200);
  });
});
