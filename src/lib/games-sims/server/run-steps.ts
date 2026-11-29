import "server-only";
/**
 * Replay guard for games dealt on the server. A run's state travels in a
 * signed token, so an old token could be sent again to try a step a second
 * time. Each step's first result is stored (games2_run_steps,
 * supabase/migrations_pending/2026_11_games2_run_steps.sql) and a repeat
 * gets that same result back: a retry after a lost connection works, a
 * second try does not. Fails open: if the table is missing or a query fails,
 * the step simply runs. claimStep (and storedStep with `strict`) fail closed,
 * for guards that must refuse rather than let a step through.
 */
import { adminDb } from "./results";

const TABLE = "games2_run_steps";

/**
 * Run `make` once per (student, game, run, step). Returns the first stored
 * result when there is one (`fresh: false`), else the new result
 * (`fresh: true`, so the caller grades and records it once).
 */
export async function oncePerStep<T>(userId: string, game: string, run: string, step: string, make: () => T | Promise<T>): Promise<{ result: T; fresh: boolean }> {
  const db = adminDb();
  const key = { user_id: userId, game, run: run.slice(0, 80), step: step.slice(0, 80) };
  if (db) {
    const prior = await read<T>(db, key);
    if (prior !== undefined) return { result: prior, fresh: false };
  }
  const result = await make();
  if (!db) return { result, fresh: true };
  try {
    const { error } = await db.from(TABLE).insert({ ...key, result: result as unknown as Record<string, unknown> });
    if (error && error.code === "23505") {
      // Sent twice at the same moment: the first one stored wins.
      const won = await read<T>(db, key);
      if (won !== undefined) return { result: won, fresh: false };
    }
  } catch {
    /* table missing: no replay guard */
  }
  return { result, fresh: true };
}

/**
 * Like oncePerStep for a guard that must not fail open: stores `value` as the
 * step's result unless one is already stored, and returns the stored one.
 * `null` when the store can't be read or written (no database, a missing
 * table, a failed query), so the caller refuses instead of letting it through.
 */
export async function claimStep<T>(userId: string, game: string, run: string, step: string, value: T): Promise<{ result: T; fresh: boolean } | null> {
  const db = adminDb();
  if (!db) return null;
  const key = { user_id: userId, game, run: run.slice(0, 80), step: step.slice(0, 80) };
  const prior = await readStrict<T>(db, key);
  if (prior === null) return null;
  if (prior.found) return { result: prior.result, fresh: false };
  try {
    const { error } = await db.from(TABLE).insert({ ...key, result: value as unknown as Record<string, unknown> });
    if (!error) return { result: value, fresh: true };
    if (error.code !== "23505") return null;
    // Sent twice at the same moment: the first one stored wins.
    const won = await readStrict<T>(db, key);
    return won?.found ? { result: won.result, fresh: false } : null;
  } catch {
    return null;
  }
}

async function readStrict<T>(db: NonNullable<ReturnType<typeof adminDb>>, key: { user_id: string; game: string; run: string; step: string }): Promise<{ found: true; result: T } | { found: false } | null> {
  try {
    const { data, error } = await db.from(TABLE).select("result").eq("user_id", key.user_id).eq("game", key.game).eq("run", key.run).eq("step", key.step).maybeSingle();
    if (error) return null;
    return data ? { found: true, result: (data as { result: T }).result } : { found: false };
  } catch {
    return null;
  }
}

async function read<T>(db: NonNullable<ReturnType<typeof adminDb>>, key: { user_id: string; game: string; run: string; step: string }): Promise<T | undefined> {
  try {
    const { data, error } = await db.from(TABLE).select("result").eq("user_id", key.user_id).eq("game", key.game).eq("run", key.run).eq("step", key.step).maybeSingle();
    if (error || !data) return undefined;
    return (data as { result: T }).result;
  } catch {
    return undefined;
  }
}

/**
 * The stored result of one step, for guards that must not run the step
 * themselves. `undefined`: nothing stored. `null`: the store could not be
 * read (a missing table counts as "nothing stored", so games still work
 * before the table is added).
 */
export async function storedStep<T>(userId: string, game: string, run: string, step: string, opts: { strict?: boolean } = {}): Promise<T | undefined | null> {
  // `strict`: no database or a missing table also count as "could not be read".
  const db = adminDb();
  if (!db) return opts.strict ? null : undefined;
  try {
    const { data, error } = await db.from(TABLE).select("result").eq("user_id", userId).eq("game", game).eq("run", run.slice(0, 80)).eq("step", step.slice(0, 80)).maybeSingle();
    if (error) return error.code === "42P01" && !opts.strict ? undefined : null;
    return data ? (data as { result: T }).result : undefined;
  } catch {
    return null;
  }
}
