#!/usr/bin/env tsx
/**
 * verify-backup: prove the newest backup actually restores.
 *
 *   npx tsx scripts/verify-backup.ts
 *
 * Downloads the newest db/*.dump.gz (or older db/*.dump) from the R2 backups
 * bucket, starts a throwaway local Postgres (initdb/pg_ctl, no Docker),
 * creates the roles Supabase databases refer to, restores the dump into it,
 * then counts rows in the tables that matter. FAILS (exit 1) when:
 *   - there is no backup, or the newest one is under 1 MB or older than 2 days
 *   - the profiles table is missing or has 0 rows (or auth.users has 0 rows)
 * Errors from Supabase-only extensions, schemas and roles are expected while
 * restoring into plain Postgres and are listed, not fatal on their own.
 *
 * Needs: PostgreSQL 17 client and server binaries (PG_BIN, default
 * /usr/lib/postgresql/17/bin), R2_ACCOUNT_ID, R2_ACCESS_KEY_ID,
 * R2_SECRET_ACCESS_KEY, R2_BACKUP_BUCKET.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { S3Client, ListObjectsV2Command, GetObjectCommand } from "@aws-sdk/client-s3";
import { MIN_BACKUP_BYTES, SUPABASE_ROLES, backupDay, judgeRestore, newestBackup, type RestoreCounts } from "../src/lib/ops/backup-check";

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

async function main() {
  for (const b of ["pg_restore", "initdb", "pg_ctl", "psql"]) {
    if (spawnSync(bin(b), ["--version"]).status !== 0) {
      console.error(`::error::${b} not found. Install postgresql-17 and postgresql-client-17 from the PGDG apt repository.`);
      process.exit(1);
    }
  }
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
    console.error(`::error::No backups found in ${bucket}/db/. The nightly backup has never worked.`);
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
  console.log(`Downloaded ${(raw.length / 1e6).toFixed(1)} MB`);
  if (raw.length < MIN_BACKUP_BYTES) {
    console.error(`::error::The newest backup is only ${raw.length} bytes: it cannot hold the database.`);
    process.exit(1);
  }
  const dump = newest.endsWith(".gz") ? gunzipSync(raw) : raw;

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
  const started = run(bin("pg_ctl"), ["-D", pgdata, "-o", `-p ${port} -c listen_addresses='127.0.0.1' -c unix_socket_directories=''`, "-l", join(workdir, "server.log"), "-w", "start"]);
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
    const errs = rest.stderr.split("\n").filter((l) => /error:/i.test(l));
    console.log(`Restore finished with ${errs.length} error line(s) (expected for Supabase-only parts).`);
    for (const l of errs.slice(0, 15)) console.log(`  ${l.slice(0, 200)}`);

    const tables = ["public.profiles", "auth.users", "public.cohorts", "public.modules", "public.credentials", "public.email_sends", "public.notifications"];
    const counts: RestoreCounts = {};
    for (const t of tables) {
      const r = run(bin("psql"), [...conn, "-d", "postgres", "-t", "-A", "-c", `select count(*) from ${t};`]);
      counts[t] = r.status === 0 && /^\d+$/.test(r.stdout.trim()) ? Number(r.stdout.trim()) : null;
      console.log(`  ${t}: ${counts[t] ?? "missing"}`);
    }
    const verdict = judgeRestore(counts);
    if (verdict.pass) {
      console.log("\nBACKUP VERIFIED: it restores and the student accounts are in it.");
      code = 0;
    } else {
      for (const r of verdict.reasons) console.error(`::error::${r}`);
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
