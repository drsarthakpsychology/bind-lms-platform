import "server-only";
import { z } from "zod";
import type { createClient } from "@/lib/supabase/server";

/**
 * The student's private journal, for the website and the app. Every read and
 * write goes through the student's own sign-in, so the database's owner-only
 * rule applies; nothing here may use the service key, log an entry's words or
 * put them in a message to anyone.
 */
type Db = Awaited<ReturnType<typeof createClient>>;

export type JournalEntry = { id: string; content: string; moodTag: string | null; createdAt: string };

export const JOURNAL_MAX = 8000;
/** Each entry carries an id made on the device, so sending it twice keeps one. */
export const journalEntrySchema = z.object({
  id: z.string().uuid().optional(),
  content: z.string().trim().min(1).max(JOURNAL_MAX),
  moodTag: z.string().max(30).nullish(),
  /** When it was written (it may be sent days later). */
  createdAt: z.string().datetime({ offset: true }).optional(),
});
export type JournalInput = z.infer<typeof journalEntrySchema>;

export async function listJournal(db: Db, userId: string): Promise<JournalEntry[] | null> {
  const { data, error } = await db.from("journal_entries").select("id, content, mood_tag, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(200);
  if (error) return null;
  return (data ?? []).map((e) => ({ id: String(e.id), content: String(e.content), moodTag: (e.mood_tag as string | null) ?? null, createdAt: String(e.created_at) }));
}

/**
 * Save one entry. Sent again with the same id (a lost answer, a second try)
 * it is the same entry: the words sent last are kept. An id that belongs to
 * someone else is refused. Null when it was not saved.
 */
export async function saveJournalEntry(db: Db, userId: string, e: JournalInput, now = Date.now()): Promise<string | null> {
  const written = e.createdAt ? Date.parse(e.createdAt) : now;
  // A phone with a wrong clock never writes into the future.
  const createdAt = new Date(Math.min(Number.isFinite(written) ? written : now, now)).toISOString();
  const words = { content: e.content, mood_tag: e.moodTag || null };
  const { data, error } = await db.from("journal_entries").insert({ ...(e.id ? { id: e.id } : {}), user_id: userId, created_at: createdAt, ...words }).select("id").single();
  if (!error && data) return String(data.id);
  if (error?.code !== "23505" || !e.id) return null;
  const again = await db.from("journal_entries").update(words).eq("id", e.id).eq("user_id", userId).select("id");
  return again.error || !again.data?.length ? null : e.id;
}
