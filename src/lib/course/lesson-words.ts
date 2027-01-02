import type { SupabaseClient } from "@supabase/supabase-js";

/** A lecture's own words, as the edit form shows them. */
export type LessonWords = { title: string; description: string | null; week: number | null };

/** What stands there now. Null when it could not be read: then nobody is told that it changed. */
export async function lessonWordsNow(db: SupabaseClient, id: string): Promise<LessonWords | null> {
  const { data, error } = await db.from("lessons").select("title, description, week").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const x = data as { title: string | null; description: string | null; week: number | null };
  return { title: x.title ?? "", description: x.description ?? null, week: x.week ?? null };
}

const t = (s: string | null) => (s ?? "").trim();
export const sameWords = (a: LessonWords, b: LessonWords): boolean => t(a.title) === t(b.title) && t(a.description) === t(b.description) && (a.week === null || b.week === null || a.week === b.week);
