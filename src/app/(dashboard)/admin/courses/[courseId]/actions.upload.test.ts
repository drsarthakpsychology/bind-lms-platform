import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));

const h = vi.hoisted(() => ({
  db: null as unknown as TestDb,
  heads: new Map<string, number>(),
  signThrows: false,
  lessonDefault: null as string | null,
  superAdmin: true,
}));
vi.mock("@/lib/auth/guards", () => ({
  requireSuperAdmin: async () => (h.superAdmin ? { id: "me", role: "admin" } : null),
  requireAdmin: async () => ({ id: "me", role: "admin" }),
}));
function from(t: string) {
  const q = h.db.from(t);
  if (t === "lessons" && h.lessonDefault) {
    // Imitate the column default the database fills in on insert.
    const insert = q.insert.bind(q);
    (q as unknown as { insert: typeof insert }).insert = (p) => insert({ status: h.lessonDefault, ...(p as object) });
  }
  return q;
}
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({ from }), createAdminClient: () => ({ from }) }));
vi.mock("@/lib/cohorts/admin-data", () => ({ loadCourseCohorts: async () => ({ ready: false, cohorts: [] }) }));
vi.mock("@/lib/media/r2", () => ({
  headR2Object: async (_b: string, key: string) => h.heads.get(key) ?? null,
  signR2UploadUrl: async (_b: string, key: string) => {
    if (h.signThrows) throw new Error("InvalidAccessKeyId: R2 said 403");
    return `https://signed.example/${key}`;
  },
}));

import { attachVideoToLesson, createLessonWithVideo, prepareVideoUpload } from "./actions";

const OLD = "lessons/c1/source/old-lecture.mp4";
const NEW = "lessons/c1/source/new-lecture.mp4";
const noTech = (s: string | null | undefined) => expect(s ?? "").not.toMatch(/R2|bucket|\(\d{3}\)|[–—]/);

beforeEach(() => {
  process.env.R2_BUCKET_NAME = "videos";
  h.heads = new Map();
  h.signThrows = false;
  h.lessonDefault = null;
  h.superAdmin = true;
  h.db = makeTestDb({
    lessons: [{ id: "l1", course_id: "c1", video_storage_path: OLD, video_status: "ready", status: "unlocked" }],
    media_assets: [{ id: "m1", lesson_id: "l1", key_prefix: OLD, master_playlist: "hls/master.m3u8" }],
  });
});

describe("prepareVideoUpload", () => {
  it("signs a key inside this course only after the Super Admin check", async () => {
    const r = await prepareVideoUpload("c1", "My Lecture (final).mp4");
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.key).toMatch(/^lessons\/c1\/source\/[0-9a-f-]+-My_Lecture__final_.mp4$/);
    h.superAdmin = false;
    expect(await prepareVideoUpload("c1", "x.mp4")).toEqual({ ok: false, error: "Not authorized." });
  });
  it("never shows storage names or raw errors", async () => {
    delete process.env.R2_BUCKET_NAME;
    const a = await prepareVideoUpload("c1", "x.mp4");
    expect(a.ok).toBe(false);
    if (!a.ok) noTech(a.error);
    process.env.R2_BUCKET_NAME = "videos";
    h.signThrows = true;
    const b = await prepareVideoUpload("c1", "x.mp4");
    expect(b.ok).toBe(false);
    if (!b.ok) {
      noTech(b.error);
      expect(b.error).not.toMatch(/InvalidAccessKeyId/);
    }
  });
});

describe("attachVideoToLesson (Replace video)", () => {
  it("a replace whose file never arrived keeps the old video and its status", async () => {
    const r = await attachVideoToLesson("l1", "c1", NEW);
    expect(r.error).toBeTruthy();
    noTech(r.error);
    expect(h.db.tables.lessons[0]).toMatchObject({ video_storage_path: OLD, video_status: "ready" });
    expect(h.db.tables.media_assets[0]).toMatchObject({ key_prefix: OLD, master_playlist: "hls/master.m3u8" });
    expect(h.db.log).toEqual([]);
  });
  it("refuses a key from another course without looking it up", async () => {
    h.heads.set("lessons/other/source/x.mp4", 10);
    const r = await attachVideoToLesson("l1", "c1", "lessons/other/source/x.mp4");
    expect(r.error).toBeTruthy();
    expect(h.db.tables.lessons[0].video_storage_path).toBe(OLD);
  });
  it("a replace that arrived switches the lesson to the new file", async () => {
    h.heads.set(NEW, 1234);
    expect(await attachVideoToLesson("l1", "c1", NEW)).toEqual({ error: null });
    expect(h.db.tables.lessons[0]).toMatchObject({ video_storage_path: NEW, video_status: "ready" });
    expect(h.db.tables.media_assets[0]).toMatchObject({ key_prefix: NEW });
  });
});

describe("createLessonWithVideo says whether students can watch it", () => {
  const form = (key: string) => {
    const fd = new FormData();
    fd.set("title", "Interviewing");
    fd.set("videoPath", key);
    fd.set("orderIndex", "2");
    fd.set("week", "1");
    return fd;
  };
  it("a lesson that lands as Yet to be live reports live, with its id", async () => {
    h.heads.set(NEW, 99);
    h.lessonDefault = "live";
    const r = await createLessonWithVideo("c1", { error: null }, form(NEW));
    expect(r.error).toBeNull();
    expect(r.lessonStatus).toBe("live");
    expect(h.db.tables.lessons.find((l) => l.id === r.lessonId)).toMatchObject({ title: "Interviewing", status: "live" });
  });
  it("no status on the row means unlocked", async () => {
    h.heads.set(NEW, 99);
    const r = await createLessonWithVideo("c1", { error: null }, form(NEW));
    expect(r.lessonStatus).toBe("unlocked");
  });
  it("a file that never arrived: plain words, no lesson made", async () => {
    const r = await createLessonWithVideo("c1", { error: null }, form(NEW));
    expect(r.error).toBeTruthy();
    noTech(r.error);
    expect(h.db.tables.lessons).toHaveLength(1);
  });
});
