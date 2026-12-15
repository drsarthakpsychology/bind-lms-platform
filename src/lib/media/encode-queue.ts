/**
 * Which lecture videos still need the quality ladder (1080p, 720p, 480p, 240p).
 *
 * "Add lesson" and "Replace video" on the website upload one source file to
 * `lessons/<courseId>/source/<name>` and record it on media_assets with no
 * master playlist, so it plays as that one file. scripts/encode-new-lectures.ts
 * (GitHub Actions "Lecture qualities") takes each one picked here and runs
 * scripts/publish-lecture.ts on it, which makes the same four qualities as
 * every other lecture.
 *
 * Pure: no database, no storage (tested in encode-queue.test.ts).
 */

export type MediaRow = {
  lesson_id: string;
  provider: string | null;
  bucket: string | null;
  key_prefix: string | null;
  master_playlist: string | null;
};

export type LessonRow = { id: string; video_storage_path: string | null };

export type EncodeJob = { lessonId: string; bucket: string; sourceKey: string };

const SOURCE_KEY = /^lessons\/[0-9a-f-]{36}\/source\/[A-Za-z0-9._-]+$/i;

/** A key the website uploader could have made (never a path someone typed). */
export function isUploadSourceKey(key: string | null | undefined): key is string {
  if (typeof key !== "string" || !SOURCE_KEY.test(key)) return false;
  const name = key.slice(key.lastIndexOf("/") + 1);
  return name !== "." && name !== "..";
}

/**
 * The uploads that still play as one file. Only when the lesson still points
 * at that same upload (a newer "Replace video" wins), on R2, with a bucket.
 */
export function pickPending(media: MediaRow[], lessons: LessonRow[]): EncodeJob[] {
  const current = new Map(lessons.map((l) => [l.id, l.video_storage_path]));
  const out: EncodeJob[] = [];
  for (const m of media) {
    if (m.master_playlist) continue;
    if (m.provider !== "r2" || !m.bucket) continue;
    if (!isUploadSourceKey(m.key_prefix)) continue;
    if (current.get(m.lesson_id) !== m.key_prefix) continue;
    out.push({ lessonId: m.lesson_id, bucket: m.bucket, sourceKey: m.key_prefix });
  }
  return out;
}
