import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));

import { filesOfLectures, noteSaved, noteUpload, removeFiles, retireFiles, stillUsed, sweepLectureFiles, type VideoStore } from "./lecture-files";

const C = "11111111-1111-4111-8111-111111111111";
const L = "22222222-2222-4222-8222-222222222222";
const SRC = `lessons/${C}/source/a.mp4`;
const NEW = `lessons/${C}/source/b.mp4`;
const DIR = `lessons/${L}/hls-17`;
const NOW = Date.parse("2026-12-28T06:00:00Z");
const DAY = 86_400_000;

let db: TestDb;
let gone: string[];
let store: VideoStore;
beforeEach(() => {
  process.env.R2_BUCKET_NAME = "videos";
  gone = [];
  store = {
    removeFile: async (_b, k) => void gone.push(k),
    removeFolder: async (_b, k) => void gone.push(k),
    dropUpload: async (_b, _k, u) => void gone.push(`upload:${u}`),
  };
  db = makeTestDb({
    lessons: [{ id: L, course_id: C, video_storage_path: `${DIR}/master.m3u8`, video_provider: "r2", video_bucket: "videos" }],
    media_assets: [{ lesson_id: L, provider: "r2", bucket: "videos", key_prefix: DIR, master_playlist: `${DIR}/master.m3u8` }],
    lecture_files: [{ storage_key: SRC, bucket: "videos", lesson_id: L, state: "saved", touched_at: new Date(NOW).toISOString() }],
  });
});

describe("deleting a lecture takes its files with it", () => {
  it("the qualities and the original both go, once no lecture plays them", async () => {
    const files = await filesOfLectures(db, [L]);
    expect(files.map((f) => f.key).sort()).toEqual([SRC, `${DIR}/`].sort());
    db.tables.lessons = [];
    db.tables.media_assets = [];
    expect(await removeFiles(db, files, store, NOW)).toEqual({ gone: 2, left: 0 });
    expect(gone.sort()).toEqual([SRC, `${DIR}/`].sort());
    expect(db.tables.lecture_files).toEqual([]);
  });
  it("nothing goes while a lecture still plays it, or when that could not be checked", async () => {
    await removeFiles(db, [{ bucket: "videos", key: `${DIR}/` }], store, NOW);
    expect(gone).toEqual([]);
    db.missing.add("media_assets");
    expect(await stillUsed(db, `lessons/${C}/source/none.mp4`)).toBe(true);
  });
  it("another bucket is never touched", async () => {
    await removeFiles(db, [{ bucket: "backups", key: `lessons/${C}/source/z.mp4` }], store, NOW);
    expect(gone).toEqual([]);
  });
  it("works before the database step: the lecture itself says what it holds", async () => {
    db.missing.add("lecture_files");
    const files = await filesOfLectures(db, [L]);
    expect(files.map((f) => f.key)).toEqual([`${DIR}/`]);
    db.tables.lessons = [];
    db.tables.media_assets = [];
    expect((await removeFiles(db, files, store, NOW)).gone).toBe(1);
  });
  it("what the storage would not remove stays on the list for the tidy", async () => {
    db.tables.lessons = [];
    db.tables.media_assets = [];
    const down: VideoStore = { ...store, removeFile: async () => Promise.reject(new Error("down")) };
    expect(await removeFiles(db, [{ bucket: "videos", key: SRC }], down, NOW)).toEqual({ gone: 0, left: 1 });
    expect(db.tables.lecture_files![0]).toMatchObject({ storage_key: SRC, state: "dropped" });
    expect((await sweepLectureFiles(db, store, NOW + 1000)).removed).toBe(1);
    expect(gone).toEqual([SRC]);
  });
});

describe("the tidy", () => {
  it("half uploads go after 7 days, not before", async () => {
    await noteUpload(db, { key: NEW, bucket: "videos", courseId: C, uploadId: "u1", fileName: "b.mp4", size: 5, by: null }, NOW);
    expect((await sweepLectureFiles(db, store, NOW + 6 * DAY)).removed).toBe(0);
    expect((await sweepLectureFiles(db, store, NOW + 8 * DAY)).removed).toBe(1);
    expect(gone).toEqual(["upload:u1", NEW]);
  });
  it("a replaced video goes after 2 days, the new one stays", async () => {
    const before = await filesOfLectures(db, [L]);
    db.tables.lessons![0]!.video_storage_path = NEW;
    Object.assign(db.tables.media_assets![0]!, { key_prefix: NEW, master_playlist: null });
    await noteSaved(db, { key: NEW, bucket: "videos", courseId: C, lessonId: L }, NOW);
    await retireFiles(db, before, NEW, NOW);
    expect((await sweepLectureFiles(db, store, NOW + DAY)).removed).toBe(0);
    expect((await sweepLectureFiles(db, store, NOW + 3 * DAY)).removed).toBe(2);
    expect(gone.sort()).toEqual([SRC, `${DIR}/`].sort());
    expect(db.tables.lecture_files!.map((f) => [f.storage_key, f.state])).toEqual([[NEW, "saved"]]);
  });
  it("a file that is played after all is kept and counts as saved", async () => {
    db.tables.lessons![0]!.video_storage_path = SRC;
    Object.assign(db.tables.lecture_files![0]!, { state: "arrived" });
    await sweepLectureFiles(db, store, NOW + 30 * DAY);
    expect(gone).toEqual([]);
    expect(db.tables.lecture_files![0]!.state).toBe("saved");
  });
  it("goes on until nothing is left, not a few each time; what the storage refuses is asked once a day", async () => {
    db.tables.lecture_files = Array.from({ length: 60 }, (_, i) => ({ storage_key: `lessons/${C}/source/x${i}.mp4`, bucket: "videos", state: "dropped", upload_id: null, touched_at: new Date(NOW - DAY).toISOString() }));
    let asked = 0;
    const one: VideoStore = { ...store, removeFile: async (b, k) => (k.endsWith("x3.mp4") ? (asked++, Promise.reject(new Error("no"))) : store.removeFile(b, k)) };
    expect(await sweepLectureFiles(db, one, NOW, 10)).toEqual({ removed: 59, left: 1, errors: [expect.stringMatching(/1 video files/)] });
    expect(asked).toBe(1);
    // It stands at the end of the line now, and a list full of such ones does not stop the others the next day.
    db.tables.lecture_files!.push({ storage_key: `lessons/${C}/source/y.mp4`, bucket: "videos", state: "dropped", upload_id: null, touched_at: new Date(NOW - 1).toISOString() });
    expect((await sweepLectureFiles(db, one, NOW + DAY, 1)).removed).toBe(1);
  });
  it("a file is kept while a lecture waits to play it, and when that could not be read", async () => {
    db.tables.admin_settings = [{ key: `lecture_next:${L}`, value: { key: NEW, bucket: "videos", at: "", ready: { prefix: `lessons/${L}/hls-99`, seconds: 5 } } }];
    expect(await stillUsed(db, NEW)).toBe(true);
    expect(await stillUsed(db, `lessons/${L}/hls-99/`)).toBe(true);
    db.missing.add("admin_settings");
    db.tables.lecture_files = [{ storage_key: NEW, bucket: "videos", state: "replaced", upload_id: null, touched_at: new Date(NOW - 9 * DAY).toISOString() }];
    expect(await sweepLectureFiles(db, store, NOW)).toMatchObject({ removed: 0, left: 1 });
    expect(gone).toEqual([]);
  });
  it("before the database step the tidy is quiet; a real fault is told", async () => {
    db.missing.add("lecture_files");
    expect(await sweepLectureFiles(db, store, NOW)).toEqual({ removed: 0, left: 0, errors: [] });
    const broken = { from: () => ({ select: () => ({ in: () => ({ lt: () => ({ order: () => ({ limit: async () => ({ data: null, error: { code: "57014", message: "timeout" } }) }) }) }) }) }) };
    expect((await sweepLectureFiles(broken, store, NOW)).errors.length).toBeGreaterThan(0);
  });
  it("saved originals are never tidied away", async () => {
    await sweepLectureFiles(db, store, NOW + 900 * DAY);
    expect(gone).toEqual([]);
  });
});
