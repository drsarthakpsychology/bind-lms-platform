import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { Db } from "@/lib/clinic/data";

/**
 * The exact way back for a decision that only writes on its own rows (a task, written marks, an
 * offline paper, a deletion request): the rows are read before and after, and Undo writes the old
 * values back, only while each row is still as the decision left it.
 */
type Row = Record<string, unknown> & { id: string };
type Res = { data: Row[] | null; error: { code?: string; message?: string } | null };
export type PutBack = { table: string; rows: { id: string; was: Record<string, unknown>; is: Record<string, unknown> }[] };

/** The columns each decision writes. The first two are looked at again before anything is put back. */
const COLS: Record<string, readonly string[]> = {
  submissions: ["status", "reviewed_at", "reviewed_by", "score", "feedback", "redo_count", "returned_at"],
  answer_reviews: ["status", "marked_at", "marked_by", "ticks", "comment"],
  app_deletion_requests: ["status", "handled_at", "handled_by"],
  clinic_case_papers: ["status", "updated_at", "reviewer_id", "reviewed_at", "review_note"],
};
const CHANGED = "This changed in the meantime, so it stays as it is. Load again.";

async function read(db: Db, table: string, by: Record<string, string>): Promise<Row[]> {
  let q = db.from(table).select("*");
  for (const [k, v] of Object.entries(by)) q = q.eq(k, v);
  const r = (await q) as Res;
  if (r.error) throw new ApiFail("server_error");
  return (r.data ?? []).map((x) => ({ ...x }));
}

/** Runs `work` and answers what it wrote on the rows found by `by`. */
export async function withWayBack<T>(db: Db, table: string, by: Record<string, string>, work: () => Promise<T>): Promise<{ result: T; before: Row[]; back: PutBack }> {
  const before = await read(db, table, by);
  const result = await work();
  const after = new Map((await read(db, table, by)).map((r) => [r.id, r]));
  const cols = COLS[table]!;
  /** Only the columns this database has: a row after the decision shows them all. */
  const pick = (r: Row, has: Row) => Object.fromEntries(cols.filter((c) => c in has).map((c) => [c, r[c] ?? null]));
  const rows = before.flatMap((r) => {
    const now = after.get(r.id);
    return now && cols.some((c) => JSON.stringify(now[c] ?? null) !== JSON.stringify(r[c] ?? null)) ? [{ id: r.id, was: pick(r, now), is: pick(now, now) }] : [];
  });
  return { result, before, back: { table, rows } };
}

export async function putBack(db: Db, b: PutBack): Promise<void> {
  if (!COLS[b.table]) throw new ApiFail("bad_request");
  const done: PutBack["rows"] = [];
  for (const r of b.rows) {
    let q = db.from(b.table).update(r.was).eq("id", r.id);
    for (const [k, v] of Object.entries(r.is).filter(([c]) => COLS[b.table]!.slice(0, 2).includes(c))) q = v === null ? q.is(k, null) : q.eq(k, v);
    const got = (await q.select("id")) as Res;
    if (got.error || !got.data?.length) {
      // All or nothing: what was put back already goes as the decision had it.
      for (const x of done) await db.from(b.table).update(x.is).eq("id", x.id);
      if (got.error && got.error.code !== "23505") throw new ApiFail("server_error");
      throw new ApiFail("conflict", CHANGED);
    }
    done.push(r);
  }
}
