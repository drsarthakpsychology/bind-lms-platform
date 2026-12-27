import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
const tell = vi.hoisted(() => vi.fn(async (v: { title: string }) => ({ sent: v ? 1 : 0, error: null })));
vi.mock("@/lib/ops/alerts", () => ({ reportLateVideo: tell }));

import { dropNext, prepareAgain, prepStateOf, provenReady, putNext, startPrep, switchReadyVideos, switchToNext, tellLateVideos, type VideoReader } from "./lecture-prep";
import { inTurn, LATE_MS, MOST_TRIES, nextFrom, prepFrom, type Prep } from "./lecture-settings";
import { sweepLectureFiles } from "./lecture-files";

const C = "11111111-1111-4111-8111-111111111111";
const L = "22222222-2222-4222-8222-222222222222";
const OLD = `lessons/${C}/source/old.mp4`;
const NEW = `lessons/${C}/source/new.mp4`;
const DIR = `lessons/${L}/hls-1`;
const FRESH = `lessons/${L}/hls-2`;
const NOW = Date.parse("2026-12-28T06:00:00Z");
const DAY = 86_400_000;

let db: TestDb;
let files: Map<string, string>;
const read: VideoReader = { text: async (_b, k) => files.get(k) ?? null, size: async (_b, k) => files.get(k)?.length ?? null };
const row = (key: string) => db.tables.admin_settings!.find((r) => r.key === `${key}:${L}`)?.value as Record<string, unknown> | undefined;
/** What the job writes when it has made the qualities. */
const jobDone = () => Object.assign(row("lecture_next")!, { ready: { prefix: FRESH, seconds: 5400 } });

beforeEach(() => {
  process.env.R2_BUCKET_NAME = "videos";
  tell.mockClear();
  files = new Map([
    [`${FRESH}/master.m3u8`, "#EXTM3U\n#EXT-X-STREAM-INF:BANDWIDTH=1\nhls_720/index.m3u8\n#EXT-X-STREAM-INF:BANDWIDTH=2\nhls_240/index.m3u8\n"],
    ...["hls_720", "hls_240"].flatMap((r): [string, string][] => [
      [`${FRESH}/${r}/index.m3u8`, "#EXTM3U\n#EXTINF:6,\nseg_0000.ts\n#EXTINF:6,\nseg_0001.ts\n#EXT-X-ENDLIST\n"],
      [`${FRESH}/${r}/seg_0000.ts`, "x"],
      [`${FRESH}/${r}/seg_0001.ts`, "x"],
    ]),
  ]);
  db = makeTestDb({
    lessons: [{ id: L, title: "Mood", course_id: C, status: "unlocked", video_storage_path: OLD, video_provider: "r2", video_bucket: "videos" }],
    media_assets: [{ lesson_id: L, provider: "r2", bucket: "videos", key_prefix: DIR, master_playlist: `${DIR}/master.m3u8`, duration_seconds: 60 }],
    lecture_files: [],
    admin_settings: [],
  });
});
const plays = () => db.tables.media_assets![0]!.master_playlist ?? db.tables.lessons![0]!.video_storage_path;
const put = () => putNext(db, L, C, { key: NEW, bucket: "videos" }, null, NOW);

describe("a new video for an open lecture", () => {
  it.each([["with the list of files", false], ["before the database step", true]])("the old one plays until the new one is proven ready, then it changes by itself (%s)", async (_n, before) => {
    if (before) db.missing.add("lecture_files");
    expect(await put()).toBe(true);
    expect(plays()).toBe(`${DIR}/master.m3u8`);
    expect(await switchReadyVideos(db, read, NOW)).toEqual({ changed: [], errors: [] });
    jobDone();
    expect((await prepStateOf(db, L, NOW))).toEqual({ kind: "next", ready: true, late: false, failed: false });
    // Not whole in the storage: nothing changes.
    const piece = `${FRESH}/hls_240/seg_0001.ts`;
    files.delete(piece);
    expect((await switchReadyVideos(db, read, NOW)).errors).toHaveLength(1);
    expect(plays()).toBe(`${DIR}/master.m3u8`);
    files.set(piece, "x");
    expect(await switchReadyVideos(db, read, NOW)).toEqual({ changed: [L], errors: [] });
    expect(plays()).toBe(`${FRESH}/master.m3u8`);
    expect(db.tables.lessons![0]).toMatchObject({ video_storage_path: NEW, status: "unlocked" });
    expect(db.tables.media_assets![0]!.duration_seconds).toBe(5400);
    expect(db.tables.admin_settings).toEqual([]);
  });
  it("the old files leave two days after the change, the new ones stay", async () => {
    await put();
    const gone: string[] = [];
    const store = { removeFile: async (_b: string, k: string) => void gone.push(k), removeFolder: async (_b: string, k: string) => void gone.push(k), dropUpload: async () => undefined };
    await sweepLectureFiles(db, store, NOW + 30 * DAY);
    expect(gone).toEqual([]);
    jobDone();
    await switchReadyVideos(db, read, NOW + 30 * DAY);
    await sweepLectureFiles(db, store, NOW + 31 * DAY);
    expect(gone).toEqual([]);
    await sweepLectureFiles(db, store, NOW + 33 * DAY);
    expect(gone.sort()).toEqual([OLD, `${DIR}/`].sort());
  });
  it("a change that stops in the middle is finished by the next run", async () => {
    await put();
    jobDone();
    let broken = true;
    const flaky = { from: (t: string) => (t === "lessons" && broken ? { ...db.from(t), update: () => ({ eq: async () => ({ error: { message: "down" } }) }), select: (c: string) => db.from(t).select(c) } : db.from(t)) };
    expect(await switchToNext(flaky, L, { read, now: NOW })).toBe("failed");
    broken = false;
    expect(await switchToNext(db, L, { read, now: NOW })).toBe("done");
    expect(plays()).toBe(`${FRESH}/master.m3u8`);
    expect(db.tables.lecture_files!.filter((f) => f.state === "replaced").map((f) => f.storage_key).sort()).toEqual([OLD, `${DIR}/`].sort());
  });
  it("it failed: the old one stays and he is told once for this try; try again starts anew", async () => {
    await put();
    Object.assign(row("lecture_prep")!, { tries: 1, failedAt: new Date(NOW).toISOString() });
    expect(await prepStateOf(db, L, NOW)).toEqual({ kind: "next", ready: false, late: true, failed: true });
    await tellLateVideos(db, NOW);
    expect(tell).toHaveBeenCalledWith({ title: "Mood", failed: true, replaces: true, once: `${NEW}:${new Date(NOW).toISOString()}` });
    expect(plays()).toBe(`${DIR}/master.m3u8`);
    expect(await prepareAgain(db, L, "next", NOW + 1)).toBe(true);
    expect(prepFrom(row("lecture_prep"))).toMatchObject({ key: NEW, tries: 0, failedAt: null });
    expect(await dropNext(db, L, NOW)).toBe(true);
    expect(await prepStateOf(db, L, NOW)).toBeNull();
  });
  it("used before it was ready: its old files leave only after the qualities exist", async () => {
    await put();
    expect(await switchToNext(db, L, { read, now: NOW })).toBe("not_ready");
    expect(await switchToNext(db, L, { read, anyway: true, now: NOW })).toBe("done");
    expect(plays()).toBe(NEW);
    await tellLateVideos(db, NOW + LATE_MS + 1);
    expect(tell).not.toHaveBeenCalled(); // open already: he knows
    expect(db.tables.lecture_files!.some((f) => f.state === "replaced")).toBe(false);
    Object.assign(db.tables.media_assets![0]!, { key_prefix: FRESH, master_playlist: `${FRESH}/master.m3u8` });
    await tellLateVideos(db, NOW + DAY);
    expect(db.tables.lecture_files!.filter((f) => f.state === "replaced").map((f) => f.storage_key).sort()).toEqual([OLD, `${DIR}/`].sort());
    expect(db.tables.admin_settings).toEqual([]);
  });
  it("replaced again while the first still waits: the first makes room", async () => {
    await put();
    const third = `lessons/${C}/source/third.mp4`;
    await putNext(db, L, C, { key: third, bucket: "videos" }, null, NOW);
    expect(nextFrom(row("lecture_next"))!.key).toBe(third);
    expect(db.tables.lecture_files!.find((f) => f.storage_key === NEW)!.state).toBe("replaced");
  });
});

describe("a new lecture that waits", () => {
  beforeEach(() => {
    Object.assign(db.tables.lessons![0]!, { status: "hidden" });
    Object.assign(db.tables.media_assets![0]!, { key_prefix: OLD, master_playlist: null });
  });
  it("he may decide after 8 hours, after a failure, or when nobody knows since when", async () => {
    await startPrep(db, L, OLD, NOW);
    expect(await prepStateOf(db, L, NOW + LATE_MS - 1)).toEqual({ kind: "new", ready: false, late: false, failed: false });
    expect(await prepStateOf(db, L, NOW + LATE_MS)).toMatchObject({ late: true, failed: false });
    db.tables.admin_settings = [];
    expect(await prepStateOf(db, L, NOW)).toMatchObject({ late: true });
    db.missing.add("media_assets");
    expect(await prepStateOf(db, L, NOW)).toBe("unknown");
  });
  it("told when late, not before; done or deleted: cleared", async () => {
    await startPrep(db, L, OLD, NOW);
    await tellLateVideos(db, NOW + LATE_MS - 1);
    expect(tell).not.toHaveBeenCalled();
    expect((await tellLateVideos(db, NOW + LATE_MS)).told).toBe(1);
    db.tables.lessons = [];
    await tellLateVideos(db, NOW + LATE_MS);
    expect(db.tables.admin_settings).toEqual([]);
  });
});

describe("proven ready", () => {
  it("no master, an unfinished list or a strange path: no", async () => {
    expect(await provenReady(read, "videos", FRESH)).toBe(true);
    files.set(`${FRESH}/hls_720/index.m3u8`, "#EXTM3U\nseg_0000.ts\n");
    expect(await provenReady(read, "videos", FRESH)).toBe(false);
    files.set(`${FRESH}/master.m3u8`, "../x.m3u8");
    expect(await provenReady(read, "videos", FRESH)).toBe(false);
    files.clear();
    expect(await provenReady(read, "videos", FRESH)).toBe(false);
  });
});

describe("the order of the job", () => {
  it("one bad video never holds up the others, and is left alone after some failures", () => {
    const job = (id: string) => ({ lessonId: id, sourceKey: `k-${id}` });
    const p = (id: string, tries: number, since: string): [string, Prep] => [id, { key: `k-${id}`, since, tries, failedAt: null }];
    const preps = new Map([p("bad", 1, "2026-01-01"), p("late", 0, "2026-01-02"), p("new", 0, "2026-01-03"), p("lost", MOST_TRIES, "2026-01-01")]);
    expect(inTurn([job("bad"), job("new"), job("lost"), job("late")], preps).map((j) => j.lessonId)).toEqual(["late", "new", "bad"]);
    // A count that belongs to an earlier video of the lecture does not count.
    expect(inTurn([{ lessonId: "lost", sourceKey: "another" }], preps)).toHaveLength(1);
  });
});
