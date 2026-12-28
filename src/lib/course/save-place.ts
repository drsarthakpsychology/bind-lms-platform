import "server-only";
import { pingProgress } from "@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions";
import { createAdminClient } from "@/lib/supabase/server";
import { readPlace, writePlace } from "./lecture-place";

/** A save older than this when it arrives was kept on the device (offline, or a tab that was closed). */
export const LATE_MS = 2 * 60_000;

/** The position already counted for them, or null when it cannot be read. */
async function countedSeconds(userId: string, lessonId: string): Promise<number | null> {
  try {
    const { data, error } = await createAdminClient().from("progress").select("watched_seconds").eq("user_id", userId).eq("lesson_id", lessonId).maybeSingle();
    return error ? null : Number(data?.watched_seconds ?? 0) || 0;
  } catch {
    return null;
  }
}

/**
 * One lecture position from the website or the app. Counting is pingProgress,
 * unchanged. The place to reopen is kept beside it, as sent.
 *
 * `ageMs`: how long ago the position was made (the website and the app's outbox send it). A late
 * one never moves the place back over a newer one from another device; it can
 * still count when it is further than what is counted. Without an age (an
 * older app build or tab) it is taken as made now.
 * `place`: where to reopen, when that is not the furthest point (they went back). It never counts.
 */
export async function saveLecturePosition(userId: string, lessonId: string, watched: number, duration: number, ageMs?: number, place: number = watched): Promise<{ ok: boolean; retry?: boolean; completed?: boolean }> {
  const age = Math.max(0, ageMs ?? 0);
  const at = Date.now() - age;
  if (age > LATE_MS) {
    const kept = await readPlace(userId, lessonId);
    if (kept && kept.at > at) {
      const counted = await countedSeconds(userId, lessonId);
      return counted !== null && watched <= counted ? { ok: true } : pingProgress(lessonId, watched, duration);
    }
  }
  const r = await pingProgress(lessonId, watched, duration);
  if (r.ok) await writePlace(userId, lessonId, { seconds: duration > 0 ? Math.min(place, duration) : place, at });
  return r;
}
