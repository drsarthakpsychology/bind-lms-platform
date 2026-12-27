import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
const told = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/lib/notify/tasks", () => ({ notifyTaskLive: told }));

import { cleanOpensAt, clearOpening, mayOpenNow, openDueLectures, openingTimes, OPENING_WORDS, setOpening } from "./lecture-opening";

const NOW = Date.parse("2026-12-28T06:00:00.000Z");
const AT = "2026-12-29T12:30:00.000Z";
let db: TestDb;
beforeEach(() => {
  told.mockClear();
  db = makeTestDb({ lessons: [{ id: "l1", status: "hidden" }], assignments: [{ id: "t1", lesson_id: "l1", is_published: true, due_at: "2027-01-10T00:00:00Z", submission_type: "text" }], admin_settings: [] });
});

describe("a lecture that opens by itself", () => {
  it("opens at its time, not before, tells about its task once, and only once", async () => {
    expect(await setOpening(db, "l1", AT, "me")).toEqual({ error: null });
    expect((await openingTimes(db)).get("l1")).toBe(AT);
    expect((await openDueLectures(db, NOW)).opened).toEqual([]);
    expect(db.tables.lessons![0]!.status).toBe("hidden");
    expect(await openDueLectures(db, Date.parse(AT))).toEqual({ opened: ["l1"], errors: [] });
    expect(db.tables.lessons![0]!.status).toBe("unlocked");
    expect(told).toHaveBeenCalledTimes(1);
    expect((await openDueLectures(db, Date.parse(AT) + 300_000)).opened).toEqual([]);
    expect((await openingTimes(db)).size).toBe(0);
  });
  it("opened or hidden by hand: the time is gone", async () => {
    await setOpening(db, "l1", AT, null);
    await clearOpening(db, "l1");
    expect((await openDueLectures(db, Date.parse(AT))).opened).toEqual([]);
  });
  it("could not be kept: it says so and breaks nothing", async () => {
    db.missing.add("admin_settings");
    expect(await setOpening(db, "l1", AT, null)).toEqual({ error: OPENING_WORDS.notSaved });
    expect((await openDueLectures(db, NOW)).opened).toEqual([]);
    expect((await openingTimes(db)).size).toBe(0);
    await clearOpening(db, "l1");
  });
  it("a deleted lecture leaves no time behind", async () => {
    await setOpening(db, "gone", AT, null);
    expect(await openDueLectures(db, Date.parse(AT))).toEqual({ opened: [], errors: [] });
    expect((await openingTimes(db)).size).toBe(0);
  });
  it("a time that is over or far away is refused", () => {
    expect(cleanOpensAt("2026-12-28T05:00:00Z", NOW)).toEqual({ ok: false, error: OPENING_WORDS.past });
    expect(cleanOpensAt("nonsense", NOW).ok).toBe(false);
    expect(cleanOpensAt("2029-12-28T05:00:00Z", NOW)).toEqual({ ok: false, error: OPENING_WORDS.far });
    expect(cleanOpensAt("2026-12-29T18:00:00+05:30", NOW)).toEqual({ ok: true, at: AT });
  });
});

describe("a video still being prepared", () => {
  const KEY = "lessons/11111111-1111-4111-8111-111111111111/source/a.mp4";
  beforeEach(() => {
    process.env.R2_BUCKET_NAME = "videos";
    Object.assign(db.tables.lessons![0]!, { title: "Mood", video_storage_path: KEY });
    db.tables.media_assets = [{ lesson_id: "l1", provider: "r2", bucket: "videos", key_prefix: KEY, master_playlist: null }];
  });
  it("its time comes and it still waits, then opens when ready", async () => {
    await setOpening(db, "l1", AT, null);
    expect(await openDueLectures(db, Date.parse(AT))).toEqual({ opened: [], errors: [] });
    expect(db.tables.lessons![0]!.status).toBe("hidden");
    db.tables.media_assets![0]!.master_playlist = "x/master.m3u8";
    expect((await openDueLectures(db, Date.parse(AT) + 1)).opened).toEqual(["l1"]);
  });
  it("not known if it is ready: nothing opens", async () => {
    await setOpening(db, "l1", AT, null);
    db.missing.add("media_assets");
    expect((await openDueLectures(db, Date.parse(AT))).opened).toEqual([]);
    expect(await mayOpenNow(db, "l1", null, NOW)).toEqual({ open: false, at: null, words: OPENING_WORDS.notChecked });
  });
  it("a video outside our storage has nothing to wait for", async () => {
    db.tables.media_assets![0]!.bucket = "elsewhere";
    expect(await mayOpenNow(db, "l1", null, NOW)).toEqual({ open: true });
  });
});
