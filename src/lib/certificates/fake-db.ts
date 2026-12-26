/**
 * A small in-memory stand-in for the Supabase client, for tests of the
 * certificate studio's server code. It knows only the calls that code makes.
 * `missingColumns` and `missingTables` imitate a database where
 * 2026_11_14_certificate_studio.sql has not been pasted yet.
 */
type Row = Record<string, unknown>;
type Result = { data: unknown; error: { message: string; code?: string } | null; count?: number | null };

export type FakeDb = {
  tables: Record<string, Row[]>;
  missingColumns: Record<string, string[]>;
  missingTables: string[];
  /** Allowed values per table and column (a CHECK constraint), e.g. { email_sends: { status: [...] } }. */
  checks: Record<string, Record<string, unknown[]>>;
  from: (table: string) => Query;
};

class Query implements PromiseLike<Result> {
  private filters: Array<(r: Row) => boolean> = [];
  private op: "select" | "insert" | "update" | "delete" = "select";
  private payload: Row | Row[] | null = null;
  private cols = "*";
  private head = false;
  private wantCount = false;
  private one: "single" | "maybe" | null = null;
  private max: number | null = null;
  private from = 0;
  private sort: { col: string; asc: boolean } | null = null;
  private returning = false;
  /** upsert with ignoreDuplicates: rows whose key is already there are left out, as the real one does. */
  private skipOn: string[] | null = null;

  constructor(private db: FakeDb, private table: string) {}

  select(cols = "*", opts: { count?: string; head?: boolean } = {}) {
    if (this.op === "select") {
      this.cols = cols;
      this.head = Boolean(opts.head);
      this.wantCount = Boolean(opts.count);
    } else {
      this.returning = true;
      this.cols = cols;
    }
    return this;
  }
  insert(payload: Row | Row[]) {
    this.op = "insert";
    this.payload = payload;
    return this;
  }
  /** Only "on conflict do nothing" (ignoreDuplicates), the one form the code under test uses. */
  upsert(payload: Row | Row[], opts: { onConflict?: string; ignoreDuplicates?: boolean } = {}) {
    if (!opts.ignoreDuplicates) throw new Error("fake-db: upsert is only there with ignoreDuplicates");
    this.skipOn = (opts.onConflict ?? "id").split(",").map((c) => c.trim());
    return this.insert(payload);
  }
  update(payload: Row) {
    this.op = "update";
    this.payload = payload;
    return this;
  }
  delete() {
    this.op = "delete";
    return this;
  }
  lte(col: string, v: string) {
    this.filters.push((r) => r[col] != null && String(r[col]) <= v);
    return this;
  }
  lt(col: string, v: string) {
    this.filters.push((r) => r[col] != null && String(r[col]) < v);
    return this;
  }
  /** `%` at the end only (prefix match). */
  like(col: string, v: string) {
    const prefix = v.replace(/%$/, "");
    this.filters.push((r) => String(r[col] ?? "").startsWith(prefix));
    return this;
  }
  eq(col: string, v: unknown) {
    this.filters.push((r) => r[col] === v);
    return this;
  }
  /** Case-insensitive match; `\\` escapes and no wildcards are used by the studio code. */
  ilike(col: string, v: string) {
    const want = v.replace(/\\(.)/g, "$1").toLowerCase();
    this.filters.push((r) => String(r[col] ?? "").toLowerCase() === want);
    return this;
  }
  neq(col: string, v: unknown) {
    this.filters.push((r) => r[col] !== v);
    return this;
  }
  in(col: string, vs: unknown[]) {
    this.filters.push((r) => vs.includes(r[col]));
    return this;
  }
  is(col: string, v: unknown) {
    this.filters.push((r) => (r[col] ?? null) === v);
    return this;
  }
  not(col: string, _op: string, v: unknown) {
    this.filters.push((r) => (r[col] ?? null) !== v);
    return this;
  }
  gte(col: string, v: string) {
    this.filters.push((r) => String(r[col] ?? "") >= v);
    return this;
  }
  /** "col.op.value,..." with gte, gt, lt, eq, like (prefix) and is.null. */
  or(expr: string) {
    const parts = expr.split(",").map((p) => {
      const [col, op, ...rest] = p.split(".");
      return { col, op, v: rest.join(".") };
    });
    const test = (r: Row, p: { col: string; op: string; v: string }) => {
      if (p.op === "gte") return r[p.col] != null && String(r[p.col]) >= p.v;
      if (p.op === "gt") return r[p.col] != null && String(r[p.col]) > p.v;
      if (p.op === "lt") return r[p.col] != null && String(r[p.col]) < p.v;
      if (p.op === "eq") return String(r[p.col] ?? "") === p.v;
      if (p.op === "is" && p.v === "null") return r[p.col] == null;
      if (p.op === "like") return String(r[p.col] ?? "").startsWith(p.v.replace(/%$/, ""));
      return false;
    };
    this.filters.push((r) => parts.some((p) => test(r, p)));
    return this;
  }
  order(col: string, opts: { ascending?: boolean } = {}) {
    this.sort = { col, asc: opts.ascending !== false };
    return this;
  }
  limit(n: number) {
    this.max = n;
    return this;
  }
  range(from: number, to: number) {
    this.from = from;
    this.max = to - from + 1;
    return this;
  }
  maybeSingle() {
    this.one = "maybe";
    return this;
  }
  single() {
    this.one = "single";
    return this;
  }

  private checkFails(r: Row): string | null {
    const c = this.db.checks[this.table] ?? {};
    return Object.keys(c).find((col) => col in r && !c[col].includes(r[col])) ?? null;
  }

  private missing(names: string[]): string | null {
    const gone = this.db.missingColumns[this.table] ?? [];
    return names.find((n) => gone.includes(n)) ?? null;
  }

  private run(): Result {
    if (this.db.missingTables.includes(this.table)) return { data: null, error: { message: `relation "public.${this.table}" does not exist` } };
    const rows = (this.db.tables[this.table] ??= []);
    if (this.op === "insert") {
      const list = (Array.isArray(this.payload) ? this.payload : [this.payload!]).map((r) => ({ ...r })).filter((r: Row) => !this.skipOn || !rows.some((x) => this.skipOn!.every((c) => x[c] === r[c])));
      for (const r of list) {
        const bad = this.missing(Object.keys(r));
        if (bad) return { data: null, error: { message: `column "${bad}" of relation "${this.table}" does not exist`, code: "42703" } };
        const broken = this.checkFails(r);
        if (broken) return { data: null, error: { message: `new row for relation "${this.table}" violates check constraint "${this.table}_${broken}_check"`, code: "23514" } };
        if (this.table === "credentials" && rows.some((x) => x.credential_id === r.credential_id)) return { data: null, error: { message: "duplicate key value violates unique constraint" } };
        if (this.table === "certificate_email_queue" && rows.some((x) => x.credential_id === r.credential_id && x.status === "queued")) return { data: null, error: { message: "duplicate key value violates unique constraint" } };
      }
      for (const r of list) {
        if (!r.id) r.id = crypto.randomUUID();
        if (!r.created_at) r.created_at = new Date().toISOString();
        if (this.table === "certificate_email_queue") {
          r.status ??= "queued";
          r.attempts ??= 0;
        }
        rows.push(r);
      }
      return { data: this.returning ? (this.one ? list[0] : list) : null, error: null };
    }
    if (this.op === "update") {
      const bad = this.missing(Object.keys(this.payload as Row));
      if (bad) return { data: null, error: { message: `column "${bad}" of relation "${this.table}" does not exist`, code: "42703" } };
      const broken = this.checkFails(this.payload as Row);
      if (broken) return { data: null, error: { message: `new row for relation "${this.table}" violates check constraint "${this.table}_${broken}_check"`, code: "23514" } };
      const hit = rows.filter((r) => this.filters.every((f) => f(r)));
      for (const r of hit) Object.assign(r, this.payload);
      return { data: this.returning ? hit : null, error: null };
    }
    if (this.op === "delete") {
      const keep = rows.filter((r) => !this.filters.every((f) => f(r)));
      const gone = rows.length - keep.length;
      this.db.tables[this.table] = keep;
      return { data: null, error: null, count: gone };
    }
    const names = this.cols.replace(/\w+\([^)]*\)/g, "").split(",").map((c) => c.trim()).filter((c) => c && c !== "*");
    const bad = this.missing(names);
    if (bad) return { data: null, error: { message: `column ${this.table}.${bad} does not exist` } };
    let hit = rows.filter((r) => this.filters.every((f) => f(r)));
    if (this.sort) {
      const { col, asc } = this.sort;
      hit = [...hit].sort((a, b) => (String(a[col] ?? "") < String(b[col] ?? "") ? -1 : 1) * (asc ? 1 : -1));
    }
    const count = hit.length;
    if (this.from) hit = hit.slice(this.from);
    if (this.max !== null) hit = hit.slice(0, this.max);
    if (this.head) return { data: null, error: null, count };
    const joined = hit.map((r) => {
      if (this.table === "credentials" && /achievements\(/.test(this.cols)) {
        const a = (this.db.tables.achievements ?? []).find((x) => x.id === r.achievement_id) ?? null;
        return { ...r, achievements: a };
      }
      return { ...r };
    });
    if (this.one) return { data: joined[0] ?? null, error: this.one === "single" && !joined[0] ? { message: "no rows" } : null };
    return { data: joined, error: null, count: this.wantCount ? count : null };
  }

  then<A = Result, B = never>(ok?: ((v: Result) => A | PromiseLike<A>) | null, bad?: ((e: unknown) => B | PromiseLike<B>) | null): PromiseLike<A | B> {
    return Promise.resolve().then(() => this.run()).then(ok, bad);
  }
}

export function fakeDb(tables: Record<string, Row[]> = {}, opts: { missingColumns?: Record<string, string[]>; missingTables?: string[]; checks?: Record<string, Record<string, unknown[]>> } = {}): FakeDb {
  const db: FakeDb = {
    tables,
    missingColumns: opts.missingColumns ?? {},
    missingTables: opts.missingTables ?? [],
    checks: opts.checks ?? {},
    from: (table: string) => new Query(db, table),
  };
  return db;
}

/** The columns and table the studio's database step adds. */
export const BEFORE_DB_STEP = {
  missingColumns: { credentials: ["kind", "title", "wording", "expires_at", "signatories", "course_id", "course_label", "module_label", "cohort_id", "batch_id", "replaces", "replaced_by", "email_status"] },
  missingTables: ["certificate_email_queue"],
};

/**
 * The live email tables before 2026_11_28_email.sql: no 'sending' state and
 * no claimed_at column (statuses as read from the live database).
 */
export const BEFORE_EMAIL_STEP = {
  missingColumns: { email_sends: ["claimed_at"], certificate_email_queue: ["claimed_at"] },
  checks: {
    email_sends: { status: ["pending", "sent", "delivered", "bounced", "complained", "failed"] },
    certificate_email_queue: { status: ["queued", "sent", "failed", "cancelled"] },
  },
};
