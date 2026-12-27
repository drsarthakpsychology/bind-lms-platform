import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_TOKEN, STUDENT_TOKEN, appReq, params, read } from "@/lib/app-api/test-kit";

/**
 * A new recording from the app on a course with a running cohort: the real
 * website action (createLessonWithVideo) and the real cohort rules run here,
 * only storage is faked. Without a cohort choice the save is refused with
 * the website's words; with one, the lecture is shared with that cohort only.
 */
const COURSE = "55555555-5555-4555-8555-555555555555";
const RUNNING = "44444444-4444-4444-8444-444444444444";
const OTHER = "43444444-4444-4444-8444-444444444444";
const ENDED = "42444444-4444-4444-8444-444444444444";
const KEY = `lessons/${COURSE}/source/11111111-2222-4333-8444-555555555555-week1.mp4`;

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/media/r2", () => ({
  readR2Piece: async () => new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0]), headR2Object: async (_b: string, key: string) => (key === KEY ? 1234 : null),
  signR2UploadUrl: async () => "https://signed.example/x",
  createR2MultipartUpload: async () => "upload-1",
  signR2UploadPartUrl: async () => "https://signed.example/p",
  listR2UploadedParts: async () => [],
  completeR2MultipartUpload: async () => undefined,
  abortR2MultipartUpload: async () => undefined,
}));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { GET as choices } from "./[id]/cohorts/route";
import { POST as newLesson } from "./[id]/lessons/route";

const asAdmin = { token: ADMIN_TOKEN };
const id = params({ id: COURSE });

beforeEach(() => {
  process.env.R2_BUCKET_NAME = "lectures";
  resetGuard({
    admin_audit_log: [],
    courses: [{ id: COURSE, title: "Clinical Psychology in Practice", is_published: true }],
    cohorts: [
      { id: RUNNING, name: "Cohort Two", status: "active", course_id: COURSE, created_at: "2026-11-01T00:00:00Z" },
      { id: ENDED, name: "Cohort One", status: "ended", course_id: COURSE, created_at: "2026-06-01T00:00:00Z" },
    ],
    lessons: [],
    lesson_cohorts: [],
    media_assets: [],
    assignments: [],
  });
  clearDeviceCache();
});

describe("GET /admin/courses/:id/cohorts", () => {
  it("offers the running cohorts only, the only one picked at the start", async () => {
    const r = await read(await choices(appReq(`/admin/courses/${COURSE}/cohorts`, asAdmin), id));
    expect(r.status).toBe(200);
    expect(r.data).toEqual({ cohorts: [{ id: RUNNING, name: "Cohort Two" }], choice: RUNNING, all: null });
  });
  it("two running cohorts: nothing picked, and All cohorts is offered", async () => {
    G.db.tables.cohorts.push({ id: OTHER, name: "Cohort Three", status: "upcoming", course_id: COURSE, created_at: "2026-12-01T00:00:00Z" });
    const r = await read(await choices(appReq(`/admin/courses/${COURSE}/cohorts`, asAdmin), id));
    expect(r.data).toMatchObject({ choice: null, all: "all" });
    expect(r.data.cohorts).toHaveLength(2);
  });
  it("a student cannot ask", async () => {
    expect((await choices(appReq(`/admin/courses/${COURSE}/cohorts`, { token: STUDENT_TOKEN }), id)).status).toBe(403);
  });
});

describe("POST /admin/courses/:id/lessons with a running cohort", () => {
  it("refuses a lecture with no cohort choice, in the website's words, and saves nothing", async () => {
    const r = await read(await newLesson(appReq(`/admin/courses/${COURSE}/lessons`, { ...asAdmin, body: { title: "Week 1", week: 1, videoKey: KEY } }), id));
    expect(r.status).toBe(400);
    expect(r.error?.message).toBe("Pick which batch this recording is for.");
    expect(G.db.tables.lessons).toHaveLength(0);
  });
  it("refuses an ended cohort", async () => {
    const r = await read(await newLesson(appReq(`/admin/courses/${COURSE}/lessons`, { ...asAdmin, body: { title: "Week 1", week: 1, videoKey: KEY, shareWith: ENDED } }), id));
    expect(r.status).toBe(400);
    expect(G.db.tables.lessons).toHaveLength(0);
  });
  it("saves the lecture and shares it with the picked cohort only", async () => {
    const r = await read(await newLesson(appReq(`/admin/courses/${COURSE}/lessons`, { ...asAdmin, body: { title: "Week 1", week: 1, videoKey: KEY, shareWith: RUNNING } }), id));
    expect(r.status).toBe(200);
    expect(r.data.notice).toBe("Uploaded for Cohort Two.");
    const made = G.db.tables.lessons.find((l) => l.id === r.data.id)!;
    expect(made).toMatchObject({ course_id: COURSE, title: "Week 1", video_storage_path: KEY });
    expect(G.db.tables.lesson_cohorts).toEqual([expect.objectContaining({ lesson_id: r.data.id, cohort_id: RUNNING })]);
  });
});
