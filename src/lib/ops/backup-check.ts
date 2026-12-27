/**
 * Pure rules for the nightly backup and the weekly restore check (used by
 * scripts/verify-backup.ts and scripts/s3.ts; tested here).
 */

/** A real dump of the live database is well over this; anything smaller is broken. */
export const MIN_BACKUP_BYTES = 1_000_000;

/** Backup object keys look like db/2026-11-28.dump.gz (older: db/2026-11-28.dump). */
export function backupDay(key: string): string | null {
  return key.match(/^db\/(\d{4}-\d{2}-\d{2})\.dump(\.gz)?$/)?.[1] ?? null;
}

/** The newest backup key, or null. */
export function newestBackup(keys: readonly string[]): string | null {
  const ok = keys.filter((k) => backupDay(k)).sort((a, b) => (backupDay(a)! < backupDay(b)! ? -1 : backupDay(a)! > backupDay(b)! ? 1 : a.endsWith(".gz") ? 1 : -1));
  return ok.length ? ok[ok.length - 1] : null;
}

/** Keep the latest 30 daily backups and the latest 12 taken on the 1st of a month; the rest can go. */
export function backupsToDelete(keys: readonly string[]): string[] {
  const days = [...new Set(keys.map(backupDay).filter((d): d is string => Boolean(d)))].sort();
  const keep = new Set([...days.slice(-30), ...days.filter((d) => d.endsWith("-01")).slice(-12)]);
  return keys.filter((k) => {
    const d = backupDay(k);
    return d !== null && !keep.has(d);
  });
}

/**
 * Roles Supabase databases reference (in policies and grants). The restore
 * check creates them first in its throwaway database so those statements
 * restore instead of failing.
 */
export const SUPABASE_ROLES = [
  "anon",
  "authenticated",
  "service_role",
  "authenticator",
  "supabase_admin",
  "supabase_auth_admin",
  "supabase_storage_admin",
  "supabase_functions_admin",
  "supabase_realtime_admin",
  "supabase_replication_admin",
  "supabase_read_only_user",
  "dashboard_user",
  "pgbouncer",
  "pgsodium_keyholder",
  "pgsodium_keyiduser",
  "pgsodium_keymaker",
] as const;

/** Row counts by table ("public.profiles"); null: the table is not there. */
export type RestoreCounts = Record<string, number | null>;

/**
 * The tables the weekly check counts. `filled` tables always have rows in the
 * live database, so an empty one means a broken backup. A `vector` table can
 * only be restored where pgvector is installed.
 */
export const CHECKED_TABLES: readonly { table: string; filled: boolean; vector?: boolean }[] = [
  { table: "auth.users", filled: true },
  { table: "public.profiles", filled: true },
  { table: "public.cohorts", filled: true },
  { table: "public.cohort_members", filled: true },
  { table: "public.lessons", filled: true },
  { table: "public.assignments", filled: true },
  { table: "public.submissions", filled: true },
  { table: "public.credentials", filled: true },
  { table: "public.clinic_sessions", filled: true },
  { table: "public.clinic_attendance", filled: true },
  { table: "public.clinic_case_papers", filled: false },
  { table: "public.notifications", filled: false },
  { table: "public.corpus_chunks", filled: true, vector: true },
];

/**
 * Counts the rows of each table in the text pg_restore writes for a dump
 * (`pg_restore --data-only -f -`). Feed it line by line: a table's rows stand
 * between its COPY line and a line with only `\.`, one row a line.
 */
export function dumpRowCounter(): { line(text: string): void; counts: Record<string, number> } {
  const counts: Record<string, number> = {};
  let table: string | null = null;
  return {
    counts,
    line(text) {
      if (table !== null) {
        if (text === "\\.") table = null;
        else counts[table] = (counts[table] ?? 0) + 1;
        return;
      }
      const m = /^COPY ("?)([\w$]+)\1\.("?)([\w$]+)\3 .*FROM stdin;$/.exec(text);
      if (m) {
        table = `${m[2]}.${m[4]}`;
        counts[table] ??= 0;
      }
    },
  };
}

export type TableVerdict = { table: string; verdict: "ok" | "not checked" | "wrong"; why?: string };

/**
 * Did the restore work? Every checked table must be in the dump and in the
 * restored database, with the same number of rows, and not empty when it
 * always has rows. The words never hold a number: the job's log is public.
 */
export function judgeRestore(restored: RestoreCounts, inDump: RestoreCounts, opts: { vector: boolean }): { pass: boolean; tables: TableVerdict[] } {
  const tables = CHECKED_TABLES.map(({ table, filled, vector }): TableVerdict => {
    const wrong = (why: string): TableVerdict => ({ table, verdict: "wrong", why });
    const want = inDump[table];
    if (want == null) return wrong("it is missing from the backup file");
    if (filled && want === 0) return wrong("it is empty in the backup file");
    if (vector && !opts.vector) return { table, verdict: "not checked", why: "pgvector is not installed here" };
    const got = restored[table];
    if (got == null) return wrong("it was not restored");
    if (got !== want) return wrong("not every row was restored");
    return { table, verdict: "ok" };
  });
  return { pass: tables.every((t) => t.verdict !== "wrong"), tables };
}
