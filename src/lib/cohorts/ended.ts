/**
 * Batches that have ended ("Mark batch ended" on the cohort).
 *
 * An ended batch keeps its students' access: lectures, resources, certificates
 * and their history stay readable. What stops is everything automatic:
 * reminders, emails, phone notices and nags. Every automated sender asks this
 * file, so the rule lives in one place:
 *
 * - `isEnded(cohort)`: one cohort row (status "ended", or completed and not
 *   reopened since).
 * - `endedCohortIds(db, ids?)`: which cohorts have ended.
 * - `activeCohortIdsFor(db, userIds)`: each person's cohorts that have not ended.
 * - `endedOnlyUserIds(db, userIds)`: people whose every cohort has ended. These
 *   get no automatic message. Someone in no cohort at all (staff, an admin) is
 *   never counted as ended.
 *
 * Reads never throw: when the database cannot answer, nobody is treated as
 * ended, so a hiccup never silences messages for running batches.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the Supabase client, or the test fake
export type EndedDb = { from: (table: string) => any };

export type CohortEndState = { status?: string | null; completed_at?: string | null; reopened_at?: string | null } | null | undefined;

const IN_CHUNK = 200;

/** True when this cohort has ended (status ended, or completed and not reopened since). */
export function isEnded(c: CohortEndState): boolean {
  if (!c) return false;
  if (c.completed_at && !(c.reopened_at && c.reopened_at > c.completed_at)) return true;
  return c.status === "ended";
}

/** The note shown next to a manual send to an ended batch. */
export const ENDED_SEND_NOTE = "This batch has ended. Automatic messages are off; this one goes because you are sending it.";

/** The calm line students of an ended batch see. */
export const ENDED_STUDENT_LINE = "Your batch has ended. Lectures, resources and certificates stay open for you.";

function parts<T>(list: readonly T[]): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += IN_CHUNK) out.push(list.slice(i, i + IN_CHUNK));
  return out;
}

async function readAll<T>(build: () => { range: (a: number, b: number) => PromiseLike<{ data: T[] | null; error: unknown }> }): Promise<T[] | null> {
  const out: T[] = [];
  try {
    for (let from = 0; from < 200_000; from += 1000) {
      const r = await build().range(from, from + 999);
      if (r.error) return null;
      const rows = r.data ?? [];
      out.push(...rows);
      if (rows.length < 1000) break;
    }
  } catch {
    return null;
  }
  return out;
}

type CohortRow = { id: string; status?: string | null; completed_at?: string | null; reopened_at?: string | null };

/** The ended cohorts among `ids` (or among all cohorts when `ids` is left out). */
export async function endedCohortIds(db: EndedDb, ids?: readonly string[]): Promise<Set<string>> {
  const out = new Set<string>();
  const rows: CohortRow[] = [];
  if (ids) {
    const want = [...new Set(ids.filter(Boolean))];
    for (const part of parts(want)) {
      const got = await readAll<CohortRow>(() => db.from("cohorts").select("*").in("id", part).order("id"));
      if (!got) return new Set();
      rows.push(...got);
    }
  } else {
    const got = await readAll<CohortRow>(() => db.from("cohorts").select("*").order("id"));
    if (!got) return new Set();
    rows.push(...got);
  }
  for (const r of rows) if (isEnded(r)) out.add(r.id);
  return out;
}

/** Each person's cohorts that have not ended. Someone in no cohort maps to an empty list. */
export async function activeCohortIdsFor(db: EndedDb, userIds: readonly string[]): Promise<Map<string, string[]> | null> {
  const want = [...new Set(userIds.filter(Boolean))];
  const out = new Map<string, string[]>(want.map((u) => [u, []]));
  if (!want.length) return out;
  const members: { user_id: string; cohort_id: string }[] = [];
  for (const part of parts(want)) {
    const got = await readAll<{ user_id: string; cohort_id: string }>(() => db.from("cohort_members").select("user_id, cohort_id").in("user_id", part).order("user_id").order("cohort_id"));
    if (!got) return null;
    members.push(...got);
  }
  const ended = await endedCohortIds(db, members.map((m) => m.cohort_id));
  for (const m of members) if (!ended.has(m.cohort_id)) out.get(m.user_id)?.push(m.cohort_id);
  return out;
}

/** People whose every cohort has ended: automatic messages skip them. Empty when the database cannot answer. */
export async function endedOnlyUserIds(db: EndedDb, userIds: readonly string[]): Promise<Set<string>> {
  const want = [...new Set(userIds.filter(Boolean))];
  const out = new Set<string>();
  if (!want.length) return out;
  const members: { user_id: string; cohort_id: string }[] = [];
  for (const part of parts(want)) {
    const got = await readAll<{ user_id: string; cohort_id: string }>(() => db.from("cohort_members").select("user_id, cohort_id").in("user_id", part).order("user_id").order("cohort_id"));
    if (!got) return out;
    members.push(...got);
  }
  const ended = await endedCohortIds(db, members.map((m) => m.cohort_id));
  if (!ended.size) return out;
  const byUser = new Map<string, string[]>();
  for (const m of members) byUser.set(m.user_id, [...(byUser.get(m.user_id) ?? []), m.cohort_id]);
  for (const [u, cs] of byUser) if (cs.length && cs.every((c) => ended.has(c))) out.add(u);
  return out;
}

/** True when this one person is only in ended batches. */
export async function isEndedOnly(db: EndedDb, userId: string): Promise<boolean> {
  return (await endedOnlyUserIds(db, [userId])).has(userId);
}
