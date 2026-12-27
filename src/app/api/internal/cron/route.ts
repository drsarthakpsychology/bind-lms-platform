import { NextResponse } from "next/server";
import { cronAuthorized, cronCrash, cronResponse } from "@/app/api/cron/respond";
import { trackJob } from "@/lib/jobs/runs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// The nightly email drain sends up to a day's allowance, 4 a second.
export const maxDuration = 300;

/**
 * Internal cron endpoint (Part 3.4): hit by GitHub Actions with a
 * CRON_SECRET bearer token. Never leave this open: it must 401 without the
 * token, and it only performs idempotent maintenance (no data mutation of
 * student content).
 */
export async function GET(req: Request) {
  // Fail closed: no secret configured ⇒ no task runs, even with a bearer token. Constant-time compare.
  if (!cronAuthorized(req.headers.get("authorization"))) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const task = new URL(req.url).searchParams.get("task") ?? "";
  // Every run is recorded (start, end, result, error) in job_runs, once that database step is in.
  const run = async () => {
    try {
      return await runTask(task, new URL(req.url).searchParams);
    } catch (e) {
      // A crash answers 500 (the GitHub run fails and alerts) and goes to Sentry.
      return cronCrash(task, e);
    }
  };
  return TASKS.has(task) ? trackJob(`internal:${task}`, run) : run();
}

/** The tasks that exist. Only these are recorded. */
const TASKS = new Set(["clock", "keepalive", "prune-logs", "tidy-videos", "infra-snapshot", "alumni-transition", "release-scheduled", "clinic-reminders", "task-reminders", "start-reminders", "push-receipts", "send-reminders", "drain-email-queues", "apk-sync", "opd-plan", "opd-emails", "uptime", "job-failed"]);

/** Reminders and automatic emails to students: they wait while the app is closed for repairs. */
const FOR_STUDENTS = new Set(["task-reminders", "opd-emails"]);

async function runTask(task: string, q: URLSearchParams): Promise<NextResponse> {
  if (FOR_STUDENTS.has(task) && (await (await import("@/lib/ops/closed")).closedNow())) return cronResponse(task, { errors: [], skipped: "the app is closed for repairs" });
  switch (task) {
    case "clock": {
      // The database clock says "I am here" (every 10 minutes, supabase/migrations_pending/2026_12_26_clock.sql).
      // Only its job_runs row matters: src/lib/ops/clock.ts reads it. GitHub never calls this one.
      return cronResponse(task, { errors: [] });
    }
    case "uptime": {
      // The hourly website check (.github/workflows/uptime.yml), once the site answers.
      const { reportUptime } = await import("@/lib/ops/alerts");
      const failed = Math.min(1000, Math.max(0, Math.floor(Number(q.get("failed")) || 0)));
      return cronResponse(task, { ...(await reportUptime({ failed, email: q.get("email") !== "0" })) });
    }
    case "job-failed": {
      // A GitHub job failed and its email could not be sent (_failure-alert.yml): the bell says it instead.
      const { reportJobFailed } = await import("@/lib/ops/alerts");
      const r = await reportJobFailed(q.get("what") ?? "");
      return cronResponse(task, { errors: r.error ? [r.error] : [], sent: r.sent });
    }
    case "keepalive": {
      // A real read, so the free Postgres instance counts as used (no 7-day pause).
      const { createAdminClient } = await import("@/lib/supabase/server");
      const { error } = await createAdminClient().from("profiles").select("id").limit(1);
      return cronResponse(task, { errors: error ? [error.message] : [], at: new Date().toISOString() });
    }
    case "prune-logs": {
      // Retention: drop ai_usage_log + provider_health rows older than 30 days.
      // Use the service role client (server-side only).
      const { createAdminClient } = await import("@/lib/supabase/server");
      const admin = createAdminClient();
      const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
      const { error: usageErr, count } = await admin
        .from("ai_usage_log")
        .delete({ count: "exact" })
        .lt("created_at", cutoff);
      const { error: healthErr } = await admin
        .from("provider_health")
        .delete()
        .lt("updated_at", cutoff);
      // Also the housekeeping of this round's small tables (each is quiet before its database step).
      const [{ pruneIdempotencyKeys }, { prunePushRetry }, { pruneJobRuns }] = await Promise.all([import("@/lib/idempotency"), import("@/lib/app-api/push-retry"), import("@/lib/jobs/runs")]);
      const [keys, pushes, runs] = await Promise.all([pruneIdempotencyKeys(admin), prunePushRetry(admin), pruneJobRuns(admin)]);
      const errors = [usageErr?.message, healthErr?.message, keys.error && `idempotency_keys: ${keys.error}`, pushes.error && `push_retry: ${pushes.error}`, runs.error && `job_runs: ${runs.error}`].filter((x): x is string => Boolean(x));
      return cronResponse(task, { errors, pruned_usage: count ?? 0 });
    }
    case "tidy-videos": {
      // Every day: video files nobody needs (unfinished uploads, replaced and deleted lectures). Quiet before its database step.
      if (!process.env.R2_BUCKET_NAME) return cronResponse(task, { errors: [], skipped: "no video storage" });
      const files = await import("@/lib/media/lecture-files");
      const { createAdminClient } = await import("@/lib/supabase/server");
      return cronResponse(task, { ...(await files.sweepLectureFiles(createAdminClient(), await files.r2VideoStore())) });
    }
    case "infra-snapshot": {
      // Write a daily usage snapshot for /admin/infra history + prune to the
      // last 90 rows so the table can't grow unbounded (free-tier discipline).
      const { createAdminClient } = await import("@/lib/supabase/server");
      const admin = createAdminClient();
      const { data, error: rpcErr } = await admin.rpc("infra_metrics");
      if (rpcErr) return cronResponse(task, { errors: [`infra_metrics: ${rpcErr.message}`] });
      const { error } = await admin.from("infra_snapshots").insert({ snapshot: data ?? {} });
      if (error) return cronResponse(task, { errors: [error.message] });
      const { data: older } = await admin
        .from("infra_snapshots")
        .select("id")
        .order("taken_at", { ascending: false })
        .range(90, 10000);
      if (older && older.length > 0) {
        await admin.from("infra_snapshots").delete().in("id", older.map((r) => r.id));
      }
      return cronResponse(task, { errors: [], written: true, pruned: older?.length ?? 0 });
    }
    case "alumni-transition": {
      // A10: on cohort end, flip students to alumni for permanent read-only
      // access. Idempotent, only touches rows with cohort_ended_at <= now.
      const { createAdminClient } = await import("@/lib/supabase/server");
      const admin = createAdminClient();
      const now = new Date().toISOString();
      const { data, error } = await admin
        .from("profiles")
        .update({ role: "alumni" })
        .eq("role", "student")
        .lte("cohort_ended_at", now)
        // Without select() the update returns no rows, so the count was always 0.
        .select("id");
      if (error) return cronResponse(task, { errors: [error.message] });
      return cronResponse(task, { errors: [], transitioned: (data ?? []).length });
    }
    case "release-scheduled": {
      // A2 scheduled release: flip any scheduled module whose release_at has
      // arrived to published (the GitHub Actions cron runs this daily).
      const { createAdminClient } = await import("@/lib/supabase/server");
      const admin = createAdminClient();
      const now = new Date().toISOString();
      const { data, error } = await admin
        .from("modules")
        .update({ state: "published", release_at: null })
        .eq("state", "scheduled")
        .lte("release_at", now)
        .select("id");
      if (error) return cronResponse(task, { errors: [error.message] });
      return cronResponse(task, { errors: [], released: (data ?? []).length });
    }
    case "clinic-reminders": {
      // Smart reminders (every 10 minutes): OPD today, session in 30 minutes,
      // forgot to scan out, log your cases, only 1 leave left. Each is sent once.
      // Also keeps the weekly points and sends the study reminders.
      // Also checks the delivery receipts of earlier pushes and clears dead phones,
      // and sends again the pushes Expo did not take (a few tries, then given up).
      const [{ runRemindersNow }, { checkReceipts }, { retryFailedPushes }] = await Promise.all([import("@/lib/reminders/run"), import("@/lib/app-api/push-receipts"), import("@/lib/app-api/push-retry")]);
      const closed = await (await import("@/lib/ops/closed")).closedNow();
      // Closed for repairs: students hear nothing; the counting and the push housekeeping go on.
      const report = closed ? { skipped: "the app is closed for repairs" } : await runRemindersNow();
      const receipts = await checkReceipts();
      const pushRetry = await retryFailedPushes();
      // OPD preference rounds: one "last day" notice per round to students with
      // no answer (send-once key). In its own try, so it never stops the rest.
      let rounds: unknown;
      try {
        const { runRoundRemindersNow } = await import("@/lib/clinic/round-reminders");
        rounds = closed ? undefined : await runRoundRemindersNow();
      } catch (e) {
        rounds = { ok: false, error: e instanceof Error ? e.message : String(e) };
      }
      // The kept weekly totals, then the study reminder at each student's own time.
      // In their own try, so they never stop the clinic reminders.
      const own = async (run: () => Promise<unknown>) => run().catch((e: unknown) => ({ ok: false, error: e instanceof Error ? e.message : String(e) }));
      const points = await own(async () => (await import("@/lib/points/keep")).keepWeeklyPoints());
      // The new points are kept beside the old ones, once an hour, so his switch has them ready.
      const newPoints = new Date().getUTCMinutes() < 10 ? await own(async () => (await import("@/lib/points/v2")).keepWeeklyPoints2()) : undefined;
      const study = closed ? undefined : await own(async () => (await import("@/lib/reminders/study-run")).runStudyReminders());
      // Calls that start within half an hour: the student and the admin, once.
      const calls = await own(async () => (await import("@/lib/calls/store")).remindCalls((await import("@/lib/clinic/db")).clinicDb(), Date.now()));
      // Decisions of admin Today whose server stopped before the student was told.
      const held = await own(async () => (await import("@/lib/notify/hold")).sendDueHeld((await import("@/lib/clinic/db")).clinicDb(), Date.now(), undefined, { clean: true }));
      // Papers missing, the last day of a reflection, a paused student's coming OPD: each once.
      const opdDay = await own(async () => (await import("@/lib/clinic/day-clock")).runDayClock((await import("@/lib/clinic/db")).clinicDb(), Date.now()));
      // A missing database step is reported in the note, not as a failure
      // (this runs every 10 minutes; a crash still answers 500).
      return cronResponse(task, { ...report, receipts, pushRetry, rounds, points, ...(newPoints ? { newPoints } : {}), study, calls, held, opdDay, errors: [] });
    }
    case "task-reminders": {
      // Lecture tasks (every 30 minutes): "due tomorrow" and "due now" to must-do
      // students who have sent nothing. Each is sent once per task, so a repeat
      // or overlapping run sends nothing new.
      const { runTaskReminders } = await import("@/lib/notify/tasks");
      const report = await runTaskReminders();
      return cronResponse(task, { ...report });
    }
    case "start-reminders": {
      // Sessions that started with attendance not being tracked (every 5 minutes):
      // one notice to the Super Admins at the planned start and one 15 minutes
      // later, never more. Scanning does not open by itself; only Start tracking
      // opens it. Each notice is sent once, so a repeat run sends nothing new.
      const { runStartRemindersNow } = await import("@/lib/clinic/start-reminder-run");
      const report = await runStartRemindersNow();
      // Beside it, each in its own try: what students hear 10 and 20 minutes into a session (off until
      // switched on), messages written for this morning, "Open the app again?", and one line every Monday.
      const own = async <T,>(run: () => Promise<T>) => run().catch((e: unknown) => ({ errors: [e instanceof Error ? e.message : String(e)] }));
      const steps = await own(async () => (await import("@/lib/ops/closed")).closedNow().then(async (c) => (c ? { closed: true } : (await import("@/lib/clinic/session-steps")).runSessionSteps({ db: (await import("@/lib/clinic/db")).clinicDb(), now: Date.now() }))));
      const messages = await own(async () => (await import("@/lib/notify/scheduled")).sendDue(Date.now()));
      const reopen = await own(async () => (await import("@/lib/ops/closed-admin")).remindToOpen(Date.now()));
      const monday = await own(async () => (await import("@/lib/ops/monday")).mondayLine(Date.now()));
      // The one question after a session that is over, to who was in (once each).
      const questions = await own(async () => (await import("@/lib/clinic/session-question")).sendDueQuestions((await import("@/lib/clinic/db")).clinicDb(), Date.now()));
      // New videos that are ready take the place of the old ones. Then lectures whose opening time has come.
      const newVideos = process.env.R2_BUCKET_NAME ? await own(async () => (await import("@/lib/media/lecture-prep")).switchReadyVideos((await import("@/lib/clinic/db")).clinicDb())) : null;
      const lectures = await own(async () => (await import("@/lib/course/lecture-opening")).openDueLectures((await import("@/lib/clinic/db")).clinicDb(), Date.now()));
      const lateVideos = await own(async () => (await import("@/lib/media/lecture-prep")).tellLateVideos((await import("@/lib/clinic/db")).clinicDb(), Date.now()));
      const more = [questions, steps, messages, reopen, monday, newVideos, lectures, lateVideos].flatMap((r) => (r && typeof r === "object" && "errors" in r && Array.isArray(r.errors) ? (r.errors as string[]) : []));
      // They never fail the reminder itself: a message that could not go says why in his list, and stays for the next run.
      if (more.length) console.warn("start-reminders, beside it:", more.join(" | "));
      return cronResponse(task, { ...report, steps, messages, reopen, monday, questions, newVideos, lectures, lateVideos });
    }
    case "push-receipts": {
      const [{ checkReceipts }, { retryFailedPushes }] = await Promise.all([import("@/lib/app-api/push-receipts"), import("@/lib/app-api/push-retry")]);
      return NextResponse.json({ ok: true, task, ...(await checkReceipts()), pushRetry: await retryFailedPushes() });
    }
    case "send-reminders": {
      // No daily digest exists yet. Nothing is sent and nothing is logged
      // (it used to write an "error" row every day). Not scheduled any more.
      return cronResponse(task, { errors: [], status: "not_configured" });
    }
    case "drain-email-queues": {
      // Shortly after the provider's day resets (00:30 UTC): send what waits
      // in the certificate, people and forms queues, up to today's allowance.
      const { drainAllowed } = await import("@/lib/email/drain-gate");
      const can = drainAllowed();
      if (!can.ok) return cronResponse(task, { errors: [], skipped: can.why });
      const [{ createAdminClient }, { sendAllWaiting }] = await Promise.all([import("@/lib/supabase/server"), import("@/lib/email/waiting")]);
      const r = await sendAllWaiting(createAdminClient(), null);
      return cronResponse(task, { errors: r.error ? [r.error] : [], sent: r.sent, failed: r.failed, left: r.left });
    }
    case "apk-sync": {
      // The Android app download: copy the newest GitHub release (tag android-*)
      // into storage under app/android/ when storage does not have it yet.
      // Touches nothing else in the bucket. Safe to repeat and to overlap.
      const [{ syncAndroidApk }, { r2ApkStore }] = await Promise.all([import("@/lib/app-download/android"), import("@/lib/app-download/r2-store")]);
      const report = await syncAndroidApk({ fetch: (url, init) => fetch(url, init), store: r2ApkStore });
      return cronResponse(task, { ...report });
    }
    case "opd-plan": {
      // Automatic OPD planning (every 10 minutes): for each cohort the planner
      // runs, send the schedule notices waiting (at most 2 a day per student),
      // then at most one plan: the weekly run at the cohort's set day and time,
      // the daily top-up after 7 am (missed days), or a re-plan of a cohort
      // marked a couple of minutes ago. Every plan is checked before it is
      // written. Quiet before the OPD planning database update.
      const { runOpdCronNow } = await import("@/lib/clinic/engine/run");
      const report = await runOpdCronNow();
      // Then the "your OPD days changed" emails where an admin switched them on (sudden changes only,
      // once per change, through the usual email path). Its own try: a failure never hides the plan report.
      let changeEmails: unknown;
      try {
        const [{ clinicDb }, { runChangeEmails }, { realSend }] = await Promise.all([import("@/lib/clinic/db"), import("@/lib/clinic/engine/change-emails"), import("@/lib/clinic/papers/email-reminders")]);
        const db = clinicDb();
        changeEmails = await runChangeEmails({ db, now: Date.now(), send: realSend(db) });
      } catch (e) {
        changeEmails = { error: e instanceof Error ? e.message : String(e) };
      }
      // The "fill your OPD preferences again" notices of a clear whose 5 minutes of Undo are over. Its own try.
      let refill: unknown;
      try {
        const [{ clinicDb }, { sendHeldRefillNotices }, { sendNotifications }] = await Promise.all([import("@/lib/clinic/db"), import("@/lib/clinic/engine/prefs-refill"), import("@/lib/notify/send")]);
        refill = await sendHeldRefillNotices(clinicDb(), sendNotifications, Date.now());
      } catch (e) {
        refill = { error: e instanceof Error ? e.message : String(e) };
      }
      return cronResponse(task, { ...report, changeEmails, refill });
    }
    case "opd-emails": {
      // OPD case papers (hourly): "check your OPD schedule" emails where an admin
      // switched them on (every few days after the set time, India time, once per
      // student per period); case records caught up with the case logs; uploads
      // never finished within a day removed. Each part in its own try. Quiet
      // before the OPD planning database update.
      const [{ clinicDb }, { runOpdEmails, realSend }, { catchUpRecords }, { sweepStuckUploads }, { r2PaperStore }] = await Promise.all([
        import("@/lib/clinic/db"),
        import("@/lib/clinic/papers/email-reminders"),
        import("@/lib/clinic/papers/records"),
        import("@/lib/clinic/papers/docs"),
        import("@/lib/clinic/papers/storage"),
      ]);
      const db = clinicDb();
      const now = Date.now();
      const part = async <T,>(fn: () => Promise<T>) => {
        try {
          return await fn();
        } catch (e) {
          return { ok: false, error: e instanceof Error ? e.message : String(e) };
        }
      };
      const emails = await part(() => runOpdEmails({ db, now, send: realSend(db) }));
      // The changed days emails also run here (hourly), in case the planner tick is off for a cohort.
      const changes = await part(async () => (await import("@/lib/clinic/engine/change-emails")).runChangeEmails({ db, now, send: realSend(db) }));
      const records = await part(() => catchUpRecords(db, null, now));
      const uploads = await part(() => (process.env.R2_BUCKET_NAME ? sweepStuckUploads(db, r2PaperStore, now) : Promise.resolve({ abandoned: 0 })));
      const errors = [emails, changes, records, uploads].flatMap((r) => ("errors" in r && Array.isArray(r.errors) ? r.errors : "error" in r && typeof r.error === "string" ? [r.error] : []));
      return cronResponse(task, { errors, emails, changes, records, uploads });
    }
    default:
      return NextResponse.json({ error: "unknown task" }, { status: 400 });
  }
}
