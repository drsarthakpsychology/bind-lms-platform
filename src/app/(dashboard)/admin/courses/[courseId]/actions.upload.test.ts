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
  parts: new Map<string, { partNumber: number; etag: string; size: number }[]>(),
  completed: [] as { key: string; parts: { partNumber: number; etag: string }[] }[],
  aborted: [] as string[],
  signed: [] as { n: number; expires: number }[],
  created: [] as { key: string; type?: string }[],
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
  createR2MultipartUpload: async (_b: string, key: string, type?: string) => {
    h.created.push({ key, type });
    return "upload-1";
  },
  signR2UploadPartUrl: async (_b: string, key: string, uploadId: string, n: number, expires: number) => {
    h.signed.push({ n, expires });
    return `https://signed.example/${key}?uploadId=${uploadId}&partNumber=${n}`;
  },
  listR2UploadedParts: async (_b: string, _key: string, uploadId: string) => h.parts.get(uploadId) ?? [],
  completeR2MultipartUpload: async (_b: string, key: string, _u: string, parts: { partNumber: number; etag: string }[]) => {
    h.completed.push({ key, parts });
  },
  abortR2MultipartUpload: async (_b: string, _key: string, uploadId: string) => {
    h.aborted.push(uploadId);
  },
}));

import {
  attachVideoToLesson,
  cancelVideoUpload,
  createLessonWithVideo,
  finishVideoUpload,
  listVideoUploadParts,
  prepareVideoUpload,
  signVideoUploadParts,
  startVideoUpload,
} from "./actions";

const OLD = "lessons/c1/source/old-lecture.mp4";
const NEW = "lessons/c1/source/new-lecture.mp4";
const noTech = (s: string | null | undefined) => expect(s ?? "").not.toMatch(/R2|bucket|\(\d{3}\)|[–—]/);

beforeEach(() => {
  process.env.R2_BUCKET_NAME = "videos";
  h.heads = new Map();
  h.signThrows = false;
  h.lessonDefault = null;
  h.superAdmin = true;
  h.parts = new Map();
  h.completed = [];
  h.aborted = [];
  h.signed = [];
  h.created = [];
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

describe("upload in parts (server side)", () => {
  const MB = 1024 * 1024;
  it("small files keep the single link; large ones start parts sized for storage limits", async () => {
    const small = await startVideoUpload("c1", "a.mp4", 5 * MB, "video/mp4");
    expect(small).toMatchObject({ ok: true, mode: "single" });
    const large = await startVideoUpload("c1", "b.mp4", 1000 * MB, "video/mp4");
    expect(large).toMatchObject({ ok: true, mode: "parts", uploadId: "upload-1", partSize: 16 * MB, partCount: 63 });
    expect(h.created[0].type).toBe("video/mp4");
    const huge = await startVideoUpload("c1", "c.mp4", 300 * 1024 * MB, "text/html");
    if (!huge.ok || huge.mode !== "parts") throw new Error("expected parts");
    expect(huge.partCount).toBeLessThanOrEqual(9000);
    expect(huge.partSize * huge.partCount).toBeGreaterThanOrEqual(300 * 1024 * MB);
    expect(h.created[1].type).toBeUndefined(); // only video types are passed on
  });

  it("every step needs a Super Admin", async () => {
    h.superAdmin = false;
    expect(await startVideoUpload("c1", "b.mp4", 100 * MB, "video/mp4")).toEqual({ ok: false, error: "Not authorized." });
    expect(await signVideoUploadParts("c1", NEW, "upload-1", [1])).toEqual({ ok: false, error: "Not authorized." });
    expect(await listVideoUploadParts("c1", NEW, "upload-1")).toEqual({ ok: false, error: "Not authorized." });
    expect(await finishVideoUpload("c1", NEW, "upload-1", 1)).toEqual({ ok: false, error: "Not authorized." });
    expect(await cancelVideoUpload("c1", NEW, "upload-1")).toEqual({ ok: false });
    expect(h.signed).toEqual([]);
    expect(h.aborted).toEqual([]);
  });

  it("signs a few short-lived part links, only for this course's keys", async () => {
    const r = await signVideoUploadParts("c1", NEW, "upload-1", [1, 2, 2, 3]);
    expect(r.ok).toBe(true);
    if (r.ok) expect(Object.keys(r.urls)).toEqual(["1", "2", "3"]);
    expect(h.signed.every((s) => s.expires <= 900)).toBe(true);
    const signedBefore = h.signed.length;
    expect((await signVideoUploadParts("c2", NEW, "upload-1", [1])).ok).toBe(false);
    expect((await signVideoUploadParts("c1", "lessons/c1/source/../../x", "upload-1", [1])).ok).toBe(false);
    expect((await signVideoUploadParts("c1", NEW, "upload-1", Array.from({ length: 50 }, (_, i) => i + 1))).ok).toBe(false);
    expect((await signVideoUploadParts("c1", NEW, "upload-1", [0])).ok).toBe(false);
    expect((await signVideoUploadParts("c1", NEW, "bad id\n", [1])).ok).toBe(false);
    expect(h.signed.length).toBe(signedBefore);
  });

  it("finish joins only when every part is stored, using the stored receipts", async () => {
    h.parts.set("upload-1", [
      { partNumber: 1, etag: '"e1"', size: 10 },
      { partNumber: 3, etag: '"e3"', size: 10 },
    ]);
    const missing = await finishVideoUpload("c1", NEW, "upload-1", 3);
    expect(missing.ok).toBe(false);
    if (!missing.ok) noTech(missing.error);
    expect(h.completed).toEqual([]);
    expect(await listVideoUploadParts("c1", NEW, "upload-1")).toEqual({ ok: true, parts: [1, 3] });

    h.parts.get("upload-1")!.push({ partNumber: 2, etag: '"e2"', size: 10 });
    h.parts.get("upload-1")!.sort((a, b) => a.partNumber - b.partNumber);
    expect(await finishVideoUpload("c1", NEW, "upload-1", 3)).toEqual({ ok: true });
    expect(h.completed[0]).toEqual({
      key: NEW,
      parts: [
        { partNumber: 1, etag: '"e1"' },
        { partNumber: 2, etag: '"e2"' },
        { partNumber: 3, etag: '"e3"' },
      ],
    });
  });

  it("cancel abandons the upload", async () => {
    expect(await cancelVideoUpload("c1", NEW, "upload-1")).toEqual({ ok: true });
    expect(h.aborted).toEqual(["upload-1"]);
    expect(await cancelVideoUpload("c9", NEW, "upload-1")).toEqual({ ok: false });
  });
});
