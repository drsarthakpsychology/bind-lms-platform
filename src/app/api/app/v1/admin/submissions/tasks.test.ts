import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

const VIEW_ID = "99999999-9999-4999-8999-999999999999";
const VIEW_TOKEN = "dmlld3h4eHh4eHh4eHh4.eyJleHAiOjQxMDI0NDQ4MDB9.sig";
const S = "eeeeeeee-0000-4000-8000-000000000001";
const L = "bbbbbbbb-0000-4000-8000-000000000001";
const K = "cccccccc-0000-4000-8000-000000000001";

const h = vi.hoisted(() => ({
  accept: vi.fn(async () => ({ error: null as string | null })),
  redo: vi.fn(async () => ({ error: null as string | null })),
  reject: vi.fn(async () => ({ error: null as string | null })),
  reopen: vi.fn(async () => ({ error: null as string | null })),
  many: vi.fn(async () => ({ error: null as string | null, accepted: 2, changed: 1 })),
  remind: vi.fn(async () => ({ error: null as string | null, sent: 4, already: false })),
  lecture: vi.fn(),
  course: vi.fn(),
  roster: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/app/(dashboard)/admin/submissions/actions", () => ({ acceptSubmission: h.accept, askRedo: h.redo, rejectSubmission: h.reject, reopenSubmission: h.reopen, acceptMany: h.many, remindNotSentAction: h.remind }));
vi.mock("@/lib/admin/submissions-review", () => ({ loadLectureReview: h.lecture, loadCourseTaskStats: h.course }));
vi.mock("@/lib/admin/task-roster", () => ({ loadTaskRoster: h.roster }));

import { REVIEW_MESSAGES } from "@/app/(dashboard)/admin/submissions/review-words";
import { POST as accept } from "./[id]/accept/route";
import { POST as redo } from "./[id]/redo/route";
import { POST as reject } from "./[id]/reject/route";
import { POST as reopen } from "./[id]/reopen/route";
import { POST as acceptMany } from "./accept-many/route";
import { POST as remind } from "./remind/route";
import { GET as lecture } from "./lessons/[lessonId]/route";
import { GET as course } from "./courses/[courseId]/route";
import { GET as roster } from "./roster/route";

const asAdmin = { token: ADMIN_TOKEN };
const asView = { token: VIEW_TOKEN };
const stats = { roster: 3, sent: 2, toCheck: 1, accepted: 1, redo: 0, rejected: 0, notSent: 1, onTime: 1, late: 1, averageMarks: null, marked: 0 };

beforeEach(() => {
  resetGuard();
  G.db.tables.profiles.push(profileRow({ id: VIEW_ID, email: "view@x.org", role: "view_admin" }));
  G.db.tables.app_devices.push({ id: "d9", user_id: VIEW_ID, device_id: "phone-aaaaaaaaaaaaaaaa", name: "x", platform: "android", push_token: null, active: true, activated_at: null, last_seen_at: null });
  G.users[VIEW_TOKEN] = { id: VIEW_ID, email: "view@x.org" };
  for (const f of Object.values(h)) f.mockClear();
  h.lecture.mockResolvedValue({
    lecture: { id: L, title: "History taking", courseId: K, courseTitle: "Foundations" },
    task: { id: "a1", title: null, kind: "linkedin", kindLabel: "LinkedIn post", dueAt: null, allowLate: true, published: true, required: true, maxMarks: 10 },
    stats,
    counts: { check: 1, redo: 0, accepted: 1, rejected: 0, notsent: 1, all: 3 },
    tab: "check",
    page: { items: [{ studentId: "u1", name: "Asha", email: "a@x", rollNumber: null, cohorts: ["Cohort 2"], onRoster: true, submissionId: S, state: "sent", sentAt: "2026-12-11T10:00:00Z", late: false, link: { url: "https://www.linkedin.com/feed/update/urn:li:activity:7140000000000000001", handle: null }, text: null, note: null, audioPath: "u/a.m4a", files: [{ id: "f1", name: "x.pdf", format: "pdf", storagePath: "secret/path.pdf" }], quiz: null, score: null, feedback: null, redoCount: 0, reviewedAt: null, flags: [{ kind: "name_not_in_link", text: "Name not in link" }] }], total: 1, page: 1, pageSize: 50, pages: 1 },
    cohorts: ["Cohort 2"],
    ready: false,
  });
  h.course.mockResolvedValue({ course: { id: K, title: "Foundations" }, lectures: [], totals: stats, rows: [] });
  h.roster.mockResolvedValue({ students: [{ id: "u1", name: "Asha", email: "a@x", rollNumber: null, cohorts: [] }], total: 1, page: 1, pageSize: 50 });
});

describe("task review writes: super admin only", () => {
  const writes: Array<[string, (t: { token: string }) => Promise<Response>]> = [
    ["accept", (t) => accept(appReq(`/admin/submissions/${S}/accept`, { ...t, body: { marks: 8, feedback: "Good" } }), params({ id: S }))],
    ["redo", (t) => redo(appReq(`/admin/submissions/${S}/redo`, { ...t, body: { note: "Again" } }), params({ id: S }))],
    ["reject", (t) => reject(appReq(`/admin/submissions/${S}/reject`, { ...t, body: { note: "No" } }), params({ id: S }))],
    ["reopen", (t) => reopen(appReq(`/admin/submissions/${S}/reopen`, { ...t, body: { note: "Gone" } }), params({ id: S }))],
    ["accept-many", (t) => acceptMany(appReq(`/admin/submissions/accept-many`, { ...t, body: { ids: [S] } }), noParams)],
    ["remind", (t) => remind(appReq(`/admin/submissions/remind`, { ...t, body: { lessonId: L } }), noParams)],
  ];
  it.each(writes)("view-only admin: %s is refused before anything runs", async (_n, call) => {
    expect((await read(await call(asView))).status).toBe(403);
    for (const f of [h.accept, h.redo, h.reject, h.reopen, h.many, h.remind]) expect(f).not.toHaveBeenCalled();
  });
  it("super admin: each action answers its new status", async () => {
    expect((await read(await writes[0][1](asAdmin))).data).toEqual({ status: "approved" });
    expect(h.accept).toHaveBeenCalledWith(S, { marks: 8, feedback: "Good" });
    expect((await read(await writes[1][1](asAdmin))).data).toEqual({ status: "redo" });
    expect(h.redo).toHaveBeenCalledWith(S, "Again");
    expect((await read(await writes[2][1](asAdmin))).data).toEqual({ status: "rejected" });
    expect((await read(await writes[3][1](asAdmin))).data).toEqual({ status: "redo" });
    expect((await read(await writes[4][1](asAdmin))).data).toEqual({ accepted: 2, changed: 1 });
    expect((await read(await writes[5][1](asAdmin))).data).toEqual({ sent: 4, already: false });
  });
  it("changed since opened 409, database step 503 with missingStep, missing note 400", async () => {
    h.accept.mockResolvedValueOnce({ error: REVIEW_MESSAGES.changed });
    const c = await read(await writes[0][1](asAdmin));
    expect(c.status).toBe(409);
    expect(c.error?.message).toBe(REVIEW_MESSAGES.changed);
    h.redo.mockResolvedValueOnce({ error: REVIEW_MESSAGES.sqlStep });
    const u = await read(await writes[1][1](asAdmin));
    expect(u.status).toBe(503);
    expect(u.error?.details).toEqual({ missingStep: true });
    expect(u.error?.message).toBe("Run the database step 2026_12_13_lecture_tasks.sql first.");
    h.reject.mockResolvedValueOnce({ error: REVIEW_MESSAGES.noteNeeded });
    expect((await read(await writes[2][1](asAdmin))).status).toBe(400);
    h.accept.mockResolvedValueOnce({ error: "Marks must be a whole number from 0 to 10." });
    expect((await read(await writes[0][1](asAdmin))).status).toBe(400);
  });
  it("bad bodies are refused", async () => {
    expect((await read(await accept(appReq(`/admin/submissions/${S}/accept`, { ...asAdmin, body: { marks: 2.5 } }), params({ id: S })))).status).toBe(400);
    expect((await read(await acceptMany(appReq(`/admin/submissions/accept-many`, { ...asAdmin, body: { ids: ["x"] } }), noParams))).status).toBe(400);
    expect((await read(await redo(appReq(`/admin/submissions/not-an-id/redo`, { ...asAdmin, body: { note: "x" } }), params({ id: "not-an-id" })))).status).toBe(404);
  });
});

describe("task review reads: any admin", () => {
  it("one lecture: tabs, stats, rows with link and flags, no storage paths; view-only gets canWrite false", async () => {
    const r = await read(await lecture(appReq(`/admin/submissions/lessons/${L}?tab=notsent&q=asha&page=2`, asView), params({ lessonId: L })));
    expect(r.status).toBe(200);
    expect(h.lecture).toHaveBeenCalledWith(L, { tab: "notsent", q: "asha", cohort: "", page: 2, pageSize: 50 });
    expect(r.data).toMatchObject({ v: 1, canWrite: false, ready: false, stats: { roster: 3, notSent: 1 }, counts: { notsent: 1 }, total: 1, pages: 1 });
    expect(r.data.redoNotes).toEqual(expect.arrayContaining(["Please write more.", "This is not your own post."]));
    expect(r.data.items[0]).toMatchObject({ submissionId: S, state: "sent", hasAudio: true, flags: [{ kind: "name_not_in_link" }], files: [{ id: "f1", name: "x.pdf", format: "pdf" }] });
    expect(JSON.stringify(r.data)).not.toContain("secret/path.pdf");
    expect(JSON.stringify(r.data)).not.toContain("u/a.m4a");
    const a = await read(await lecture(appReq(`/admin/submissions/lessons/${L}`, asAdmin), params({ lessonId: L })));
    expect(a.data.canWrite).toBe(true);
    h.lecture.mockResolvedValueOnce(null);
    expect((await read(await lecture(appReq(`/admin/submissions/lessons/${L}`, asAdmin), params({ lessonId: L })))).status).toBe(404);
  });
  it("course strip and roster", async () => {
    expect((await read(await course(appReq(`/admin/submissions/courses/${K}`, asView), params({ courseId: K })))).data).toMatchObject({ v: 1, course: { title: "Foundations" }, totals: { roster: 3 }, canWrite: false });
    const r = await read(await roster(appReq(`/admin/submissions/roster?lesson=${L}&page=1&pageSize=20`, asView), noParams));
    expect(r.data).toMatchObject({ v: 1, total: 1, students: [{ id: "u1" }] });
    expect(h.roster).toHaveBeenCalledWith(L, { page: 1, pageSize: 20 });
    expect((await read(await roster(appReq(`/admin/submissions/roster`, asView), noParams))).status).toBe(400);
  });
});
