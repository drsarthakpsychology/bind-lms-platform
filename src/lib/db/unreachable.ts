/**
 * "The database could not be reached just now" as one rule, shared by the
 * paged reads (which try once more) and the app API (which answers 503 "try
 * again" instead of a 500 or empty data).
 *
 * It covers a call that ran out of time, a name that did not resolve, a
 * dropped or refused connection, and the database saying it has no free
 * connection. It does NOT cover an answer the database gave on purpose (a
 * missing table or column, a refused permission, a broken constraint): trying
 * those again only fails the same way.
 *
 * Pure (no server-only import) so it is unit-tested directly.
 */

/** Postgres and PostgREST codes that mean the database was not reachable or was too busy to answer. */
const UNREACHABLE_CODES = new Set(["57014", "57P01", "57P02", "57P03", "53300", "53400", "PGRST000", "PGRST001", "PGRST002", "PGRST003"]);

/** The text fetch and Node put on a call that never reached the server. */
const UNREACHABLE_TEXT = /TimeoutError|timed out|due to timeout|fetch failed|ENOTFOUND|EAI_AGAIN|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EPIPE|UND_ERR|socket hang up|other side closed/i;

/** Thrown by server code that already knows its read failed because the database was unreachable. */
export class DbUnreachableError extends Error {
  readonly dbUnreachable = true;
  constructor(message = "The database could not be reached.") {
    super(message);
    this.name = "DbUnreachableError";
  }
}

type Loose = { name?: unknown; code?: unknown; message?: unknown; cause?: unknown; dbUnreachable?: unknown };

/**
 * True for a Supabase `{ code, message }` error, or anything thrown, that
 * means the database was unreachable for a moment.
 */
export function isDbUnreachable(e: unknown, depth = 0): boolean {
  if (e == null || depth > 4) return false;
  if (typeof e === "string") return UNREACHABLE_TEXT.test(e);
  if (typeof e !== "object") return false;
  const x = e as Loose;
  if (x.dbUnreachable === true) return true;
  const code = typeof x.code === "string" ? x.code : "";
  if (UNREACHABLE_CODES.has(code) || /^08/.test(code)) return true;
  const thrown = e instanceof Error;
  // An answer from the database with its own code (42P01, 23505, PGRST205...) is not an outage.
  // Node's own codes on a thrown error (ENOTFOUND, UND_ERR_...) are read as text below.
  if (code && !thrown) return false;
  if (x.name === "TimeoutError") return true;
  if (UNREACHABLE_TEXT.test(`${code} ${typeof x.message === "string" ? x.message : ""}`)) return true;
  return thrown && x.cause != null ? isDbUnreachable(x.cause, depth + 1) : false;
}

/** How long a caller should wait before asking again, in seconds. */
export const RETRY_AFTER_SECONDS = 2;
