import "server-only";
import { createAdminClient } from "@/lib/supabase/server";
import { MAX_LECTURE_SECONDS } from "@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/progress-clamp";

/**
 * Where a student really stopped in a lecture: only for reopening it there.
 *
 * progress.watched_seconds is trimmed on purpose (progress-clamp.ts): it
 * decides "Watched" and the hours, so it may not jump ahead with a drag. That
 * trimmed number is therefore not the place they left. The place is kept here,
 * apart from it, and nothing that counts ever reads it.
 *
 * Kept in the existing table admin_settings (server key only), one row per
 * student and lecture, so no database step is needed.
 */
export const PLACE = "lecture-place:";
export const placeKey = (userId: string, lessonId: string) => `${PLACE}${userId}:${lessonId}`;

export type LecturePlace = { seconds: number; /** When it was made (ms). */ at: number };

function readValue(v: unknown): LecturePlace | null {
  const o = (v ?? {}) as { s?: unknown; at?: unknown };
  return typeof o.s === "number" && Number.isFinite(o.s) && o.s >= 0 && typeof o.at === "number" && Number.isFinite(o.at) ? { seconds: Math.min(o.s, MAX_LECTURE_SECONDS), at: o.at } : null;
}

/** Null when none is kept or it cannot be read: the caller uses the counted position. Never throws. */
export async function readPlace(userId: string, lessonId: string): Promise<LecturePlace | null> {
  try {
    const { data, error } = await createAdminClient().from("admin_settings").select("value").eq("key", placeKey(userId, lessonId)).maybeSingle();
    return error ? null : readValue(data?.value);
  } catch {
    return null;
  }
}

/** Best effort and never throws: the next save writes it again. The caller has checked the lecture is theirs to open. */
export async function writePlace(userId: string, lessonId: string, place: LecturePlace): Promise<boolean> {
  const s = Math.floor(Math.min(Math.max(0, place.seconds), MAX_LECTURE_SECONDS));
  try {
    const { error } = await createAdminClient()
      .from("admin_settings")
      .upsert({ key: placeKey(userId, lessonId), value: { s, at: place.at }, updated_at: new Date().toISOString(), updated_by: null }, { onConflict: "key" });
    if (error) console.warn("lecture place not kept:", error.code, error.message);
    return !error;
  } catch (e) {
    console.warn("lecture place not kept:", e instanceof Error ? e.message : e);
    return false;
  }
}
