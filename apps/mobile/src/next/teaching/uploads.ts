import { ApiFailure, messageOf } from "@/api/errors";
import { cancelUpload, newUploadJob, phoneIo, pickLectureVideo, uploadLecture, wasCancelled, type PickedVideo, type UploadIo, type UploadJob } from "@/admin/lecture-upload";
import { createStore } from "@/lib/store";
import { haptic } from "@/lib/haptics";
import { lectureCalls } from "@/next/api/teaching";
import { changed, say } from "@/next/kit";

/**
 * Videos on their way up. They live outside the screens: Kavya can save the lecture and go on while the video is
 * still being sent. When the internet drops it waits and goes on by itself from where it stopped.
 */
export type SaveAs = { title: string; description: string; week: number; shareWith?: string; open: boolean };
export type Upload = { id: string; courseId: string; video: PickedVideo; share: number; state: "sending" | "paused" | "failed" | "sent"; fault: string | null; key: string | null; save: SaveAs | null; replaces: string | null; lessonId: string | null };
export const uploadStore = createStore<{ list: Upload[] }>({ list: [] });
const jobs = new Map<string, UploadJob>();
let seq = 0;
const set = (id: string, x: Partial<Upload>) => uploadStore.set((s) => ({ list: s.list.map((u) => (u.id === id ? { ...u, ...x } : u)) }));
const one = (id: string) => uploadStore.get().list.find((u) => u.id === id);
const drop = (id: string) => (jobs.delete(id), uploadStore.set((s) => ({ list: s.list.filter((u) => u.id !== id) })));

const mock = process.env.EXPO_PUBLIC_API_MODE === "mock";
/** The preview has no real video to send: it counts up slowly instead. */
const slowIo: UploadIo = {
  ...phoneIo,
  put: async (_url, _uri, onBytes, box) => {
    for (let i = 1; i <= 100 && !box.cancelled; i++) {
      onBytes(i * 7_800_000);
      await new Promise((r) => setTimeout(r, 180));
    }
    return 200;
  },
};
export async function pickVideo(): Promise<PickedVideo | { error: string } | null> {
  if (mock) return { uri: "mock://video", name: "Family_talk_session-2.mp4", size: 780_000_000, type: "video/mp4", durationMs: 54 * 60_000 };
  return pickLectureVideo();
}
/** "Family_talk_session-2.mp4" as a title: "Family talk session 2". */
export const titleOf = (file: string) => file.replace(/\.[a-z0-9]{2,5}$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();

export function startUpload(courseId: string, video: PickedVideo, replaces: string | null = null): string {
  const id = `up-${++seq}`;
  jobs.set(id, newUploadJob(video));
  uploadStore.set((s) => ({ list: [...s.list, { id, courseId, video, share: 0, state: "sending", fault: null, key: null, save: null, replaces, lessonId: null }] }));
  void go(id);
  return id;
}
async function go(id: string): Promise<void> {
  const u = one(id);
  const job = jobs.get(id);
  if (!u || !job) return;
  set(id, { state: "sending", fault: null });
  try {
    const key = await uploadLecture((b) => lectureCalls.uploadStep(u.courseId, b), mock ? slowIo : phoneIo, job, (share) => set(id, { share }));
    set(id, { key, state: "sent", share: 1 });
    await finish(id);
  } catch (e) {
    if (wasCancelled(e)) return;
    if (e instanceof ApiFailure && e.code === "network") {
      set(id, { state: "paused" });
      setTimeout(() => one(id)?.state === "paused" && void go(id), 5000);
      return;
    }
    haptic.warn();
    set(id, { state: "failed", fault: messageOf(e) });
  }
}
/** The video is there and the words too: the lecture is made. */
async function finish(id: string): Promise<void> {
  const u = one(id);
  if (!u?.key) return;
  if (u.replaces) {
    await lectureCalls.replaceVideo(u.replaces, u.key);
    changed("lecture.change");
    say("The new video is in");
    return drop(id);
  }
  if (!u.save) return;
  const s = u.save;
  const r = await lectureCalls.addLecture(u.courseId, { title: s.title, ...(s.description ? { description: s.description } : {}), week: s.week, videoKey: u.key, ...(s.shareWith ? { shareWith: s.shareWith } : {}) });
  if (s.open) await lectureCalls.setLessonStatus(r.id, "unlocked");
  changed("lecture.change");
  haptic.success();
  say(r.notice ?? (s.open ? `${s.title} is open` : `${s.title} is saved, hidden until you open it`));
  drop(id);
}
export async function saveLecture(id: string, save: SaveAs): Promise<void> {
  set(id, { save });
  if (one(id)?.key) await finish(id);
}
export const tryAgain = (id: string): void => void go(id);
export function stopUpload(id: string): void {
  const u = one(id);
  const job = jobs.get(id);
  drop(id);
  if (u && job) void cancelUpload((b) => lectureCalls.uploadStep(u.courseId, b), job);
}
export const shareWords = (u: Upload): string => (u.state === "paused" ? `Paused at ${Math.round(u.share * 100)} percent. It goes on by itself` : u.state === "failed" ? (u.fault ?? "It stopped") : u.state === "sent" ? "The video is up" : `${Math.round(u.share * 100)} percent sent`);
