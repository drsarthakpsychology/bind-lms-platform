/**
 * One-off (owner, 21 Dec 2026): Cohort 2's published round got no OPD days (2 seats per
 * session, teams of 6 to 7). This works out "Give days again, same teams" for that round on a
 * dump of the cohort's tables, WITHOUT touching the database, and prints the exact SQL the
 * server's action (src/lib/clinic/rounds.ts regiveLive) would run, for review and pasting.
 *
 *   npx tsx --conditions=react-server scripts/opd/regive-sql.ts <dump.json> [roundId] [seats] [nowIso] > out.sql
 *
 * The dump is one JSON object: table name -> rows (clinic_opd_rounds, clinic_opd_settings,
 * clinic_opd_students, clinic_opd_prefs, clinic_opd_pairs, clinic_opd_away, clinic_opd_away_ranges,
 * clinic_opd_assignments, clinic_teams, clinic_team_members, profiles, cohort_members, ...).
 * The real code runs on an in-memory copy (src/lib/test-mode/fake-db.ts); every write it makes
 * is printed as SQL inside one transaction. Reads print nothing.
 */
import { readFileSync } from "node:fs";
import { fakeDb } from "@/lib/test-mode/fake-db";

type Row = Record<string, unknown>;
type Call = [method: string, args: unknown[]];

const lit = (v: unknown): string => {
  if (v === null || v === undefined) return "NULL";
  if (typeof v === "number") return Number.isFinite(v) ? String(v) : "NULL";
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "string") return `'${v.replace(/'/g, "''")}'`;
  return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`;
};
const where = (calls: Call[]): string => {
  const parts: string[] = [];
  for (const [m, a] of calls) {
    const col = String(a[0]);
    if (m === "eq") parts.push(`${col} = ${lit(a[1])}`);
    else if (m === "neq") parts.push(`${col} <> ${lit(a[1])}`);
    else if (m === "in") parts.push(`${col} IN (${(a[1] as unknown[]).map(lit).join(", ") || "NULL"})`);
    else if (m === "is") parts.push(`${col} IS ${a[1] === null ? "NULL" : lit(a[1])}`);
    else if (m === "gte") parts.push(`${col} >= ${lit(a[1])}`);
    else if (m === "lte") parts.push(`${col} <= ${lit(a[1])}`);
  }
  return parts.length ? ` WHERE ${parts.join(" AND ")}` : "";
};
const values = (rows: Row[]) => {
  const cols = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return { cols, sql: rows.map((r) => `(${cols.map((c) => lit(r[c])).join(", ")})`).join(",\n  ") };
};

function toSql(table: string, calls: Call[]): string | null {
  const op = calls.find(([m]) => ["insert", "upsert", "update", "delete"].includes(m));
  if (!op) return null;
  const [m, a] = op;
  if (m === "update") return `UPDATE ${table} SET ${Object.entries(a[0] as Row).map(([k, v]) => `${k} = ${lit(v)}`).join(", ")}${where(calls)};`;
  if (m === "delete") return `DELETE FROM ${table}${where(calls)};`;
  const rows = (Array.isArray(a[0]) ? a[0] : [a[0]]) as Row[];
  if (!rows.length) return null;
  const { cols, sql } = values(rows);
  const head = `INSERT INTO ${table} (${cols.join(", ")}) VALUES\n  ${sql}`;
  if (m === "insert") return `${head};`;
  const opts = (a[1] ?? {}) as { onConflict?: string; ignoreDuplicates?: boolean };
  const keys = (opts.onConflict ?? "id").split(",").map((s) => s.trim());
  if (opts.ignoreDuplicates) return `${head}\nON CONFLICT (${keys.join(", ")}) DO NOTHING;`;
  const set = cols.filter((c) => !keys.includes(c)).map((c) => `${c} = excluded.${c}`);
  return `${head}\nON CONFLICT (${keys.join(", ")}) DO ${set.length ? `UPDATE SET ${set.join(", ")}` : "NOTHING"};`;
}

/** The fake database, with every write chain printed as SQL and upserts merged by their conflict keys. */
function recording(tables: Record<string, Row[]>, out: string[]) {
  const base = fakeDb(tables);
  const from = (table: string) => {
    const calls: Call[] = [];
    const run = async () => {
      const sql = toSql(table, calls);
      if (sql) out.push(sql);
      const up = calls.find(([m]) => m === "upsert");
      if (up) {
        const rows = (Array.isArray(up[1][0]) ? up[1][0] : [up[1][0]]) as Row[];
        const opts = (up[1][1] ?? {}) as { onConflict?: string; ignoreDuplicates?: boolean };
        const keys = (opts.onConflict ?? "id").split(",").map((s) => s.trim());
        const all = (tables[table] ??= []);
        for (const r of rows) {
          const hit = all.find((x) => keys.every((k) => x[k] === r[k]));
          if (hit) {
            if (!opts.ignoreDuplicates) Object.assign(hit, r);
          } else all.push({ ...r });
        }
        return { data: rows, error: null };
      }
      let b = base.from(table) as Record<string, (...x: unknown[]) => unknown>;
      for (const [m, a] of calls) b = (b[m] as (...x: unknown[]) => Record<string, (...x: unknown[]) => unknown>)(...a);
      return await (b as unknown as Promise<unknown>);
    };
    const proxy: unknown = new Proxy(
      {},
      {
        get(_, prop) {
          if (prop === "then") return (ok: (v: unknown) => unknown, bad: (e: unknown) => unknown) => run().then(ok, bad);
          return (...args: unknown[]) => {
            calls.push([String(prop), args]);
            return proxy;
          };
        },
      },
    );
    return proxy;
  };
  return { ...base, from };
}

async function main() {
  const [file, roundId = "757e20e4-534f-4916-bb9b-6bb8421d097c", seatsArg = "7", nowArg] = process.argv.slice(2);
  if (!file) throw new Error("Usage: regive-sql.ts <dump.json> [roundId] [seats] [nowIso]");
  const tables = JSON.parse(readFileSync(file, "utf8")) as Record<string, Row[]>;
  const now = nowArg ? Date.parse(nowArg) : Date.now();
  const round = tables.clinic_opd_rounds?.find((r) => r.id === roundId);
  if (!round) throw new Error(`Round ${roundId} is not in the dump.`);
  const out: string[] = [];
  const db = recording(tables, out);
  const { internals } = await import("@/lib/clinic/rounds");
  const actor = String(round.published_by ?? "");
  // notify false: this script never sends anything. The notices are the last statement below (the cron sends them).
  const preview = await internals.liveEdit(db as never, roundId, { action: "regive", seats: Number(seatsArg), notify: false }, actor, now);
  const visits = preview.teams.reduce((n, t) => n + t.members.reduce((m, x) => m + x.visits, 0), 0);
  console.log(`-- Give days again, same teams: round ${roundId}, ${seatsArg} seats per session, at ${new Date(now).toISOString()}`);
  console.log(`-- ${preview.teams.length} teams, ${visits} visits, ${preview.visitsEach} each, ${preview.days.length} sessions used. Problems: ${preview.problems.map((p) => p.text).join(" ") || "none"}`);
  console.log("BEGIN;");
  for (const s of out) console.log(`${s}\n`);
  console.log("COMMIT;");
  console.log("");
  console.log("-- LAST STEP, the notices (run only once the days above look right). This hands the round to the clinic-reminders cron");
  console.log("-- (every 10 minutes, src/lib/clinic/rounds.ts sendHeldNotices): it claims notified_at first, so each student is told");
  console.log("-- their team, time of day, lead and days exactly once. After the new code is live the same notice also goes by email.");
  console.log(`UPDATE clinic_opd_rounds SET notified_at = NULL, undo = ${"'"}{"held":true,"at":"${new Date(now - 6 * 60_000).toISOString()}"}'::jsonb WHERE id = '${roundId}' AND status = 'published';`);
  console.log("-- Once the new code is live, the button Give days again, same teams (Published tab) does all of the above in one press.");
}

main().catch((e) => {
  console.error(e instanceof Error ? e.stack ?? e.message : e);
  process.exit(1);
});
