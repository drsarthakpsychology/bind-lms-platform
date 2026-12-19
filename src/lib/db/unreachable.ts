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

/**
 * Postgres and PostgREST codes that mean the database was not reachable or was too busy to answer.
 * 57014 (a statement the database cancelled for running too long) is NOT here on purpose:
 * a query that is always slow must stay a real, logged error, not a quiet "try again".
 */
const UNREACHABLE_CODES = new Set(["57P01", "57P02", "57P03", "53300", "53400", "PGRST000", "PGRST001", "PGRST002", "PGRST003"]);

/** The text fetch and Node put on a call that never reached the server, or that ran out of time. */
const UNREACHABLE_TEXT = /TimeoutError|timed out|due to timeout|fetch failed|ENOTFOUND|EAI_AGAIN|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EPIPE|UND_ERR|socket hang up|other side closed/i;

/**
 * The part of "unreachable" that fails FAST and is worth one more try at once:
 * no connection made, connection dropped or refused, name not found, no free
 * connection. A call that ran out of time is left out: it has already used its
 * whole time limit (15 s on the service client), and a second one would pass
 * the app's own 30 s limit for a call.
 */
const QUICK_CODES = new Set(["53300", "PGRST000", "PGRST001", "PGRST002"]);
const QUICK_TEXT = /fetch failed|ENOTFOUND|EAI_AGAIN|ECONNRESET|ECONNREFUSED|EPIPE|socket hang up|other side closed/i;
const TIMEOUT_TEXT = /TimeoutError|timed out|due to timeout|ETIMEDOUT|UND_ERR_(CONNECT|HEADERS|BODY)_TIMEOUT/i;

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

/**
 * True when a failed READ may be asked for once more straight away: a quick
 * connection failure, never a call that ran out of time (see QUICK_CODES).
 */
export function isQuickConnectionFailure(e: unknown, depth = 0): boolean {
  if (e == null || depth > 4) return false;
  if (typeof e === "string") return QUICK_TEXT.test(e) && !TIMEOUT_TEXT.test(e);
  if (typeof e !== "object") return false;
  const x = e as Loose;
  const code = typeof x.code === "string" ? x.code : "";
  if (QUICK_CODES.has(code) || /^08/.test(code)) return true;
  const thrown = e instanceof Error;
  if (code && !thrown) return false;
  const text = `${typeof x.name === "string" ? x.name : ""} ${code} ${typeof x.message === "string" ? x.message : ""}`;
  if (TIMEOUT_TEXT.test(text)) return false;
  if (QUICK_TEXT.test(text)) return thrown && x.cause != null ? !isTimeoutCause(x.cause) : true;
  return thrown && x.cause != null ? isQuickConnectionFailure(x.cause, depth + 1) : false;
}

/** "fetch failed" whose cause is a connect or headers timeout is a timeout, not a quick failure. */
function isTimeoutCause(cause: unknown): boolean {
  if (!cause || typeof cause !== "object") return false;
  const c = cause as Loose;
  return TIMEOUT_TEXT.test(`${typeof c.name === "string" ? c.name : ""} ${typeof c.code === "string" ? c.code : ""} ${typeof c.message === "string" ? c.message : ""}`);
}

/** How long a caller should wait before asking again, in seconds. */
export const RETRY_AFTER_SECONDS = 2;
