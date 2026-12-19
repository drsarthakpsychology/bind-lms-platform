import "server-only";
import { createHash } from "node:crypto";
import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { createAdminClient } from "@/lib/supabase/server";

/**
 * "Do this write once." A write that arrives twice with the same key (a
 * double tap, or a retry after the answer was lost on a bad network) runs
 * once; the repeat gets the first answer back.
 *
 *   return once({ req, userId: user.profile.id, scope: `wall-post`, input }, async () => {
 *     ...the write...
 *     return result;          // plain data, kept until the nightly clean-up removes the key (two days)
 *   });
 *
 * The key comes from the `Idempotency-Key` header, or from `key` (a body
 * field such as `clientId`). With no key the write runs exactly as before,
 * so older app builds are untouched.
 *
 * Storage: public.idempotency_keys
 * (supabase/migrations_pending/2026_12_19_idempotency_and_job_runs.sql).
 * Before that step is pasted, or when the table cannot be reached, the write
 * simply runs with no protection: a student's work is never refused because
 * this table is unwell.
 *
 * What a repeat gets:
 *   - the first one finished: its answer, without writing again, for as
 *     long as the key is kept (a finished key is never run a second time);
 *   - the first one is still running: this waits a few seconds for it, then
 *     answers `conflict` (409) with plain words, and writes nothing;
 *   - the first one failed: the key is free again, so the repeat runs;
 *   - the same key with a different body: `bad_request`.
 */

export const IDEMPOTENCY_TABLE = "idempotency_keys";
export const IDEMPOTENCY_HEADER = "idempotency-key";
/** Same shape as the app's existing `clientId`. */
export const KEY_RE = /^[A-Za-z0-9_.:-]{8,100}$/;
/** For route schemas: an optional body field carrying the key. */
export const clientKey = z.string().regex(KEY_RE).optional();

/** The nightly clean-up removes keys older than this. Until then a finished key answers its first result. */
export const KEEP_MS = 2 * 24 * 3_600_000;
/** A first try that never finished (the server stopped) is taken over after this. */
export const STALE_MS = 5 * 60_000;
/** Answers larger than this are not kept (the repeat is told it was already saved). */
const MAX_RESULT = 256 * 1024;
const WAIT_MS = 400;
const WAITS = 10;

export const STILL_SAVING = "That is still being saved. Wait a moment, then check before you send it again.";
export const ALREADY_SAVED = "That was already saved. Refresh to see it.";
export const KEY_REUSED = "That request was already used for something else. Try again.";

type Db = ReturnType<typeof createAdminClient>;
type Row = { status: string; request_hash: string | null; result: { v: unknown } | null; created_at: string };
type DbError = { code?: string; message?: string } | null | undefined;

function admin(): Db | null {
  try {
    return process.env.SUPABASE_SERVICE_ROLE_KEY ? createAdminClient() : null;
  } catch {
    return null;
  }
}

/** The table is not in the database yet (the SQL step was not pasted). */
export function idempotencyTableMissing(e: DbError): boolean {
  if (!e) return false;
  return e.code === "42P01" || e.code === "PGRST205" || (/idempotency_keys/.test(e.message ?? "") && /does not exist|schema cache|could not find/i.test(e.message ?? ""));
}

/** The key of this request: the header first, then the body field. Null when there is none or it is malformed. */
export function idempotencyKey(req: Request | null | undefined, bodyKey?: string | null): string | null {
  const raw = (req?.headers.get(IDEMPOTENCY_HEADER) ?? "").trim() || (typeof bodyKey === "string" ? bodyKey.trim() : "");
  return KEY_RE.test(raw) ? raw : null;
}

function hashOf(input: unknown): string | null {
  if (input === undefined) return null;
  try {
    return createHash("sha256").update(JSON.stringify(input) ?? "").digest("hex");
  } catch {
    return null;
  }
}

export type OnceOptions<T> = {
  /** The request (for the `Idempotency-Key` header). */
  req?: Request | null;
  /** A key from the body (`clientId`), used when the header is absent. */
  key?: string | null;
  /** Who is writing. Keys are per person. */
  userId: string;
  /** What is being written, with the id it is about: `assignment-files:<id>`. */
  scope: string;
  /** The checked body. The same key with another body is refused. */
  input?: unknown;
  /** Makes the answer again when the first one was too large to keep. */
  rebuild?: () => Promise<T>;
  db?: Db | null;
  now?: () => number;
  sleep?: (ms: number) => Promise<void>;
};

export async function once<T>(o: OnceOptions<T>, run: () => Promise<T>): Promise<T> {
  const key = idempotencyKey(o.req, o.key);
  if (!key || !o.userId) return run();
  const db = o.db === undefined ? admin() : o.db;
  if (!db) return run();
  const now = o.now ?? Date.now;
  const sleep = o.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const hash = hashOf(o.input);
  const where = { user_id: o.userId, scope: o.scope.slice(0, 200), key };
  const mine = () => db.from(IDEMPOTENCY_TABLE);

  /** Run the write, then keep its answer. A failure frees the key. */
  const runAndKeep = async (): Promise<T> => {
    let result: T;
    try {
      result = await run();
    } catch (e) {
      await mine().delete().eq("user_id", where.user_id).eq("scope", where.scope).eq("key", where.key).eq("status", "running").then(() => undefined, () => undefined);
      throw e;
    }
    try {
      if (result instanceof Response) {
        // Not plain data: nothing to give back later, so the key is freed.
        await mine().delete().eq("user_id", where.user_id).eq("scope", where.scope).eq("key", where.key);
        return result;
      }
      const text = JSON.stringify(result ?? null);
      const kept = text.length <= MAX_RESULT ? { v: JSON.parse(text) as unknown } : null;
      const { error } = await mine().update({ status: "done", result: kept, finished_at: new Date(now()).toISOString() }).eq("user_id", where.user_id).eq("scope", where.scope).eq("key", where.key);
      if (error) console.warn("idempotency: answer not kept:", error.code, error.message);
    } catch (e) {
      console.warn("idempotency: answer not kept:", e instanceof Error ? e.message : e);
    }
    return result;
  };

  const claim = () => mine().insert({ ...where, status: "running", request_hash: hash, created_at: new Date(now()).toISOString() });

  let first: { error: DbError };
  try {
    first = await claim();
  } catch (e) {
    first = { error: { message: e instanceof Error ? e.message : "failed" } };
  }
  if (!first.error) return runAndKeep();
  if (first.error.code !== "23505") {
    if (!idempotencyTableMissing(first.error)) console.warn("idempotency: not checked:", first.error.code, first.error.message);
    return run();
  }

  // This key was seen before.
  for (let i = 0; i <= WAITS; i++) {
    const read = await mine().select("status, request_hash, result, created_at").eq("user_id", where.user_id).eq("scope", where.scope).eq("key", where.key).maybeSingle();
    // It exists but cannot be read: never write a second time on a guess.
    if (read.error) throw new ApiFail("conflict", STILL_SAVING);
    const row = read.data as Row | null;
    if (!row) {
      // The first try failed and freed the key in the meantime.
      const again = await claim();
      if (!again.error) return runAndKeep();
      if (again.error.code !== "23505") return run();
      continue;
    }
    if (hash && row.request_hash && row.request_hash !== hash) throw new ApiFail("bad_request", KEY_REUSED);
    // Finished: the first answer, however old the row is. It is never run again.
    if (row.status === "done") {
      if (row.result) return row.result.v as T;
      if (o.rebuild) return o.rebuild();
      throw new ApiFail("conflict", ALREADY_SAVED);
    }
    if (now() - Date.parse(row.created_at) > STALE_MS) {
      // A first try that never finished (the server stopped): take the key over (only one caller wins).
      const took = await mine()
        .update({ status: "running", request_hash: hash, result: null, finished_at: null, created_at: new Date(now()).toISOString() })
        .eq("user_id", where.user_id).eq("scope", where.scope).eq("key", where.key)
        .eq("created_at", row.created_at)
        .eq("status", "running")
        .select("key");
      if (!took.error && (took.data ?? []).length === 1) return runAndKeep();
      continue;
    }
    if (i < WAITS) await sleep(WAIT_MS);
  }
  throw new ApiFail("conflict", STILL_SAVING);
}

/** Housekeeping for the nightly clean-up: keys older than KEEP_MS (two days). Never throws. */
export async function pruneIdempotencyKeys(db: Db | null = admin(), now = Date.now()): Promise<{ ready: boolean; error?: string }> {
  if (!db) return { ready: false };
  try {
    const { error } = await db.from(IDEMPOTENCY_TABLE).delete().lt("created_at", new Date(now - KEEP_MS).toISOString());
    if (!error) return { ready: true };
    return idempotencyTableMissing(error) ? { ready: false } : { ready: true, error: error.message };
  } catch (e) {
    return { ready: true, error: e instanceof Error ? e.message : "failed" };
  }
}
