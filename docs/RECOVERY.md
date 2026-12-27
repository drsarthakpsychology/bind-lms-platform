# When something breaks: what to do, in order

Start here. One page, no code knowledge needed. Do the steps from the top and stop when the site works again.

**Two rules**

- Do not delete anything while you look for the cause.
- Do not restore the whole database for one student or one lesson. Everybody would lose the work done since the backup. Ask for that one thing to be repaired.

## 1. Look (2 minutes)

1. Open `https://vibhapsychology.com/api/health` in a browser.

   | What you see | What it means | Go to |
   |---|---|---|
   | `"status":"ok"` | The website and the database answer | Step 2 if pages are still broken |
   | `"database":"error"` | The database does not answer. That does not mean data is lost | "The database does not answer" below. Do not restore |
   | `"storage":"error"` | The store for uploaded files does not answer | The status pages below, then step 4 |
   | `"lectureFiles":"error"` | Lectures may not play. The rest works | The status pages below, then step 4 |
   | `"reminderClock":"error"` | Reminders can come late. The rest works | Step 5, line 4 |
   | No page at all | The website itself is down | The status pages below, then step 2 |

2. Open the status pages: `vercel-status.com` (website), `status.supabase.com` (database, sign-in), `cloudflarestatus.com` (lectures, files).
3. If one of them reports a problem now, the fault is theirs. Change nothing. Tell students "The site is down for a while, your work is safe" and wait.

### The database does not answer

No answer is not damage. The usual causes are a fault at the provider, a paused project, or a changed key or password. The data is normally still there, and a restore would only make things worse.

1. Look at `status.supabase.com`. If it reports a problem, wait.
2. Go to supabase.com and open the project. If it says the project is paused, press the button there to resume it and wait until it is running.
3. Still no answer: call a developer. Do not restore, and do not change keys or passwords yourself.

## 2. It broke just after an update

1. Go to vercel.com and open the project.
2. Click **Deployments**.
3. Find the last one that worked: marked Production, from before the trouble began.
4. Click its three dots, then **Instant Rollback**, and confirm.
5. Open the website and check.

This changes the website only. It does not change the database, so nothing students saved is lost, and it does not undo a database step. Then have the bad update taken out of the code, so the next update does not bring it back.

**Do not forget this:** while the website is rolled back, later updates wait and students do not see them. When the repaired version is ready, open the project page on Vercel, click **Manage** on the production tile, choose the repaired version and click **Confirm**. From then on updates go live by themselves again.

## 3. The database is damaged, or data is gone

Only for data that is really gone or wrong: the database answers, you looked, and the rows are missing or false. If it does not answer, go back to step 1. Do this with a developer beside you. The order matters, and nothing is restored before lines 2 and 3 are done.

1. **Stop new work.** In the phone app as admin, open **More**, then **Close the app**. Students see your message on the website too. You can still enter.
2. **Save the good backup first.** In Cloudflare, open R2, the backups bucket, folder `db`. Download the newest file from **before** the damage to your computer. Files are named by day, such as `2026-12-27.dump.gz`.
3. **Only then save the present state.** On GitHub: Actions, **Nightly Database Backup**, **Run workflow**. It writes the file for today and replaces one already made today. That is why line 2 comes first. Wait for the green tick. If it fails, stop and do not restore.
4. **Check the good file.** The developer runs `npm run verify-backup -- --file <file>`. It tries the file on a throwaway database and says "ok" or which table is wrong.
5. **Restore it.** The developer follows `docs/RESTORE_RUNBOOK.md`. It asks for YES before it changes anything.
6. **What comes back** is the state of that night. Work saved after it must be entered again.
7. **Remove people again.** Everybody who was removed or deleted after that night is back too. Go through your list of removals and remove them again on the same day.

The nightly file is the way back. There is no button that returns the database to a chosen minute.

## 4. A lecture or a file is missing

1. A database restore does not bring files back. Do not start one for this.
2. Check whether it is one file or all of them. All of them: go back to step 1 and look at the status pages.
3. One lecture: do not delete the lesson. If you have the original video, upload it again in the lesson.
4. One student file: ask the student to send it again.

## 5. After it works again

1. Sign in as the test student. Open the dashboard and play one lecture.
2. Open `/api/health` again. It should say `"status":"ok"`.
3. If you closed the app, open it again. In the phone app, open **More** and press **Open again**.
4. Sign in as admin and open `/admin/infra`. Under **Reminders** it should say "Working".
5. On GitHub: Actions, **Nightly Database Backup**, **Run workflow**. Wait for the green tick. Then run **Weekly Backup Verification** the same way.
6. Write down what happened, when, and what fixed it.
