import "server-only";

import { isUploadSourceKey } from "./encode-queue";
import { NEXT, nextFrom } from "./lecture-settings";

/**
 * Which video files belong to which lecture, so they leave the storage when nobody needs them: an upload that was
 * never finished or never saved, a video that was replaced, a lecture that was deleted.
 *
 * The list is the table lecture_files (supabase/migrations_pending/2026_12_28_lecture_files.sql). Before that step
 * every note here is quiet and does nothing; a deleted lecture's files are then found from the lecture itself.
 * Nothing is removed while a lecture still points at it, or while that could not be checked.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the untyped Supabase client, or a fake in tests
type Db = { from: (t: string) => any };

/** A single file, or a folder of quality copies (ends with "/"). */
export type StoredVideo = { bucket: string; key: string };

export type VideoStore = {
  removeFile: (bucket: string, key: string) => Promise<unknown>;
  removeFolder: (bucket: string, folder: string) => Promise<unknown>;
  dropUpload: (bucket: string, key: string, uploadId: string) => Promise<unknown>;
};

/** The real storage. Loaded when needed, so pages that only read lectures never load it. */
export async function r2VideoStore(): Promise<VideoStore> {
  const r2 = await import("./r2");
  return { removeFile: r2.deleteR2Object, removeFolder: r2.deleteR2Folder, dropUpload: r2.abortR2MultipartUpload };
}

const DAY = 86_400_000;
/** The storage itself drops an unfinished upload after 7 days, so it can be carried on until then. */
export const UNFINISHED_DAYS = 7;
/** A replaced video stays two days: somebody may be in the middle of watching it. */
export const REPLACED_DAYS = 2;

const quiet = async <T,>(run: () => PromiseLike<{ data?: unknown; error?: unknown }>, otherwise: T): Promise<T> => {
  try {
    const r = await run();
    return r.error ? otherwise : ((r.data ?? otherwise) as T);
  } catch {
    return otherwise;
  }
};

/* ------------------------------------------------------------ notes on the way up */

export async function noteUpload(db: Db, f: { key: string; bucket: string; courseId: string; uploadId: string | null; fileName: string; size: number; by: string | null }, now = Date.now()): Promise<void> {
  const at = new Date(now).toISOString();
  await quiet(() => db.from("lecture_files").upsert({ storage_key: f.key, bucket: f.bucket, course_id: f.courseId, upload_id: f.uploadId, file_name: f.fileName.slice(0, 300), size_bytes: f.size, state: "uploading", created_by: f.by, touched_at: at }, { onConflict: "storage_key" }), null);
}

/** Still being sent: it is not old yet. */
export async function touchUpload(db: Db, key: string, now = Date.now()): Promise<void> {
  await quiet(() => db.from("lecture_files").update({ touched_at: new Date(now).toISOString() }).eq("storage_key", key), null);
}

export async function noteArrived(db: Db, key: string, now = Date.now()): Promise<void> {
  await quiet(() => db.from("lecture_files").update({ state: "arrived", upload_id: null, touched_at: new Date(now).toISOString() }).eq("storage_key", key), null);
}

/** Cancelled: the storage already dropped it. */
export async function forgetUpload(db: Db, key: string): Promise<void> {
  await quiet(() => db.from("lecture_files").delete().eq("storage_key", key).eq("state", "uploading"), null);
}

/** The file belongs to this lecture from now on. */
export async function noteSaved(db: Db, f: { key: string; bucket: string; courseId: string; lessonId: string }, now = Date.now()): Promise<void> {
  const row = { storage_key: f.key, bucket: f.bucket, course_id: f.courseId, lesson_id: f.lessonId, upload_id: null, state: "saved", touched_at: new Date(now).toISOString() };
  const write = () => quiet<unknown>(() => db.from("lecture_files").upsert(row, { onConflict: "storage_key" }).select("storage_key"), null);
  // Asked twice: without this line the original would look like a file nobody saved.
  if ((await write()) === null) await write();
}

/* ------------------------------------------------------------ what a lecture holds */

type MediaRow = { lesson_id: string; provider: string | null; bucket: string | null; key_prefix: string | null; master_playlist: string | null };
type LessonRow = { id: string; video_storage_path: string | null; video_provider?: string | null; video_bucket?: string | null };

const FOLDER = /^lessons\/[0-9a-f-]{36}\/hls(-\d+)?$/i;
const folderOf = (m: MediaRow): string | null => {
  const f = m.key_prefix ?? m.master_playlist?.replace(/\/master\.m3u8$/, "") ?? null;
  return m.master_playlist && f && FOLDER.test(f) ? `${f}/` : null;
};

/** Every file of these lectures in our own video storage. Read it BEFORE the lectures are deleted. */
export async function filesOfLectures(db: Db, lessonIds: string[]): Promise<StoredVideo[]> {
  const ours = process.env.R2_BUCKET_NAME ?? "";
  if (!ours || !lessonIds.length) return [];
  const out = new Map<string, StoredVideo>();
  const add = (key: string | null | undefined, bucket: string | null | undefined) => {
    if (!key || (bucket ?? ours) !== ours) return;
    const folder = key.endsWith("/");
    if (folder || isUploadSourceKey(key)) out.set(key, { bucket: ours, key });
  };
  for (let i = 0; i < lessonIds.length; i += 100) {
    const ids = lessonIds.slice(i, i + 100);
    const [lessons, media, noted] = await Promise.all([
      quiet<LessonRow[]>(() => db.from("lessons").select("id, video_storage_path, video_provider, video_bucket").in("id", ids), []),
      quiet<MediaRow[]>(() => db.from("media_assets").select("lesson_id, provider, bucket, key_prefix, master_playlist").in("lesson_id", ids), []),
      quiet<{ storage_key: string; bucket: string }[]>(() => db.from("lecture_files").select("storage_key, bucket").in("lesson_id", ids), []),
    ]);
    for (const l of lessons) if (l.video_provider === "r2") add(l.video_storage_path, l.video_bucket);
    for (const m of media) if (m.provider === "r2") add(folderOf(m) ?? m.key_prefix, m.bucket);
    for (const n of noted) add(n.storage_key, n.bucket);
    const next = await quiet<{ value: unknown }[]>(() => db.from("admin_settings").select("value").in("key", ids.map((id) => NEXT + id)), []);
    for (const n of next.map((r) => nextFrom(r.value))) {
      add(n?.key, n?.bucket);
      if (n?.ready) add(`${n.ready.prefix}/`, n.bucket);
    }
  }
  return [...out.values()];
}

/** Does any lecture still play this, or wait to play it? */
async function inUse(db: Db, key: string): Promise<"yes" | "no" | "unknown"> {
  const folder = key.endsWith("/") ? key.slice(0, -1) : null;
  try {
    const checks = await Promise.all([
      db.from("lessons").select("id").eq("video_storage_path", folder ? `${folder}/master.m3u8` : key).limit(1),
      db.from("media_assets").select("lesson_id").eq("key_prefix", folder ?? key).limit(1),
      db.from("media_assets").select("lesson_id").eq("master_playlist", folder ? `${folder}/master.m3u8` : key).limit(1),
    ]);
    if (checks.some((r) => (r.data ?? []).length > 0)) return "yes";
    if (checks.some((r) => r.error)) return "unknown";
    const next = await db.from("admin_settings").select("value").like("key", `${NEXT}%`).limit(1000);
    if (next.error) return "unknown";
    const waits = ((next.data ?? []) as { value: unknown }[]).map((r) => nextFrom(r.value));
    return waits.some((n) => n && (n.key === key || (folder !== null && n.ready?.prefix === folder))) ? "yes" : "no";
  } catch {
    return "unknown";
  }
}
/** "Could not check" counts as yes. */
export const stillUsed = async (db: Db, key: string): Promise<boolean> => (await inUse(db, key)) !== "no";

/* ------------------------------------------------------------ taking away */

async function takeAway(db: Db, store: VideoStore, f: StoredVideo, uploadId: string | null = null): Promise<"gone" | "used" | "later"> {
  if (f.bucket !== process.env.R2_BUCKET_NAME) return "used";
  const used = await inUse(db, f.key);
  if (used !== "no") return used === "yes" ? "used" : "later";
  try {
    // An upload the storage already dropped answers an error: the file is removed all the same.
    if (uploadId) await store.dropUpload(f.bucket, f.key, uploadId).catch(() => undefined);
    if (f.key.endsWith("/")) await store.removeFolder(f.bucket, f.key);
    else await store.removeFile(f.bucket, f.key);
    await quiet(() => db.from("lecture_files").delete().eq("storage_key", f.key), null);
    return "gone";
  } catch {
    return "later";
  }
}

/** Written down first, so what cannot be removed now is removed by the daily tidy. */
async function mark(db: Db, files: StoredVideo[], state: "dropped" | "replaced", now: number): Promise<void> {
  if (!files.length) return;
  const touched_at = new Date(now).toISOString();
  await quiet(() => db.from("lecture_files").upsert(files.map((f) => ({ storage_key: f.key, bucket: f.bucket, state, upload_id: null, touched_at })), { onConflict: "storage_key" }), null);
}

/** After a lecture (or a course) is deleted: its files go too. Never throws. */
export async function removeFiles(db: Db, files: StoredVideo[], store?: VideoStore, now = Date.now()): Promise<{ gone: number; left: number }> {
  let gone = 0;
  let left = 0;
  try {
    await mark(db, files, "dropped", now);
    if (!files.length) return { gone, left };
    const s = store ?? (await r2VideoStore());
    const until = Date.now() + 40_000;
    for (const f of files) {
      const r = Date.now() < until ? await takeAway(db, s, f) : "later";
      if (r === "gone") gone++;
      else if (r === "later") left++;
    }
  } catch {
    left = files.length - gone;
  }
  if (left) console.warn(`lecture files: ${left} not removed yet`);
  return { gone, left };
}

/** A new video took the place of these: they go after two days. */
export async function retireFiles(db: Db, files: StoredVideo[], keep: string, now = Date.now()): Promise<void> {
  await mark(db, files.filter((f) => f.key !== keep), "replaced", now);
}

type FileRow = { storage_key: string; bucket: string; upload_id: string | null; state: string };

/** The tidy: unfinished and unsaved uploads after 7 days, replaced videos after 2, and what was left behind. Every day, until nothing is left or the time is over (the next day goes on). */
export async function sweepLectureFiles(db: Db, store: VideoStore, now = Date.now(), most = 200, forMs = 200_000): Promise<{ removed: number; left: number; errors: string[] }> {
  const before = (days: number) => new Date(now - days * DAY).toISOString();
  const errors: string[] = [];
  const read = async (states: string[], days: number): Promise<FileRow[]> => {
    const { data, error } = await db.from("lecture_files").select("storage_key, bucket, upload_id, state").in("state", states).lt("touched_at", before(days)).order("touched_at", { ascending: true }).limit(most);
    // No such table yet: nothing to tidy. Anything else is a fault he hears about.
    if (error && error.code !== "42P01" && error.code !== "PGRST205" && !/does not exist|schema cache/i.test(error.message ?? "")) errors.push("the list of video files could not be read");
    return error ? [] : ((data ?? []) as FileRow[]);
  };
  const answer = () => ({ removed, left, errors: left ? [...errors, `${left} video files could not be removed; they are tried again tomorrow`] : errors });
  let removed = 0;
  let left = 0;
  const until = Date.now() + forMs;
  const seen = new Set<string>();
  for (;;) {
    const rows = [...(await read(["uploading", "arrived"], UNFINISHED_DAYS)), ...(await read(["replaced"], REPLACED_DAYS)), ...(await read(["dropped"], 0))].filter((r) => !seen.has(r.storage_key));
    if (!rows.length) return answer();
    for (const r of rows) {
      if (Date.now() > until) return answer();
      seen.add(r.storage_key);
      const done = await takeAway(db, store, { bucket: r.bucket, key: r.storage_key }, r.upload_id);
      if (done === "gone") removed++;
      else if (done === "later") {
        left++;
        // To the end of the line for tomorrow, so one that fails never keeps the others waiting.
        await quiet(() => db.from("lecture_files").update({ state: "dropped", touched_at: new Date(now).toISOString() }).eq("storage_key", r.storage_key), null);
      }
      // Still played after all (saved, or put back): from now on it counts as saved.
      else await quiet(() => db.from("lecture_files").update({ state: "saved", touched_at: new Date(now).toISOString() }).eq("storage_key", r.storage_key), null);
    }
  }
}
