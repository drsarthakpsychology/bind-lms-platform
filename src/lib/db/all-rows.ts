/**
 * Reads that are never cut off at the database API's 1000-row limit.
 *
 * The Supabase API returns at most 1000 rows per request, whatever `.limit()`
 * says. `.limit(5000)` therefore silently stops at 1000. These helpers read a
 * query page by page (1000 rows a time) and hand back the same `{ data, error }`
 * shape as a single Supabase read, so a call site changes only in how the
 * query is started.
 *
 * The query you pass MUST have a stable `.order(...)` on a unique key (or a
 * unique set of columns), or rows can repeat or go missing between pages.
 */

const PAGE = 1000;
/** A hard ceiling so a runaway table can never hold a request forever. */
const MAX_ROWS = 200_000;
/** Ids per `.in()` request: keeps the request address well under the API's length limit. */
export const IN_CHUNK = 200;

type Err = { code?: string; message?: string } | null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- rows from the untyped Supabase client
export type Rows<T = any> = { data: T[] | null; error: Err };
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the Supabase query builder, or a fake in tests
type Builder = any;

/**
 * Every row of a query, 1000 at a time. `build` makes a fresh query each call
 * (a Supabase query cannot be reused). On any page error: `{ data: null, error }`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- rows from the untyped Supabase client
export async function allRows<T = any>(build: () => Builder, max = MAX_ROWS): Promise<Rows<T>> {
  const out: T[] = [];
  try {
    for (let from = 0; from < max; from += PAGE) {
      const r = (await build().range(from, from + PAGE - 1)) as Rows<T>;
      if (r.error) return { data: null, error: r.error };
      const rows = r.data ?? [];
      for (const row of rows) out.push(row);
      if (rows.length < PAGE) break;
    }
  } catch (e) {
    return { data: null, error: { message: e instanceof Error ? e.message : String(e) } };
  }
  return { data: out, error: null };
}

/**
 * Every row of a query filtered to many ids: the ids go in small batches
 * (`.in()` puts them in the request address), each batch read in full.
 * `build(chunk)` must apply `.in(column, chunk)` and a stable order.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- rows from the untyped Supabase client
export async function allRowsIn<T = any>(ids: readonly string[], build: (chunk: string[]) => Builder, size = IN_CHUNK): Promise<Rows<T>> {
  const uniq = [...new Set(ids)];
  if (!uniq.length) return { data: [], error: null };
  const chunks: string[][] = [];
  for (let i = 0; i < uniq.length; i += size) chunks.push(uniq.slice(i, i + size));
  const parts = await Promise.all(chunks.map((c) => allRows<T>(() => build(c))));
  const out: T[] = [];
  for (const p of parts) {
    if (p.error) return { data: null, error: p.error };
    for (const row of p.data ?? []) out.push(row);
  }
  return { data: out, error: null };
}
