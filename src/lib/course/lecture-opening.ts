import "server-only";

import { dropSettingRow, preparingLectures, saveSettingRow, settingRows, type Db } from "@/lib/media/lecture-prep";
import { OPEN } from "@/lib/media/lecture-settings";
import { notifyTaskLive } from "@/lib/notify/tasks";
import { startTaskDueClock } from "./task-default";

/**
 * A lecture that opens by itself at a day and time (a small row in admin_settings, src/lib/media/lecture-settings.ts).
 * Until then it is hidden or "coming soon" like any other. A job that runs every 5 minutes opens it the same way as
 * the button: students see it and its task starts and is announced.
 *
 * A newly uploaded video opens for students only when its qualities exist: until then the one uploaded file would be
 * sent as it is. "Open it now" on such a lecture is kept as an opening time that has come, and the same job opens it.
 */

export const OPENING_WORDS = {
  past: "That time is over. Choose a later one.",
  far: "Choose a day within one year.",
  preparing: "Being prepared, ready in some hours. It opens by itself then.",
  wishNotKept: "The video is being prepared, and your wish to open it was not kept. Press Open again.",
  notChecked: "Could not check if the video is ready. Try again.",
  notSaved: "The opening time was not kept. The lecture is hidden. Set the time again.",
} as const;

/** The time as an ISO text, or why it does not work. */
export function cleanOpensAt(value: string, now = Date.now()): { ok: true; at: string } | { ok: false; error: string } {
  const t = Date.parse(value);
  if (!Number.isFinite(t) || t < now) return { ok: false, error: OPENING_WORDS.past };
  if (t > now + 366 * 86_400_000) return { ok: false, error: OPENING_WORDS.far };
  return { ok: true, at: new Date(t).toISOString() };
}

export async function setOpening(db: Db, lessonId: string, at: string, by: string | null): Promise<{ error: string | null }> {
  return { error: (await saveSettingRow(db, OPEN + lessonId, { at }, by)) ? null : OPENING_WORDS.notSaved };
}

export type OpenAnswer = { open: true } | { open: false; at: string | null; words: string };

/** May it open now? A video still being prepared waits: the wish is kept, and the job opens it when it is ready. */
export async function mayOpenNow(db: Db, lessonId: string, by: string | null, now = Date.now()): Promise<OpenAnswer> {
  const waiting = await preparingLectures(db, [lessonId]);
  if (!waiting) return { open: false, at: null, words: OPENING_WORDS.notChecked };
  if (!waiting.has(lessonId)) return { open: true };
  const at = new Date(now).toISOString();
  const { error } = await setOpening(db, lessonId, at, by);
  if (error) return { open: false, at: null, words: OPENING_WORDS.wishNotKept };
  return { open: false, at, words: OPENING_WORDS.preparing };
}

/** The admin opened, hid or locked it by hand: that counts, the time is taken away. */
export const clearOpening = (db: Db, lessonId: string): Promise<boolean> => dropSettingRow(db, OPEN + lessonId);

const atOf = (value: unknown): string | null => {
  const at = (value as { at?: unknown } | null)?.at;
  return typeof at === "string" && Number.isFinite(Date.parse(at)) ? at : null;
};

/** The times still to come, by lecture. */
export async function openingTimes(db: Db): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  for (const [id, value] of (await settingRows(db, OPEN)) ?? []) {
    const at = atOf(value);
    if (at) out.set(id, at);
  }
  return out;
}

/** Students can watch it from now on: the same steps as the Open button. "gone": the lecture was deleted. */
export async function openForStudents(db: Db, lessonId: string): Promise<{ result: "opened" | "gone" | "failed"; noDueTime: boolean }> {
  try {
    const up = await db.from("lessons").update({ status: "unlocked" }).eq("id", lessonId).select("id");
    if (up.error) return { result: "failed", noDueTime: false };
    if (!(up.data ?? []).length) return { result: "gone", noDueTime: false };
    const clock = await startTaskDueClock(db as Parameters<typeof startTaskDueClock>[0], lessonId);
    if (clock.task?.published && !clock.error) await notifyTaskLive(clock.task.id).catch(() => undefined);
    return { result: "opened", noDueTime: clock.error };
  } catch {
    return { result: "failed", noDueTime: false };
  }
}

/** Open what is due. Safe to run twice at once: opening an open lecture changes nothing, and its task is announced once. */
export async function openDueLectures(db: Db, now = Date.now()): Promise<{ opened: string[]; errors: string[] }> {
  const rows = await settingRows(db, OPEN);
  if (!rows) return { opened: [], errors: ["lecture openings could not be read"] };
  const due = [...rows].filter(([, v]) => Date.parse(atOf(v) ?? "") <= now).map(([id]) => id);
  const waiting = await preparingLectures(db, due);
  if (!waiting) return { opened: [], errors: ["the videos being prepared could not be read"] };
  const opened: string[] = [];
  const errors: string[] = [];
  for (const id of due) {
    if (waiting.has(id)) continue; // its video is not ready: it opens as soon as it is
    const r = await openForStudents(db, id);
    if (r.result === "failed") {
      errors.push(`lecture ${id} did not open`);
      continue;
    }
    await clearOpening(db, id);
    if (r.result === "opened") opened.push(id);
    if (r.noDueTime) errors.push(`lecture ${id}: the task has no due time`);
  }
  return { opened, errors };
}
