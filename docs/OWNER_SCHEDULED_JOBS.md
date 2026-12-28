# Switch on the scheduled jobs and the nightly backup (owner steps)

> **Done.** Checked on 2026-12-28: the scheduled jobs and the nightly backup run. **Still open:** `RESEND_API_KEY` and `ALERT_EMAIL` in step 3. Without them no email comes when the website is down. Keep this page only for setting them up again, for example after a key change. If something broke, open [`RECOVERY.md`](RECOVERY.md).

The settings these jobs need:

- reminders, phone notification retries, email sending, clinic reminders, clean-ups and the app download sync (they need `APP_URL` and `CRON_SECRET` on GitHub, and `CRON_SECRET` on Vercel);
- the Monday points note, monthly awards and doubt follow-up (they need `CRON_SECRET` on Vercel);
- the nightly database backup (it needs the database address and a Cloudflare key on GitHub).

Takes about 15 minutes. You will make one password yourself and paste it in two places. Nobody else needs to see it.

## Step 1. Make the job password

1. Open any password manager or password generator and make a random password of 40 or more letters and numbers, no spaces.
2. Keep it open in a note for the next two steps. This is the "job password".

## Step 2. Put the job password on Vercel

1. Go to vercel.com, open the project **bind-lms-platform**.
2. Click **Settings**, then **Environment Variables**.
3. Click **Add New**.
4. Key: `CRON_SECRET`. Value: the job password. Environments: tick **Production** only. Tick **Sensitive**.
5. Click **Save**.
6. Click **Deployments**, open the top one, click the three dots, click **Redeploy**, then **Redeploy** again. Wait until it says Ready.

## Step 3. Put the settings on GitHub

1. Go to github.com/drsarthakpsychology/bind-lms-platform.
2. Click **Settings**, then **Secrets and variables**, then **Actions**.
3. For each row below click **New repository secret**, type the Name, paste the Value, click **Add secret**.

| Name | Value |
|---|---|
| `APP_URL` | `https://vibhapsychology.com` |
| `CRON_SECRET` | the job password from step 1 (exactly the same as on Vercel) |
| `RESEND_API_KEY` | resend.com, **API Keys**, **Create API key**, permission **Sending access**. Copy it (it is shown once only). |
| `ALERT_EMAIL` | the email address that should get a message when the website is down or a job failed |

## Step 4. The nightly database backup

Still on the GitHub secrets page, add these five:

| Name | Where to get the value |
|---|---|
| `SUPABASE_DB_URL` | supabase.com, your project, click **Connect** at the top, tab **Connection string**, choose **Session pooler**, copy it, and replace `[YOUR-PASSWORD]` with your database password (if you do not know it: Project Settings, Database, Reset database password, then use the new one). |
| `R2_ACCOUNT_ID` | dash.cloudflare.com, click **R2 Object Storage** on the left; the Account ID is shown on the right side of that page. Copy it. |
| `R2_ACCESS_KEY_ID` | On the same R2 page click **Manage API tokens**, then **Create API token**. Name it `backups`. Permission: **Object Read & Write**. Apply to: **Specific bucket**, choose the backups bucket. Click **Create**. Copy the **Access Key ID**. |
| `R2_SECRET_ACCESS_KEY` | On the same result page copy the **Secret Access Key** (it is shown once only). |
| `R2_BACKUP_BUCKET` | the exact name of the backups bucket, as shown on the R2 page |

## Step 5. Tell Claude "secrets added"

Claude then starts each job once by hand, checks that it worked, and checks that a backup file appeared in the backups bucket.
