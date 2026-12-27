/** The parts of a database address, ready for pg_restore (used by scripts/restore.ts; tested here). */
export type RestoreTarget = { host: string; port: string; user: string; password: string; database: string; /** The Supabase project reference, when the address holds one. */ project: string | null };

/**
 * An address keeps signs such as @ # % in a password as %40 %23 %25, but
 * PostgreSQL wants the password itself. A lone % that is no such code is left
 * as it is.
 */
function plain(part: string): string {
  try {
    return decodeURIComponent(part);
  } catch {
    return part;
  }
}

/** Null when it is no database address. The caller must not print the address: it holds the password. */
export function parseRestoreTarget(address: string): RestoreTarget | null {
  let url: URL;
  try {
    url = new URL(address.trim());
  } catch {
    return null;
  }
  if (!/^postgres(ql)?:$/.test(url.protocol) || !url.hostname) return null;
  // A raw / ? or # in the password ends the address early: a piece of the
  // password then stands where the host, port or database name should be.
  if (!url.username || /@/.test(url.pathname + url.search + url.hash)) return null;
  const user = plain(url.username);
  return {
    host: url.hostname,
    port: url.port || "5432",
    user,
    password: plain(url.password),
    database: plain(url.pathname.replace(/^\//, "")) || "postgres",
    // Pooler: the user is postgres.<project>, and every project shares the host. Direct: db.<project>.supabase.co.
    project: /^[^.]+\.([a-z0-9]+)$/i.exec(user)?.[1] ?? /^db\.([a-z0-9]+)\.supabase\.co$/i.exec(url.hostname)?.[1] ?? null,
  };
}
