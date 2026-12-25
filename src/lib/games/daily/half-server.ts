import "server-only";

/** A saved work-up that has its ranked diagnoses (after risk and tests): the first half is done (owner, 23 Dec 2026). */
export const HALF_LOG = '[{"k":"ddx"}]';

type Rows<T> = PromiseLike<{ data: T[] | null; error: unknown }>;
type Q<T> = Rows<T> & { eq: (c: string, v: string) => Q<T>; gte: (c: string, v: string) => Q<T>; contains: (c: string, v: string) => Q<T>; order: (c: string, o?: { ascending: boolean }) => Q<T>; limit: (n: number) => Q<T> };
// Any Supabase client: only these few calls are used.
type AnyDb = { from: (t: string) => unknown };

/** Daily cases still open whose first half is done, newest first. Never fails a read: then only finished cases count, as before. */
export async function halfDoneDays(db: AnyDb, userId: string): Promise<string[]> {
  try {
    const q = (db.from("daily_case_results") as { select: (c: string) => Q<{ day: string }> }).select("day").eq("user_id", userId).eq("mode", "daily").eq("status", "playing").contains("log", HALF_LOG).order("day", { ascending: false }).limit(400);
    const { data, error } = await q;
    return error ? [] : (data ?? []).map((r) => String(r.day));
  } catch {
    return [];
  }
}

/** The same for everyone from a day on, for the points and streaks. */
export async function halfDoneSince(db: AnyDb, from: string): Promise<{ user_id: string; day: string }[]> {
  try {
    const q = (db.from("daily_case_results") as { select: (c: string) => Q<{ user_id: string; day: string }> }).select("user_id, day").eq("mode", "daily").eq("status", "playing").gte("day", from).contains("log", HALF_LOG).order("id").limit(1000);
    const { data, error } = await q;
    return error ? [] : (data ?? []);
  } catch {
    return [];
  }
}
