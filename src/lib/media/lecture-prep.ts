import "server-only";

import { pickPending, type LessonRow, type MediaRow } from "./encode-queue";
import { filesOfLectures, noteSaved, retireFiles, type StoredVideo } from "./lecture-files";
import { idOf, isLate, NEXT, nextFrom, PREP, prepFrom, type NextVideo, type Prep } from "./lecture-settings";
import { forgetStreamVerdicts } from "./stream-cache";

/**
 * A lecture's video on its way to its qualities, and the change from an old video to a new one.
 *
 * A new lecture stays closed until its qualities exist. A replaced video changes nothing for students: the old one
 * keeps playing until the new one is proven ready, then `switchReadyVideos` (every few minutes) puts the new one in.
 * Both can also be decided by hand once it failed or takes too long.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the untyped Supabase client, or a fake in tests
export type Db = { from: (t: string) => any };

export async function saveSettingRow(db: Db, key: string, value: unknown, by: string | null = null): Promise<boolean> {
  try {
    const { error } = await db.from("admin_settings").upsert({ key, value, updated_at: new Date().toISOString(), updated_by: by }, { onConflict: "key" });
    return !error;
  } catch {
    return false;
  }
}
export async function dropSettingRow(db: Db, key: string): Promise<boolean> {
  try {
    return !(await db.from("admin_settings").delete().eq("key", key)).error;
  } catch {
    return false;
  }
}
/** Every row with this beginning, by lecture. Null when it could not be read. */
export async function settingRows(db: Db, start: string): Promise<Map<string, unknown> | null> {
  try {
    const { data, error } = await db.from("admin_settings").select("key, value").like("key", `${start}%`).limit(1000);
    return error ? null : new Map(((data ?? []) as { key: string; value: unknown }[]).map((r) => [idOf(r.key), r.value]));
  } catch {
    return null;
  }
}
async function settingOf(db: Db, key: string): Promise<{ value: unknown } | null> {
  try {
    const { data, error } = await db.from("admin_settings").select("value").eq("key", key).maybeSingle();
    return error ? null : { value: (data as { value?: unknown } | null)?.value };
  } catch {
    return null;
  }
}

/** Of these lectures, the ones whose own video still waits for its qualities. Null when that could not be read. */
export async function preparingLectures(db: Db, ids: string[]): Promise<Set<string> | null> {
  if (!ids.length) return new Set();
  try {
    const [media, lessons] = await Promise.all([
      db.from("media_assets").select("lesson_id, provider, bucket, key_prefix, master_playlist").in("lesson_id", ids),
      db.from("lessons").select("id, video_storage_path").in("id", ids),
    ]);
    if (media.error || lessons.error) return null;
    // The job makes qualities only for our own video storage: nothing else is worth waiting for.
    const ours = process.env.R2_BUCKET_NAME;
    return new Set(pickPending((media.data ?? []) as MediaRow[], (lessons.data ?? []) as LessonRow[]).filter((j) => j.bucket === ours).map((j) => j.lessonId));
  } catch {
    return null;
  }
}

/** The video waits from now on (also: "Try preparing again"). `old`: videos to keep until it is ready. */
export async function startPrep(db: Db, lessonId: string, key: string, now = Date.now(), old: StoredVideo[] = []): Promise<boolean> {
  const row = await settingOf(db, PREP + lessonId);
  if (!row) return false;
  const kept = [...(prepFrom(row.value)?.old ?? []), ...old];
  return saveSettingRow(db, PREP + lessonId, { key, since: new Date(now).toISOString(), tries: 0, failedAt: null, ...(kept.length ? { old: kept } : {}) } satisfies Prep);
}
/** Its qualities are there (or the lecture is gone): what was kept for it may leave after two days. */
async function endPrep(db: Db, lessonId: string, now: number): Promise<void> {
  const old = prepFrom((await settingOf(db, PREP + lessonId))?.value)?.old ?? [];
  await retireFiles(db, old, "", now);
  await dropSettingRow(db, PREP + lessonId);
}

/** What the admin sees and may do. `new`: the lecture's own video. `next`: a new one while the old one plays. */
export type PrepState = { kind: "new" | "next"; ready: boolean; /** Failed, or longer than it should: he may decide himself. */ late: boolean; failed: boolean };

/** For these lectures. Empty when nothing waits or it could not be read. `preparing`: from preparingLectures. */
export async function prepStates(db: Db, preparing: ReadonlySet<string> | null, now = Date.now()): Promise<Map<string, PrepState>> {
  const [preps, nexts] = await Promise.all([settingRows(db, PREP), settingRows(db, NEXT)]);
  const out = new Map<string, PrepState>();
  if (!preps || !nexts) return out;
  const stateOf = (id: string, kind: PrepState["kind"], key: string | null, ready: boolean): PrepState => {
    const p = prepFrom(preps.get(id));
    const mine = p && (key === null || p.key === key) ? p : null;
    return { kind, ready, late: isLate(mine, now), failed: !ready && Boolean(mine?.failedAt) };
  };
  for (const id of preparing ?? []) out.set(id, stateOf(id, "new", null, false));
  for (const [id, value] of nexts) {
    const n = nextFrom(value);
    if (n) out.set(id, stateOf(id, "next", n.key, Boolean(n.ready)));
  }
  return out;
}
export async function prepStateOf(db: Db, lessonId: string, now = Date.now()): Promise<PrepState | null | "unknown"> {
  const preparing = await preparingLectures(db, [lessonId]);
  if (!preparing) return "unknown";
  return (await prepStates(db, preparing, now)).get(lessonId) ?? null;
}

/* ------------------------------------------------------------ old and new */

/** A new video for a lecture that has one that plays: it waits beside it. One that waited before makes room. */
export async function putNext(db: Db, lessonId: string, courseId: string, v: { key: string; bucket: string }, by: string | null, now = Date.now()): Promise<boolean> {
  const was = await settingOf(db, NEXT + lessonId);
  if (!was) return false;
  const before = nextFrom(was.value);
  // Sent twice: it waits already, and what the job has done so far stays.
  if (before?.key === v.key) return true;
  if (!(await saveSettingRow(db, NEXT + lessonId, { ...v, at: new Date(now).toISOString(), ready: null } satisfies NextVideo, by))) return false;
  await startPrep(db, lessonId, v.key, now);
  await noteSaved(db, { ...v, courseId, lessonId }, now);
  if (before) await retireFiles(db, filesOfNext(before), v.key, now);
  return true;
}
const filesOfNext = (n: NextVideo) => [{ bucket: n.bucket, key: n.key }, ...(n.ready ? [{ bucket: n.bucket, key: `${n.ready.prefix}/` }] : [])];

/** "Keep the old video": the new one is forgotten and leaves the storage. */
export async function dropNext(db: Db, lessonId: string, now = Date.now()): Promise<boolean> {
  const row = await settingOf(db, NEXT + lessonId);
  if (!row) return false;
  const n = nextFrom(row.value);
  if (!(await dropSettingRow(db, NEXT + lessonId))) return false;
  await endPrep(db, lessonId, now);
  if (n) await retireFiles(db, filesOfNext(n), "", now);
  return true;
}

export type VideoReader = { text: (bucket: string, key: string) => Promise<string | null>; size: (bucket: string, key: string) => Promise<number | null> };
export async function r2Reader(): Promise<VideoReader> {
  const r2 = await import("./r2");
  return { text: r2.getObjectTextR2, size: r2.headR2Object };
}

/** Proven, not believed: every quality has a finished list, and its first and last piece are in the storage. */
export async function provenReady(read: VideoReader, bucket: string, prefix: string): Promise<boolean> {
  try {
    const lines = (t: string | null) => (t ?? "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"));
    const rungs = lines(await read.text(bucket, `${prefix}/master.m3u8`));
    if (!rungs.length) return false;
    const each = await Promise.all(
      rungs.map(async (r) => {
        if (r.includes("..") || !r.endsWith(".m3u8")) return false;
        const list = await read.text(bucket, `${prefix}/${r}`);
        const pieces = lines(list);
        if (!list?.includes("#EXT-X-ENDLIST") || !pieces.length) return false;
        const dir = r.includes("/") ? r.slice(0, r.lastIndexOf("/") + 1) : "";
        const sizes = await Promise.all([pieces[0]!, pieces.at(-1)!].map((p) => read.size(bucket, `${prefix}/${dir}${p}`)));
        return sizes.every((s) => Number(s) > 0);
      }),
    );
    return each.every(Boolean);
  } catch {
    return false;
  }
}

/**
 * The new video takes the place of the old one. Safe to repeat: the note that it waits goes last. `anyway`: he
 * decided not to wait for the qualities, so it plays as the one uploaded file until they exist.
 */
export async function switchToNext(db: Db, lessonId: string, o: { read: VideoReader; anyway?: boolean; now?: number }): Promise<"done" | "none" | "not_ready" | "failed"> {
  const now = o.now ?? Date.now();
  const row = await settingOf(db, NEXT + lessonId);
  if (!row) return "failed";
  const n = nextFrom(row.value);
  if (!n) return "none";
  const ready = n.ready && (await provenReady(o.read, n.bucket, n.ready.prefix)) ? n.ready : null;
  if (!ready && !o.anyway) return "not_ready";
  const fresh = [n.key, ...(n.ready ? [`${n.ready.prefix}/`] : [])];
  const old = (await filesOfLectures(db, [lessonId])).filter((f) => !fresh.includes(f.key));
  // Written down before the change. The tidy looks again before it removes one, so a change that fails costs nothing.
  // Not proven yet: the old files are kept until the qualities of the new one exist.
  if (ready) await retireFiles(db, old, n.key, now);
  else if (!(await startPrep(db, lessonId, n.key, now, old))) return "failed";
  try {
    const media = await db.from("media_assets").upsert(
      ready
        ? { lesson_id: lessonId, provider: "r2", bucket: n.bucket, key_prefix: ready.prefix, master_playlist: `${ready.prefix}/master.m3u8`, ...(ready.seconds ? { duration_seconds: ready.seconds } : {}) }
        : { lesson_id: lessonId, provider: "r2", bucket: n.bucket, key_prefix: n.key, master_playlist: null, duration_seconds: null },
      { onConflict: "lesson_id" },
    );
    if (media.error) return "failed";
    const lesson = await db.from("lessons").update({ video_storage_path: n.key, video_provider: "r2", video_bucket: n.bucket, video_status: "ready" }).eq("id", lessonId);
    if (lesson.error) return "failed";
  } catch {
    return "failed";
  }
  forgetStreamVerdicts([lessonId]);
  if (ready) await endPrep(db, lessonId, now);
  return (await dropSettingRow(db, NEXT + lessonId)) ? "done" : "failed";
}

/** Every new video that is ready takes its place. Run every few minutes. */
export async function switchReadyVideos(db: Db, read?: VideoReader, now = Date.now()): Promise<{ changed: string[]; errors: string[] }> {
  const rows = await settingRows(db, NEXT);
  if (!rows) return { changed: [], errors: ["the new videos could not be read"] };
  const changed: string[] = [];
  const errors: string[] = [];
  for (const [id, value] of rows) {
    if (!nextFrom(value)?.ready) continue;
    const r = await switchToNext(db, id, { read: read ?? (await r2Reader()), now });
    if (r === "done") changed.push(id);
    else if (r !== "none") errors.push(`lecture ${id}: its new video is ${r === "not_ready" ? "not whole in the storage" : "not in place yet"}`);
  }
  return { changed, errors };
}

/** "Try preparing again": the job takes it with its next run, within 3 hours. */
export async function prepareAgain(db: Db, lessonId: string, kind: PrepState["kind"], now = Date.now()): Promise<boolean> {
  if (kind === "next") {
    const row = await settingOf(db, NEXT + lessonId);
    const n = nextFrom(row?.value);
    if (!n) return false;
    if (n.ready) {
      if (!(await saveSettingRow(db, NEXT + lessonId, { ...n, ready: null }))) return false;
      await retireFiles(db, [{ bucket: n.bucket, key: `${n.ready.prefix}/` }], "", now);
    }
    return startPrep(db, lessonId, n.key, now);
  }
  const { data, error } = await db.from("lessons").select("video_storage_path").eq("id", lessonId).maybeSingle();
  const key = (data as { video_storage_path?: string | null } | null)?.video_storage_path;
  return !error && Boolean(key) && startPrep(db, lessonId, key!, now);
}

/** Tell him, once for each try, when a video failed or takes longer than it should. Also clears what is done or gone. */
export async function tellLateVideos(db: Db, now = Date.now()): Promise<{ told: number; errors: string[] }> {
  const preps = await settingRows(db, PREP);
  if (!preps) return { told: 0, errors: ["the videos being prepared could not be read"] };
  const ids = [...preps.keys()];
  if (!ids.length) return { told: 0, errors: [] };
  const [waiting, lessons, nexts] = await Promise.all([preparingLectures(db, ids), db.from("lessons").select("id, title, status").in("id", ids), settingRows(db, NEXT)]);
  if (!waiting || lessons.error || !nexts) return { told: 0, errors: ["the videos being prepared could not be read"] };
  const by = new Map(((lessons.data ?? []) as { id: string; title: string | null; status: string | null }[]).map((l) => [l.id, l]));
  const { reportLateVideo } = await import("@/lib/ops/alerts");
  let told = 0;
  const errors: string[] = [];
  for (const [id, value] of preps) {
    const p = prepFrom(value);
    const l = by.get(id);
    const next = nextFrom(nexts.get(id));
    if (!l || (!next && !waiting.has(id))) {
      await endPrep(db, id, now);
      if (!l) await dropSettingRow(db, NEXT + id);
      continue;
    }
    // Opened anyway: he knows.
    if (!p || !isLate(p, now) || (!next && l.status !== "hidden" && l.status !== "live")) continue;
    const r = await reportLateVideo({ title: l.title ?? "A lecture", failed: Boolean(p.failedAt), replaces: Boolean(next), once: `${p.key}:${p.since}` });
    if (r.error) errors.push(r.error);
    told += r.sent;
  }
  return { told, errors };
}
