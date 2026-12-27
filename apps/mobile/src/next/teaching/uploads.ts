import { activateKeepAwakeAsync, deactivateKeepAwake } from "expo-keep-awake";

import { ApiFailure, messageOf } from "@/api/errors";
import type { LessonOpens } from "@/admin/contract";
import { cancelUpload, checkPicked, newUploadJob, pauseUpload, phoneIo, pickLectureFile, pickLectureVideo, stillThere, uploadLecture, wasCancelled, wasPaused, type PickedVideo, type UploadIo, type UploadJob } from "@/admin/lecture-upload";
import { videoFingerprint } from "@/lib/video-check";
import { createStore } from "@/lib/store";
import { haptic } from "@/lib/haptics";
import { prefs } from "@/lib/storage";
import { lectureCalls } from "@/next/api/teaching";
import { changed, say } from "@/next/kit";

/**
 * Videos on their way up. They live outside the screens: Kavya can save the lecture and go on while the video is
 * still being sent. When the internet drops it waits and goes on by itself from where it stopped. They are kept on
 * the phone too: when the app was closed, it goes on the next time his side opens.
 */
export type SaveAs = { title: string; description: string; week: number; shareWith?: string; opens: LessonOpens; opensAt?: string };
/** paused: no internet, goes on by itself. held: he pressed Pause. lost: the phone no longer has the file, he chooses it again. */
export type Upload = { id: string; courseId: string; video: PickedVideo; share: number; state: "sending" | "paused" | "held" | "lost" | "failed" | "sent"; fault: string | null; /** Some phones cannot play it until its copies are made. */ note: string | null; key: string | null; save: SaveAs | null; replaces: string | null; lessonId: string | null };
export const uploadStore = createStore<{ list: Upload[] }>({ list: [] });
const jobs = new Map<string, UploadJob>();
let seq = 0;
const set = (id: string, x: Partial<Upload>) => uploadStore.set((s) => ({ list: s.list.map((u) => (u.id === id ? { ...u, ...x } : u)) }));
const one = (id: string) => uploadStore.get().list.find((u) => u.id === id);
const drop = (id: string) => (jobs.delete(id), uploadStore.set((s) => ({ list: s.list.filter((u) => u.id !== id) })), keep());

/* ------------------------------------------------------------ kept on the phone */

/** The prefix is cleared when somebody signs out (src/lib/sign-out-clean.ts). */
const KEY = "vibha.next.uploads";
/** Storage drops an unfinished upload after 7 days. */
const KEEP_MS = 6.5 * 86_400_000;
type Kept = Pick<Upload, "courseId" | "video" | "share" | "note" | "save" | "replaces"> & { held: boolean; at: number; job: Pick<UploadJob, "key" | "uploadId" | "partSize" | "partCount" | "finished"> };
const since = new Map<string, number>();
let writing: Promise<void> = Promise.resolve();
function keep(): Promise<void> {
  const list: Kept[] = uploadStore.get().list.flatMap((u) => {
    const j = jobs.get(u.id);
    // Before storage knows it there is nothing to go on with.
    if (!j?.key || (!j.uploadId && !j.finished)) return [];
    if (!since.has(u.id)) since.set(u.id, Date.now());
    return [{ courseId: u.courseId, video: u.video, share: u.share, note: u.note, save: u.save, replaces: u.replaces, held: u.state === "held", at: since.get(u.id)!, job: { key: j.key, uploadId: j.uploadId, partSize: j.partSize, partCount: j.partCount, finished: j.finished } }];
  });
  // One after the other, so an older list never lands on top of a newer one.
  writing = writing.then(() => (list.length ? prefs.set(KEY, JSON.stringify(list)) : prefs.remove(KEY))).catch(() => undefined);
  return writing;
}
let restored = false;
/** Once, when his side opens: what was on its way goes on. */
export async function restoreUploads(now = Date.now(), there: (v: PickedVideo) => boolean = stillThere): Promise<void> {
  if (restored) return;
  restored = true;
  let list: Kept[] = [];
  try {
    const v: unknown = JSON.parse((await prefs.get(KEY)) ?? "[]");
    if (Array.isArray(v)) list = v as Kept[];
  } catch {
    list = [];
  }
  for (const k of list) {
    if (!k?.job?.key || !k.video?.uri || !(now - k.at < KEEP_MS)) continue;
    if (uploadStore.get().list.some((u) => jobs.get(u.id)?.key === k.job.key)) continue;
    const id = `up-${++seq}`;
    jobs.set(id, { ...newUploadJob(k.video), ...k.job });
    since.set(id, k.at);
    const whole = k.job.finished || there(k.video);
    uploadStore.set((s) => ({ list: [...s.list, { id, courseId: k.courseId, video: k.video, share: k.share, state: !whole ? "lost" : k.held ? "held" : "paused", fault: null, note: k.note ?? null, key: k.job.finished ? k.job.key : null, save: k.save, replaces: k.replaces, lessonId: null }] }));
    if (whole && !k.held) void go(id);
  }
}
/** Tests start again from nothing. */
export function resetUploadsForTest(): void {
  restored = false;
  jobs.clear();
  since.clear();
  uploadStore.set({ list: [] });
}

/* ------------------------------------------------------------ choosing */

const mock = process.env.EXPO_PUBLIC_API_MODE === "mock";
/** The preview has no real video to send: it counts up slowly instead. */
const slowIo: UploadIo = {
  ...phoneIo,
  look: undefined,
  put: async (_url, _uri, onBytes, box) => {
    for (let i = 1; i <= 100 && !box.cancelled && !box.paused; i++) {
      onBytes(i * 7_800_000);
      await new Promise((r) => setTimeout(r, 180));
    }
    return 200;
  },
};
let io: UploadIo = mock ? slowIo : phoneIo;
/** Tests send through their own. */
export const sendThroughForTest = (x: UploadIo): void => void (io = x);
export async function pickVideo(from: "gallery" | "files" = "gallery"): Promise<PickedVideo | { error: string } | null> {
  if (mock) return { uri: "mock://video", name: "Family_talk_session-2.mp4", size: 780_000_000, type: "video/mp4", durationMs: 54 * 60_000 };
  return from === "files" ? pickLectureFile() : pickLectureVideo();
}
/** "Family_talk_session-2.mp4" as a title: "Family talk session 2". */
export const titleOf = (file: string) => file.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();


/** Name, size, length and the first and last piece. (Its date is the date of the phone's own copy, so it says nothing.) */
const sameVideo = (a: PickedVideo, b: PickedVideo): boolean => !!a.print && a.print === b.print && a.size === b.size && a.name === b.name && (a.durationMs === null || b.durationMs === null || Math.abs(a.durationMs - b.durationMs) < 1000);
/** Look inside it first. One that can never play is not sent: the reason comes back. */
export async function startUpload(courseId: string, picked: PickedVideo, replaces: string | null = null): Promise<{ id: string } | { error: string }> {
  const found = await checkPicked(io, picked);
  if (found.verdict === "refuse") return { error: found.words ?? "This video cannot be used." };
  const video: PickedVideo = { ...picked, print: io.look ? await videoFingerprint(picked.size, (at, n) => io.look!(picked.uri, at, n)) : null };
  // The same video again after the phone lost it: only what is missing is sent. Same size alone is not enough.
  const lost = uploadStore.get().list.find((u) => u.state === "lost" && u.courseId === courseId && sameVideo(u.video, video) && u.replaces === replaces);
  if (lost) {
    const job = jobs.get(lost.id)!;
    job.video = video;
    set(lost.id, { video });
    void go(lost.id);
    return { id: lost.id };
  }
  const id = `up-${++seq}`;
  jobs.set(id, newUploadJob(video));
  uploadStore.set((s) => ({ list: [...s.list, { id, courseId, video, share: 0, state: "sending", fault: null, note: found.words, key: null, save: null, replaces, lessonId: null }] }));
  void go(id);
  return { id };
}

/* ------------------------------------------------------------ on the way */

/** A dark screen can stop the upload on some phones. */
function awake(): void {
  const on = uploadStore.get().list.some((u) => u.state === "sending");
  void Promise.resolve(on ? activateKeepAwakeAsync("lecture-upload") : deactivateKeepAwake("lecture-upload")).catch(() => undefined);
}
async function go(id: string): Promise<void> {
  const u = one(id);
  const job = jobs.get(id);
  if (!u || !job) return;
  set(id, { state: "sending", fault: null });
  awake();
  try {
    const key = await uploadLecture((b) => lectureCalls.uploadStep(u.courseId, b), io, job, (share) => set(id, { share }), () => void keep());
    set(id, { key, state: "sent", share: 1 });
    await keep();
    await finish(id);
  } catch (e) {
    if (wasCancelled(e)) return;
    if (wasPaused(e)) {
      set(id, { state: "held" });
      void keep();
      return;
    }
    if (e instanceof ApiFailure && e.code === "network") {
      set(id, { state: "paused" });
      void keep();
      setTimeout(() => one(id)?.state === "paused" && void go(id), 5000);
      return;
    }
    haptic.warn();
    set(id, { state: "failed", fault: messageOf(e) });
  } finally {
    awake();
  }
}
/** The video is there and the words too: the lecture is made. Asked twice, the server still makes one. */
async function finish(id: string): Promise<void> {
  const u = one(id);
  if (!u?.key) return;
  if (u.replaces) {
    const r = await lectureCalls.replaceVideo(u.replaces, u.key);
    changed("lecture.change");
    // Students keep the old one until the new one is ready.
    say(r?.notice ?? "The new video is in");
    drop(id);
    return;
  }
  if (!u.save) return;
  const s = u.save;
  // A time that passed while the video was still going up: it opens now.
  const late = s.opens === "at" && Date.parse(s.opensAt ?? "") <= Date.now() + 60_000;
  const opens = late ? "now" : s.opens;
  const r = await lectureCalls.addLecture(u.courseId, { title: s.title, ...(s.description ? { description: s.description } : {}), week: s.week, videoKey: u.key, ...(s.shareWith ? { shareWith: s.shareWith } : {}), opens, ...(opens === "at" ? { opensAt: s.opensAt } : {}) });
  // A server from before the choice: it is opened with the button's own call.
  if (opens === "now" && r.status !== "unlocked" && !r.opensAt) await lectureCalls.setLessonStatus(r.id, "unlocked").catch(() => undefined);
  changed("lecture.change");
  haptic.success();
  say(r.notice ?? (opens === "now" ? `${s.title} opens when the video is ready` : opens === "at" ? `${s.title} is saved and opens by itself` : opens === "soon" ? `${s.title} is saved, shown as coming soon` : `${s.title} is saved, hidden until you open it`));
  drop(id);
}
export async function saveLecture(id: string, save: SaveAs): Promise<void> {
  set(id, { save });
  await keep();
  if (one(id)?.key) await go(id);
}
export const tryAgain = (id: string): void => void go(id);
export function pauseSending(id: string): void {
  const job = jobs.get(id);
  if (one(id)?.state === "paused") set(id, { state: "held" });
  if (job) pauseUpload(job);
  void keep();
}
export function stopUpload(id: string): void {
  const u = one(id);
  const job = jobs.get(id);
  drop(id);
  if (u && job) void cancelUpload((b) => lectureCalls.uploadStep(u.courseId, b), job).finally(awake);
}
const percent = (u: Upload) => `${Math.round(u.share * 100)} percent`;
export const shareWords = (u: Upload): string =>
  u.state === "paused" ? `Waiting for internet at ${percent(u)}. It goes on by itself` : u.state === "held" ? `Paused at ${percent(u)}` : u.state === "lost" ? `Stopped at ${percent(u)}. Choose the same video again and it goes on` : u.state === "failed" ? (u.fault ?? "It stopped") : u.state === "sent" ? "The video is up" : `${percent(u)} sent`;

/* ------------------------------------------------------------ when it opens */

/** An India day and time as a moment. Null while one of them is missing. */
export function opensAtOf(day: string | null, time: string | null): string | null {
  const t = day && time ? Date.parse(`${day}T${time}:00+05:30`) : NaN;
  return Number.isFinite(t) ? new Date(t).toISOString() : null;
}
export function opensAtProblem(at: string | null, now = Date.now()): string | null {
  if (!at) return "Choose the day and the time.";
  return Date.parse(at) <= now ? "That time is over. Choose a later one." : null;
}
