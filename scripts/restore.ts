#!/usr/bin/env tsx
/**
 * restore — restore a backup dump into a target database.
 *
 *   npm run restore -- <dumpfile.dump.gz | dumpfile.dump> [--target <db-url>]
 *
 * Nightly backups are db/<day>.dump.gz (custom format, gzipped): a .gz file is
 * unpacked to a temporary .dump first. Needs PostgreSQL 17 tools (the live
 * database is 17), or Docker.
 *
 * Confirmation prompt names the target so you can't accidentally restore over
 * production. Requires `pg_restore` (or docker) — prints install instructions
 * if missing.
 *
 * Usage:
 *   npm run restore -- ./db/2026-11-28.dump.gz
 *   npm run restore -- ./db/2026-11-28.dump.gz --target postgresql://...
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import { parseRestoreTarget } from "../src/lib/ops/restore-target";

const args = process.argv.slice(2);
const given = resolve(args.find((a) => !a.startsWith("-")) ?? "");
const targetIdx = args.indexOf("--target");
const target = targetIdx >= 0 ? args[targetIdx + 1] ?? "" : process.env.SUPABASE_DB_URL ?? "";

function red(s: string) {
  return `\x1b[31m${s}\x1b[0m`;
}

if (!given || !existsSync(given)) {
  console.error("Usage: npm run restore -- <dumpfile.dump.gz> [--target <db-url>]");
  process.exit(1);
}
if (!target) {
  console.error("No target database. Pass --target <db-url> or set SUPABASE_DB_URL.");
  process.exit(1);
}
const parts = parseRestoreTarget(target);
if (!parts) {
  // Never print the address here: it holds the password.
  console.error("The target is not a database address (postgresql://user:password@host:5432/postgres). In the password write @ as %40, # as %23, / as %2F and ? as %3F.");
  process.exit(1);
}
const { host, port, user, password: pass, database: db, project } = parts;
const projectName = project ? `project ${project}` : "no project name in the address";
// pg_restore cannot read gzip: unpack a .gz backup to a temporary .dump.
let tmp: string | null = null;
let dump = given;
if (given.endsWith(".gz")) {
  tmp = mkdtempSync(join(tmpdir(), "vibha-restore-"));
  dump = join(tmp, "db.dump");
  writeFileSync(dump, gunzipSync(readFileSync(given)));
}
const cleanup = () => {
  if (tmp) rmSync(tmp, { recursive: true, force: true });
};

// Show which target we're about to wipe (safety).
console.log("\n" + red("⚠️  DESTRUCTIVE ACTION"));
console.log(`  Restoring: ${given}`);
console.log(`  Target DB: ${host}:${port}/${db} (${projectName})`);
console.log("  This REPLACES the target database contents.\n");

// Confirmation prompt naming the target.
console.log(`Type YES to restore into ${projectName} at ${host}:`);
process.stdout.write("> ");
process.stdin.once("data", (buf) => {
  const answer = buf.toString().trim();
  if (answer !== "YES") {
    console.log("Aborted.");
    cleanup();
    process.exit(0);
  }

  // Prefer pg_restore; fall back to docker.
  const useDocker = spawnSync("pg_restore", ["--version"]).status !== 0;
  if (useDocker) {
    const d = spawnSync("docker", ["--version"], { encoding: "utf8" });
    if (d.status !== 0) {
      console.error(
        "Need pg_restore or docker.\n" +
          "macOS:  brew install libpq && echo 'export PATH=\"/opt/homebrew/opt/libpq/bin:$PATH\"' >> ~/.zshrc\n" +
          "Windows: install PostgreSQL (has pg_restore)",
      );
      process.exit(1);
    }
  }

  console.log("\nRestoring … (this can take a while for large dumps)");
  if (useDocker) {
    const r = spawnSync(
      "docker",
      [
        "run", "--rm", "-v", `${resolve(dump)}:/tmp/db.dump`,
        "-e", `PGPASSWORD=${pass}`,
        "postgres:17-alpine",
        "pg_restore", "-h", host, "-p", port, "-U", user, "-d", db,
        "--clean", "--if-exists", "--no-owner", "/tmp/db.dump",
      ],
      { stdio: "inherit" },
    );
    if (r.status !== 0) {
      console.error("Restore failed. See output above.");
      cleanup();
      process.exit(r.status ?? 1);
    }
  } else {
    const r = spawnSync(
      "pg_restore",
      ["-h", host, "-p", port, "-U", user, "-d", db, "--clean", "--if-exists", "--no-owner", dump],
      { stdio: "inherit", env: { ...process.env, PGPASSWORD: pass } },
    );
    if (r.status !== 0) {
      console.error("Restore failed. See output above.");
      cleanup();
      process.exit(r.status ?? 1);
    }
  }

  cleanup();
  console.log("\n✅ Restore complete.");
  process.exit(0);
});
