/**
 * One answer for the same question. Wraps a database client so that two readers asking for exactly
 * the same rows share one request: admin Today puts five readers of a batch side by side, and each
 * of them loads the whole batch. The readers stay as they are.
 *
 * Only plain reads are shared. A write goes straight through and empties the memory, so what is read
 * after it is fresh. Every caller gets its own copies of the rows. A failed read is not kept.
 * For one request only: never keep the wrapped client.
 */
type Res = { data?: unknown; error?: unknown };
type Call = [string, unknown[]];
const WRITES = new Set(["insert", "update", "upsert", "delete"]);

const copy = (v: unknown): unknown => (Array.isArray(v) ? v.map((x) => (x && typeof x === "object" && !Array.isArray(x) ? { ...x } : x)) : v && typeof v === "object" ? { ...v } : v);

// eslint-disable-next-line @typescript-eslint/no-explicit-any -- the Supabase client, or the in-memory one in tests
export function readOnce<D extends { from: (table: string) => any }>(db: D): D {
  const kept = new Map<string, Promise<Res>>();
  const run = (table: string, calls: Call[]): Promise<Res> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- a query builder
    const ask = () => Promise.resolve(calls.reduce((q: any, [m, args]) => q[m](...args), db.from(table)) as PromiseLike<Res>);
    if (calls.some(([m]) => WRITES.has(m))) {
      kept.clear();
      return ask().finally(() => kept.clear());
    }
    const key = `${table}|${JSON.stringify(calls)}`;
    let hit = kept.get(key);
    if (!hit) {
      hit = ask();
      kept.set(key, hit);
      const drop = () => void (kept.get(key) === hit && kept.delete(key));
      hit.then((r) => r?.error && drop(), drop);
    }
    return hit.then((r) => ({ ...r, data: copy(r.data) }));
  };
  const builder = (table: string) => {
    const calls: Call[] = [];
    const q: object = new Proxy({}, {
      get(_t, prop) {
        if (typeof prop !== "string") return undefined;
        if (prop === "then") return (ok?: (v: Res) => unknown, bad?: (e: unknown) => unknown) => run(table, [...calls]).then(ok, bad);
        if (prop === "catch" || prop === "finally") return undefined;
        return (...args: unknown[]) => {
          calls.push([prop, args]);
          return q;
        };
      },
    });
    return q;
  };
  return new Proxy(db, { get: (t, p) => (p === "from" ? builder : typeof Reflect.get(t, p) === "function" ? (Reflect.get(t, p) as (...a: unknown[]) => unknown).bind(t) : Reflect.get(t, p)) });
}
