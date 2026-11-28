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

export type RestoreCounts = Record<string, number | null>;

/**
 * Did the restore work? The tables students' accounts live in must be there
 * with rows: profiles (and auth.users when present). Other tables only
 * report. Errors from Supabase-only extensions and roles are expected and
 * do not fail the check on their own.
 */
export function judgeRestore(counts: RestoreCounts): { pass: boolean; reasons: string[] } {
  const reasons: string[] = [];
  const p = counts["public.profiles"];
  if (p == null) reasons.push("The profiles table is missing from the restored backup.");
  else if (p <= 0) reasons.push("The profiles table restored with 0 rows: the backup has no student accounts.");
  const u = counts["auth.users"];
  if (u != null && u <= 0) reasons.push("auth.users restored with 0 rows: nobody could sign in from this backup.");
  return { pass: reasons.length === 0, reasons };
}
