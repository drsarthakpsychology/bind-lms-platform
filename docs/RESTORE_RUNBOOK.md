# Restore Runbook: the database restore, for the person at the keyboard

> **Start with [`RECOVERY.md`](RECOVERY.md).** It says whether a restore is needed and what to save first. This page is only its step 3, line 5.

---

## Step 1 — What broke? (30 seconds)

| Symptom | Likely fix path |
|---|---|
| Site down / 500s on data pages | Not a restore yet: `RECOVERY.md`, steps 1 and 2 |
| Data corrupted (e.g. someone deleted rows) | Restore the database (below) |
| Lost a video | Don't restore: videos are files, not database rows. See Step 4. |
| Only one student's account broken | Fix the row directly in Supabase, don't restore the whole DB |

---

## Step 2 — Restore the database

Backups run nightly and live in the R2 bucket under `db/YYYY-MM-DD.dump.gz`.
Take the newest one from **before** the damage (see Step 3).

### 2a. Pick the dump
1. Go to **Cloudflare dashboard → R2 → the backups bucket → db/**.
2. Note the newest file from before the damage: `db/2026-11-XX.dump.gz` (older backups may end in `.dump`).

### 2b. Download it
- Download the `.dump.gz` file from the R2 dashboard to your computer. Keep it
  as it is: the restore script unpacks `.gz` itself. (By hand:
  `gunzip -k 2026-11-XX.dump.gz` gives the `.dump` that `pg_restore` reads.)

### 2c. Restore it
Run the restore script (it will **ask you to type YES** and shows the target
DB before doing anything):

```bash
npm run restore -- ./db/2026-11-XX.dump.gz
```

- If you haven't set `SUPABASE_DB_URL`, pass the target explicitly:
  ```bash
  npm run restore -- ./db/2026-11-XX.dump.gz --target postgresql://...
  ```
- The script needs PostgreSQL 17 `pg_restore` (the live database is 17) or Docker. If neither is installed, it prints
  the exact command to install one.
- With no `--target`, the script uses `SUPABASE_DB_URL`. Read the target and
  the project name it shows before you type YES.
- In the address, write signs in the password as codes (`@` is `%40`, `#` is
  `%23`, `%` is `%25`).
- The script says "Restore failed" when `pg_restore` reports any error. Parts
  that belong to Supabase itself can cause that even when the school's tables
  came back. Read the lines above it, then check the tables before trying again.

### 2d. Check the file (before 2c when you can)
```bash
npm run verify-backup -- --file ./db/2026-11-XX.dump.gz
```
This restores the file into a throwaway database on this computer and compares
the main tables with the file. It needs the PostgreSQL 17 server programs. It
checks the **file**, not the live database: after 2c, sign in and look.

---

## Step 3 — "It broke AFTER the last backup"

The nightly backup may not include changes from today. Options:
- **Replay recent changes** from your admin UI (re-create the student, re-add
  the lesson). For a small cohort this is usually faster and safer than
  hunting in a partial backup.
- There is no point-in-time restore: the nightly file is the only state to go
  back to.

---

## Step 4 — Recover a lost video (NOT a DB restore)

Videos are **not** in the database, so a database restore does not bring them
back.
- Do not delete the lesson or its files while you look.
- With the original video at hand, upload it again in the lesson, or run:
  ```bash
  npm run publish-lecture -- ./raw/lecture-XX.mp4 --lesson <lessonId>
  ```

---

## Step 5 — After recovery

1. Confirm students can log in and see their courses.
2. Run `npm run doctor` (C2) to check all systems are healthy.
3. Note what happened in `docs/QA/TEST_LOG.md`.

---

## GitHub secrets you need to create

For the backup jobs to run, add these to **GitHub → repo → Settings →
Secrets and variables → Actions**:

| Secret | Value |
|---|---|
| `SUPABASE_DB_URL` | Your Supabase database connection string (pooler or direct). NEVER the service-role key. |
| `R2_ACCESS_KEY_ID` | R2 API token access key (read/write on the backups bucket) |
| `R2_SECRET_ACCESS_KEY` | The token secret |
| `R2_ACCOUNT_ID` | Cloudflare account ID |
| `R2_BACKUP_BUCKET` | The backups bucket name |
| `RESEND_API_KEY` | Resend API key (for failure emails) |
| `ALERT_EMAIL` | Where failure alerts go (e.g. your email) |

Never commit any of these to the repo.

---

## Backups are verified weekly

The nightly job uploads a dump; the weekly `verify-backup` job checks that it
restores and that the main tables have every row. A broken backup makes the job
fail and sends an alert (`.github/workflows/_failure-alert.yml`).
