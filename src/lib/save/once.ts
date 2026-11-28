/**
 * Store a record once, even when the same send arrives twice (a phone retry
 * after a dropped answer, a write kept offline and sent again after a
 * restart). The sender names each record with a key that stays the same
 * across its retries: the app's queued write id (body `clientId`), or an
 * `Idempotency-Key` header. The key goes in the table's `client_id` column,
 * unique per student (supabase/migrations_pending/2026_11_28_integrity.sql);
 * a second copy is refused by the database and treated as already stored.
 *
 * Works before that SQL is pasted: without the column the record is stored
 * as before (no key).
 */

type Err = { code?: string | null; message?: string | null } | null;
type Insertable = { from: (t: string) => { insert: (row: Record<string, unknown>) => PromiseLike<{ error: Err }> } };

const KEY_RE = /^[A-Za-z0-9_.:-]{8,100}$/;

/** The record's key from the header or the body, when it is a sensible one. */
export function clientKey(req: Request, body: unknown): string | null {
  const fromHeader = req.headers.get("idempotency-key");
  const fromBody = body && typeof body === "object" ? (body as { clientId?: unknown }).clientId : undefined;
  const k = (fromHeader ?? (typeof fromBody === "string" ? fromBody : "")).trim();
  return KEY_RE.test(k) ? k : null;
}

/** Postgres refused the second copy (the client_id unique index). */
export function isDuplicateKey(e: Err): boolean {
  return Boolean(e && e.code === "23505" && /client_id/.test(e.message ?? ""));
}

/** The client_id column is not there yet (the SQL not pasted). */
export function clientIdMissing(e: Err): boolean {
  if (!e) return false;
  return (e.code === "42703" || e.code === "PGRST204") && /client_id/.test(e.message ?? "");
}

/**
 * Insert `row` once for this key. Answers `duplicate: true` when it was
 * already stored (the caller answers success, nothing new is written).
 */
export async function insertOnce(db: Insertable, table: string, row: Record<string, unknown>, key: string | null): Promise<{ error: Err; duplicate?: boolean }> {
  if (!key) return { error: (await db.from(table).insert(row)).error };
  const r = await db.from(table).insert({ ...row, client_id: key });
  if (!r.error) return { error: null };
  if (isDuplicateKey(r.error)) return { error: null, duplicate: true };
  if (clientIdMissing(r.error)) return { error: (await db.from(table).insert(row)).error };
  return { error: r.error };
}
