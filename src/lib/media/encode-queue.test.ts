import { describe, expect, it } from "vitest";
import { isUploadSourceKey, pickPending, type MediaRow } from "./encode-queue";

const C = "11111111-2222-3333-4444-555555555555";
const L1 = "aaaaaaaa-0000-0000-0000-000000000001";
const L2 = "aaaaaaaa-0000-0000-0000-000000000002";
const src = (n: string) => `lessons/${C}/source/${n}`;
const row = (over: Partial<MediaRow> = {}): MediaRow => ({ lesson_id: L1, provider: "r2", bucket: "videos", key_prefix: src("a.mp4"), master_playlist: null, ...over });

describe("isUploadSourceKey", () => {
  it("accepts only keys the website uploader makes", () => {
    expect(isUploadSourceKey(src("lecture-1.mp4"))).toBe(true);
    expect(isUploadSourceKey(`lessons/${L1}/hls`)).toBe(false);
    expect(isUploadSourceKey(`lessons/${C}/source/../x.mp4`)).toBe(false);
    expect(isUploadSourceKey(`lessons/${C}/source/..`)).toBe(false);
    expect(isUploadSourceKey("lessons/not-a-uuid/source/a.mp4")).toBe(false);
    expect(isUploadSourceKey(null)).toBe(false);
  });
});

describe("pickPending", () => {
  it("picks a website upload that has no ladder yet", () => {
    expect(pickPending([row()], [{ id: L1, video_storage_path: src("a.mp4") }])).toEqual([{ lessonId: L1, bucket: "videos", sourceKey: src("a.mp4") }]);
  });

  it("skips lectures that already have the ladder", () => {
    expect(pickPending([row({ master_playlist: `lessons/${L1}/hls/master.m3u8`, key_prefix: `lessons/${L1}/hls` })], [{ id: L1, video_storage_path: src("a.mp4") }])).toEqual([]);
  });

  it("skips an upload that a newer Replace video has overtaken", () => {
    expect(pickPending([row()], [{ id: L1, video_storage_path: src("b.mp4") }])).toEqual([]);
  });

  it("skips rows that are not on R2 or have no bucket, and lessons that are gone", () => {
    expect(pickPending([row({ provider: "supabase" }), row({ bucket: null }), row({ lesson_id: L2 })], [{ id: L1, video_storage_path: src("a.mp4") }])).toEqual([]);
  });
});
