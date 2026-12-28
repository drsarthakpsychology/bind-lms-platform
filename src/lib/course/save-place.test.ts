import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ db: null as unknown, ping: vi.fn() }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db, createClient: async () => h.db }));
vi.mock("@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions", () => ({ pingProgress: h.ping }));

import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";
import { playbackMedia } from "@/lib/media/playback";
import { placeKey } from "./lecture-place";
import { saveLecturePosition } from "./save-place";

const [U, L] = ["u1", "l1"];
const MIN = 60_000;
let db: TestDb;
const counted = () => (db.tables.progress![0] as { watched_seconds: number }).watched_seconds;
const reopens = async () => {
  const m = await playbackMedia(L, U);
  return m.ok ? m.resumeSeconds : null;
};

beforeEach(() => {
  h.db = db = makeTestDb({ lessons: [{ id: L, video_storage_path: "a.mp4", media_assets: null }], progress: [{ user_id: U, lesson_id: L, watched_seconds: 300 }], admin_settings: [] });
  // Counting trims a jump (progress-clamp.ts): here to 780 at most.
  h.ping.mockReset().mockImplementation(async (_l: string, w: number) => {
    (db.tables.progress![0] as { watched_seconds: number }).watched_seconds = Math.min(w, 780);
    return { ok: true };
  });
});

describe("where a lecture reopens", () => {
  it("is the true last place after a skip ahead, while the counted position stays trimmed", async () => {
    await saveLecturePosition(U, L, 2520.7, 3600);
    expect(h.ping).toHaveBeenCalledWith(L, 2520.7, 3600);
    expect(counted()).toBe(780);
    expect(await reopens()).toBe(2520);
  });

  it("is where they went back to, while the furthest point is what counts", async () => {
    await saveLecturePosition(U, L, 700, 3600, 0, 120);
    expect(h.ping).toHaveBeenCalledWith(L, 700, 3600);
    expect(await reopens()).toBe(120);
  });

  it("is the counted position when no place is kept or it cannot be read", async () => {
    expect(await reopens()).toBe(300);
    db.missing.add("admin_settings");
    expect(await saveLecturePosition(U, L, 600, 3600)).toEqual({ ok: true });
    expect(await reopens()).toBe(600);
  });

  it("keeps no place for a lecture the server refused, and starts again once progress is cleared", async () => {
    h.ping.mockResolvedValueOnce({ ok: false, retry: false });
    await saveLecturePosition(U, L, 900, 3600);
    expect(db.tables.admin_settings).toEqual([]);
    await saveLecturePosition(U, L, 900, 3600);
    db.tables.progress = [];
    expect(await reopens()).toBe(0);
  });

  it("a late save from an idle device never goes over a newer place", async () => {
    await saveLecturePosition(U, L, 700, 3600);
    h.ping.mockClear();
    expect(await saveLecturePosition(U, L, 600, 3600, 30 * MIN)).toEqual({ ok: true });
    expect(h.ping).not.toHaveBeenCalled();
    // Further than what is counted: it still counts, but the lecture does not reopen there.
    await saveLecturePosition(U, L, 750, 3600, 30 * MIN);
    expect(counted()).toBe(750);
    expect(await reopens()).toBe(700);
  });

  it("a late save with nothing newer is kept, with the time it was made", async () => {
    await saveLecturePosition(U, L, 600, 3600, 30 * MIN);
    expect(await reopens()).toBe(600);
    const row = db.tables.admin_settings!.find((r) => r.key === placeKey(U, L)) as { value: { at: number } };
    expect(Date.now() - row.value.at).toBeGreaterThanOrEqual(30 * MIN);
  });
});
