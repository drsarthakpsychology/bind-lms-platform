/**
 * A small in-memory stand-in for the Supabase query builder, for the test
 * mode tests only. Supports the filters those code paths use: eq, neq, in,
 * is, contains, or("a.eq.x,b.eq.y"), gte, lte, order, limit, range, select,
 * single, maybeSingle, insert, upsert, update, delete, and `alias:col->key`
 * JSON picks in select. Not a full emulator.
 */
type Row = Record<string, unknown>;
type Filter = (r: Row) => boolean;

export type FakeDb = {
  tables: Record<string, Row[]>;
  /** Reads made, per table (for counting queries per request). */
  reads: Record<string, number>;
  inserted: Record<string, Row[]>;
  from: (table: string) => unknown;
  rpc: () => Promise<{ data: null; error: { message: string } }>;
  auth: Record<string, unknown>;
};

/** `cap`: like the real API, never return more than this many rows per read. */
export function fakeDb(tables: Record<string, Row[]>, opts: { cap?: number } = {}): FakeDb {
  const inserted: Record<string, Row[]> = {};
  const reads: Record<string, number> = {};
  const db: FakeDb = {
    tables,
    reads,
    inserted,
    from(table: string) {
      const filters: Filter[] = [];
      let op: "select" | "insert" | "update" | "delete" | "upsert" = "select";
      let payload: Row[] = [];
      let patch: Row = {};
      let lim: number | null = null;
      let span: [number, number] | null = null;
      let one: "single" | "maybe" | null = null;
      // JSON picks in a select, `alias:column->key`, are added to each row read.
      let picks: [alias: string, col: string, key: string][] = [];
      const pick = (r: Row): Row => {
        if (!picks.length) return r;
        const out = { ...r };
        for (const [alias, col, key] of picks) out[alias] = (r[col] as Row | null | undefined)?.[key] ?? null;
        return out;
      };
      const run = () => {
        const all = (tables[table] ??= []);
        if (op === "insert" || op === "upsert") {
          (inserted[table] ??= []).push(...payload);
          all.push(...payload);
          return { data: payload, error: null };
        }
        let rows = all.filter((r) => filters.every((f) => f(r)));
        if (op === "update") {
          rows.forEach((r) => Object.assign(r, patch));
          return { data: rows, error: null };
        }
        if (op === "delete") {
          tables[table] = all.filter((r) => !rows.includes(r));
          return { data: rows, error: null, count: rows.length };
        }
        reads[table] = (reads[table] ?? 0) + 1;
        if (span) rows = rows.slice(span[0], span[1] + 1);
        if (lim !== null) rows = rows.slice(0, lim);
        if (opts.cap !== undefined) rows = rows.slice(0, opts.cap);
        rows = rows.map(pick);
        if (one) return { data: rows[0] ?? null, error: one === "single" && !rows[0] ? { message: "none" } : null };
        return { data: rows, error: null, count: rows.length };
      };
      const q: Record<string, unknown> = {
        select: (cols?: string) => {
          picks = [];
          for (const part of String(cols ?? "").split(",")) {
            const m = part.trim().match(/^(\w+):(\w+)->>?(\w+)$/);
            if (m) picks.push([m[1], m[2], m[3]]);
          }
          return q;
        },
        eq: (c: string, v: unknown) => (filters.push((r) => r[c] === v), q),
        neq: (c: string, v: unknown) => (filters.push((r) => r[c] !== v), q),
        in: (c: string, v: unknown[]) => (filters.push((r) => v.includes(r[c])), q),
        is: (c: string, v: unknown) => (filters.push((r) => (r[c] ?? null) === v), q),
        not: () => q,
        gte: (c: string, v: string) => (filters.push((r) => String(r[c]) >= v), q),
        lte: (c: string, v: string) => (filters.push((r) => String(r[c]) <= v), q),
        lt: (c: string, v: string) => (filters.push((r) => String(r[c]) < v), q),
        gt: (c: string, v: string) => (filters.push((r) => String(r[c]) > v), q),
        contains: (c: string, v: unknown[]) => (filters.push((r) => Array.isArray(r[c]) && v.every((x) => (r[c] as unknown[]).includes(x))), q),
        or: (expr: string) => {
          const parts = expr.split(",").map((p) => p.split(".eq."));
          filters.push((r) => parts.some(([c, v]) => String(r[c!]) === v));
          return q;
        },
        order: () => q,
        limit: (n: number) => ((lim = n), q),
        range: (a: number, b: number) => ((span = [a, b]), q),
        single: () => ((one = "single"), q),
        maybeSingle: () => ((one = "maybe"), q),
        insert: (rows: Row | Row[]) => ((op = "insert"), (payload = Array.isArray(rows) ? rows : [rows]), q),
        upsert: (rows: Row | Row[]) => ((op = "upsert"), (payload = Array.isArray(rows) ? rows : [rows]), q),
        update: (p: Row) => ((op = "update"), (patch = p), q),
        delete: () => ((op = "delete"), q),
        then: (ok: (v: unknown) => unknown, bad?: (e: unknown) => unknown) => Promise.resolve(run()).then(ok, bad),
      };
      return q;
    },
    rpc: async () => ({ data: null, error: { message: "no rpc" } }),
    auth: {},
  };
  return db;
}
