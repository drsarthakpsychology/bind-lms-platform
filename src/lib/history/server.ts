import "server-only";
/**
 * Answer history, database side (table answer_history, see
 * supabase/migrations_pending/2026_11_answer_history.sql). Writes use the
 * service role from server code only. Every call fails open: if the table is
 * missing or a query fails, reads come back empty (`ready: false`) and writes
 * are dropped, so every tool still works in its plain random order.
 *
 * Exam Prep keeps its own per-question record (prep_answers and prep_seen);
 * its history is read from there (src/lib/prep/history.ts), not from here.
 */
import { createAdminClient } from "@/lib/supabase/server";
import { isTransient, withRetry } from "@/lib/save/retry";
import { clientIdMissing } from "@/lib/save/once";
import { cleanItem, cleanPick, isHistoryTool, nextRow, orderByHistory, seededRng, type History, type HistoryRow, type HistoryTool } from "./order";

const TABLE = "answer_history";
const MAX_READ = 5000;
const MAX_WRITE = 100;

type Admin = ReturnType<typeof createAdminClient>;

function admin(): Admin | null {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

/** Postgres "no such table" or PostgREST "not in the schema cache" (the SQL not pasted yet). */
function tableMissing(error: { code?: string; message?: string } | null | undefined): boolean {
  if (!error) return false;
  const msg = error.message ?? "";
  return error.code === "42P01" || error.code === "PGRST205" || /does not exist|schema cache|could not find/i.test(msg);
}

const ms = (v: unknown): number | null => {
  if (typeof v !== "string" && typeof v !== "number") return null;
  const t = typeof v === "number" ? v : Date.parse(v);
  return Number.isFinite(t) ? t : null;
};

export function toHistoryRow(r: Record<string, unknown>): HistoryRow | null {
  const item = cleanItem(r.item);
  const at = ms(r.last_seen_at);
  if (!item || at === null) return null;
  const seen = Number(r.seen_count);
  return { item, seen: Number.isFinite(seen) && seen > 0 ? Math.floor(seen) : 1, ok: r.last_correct === true ? true : r.last_correct === false ? false : null, at, due: ms(r.next_due) };
}

export type HistoryBook = { ready: boolean; map: Map<string, HistoryRow> };

/** One student's history in one tool. `items` limits the read to those ids. */
export async function loadHistory(userId: string, tool: HistoryTool, items?: readonly string[]): Promise<HistoryBook> {
  const map = new Map<string, HistoryRow>();
  const db = admin();
  if (!db || !userId || !isHistoryTool(tool)) return { ready: false, map };
  try {
    let q = db.from(TABLE).select("item, seen_count, last_correct, last_seen_at, next_due").eq("user_id", userId).eq("tool", tool);
    if (items) {
      const list = [...new Set(items.map(cleanItem).filter((x): x is string => !!x))].slice(0, 1000);
      if (!list.length) return { ready: true, map };
      q = q.in("item", list);
    }
    const { data, error } = await q.order("last_seen_at", { ascending: false }).limit(MAX_READ);
    if (error || !Array.isArray(data)) return { ready: false, map };
    for (const r of data as Record<string, unknown>[]) {
      const row = toHistoryRow(r);
      if (row) map.set(row.item, row);
    }
    return { ready: true, map };
  } catch {
    return { ready: false, map };
  }
}

/** `pick`: the option chosen, by its original place (0 is the first as written), for tools that keep it. */
export type Answered = { item: string; correct: boolean | null; pick?: number | null };

/** Tools whose rows keep the option last picked, in `state` as { pick }, so a complaint can be checked. */
const KEEPS_PICK: ReadonlySet<HistoryTool> = new Set<HistoryTool>(["study-check", "module-test"]);

/** The last answer per item (the same item twice counts once, with its last answer), at most MAX_WRITE items. */
function lastAnswers(answers: readonly Answered[]): Map<string, boolean | null> {
  const last = new Map<string, boolean | null>();
  for (const a of answers) {
    const item = cleanItem(a?.item);
    if (item) last.set(item, a.correct === true ? true : a.correct === false ? false : null);
  }
  return new Map([...last].slice(0, MAX_WRITE));
}

/** The last pick per item, as stored in `state` (null when none was sent, so an old pick never stays beside a newer answer). */
function lastPicks(answers: readonly Answered[]): Map<string, { pick: number } | null> {
  const out = new Map<string, { pick: number } | null>();
  for (const a of answers) {
    const item = cleanItem(a?.item);
    if (item) out.set(item, cleanPick(a.pick) === null ? null : { pick: cleanPick(a.pick)! });
  }
  return out;
}

/** True when a book is a complete read of the tool (not cut off at MAX_READ, not a failed read). */
export function isWholeBook(b: HistoryBook): boolean {
  return b.ready && b.map.size < MAX_READ;
}

/** The rows recordHistory writes for these answers, given the rows already stored. */
export function plannedRows(had: ReadonlyMap<string, HistoryRow>, answers: readonly Answered[], now = new Date()): HistoryRow[] {
  const t = now.getTime();
  return [...lastAnswers(answers)].map(([item, ok]) => nextRow(had.get(item), item, ok, t));
}

/**
 * What an answer-history write means. "unavailable" = the table is not
 * installed yet, or the database refuses the row (drop, don't retry); "retry" = a passing failure (a timeout).
 */
export type HistoryWriteStatus = "saved" | "retry" | "unavailable";

/** The read-modify-write behind `recordHistory`. Inspects the read and the upsert. */
async function writeHistory(userId: string, tool: HistoryTool, answers: readonly Answered[], now: Date, opts: { had?: HistoryBook; clientId?: string | null } = {}): Promise<HistoryWriteStatus> {
  const db = admin();
  if (!db) return "unavailable";
  const clientId = opts.clientId ?? null;
  try {
    // A caller that already holds this student's whole history in this tool
    // (a complete read) passes it, which saves the read here. Idempotency by
    // `clientId` needs the stored save id, so it only applies on a fresh read.
    let had: ReadonlyMap<string, HistoryRow>;
    const storedClientId = new Map<string, string | null>();
    let hasClientCol = false;
    if (opts.had && isWholeBook(opts.had)) {
      had = opts.had.map;
    } else {
      const list = [...lastAnswers(answers).keys()];
      type RowRead = { data: Record<string, unknown>[] | null; error: { code?: string; message?: string } | null };
      const select = (cols: string) => db.from(TABLE).select(cols).eq("user_id", userId).eq("tool", tool).in("item", list);
      const baseCols = "item, seen_count, last_correct, last_seen_at, next_due";
      let got = (await withRetry(() => select(clientId ? `${baseCols}, client_id` : baseCols))) as unknown as RowRead;
      if (got.error && clientId && clientIdMissing(got.error)) {
        // The client_id column is not pasted yet: read and store as before.
        got = (await withRetry(() => select(baseCols))) as unknown as RowRead;
      } else if (!got.error) {
        hasClientCol = clientId !== null;
      }
      if (got.error) {
        if (tableMissing(got.error)) return "unavailable";
        console.error("recordHistory: answer_history read failed:", got.error.code, got.error.message);
        return isTransient(got.error) ? "retry" : "unavailable";
      }
      const read = new Map<string, HistoryRow>();
      for (const r of got.data ?? []) {
        const row = toHistoryRow(r);
        if (!row) continue;
        read.set(row.item, row);
        if (hasClientCol) storedClientId.set(row.item, (r.client_id ?? null) as string | null);
      }
      had = read;
    }
    const picks = KEEPS_PICK.has(tool) ? lastPicks(answers) : null;
    const planned = plannedRows(had, answers, now).map((n) => ({
      ...(picks ? { state: picks.get(n.item) ?? null } : {}),
      user_id: userId,
      tool,
      item: n.item,
      seen_count: n.seen,
      last_correct: n.ok,
      last_seen_at: new Date(n.at).toISOString(),
      next_due: n.due === null ? null : new Date(n.due).toISOString(),
    }));
    // A retried save whose last applied id matches this save id is already stored.
    const rows = hasClientCol ? planned.filter((p) => !(clientId && storedClientId.get(p.item) === clientId)).map((p) => ({ ...p, client_id: clientId })) : planned;
    if (!rows.length) return "saved";
    const { error: upErr } = await withRetry(() => db.from(TABLE).upsert(rows, { onConflict: "user_id,tool,item" }));
    if (upErr) {
      if (tableMissing(upErr)) return "unavailable";
      console.error("recordHistory: answer_history write failed:", upErr.code, upErr.message);
      // A write the database refuses would be refused for ever: do not ask for it again.
      return isTransient(upErr) ? "retry" : "unavailable";
    }
    return "saved";
  } catch (e) {
    console.error("recordHistory failed:", e instanceof Error ? e.message : e);
    return "retry";
  }
}

/**
 * Record answers (one row per student, tool and item; a repeat updates the
 * row). The same item twice in one call counts once, with its last answer.
 * Returns false when nothing could be stored.
 */
export async function recordHistory(userId: string, tool: HistoryTool, answers: readonly Answered[], now = new Date(), opts: { had?: HistoryBook } = {}): Promise<boolean> {
  if (!userId || !isHistoryTool(tool)) return false;
  if (![...lastAnswers(answers).keys()].length) return false;
  return (await writeHistory(userId, tool, answers, now, opts)) === "saved";
}

/** One answer (see recordHistory), with its outcome for callers that must retry. */
export async function recordStatus(userId: string, tool: HistoryTool, itemId: string, correct: boolean | null, now = new Date(), clientId?: string | null): Promise<HistoryWriteStatus> {
  if (!userId || !isHistoryTool(tool) || !cleanItem(itemId)) return "unavailable";
  return writeHistory(userId, tool, [{ item: itemId, correct }], now, { clientId });
}

/**
 * Write one answer only if the student has no row for that item yet (insert
 * that does nothing on conflict), so two submissions at once cannot replace
 * a kept first try. "inserted": this was the first; "exists": a row was
 * already there; "failed": nothing could be stored (no table, an error).
 */
export async function recordFirst(userId: string, tool: HistoryTool, itemId: string, correct: boolean | null, now = new Date()): Promise<"inserted" | "exists" | "failed"> {
  const item = cleanItem(itemId);
  if (!userId || !isHistoryTool(tool) || !item) return "failed";
  const db = admin();
  if (!db) return "failed";
  try {
    const n = nextRow(undefined, item, correct, now.getTime());
    const row = { user_id: userId, tool, item, seen_count: n.seen, last_correct: n.ok, last_seen_at: new Date(n.at).toISOString(), next_due: n.due === null ? null : new Date(n.due).toISOString() };
    const { data, error } = await db.from(TABLE).upsert(row, { onConflict: "user_id,tool,item", ignoreDuplicates: true }).select("item");
    if (error) {
      console.error("recordFirst: answer_history write failed:", error.code, error.message);
      return "failed";
    }
    return Array.isArray(data) && data.length > 0 ? "inserted" : "exists";
  } catch (e) {
    console.error("recordFirst failed:", e instanceof Error ? e.message : e);
    return "failed";
  }
}

/** One answer (see recordHistory). */
export function record(userId: string, tool: HistoryTool, itemId: string, correct: boolean | null, now = new Date()): Promise<boolean> {
  return recordHistory(userId, tool, [{ item: itemId, correct }], now);
}

/** A fresh seed per request (never during render). */
export function requestRng(userId: string, now = Date.now()): () => number {
  let h = 2166136261;
  for (let i = 0; i < userId.length; i++) h = Math.imul(h ^ userId.charCodeAt(i), 16777619);
  return seededRng((now ^ h ^ Math.floor(Math.random() * 2 ** 31)) >>> 0);
}

/**
 * The candidates in history order: never seen first, then wrong ones once
 * due, then right ones (oldest first). Without a history (table missing, no
 * user) it is a plain random order.
 */
export async function order(userId: string, tool: HistoryTool, candidateIds: readonly string[], opts: { rng?: () => number; now?: Date; history?: History } = {}): Promise<string[]> {
  const now = opts.now ?? new Date();
  const rng = opts.rng ?? requestRng(userId, now.getTime());
  const history = opts.history ?? (userId ? (await loadHistory(userId, tool, candidateIds.length <= 1000 ? candidateIds : undefined)).map : new Map());
  return orderByHistory(candidateIds, (x) => x, history, now.getTime(), rng);
}
