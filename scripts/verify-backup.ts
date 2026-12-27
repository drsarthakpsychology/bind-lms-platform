#!/usr/bin/env tsx
/**
 * verify-backup: prove the newest backup actually restores.
 *
 *   npx tsx scripts/verify-backup.ts                     the newest backup in R2
 *   npx tsx scripts/verify-backup.ts --file <x.dump.gz>   a file on this computer (no keys needed)
 *
 * Downloads the newest db/*.dump.gz (or older db/*.dump) from the R2 backups
 * bucket, starts a throwaway local Postgres (initdb/pg_ctl, no Docker),
 * creates the roles Supabase databases refer to, restores the dump into it,
 * then compares the rows of the tables that matter with the rows in the dump
 * itself. FAILS (exit 1) when:
 *   - there is no backup, or the newest one is under 1 MB or older than 2 days
 *   - one of CHECKED_TABLES is missing, short, or empty when it never should be
 * Errors from Supabase-only extensions, schemas and roles are expected while
 * restoring into plain Postgres and are not fatal on their own. With pgvector
 * installed the library tables are checked too.
 *
 * The job's log is public: it says "ok" or which table is wrong, and never a
 * number of rows, a size or a raw database error (which can hold a row).
 *
 * Needs: PostgreSQL 17 client and server binaries (PG_BIN, default
 * /usr/lib/postgresql/17/bin), R2_ACCOUNT_ID, R2_ACCESS_KEY_ID,
 * R2_SECRET_ACCESS_KEY, R2_BACKUP_BUCKET.
 */

import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { S3Client, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
import { CHECKED_TABLES, MIN_BACKUP_BYTES, SUPABASE_ROLES, backupDay, dumpRowCounter, judgeRestore, newestBackup, type RestoreCounts } from "../src/lib/ops/backup-check";

const env = process.env;
function requireEnv(name: string): string {
  const v = env[name]?.trim();
  if (!v) {
    console.error(`::error::GitHub secret ${name} is missing or empty. Add it under Settings, Secrets and variables, Actions.`);
    process.exit(1);
  }
  return v;
}

const PG_BIN = env.PG_BIN || (existsSync("/usr/lib/postgresql/17/bin") ? "/usr/lib/postgresql/17/bin" : "");
const bin = (name: string) => (PG_BIN ? join(PG_BIN, name) : name);

function run(cmd: string, args: string[]): { status: number; stdout: string; stderr: string } {
  const r = spawnSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
  return { status: r.status ?? -1, stdout: r.stdout ?? "", stderr: r.stderr ?? "" };
}

/** The rows of each checked table in the dump itself, read as a stream (the dump can be large). */
async function rowsInDump(dumpFile: string): Promise<Record<string, number>> {
  const names = CHECKED_TABLES.map((t) => t.table.split("."));
  const args = ["--data-only", "-f", "-", ...[...new Set(names.map((n) => n[0]!))].flatMap((n) => ["-n", n]), ...names.flatMap((n) => ["-t", n[1]!]), dumpFile];
  const child = spawn(bin("pg_restore"), args, { stdio: ["ignore", "pipe", "ignore"] });
  const ended = new Promise<number>((done, fail) => {
    child.on("error", fail);
    child.on("close", (status) => done(status ?? -1));
  });
  const counter = dumpRowCounter();
  // Only \n ends a row: readline would also split at the odd line signs a text can hold.
  let rest = "";
  child.stdout.setEncoding("utf8");
  for await (const chunk of child.stdout) {
    const lines = (rest + chunk).split("\n");
    rest = lines.pop()!;
    for (const l of lines) counter.line(l);
  }
  if ((await ended) !== 0) throw new Error("The backup file could not be read to its end.");
  return counter.counts;
}

/** Downloads the newest backup. Stops the check when there is none, or it is old. */
async function newestFromR2(): Promise<{ raw: Buffer; name: string }> {
  const bucket = requireEnv("R2_BACKUP_BUCKET");
  const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${requireEnv("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: requireEnv("R2_ACCESS_KEY_ID"), secretAccessKey: requireEnv("R2_SECRET_ACCESS_KEY") },
  });

  const keys: string[] = [];
  let token: string | undefined;
  do {
    const res = await s3.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: "db/", ContinuationToken: token }));
    for (const o of res.Contents ?? []) if (o.Key) keys.push(o.Key);
    token = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (token);
  const newest = newestBackup(keys);
  if (!newest) {
    console.error(`::error::No backups found. The nightly backup has never worked.`);
    process.exit(1);
  }
  const day = backupDay(newest)!;
  const ageDays = (Date.now() - new Date(`${day}T00:00:00Z`).getTime()) / 86_400_000;
  console.log(`Newest backup: ${newest}`);
  if (ageDays > 2.5) {
    console.error(`::error::The newest backup is from ${day}, more than 2 days old. The nightly backup is failing.`);
    process.exit(1);
  }

  const dl = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: newest }));
  const raw = Buffer.from(await dl.Body!.transformToByteArray());
  return { raw, name: newest };
}

async function main() {
  for (const b of ["pg_restore", "initdb", "pg_ctl", "psql"]) {
    if (spawnSync(bin(b), ["--version"]).status !== 0) {
      console.error(`::error::${b} not found. Install postgresql-17 and postgresql-client-17 from the PGDG apt repository.`);
      process.exit(1);
    }
  }
  const at = process.argv.indexOf("--file");
  const file = at >= 0 ? process.argv[at + 1] : undefined;
  if (at >= 0 && (!file || !existsSync(file))) {
    console.error("Usage: verify-backup --file <backup.dump.gz>");
    process.exit(1);
  }
  const { raw, name } = file ? { raw: readFileSync(file), name: file } : await newestFromR2();
  if (raw.length < MIN_BACKUP_BYTES) {
    console.error("::error::The backup is under 1 MB: it cannot hold the database.");
    process.exit(1);
  }
  const dump = name.endsWith(".gz") ? gunzipSync(raw) : raw;

  const workdir = join(tmpdir(), `vibha-verify-${Date.now()}`);
  mkdirSync(workdir, { recursive: true });
  const dumpFile = join(workdir, "db.dump");
  writeFileSync(dumpFile, dump);

  const pgdata = join(workdir, "pgdata");
  const port = "54329";
  const conn = ["-h", "127.0.0.1", "-p", port, "-U", "postgres"];
  const init = run(bin("initdb"), ["-D", pgdata, "-U", "postgres", "-A", "trust", "--no-sync"]);
  if (init.status !== 0) {
    console.error("::error::initdb failed:", init.stderr.slice(-400));
    process.exit(1);
  }
  // "-l": without its own log file the server keeps our output open and this line never ends.
  const started = run(bin("pg_ctl"), ["-D", pgdata, "-o", `-p ${port} -c listen_addresses='127.0.0.1' -c unix_socket_directories='' -c fsync=off -c maintenance_work_mem=512MB`, "-l", join(workdir, "server.log"), "-w", "start"]);
  if (started.status !== 0) {
    console.error("::error::pg_ctl start failed:", started.stderr.slice(-400), readFileSync(join(workdir, "server.log"), "utf8").slice(-600));
    process.exit(1);
  }

  let code = 1;
  try {
    // Roles and schemas Supabase has, so policies and grants restore.
    const prep = [
      ...SUPABASE_ROLES.map((r) => `do $$ begin if not exists (select 1 from pg_roles where rolname = '${r}') then create role ${r} nologin; end if; end $$;`),
      "create schema if not exists extensions;",
    ].join("\n");
    run(bin("psql"), [...conn, "-d", "postgres", "-v", "ON_ERROR_STOP=0", "-q", "-c", prep]);

    console.log("Restoring …");
    // No --exit-on-error: Supabase-only extensions (pg_graphql, pgsodium, vault, pg_net …) cannot exist here.
    const rest = run(bin("pg_restore"), [...conn, "-d", "postgres", "--no-owner", "--no-acl", dumpFile]);
    console.log(/error:/i.test(rest.stderr) ? "Restored, with some errors (expected for Supabase-only parts)." : "Restored without errors.");

    const ask = (sql: string) => run(bin("psql"), [...conn, "-d", "postgres", "-t", "-A", "-c", sql]);
    const restored: RestoreCounts = {};
    for (const { table } of CHECKED_TABLES) {
      const r = ask(`select count(*) from ${table};`);
      restored[table] = r.status === 0 && /^\d+$/.test(r.stdout.trim()) ? Number(r.stdout.trim()) : null;
    }
    const vector = ask("select 1 from pg_available_extensions where name = 'vector';").stdout.trim() === "1";
    const verdict = judgeRestore(restored, await rowsInDump(dumpFile), { vector });
    for (const t of verdict.tables) {
      const text = `${t.table}: ${t.verdict}${t.why ? `, ${t.why}` : ""}`;
      if (t.verdict === "wrong") console.error(`::error::${text}`);
      else console.log(`  ${text}`);
    }
    if (verdict.pass) {
      console.log("\nBACKUP VERIFIED: it restores, and the checked tables have every row of the backup.");
      code = 0;
    } else {
      console.error("\nBACKUP NOT USABLE.");
    }
  } finally {
    run(bin("pg_ctl"), ["-D", pgdata, "-m", "immediate", "stop"]);
    rmSync(workdir, { recursive: true, force: true });
  }
  process.exit(code);
}

main().catch((e) => {
  console.error("::error::", e instanceof Error ? e.message : e);
  process.exit(1);
});
