/**
 * The day a student joins a batch: cohort_members.added_at, read as a day in
 * India. It is the moment they were added, or the start of the day the admin
 * picked ("Joins on 5 January").
 *
 * Days before it are left out of attendance, OPD, leaves and reminders ONLY
 * when an admin picked the day (`pickedDay`). Everyone has an added_at, and
 * for most it is just when their account was made: their earlier absences
 * stay. Pure rules first; the reads below them never throw (a hiccup means
 * nobody is treated as waiting to start).
 */
import { localDate } from "@/lib/clinic/time";
import { endedCohortIds, type EndedDb } from "./ended";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** The joining day of a membership (India time), or null when it is not known. */
export function joinDay(addedAt: string | null | undefined): string | null {
  const t = Date.parse(String(addedAt ?? ""));
  return Number.isFinite(t) ? localDate(t) : null;
}

/** Midnight in India (18:30 UTC): what a picked day is saved as. Someone just added never lands on it, to the millisecond. */
const PICKED = /T18:30:00(\.0+)?(Z|\+00(:?00)?)$/;

/**
 * The first day an admin picked for this membership, or null when none was.
 * Read the row with select("*"): the column first_day comes with
 * 2026_12_23_first_day.sql. Until then a picked day is told by its added_at.
 */
export function pickedDay(m: { added_at?: string | null; first_day?: string | null }): string | null {
  if ("first_day" in m) return m.first_day ?? null;
  return PICKED.test(String(m.added_at ?? "").replace(" ", "T")) ? joinDay(m.added_at) : null;
}

type SaveErr = { code?: string; message: string } | null;
/** Save memberships with the first_day mark, and without it while the database has no such column. */
export async function saveMembers<T extends { error: SaveErr }>(run: (mark: boolean) => PromiseLike<T>): Promise<T> {
  const r = await run(true);
  return r.error && (/^(42703|PGRST204)$/.test(r.error.code ?? "") || /first_day/.test(r.error.message)) ? run(false) : r;
}

/** True while this membership starts on a later day. */
export function startsLater(addedAt: string | null | undefined, now: number): boolean {
  const d = joinDay(addedAt);
  return d !== null && d > localDate(now);
}

/** Whether a day counts for this student. A day before their picked first day never does; with none picked every day counts. */
export const countsFrom = (firstDay: string | null | undefined, date: string): boolean => !firstDay || date >= firstDay;

/** What to keep as added_at: now when no day was picked, else the start of that day in India. Null when it is not a real day. */
export function addedAtFor(day: string | null | undefined, now: number): string | null {
  if (!day) return new Date(now).toISOString();
  if (!DAY.test(day)) return null;
  const t = Date.parse(`${day}T00:00:00+05:30`);
  if (!Number.isFinite(t) || localDate(t) !== day) return null;
  return new Date(t).toISOString();
}

/** What a removed membership held, so it can be put back, or carried to another batch, as it was. */
export type KeptMembership = { addedAt: string; addedBy: string | null; /** The first day an admin picked, if any. */ firstDay?: string };

/** What to remember of a cohort_members row (read with select("*")) that was just taken away. */
export function keptMembership(row: { added_at?: string | null; added_by?: string | null; first_day?: string | null } | undefined): KeptMembership | undefined {
  return row?.added_at ? { addedAt: row.added_at, addedBy: row.added_by ?? null, ...(row.first_day ? { firstDay: row.first_day } : {}) } : undefined;
}

/**
 * The columns that put a membership back. It returns from a browser or a phone, so it is checked: a real
 * join date is kept (it may be a first day still to come, up to a year ahead), anything else becomes now.
 */
export function rowFromKept(was: KeptMembership | null | undefined, meId: string, now: number): { added_at: string; added_by: string | null; firstDay: string | null } {
  const at = Date.parse(String(was?.addedAt ?? ""));
  return {
    added_at: new Date(Number.isFinite(at) && at < now + 366 * 86_400_000 ? at : now).toISOString(),
    added_by: was?.addedBy === null ? null : typeof was?.addedBy === "string" && /^[0-9a-f-]{36}$/i.test(was.addedBy) ? was.addedBy : meId,
    firstDay: was?.firstDay && addedAtFor(String(was.firstDay), now) ? String(was.firstDay) : null,
  };
}

export type Membership = { user_id: string; cohort_id: string; added_at?: string | null };

/** Everyone who has batches but has not started in any of them, with their first day. */
export function waitingOf(members: readonly Membership[], now: number): Map<string, string> {
  const first = new Map<string, string>();
  const started = new Set<string>();
  for (const m of members) {
    if (!startsLater(m.added_at, now)) started.add(m.user_id);
    else {
      const d = joinDay(m.added_at)!;
      const have = first.get(m.user_id);
      if (!have || d < have) first.set(m.user_id, d);
    }
  }
  for (const u of started) first.delete(u);
  return first;
}

/** People with batches, none of which is running and started for them. Pure. */
export function quietOf(members: readonly Membership[], ended: ReadonlySet<string>, now: number): Set<string> {
  const live = new Set(members.filter((m) => !ended.has(m.cohort_id) && !startsLater(m.added_at, now)).map((m) => m.user_id));
  return new Set(members.map((m) => m.user_id).filter((u) => !live.has(u)));
}

async function membershipsOf(db: EndedDb, userIds: readonly string[]): Promise<Membership[] | null> {
  const want = [...new Set(userIds.filter(Boolean))];
  const out: Membership[] = [];
  try {
    for (let i = 0; i < want.length; i += 200) {
      for (let from = 0; ; from += 1000) {
        const r = (await db.from("cohort_members").select("user_id, cohort_id, added_at").in("user_id", want.slice(i, i + 200)).order("user_id").order("cohort_id").range(from, from + 999)) as { data: Membership[] | null; error: unknown };
        if (r.error) return null;
        out.push(...(r.data ?? []));
        if ((r.data ?? []).length < 1000) break;
      }
    }
  } catch {
    return null;
  }
  return out;
}

/** The first day of one person who has not started anywhere yet, else null. */
export async function waitingUntil(db: EndedDb, userId: string, now: number): Promise<string | null> {
  return waitingOf((await membershipsOf(db, [userId])) ?? [], now).get(userId) ?? null;
}

/**
 * People no automatic message goes to: every batch of theirs has ended or has
 * not started for them. Someone in no batch at all is never quiet.
 */
export async function quietUserIds(db: EndedDb, userIds: readonly string[], now: number = Date.now()): Promise<Set<string>> {
  const members = await membershipsOf(db, userIds);
  if (!members?.length) return new Set();
  const ended = await endedCohortIds(db, members.map((m) => m.cohort_id));
  return quietOf(members, ended, now);
}

/** A person's batches, the one they are in now first: batches already joined (newest first), then the ones still to come (soonest first). */
export function currentFirst<T extends { added_at?: string | null }>(rows: readonly T[], now: number): T[] {
  const at = (r: T) => String(r.added_at ?? "");
  return [...rows].sort((a, b) => {
    const la = startsLater(a.added_at, now);
    const lb = startsLater(b.added_at, now);
    if (la !== lb) return la ? 1 : -1;
    return la ? at(a).localeCompare(at(b)) : at(b).localeCompare(at(a));
  });
}
