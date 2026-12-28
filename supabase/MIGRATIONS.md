# Database changes: what to paste, in what order, and what is live

This is the one list of every SQL file waiting in the repo. The owner pastes
files into the Supabase SQL editor (Dashboard, SQL editor, New query, paste,
Run). Nothing here runs by itself.

**How to use this page**

1. Paste files in the order of the # column. A file whose note says "after"
   another file waits for that one.
2. After pasting a file, put **yes** in its "Live?" column and the date, and
   commit the change (or tell your developer to).
3. Every new file is safe to run twice. If you are not sure whether a file was
   pasted, pasting it again does no harm for files dated 2026_11_14 or later.
4. Files in `supabase/migrations_undo/` are NOT for pasting. Each one takes
   back one change, only if the owner decides to go back.

## Paste now, in this order

These three are new this round. Paste them one at a time, top to bottom.
(Their numbers in the full list further down are only the full list's own
order; ignore those numbers for these three.)

1. `2026_12_15_repo_backfill.sql`: any time. Writes down rules that are
   already live; changes nothing on the live site.
2. `2026_12_15_fk_set_null.sql`: any time. Removing an admin who once
   approved practice content no longer fails.
3. `2026_12_15_keep_student_work.sql`: only after the round 15 website update
   is live. A task with hand-ins can no longer be deleted by accident.

**Notes**

- "What we know" comes from the repo, the 14 Nov read-only check
  (`docs/architecture/DATABASE.md`) and the 15 Dec check. It is a guide, not
  proof; the Live? column is the owner's record.
- Two files are bundles: `2026_11_22_ALL.sql` and `2026_11_28_ALL.sql` hold
  the other files of that day in one paste. Paste a bundle OR its parts, never
  count both as missing.
- Old table: `certificates` (from `certificates.sql`) is the first version.
  Certificates today live in `credentials` (`2026_11_achievements.sql`).
  Both exist; do not merge them.
- The `_migrations_applied` table records files that end with a "Record that
  this file ran" block. Older files do not record themselves.

## Files in `supabase/migrations_pending/` (paste order)

| # | File | What it does | What we know | Live? (owner marks) |
| --- | --- | --- | --- | --- |
| 1 | `ai_circuit_latency.sql` | Performance pass Part 9: circuit breaker latency signal. | Its tables existed live on 14 Nov. | |
| 2 | `ai_usage_prompt_version.sql` | T173: trace which patient-prompt version produced each call. Additive only. | Its tables existed live on 14 Nov. | |
| 3 | `ai_usage_quality_signals.sql` | Keeps quality signals for each AI conversation, so bad conversations can be found later. Only adds. | Its tables existed live on 14 Nov. | |
| 4 | `assignment_multi_submission_types.sql` | Assignment submission types: multi-select support. | Its tables existed live on 14 Nov. | |
| 5 | `calibration_auto_signals.sql` | Adds columns for automatic scoring checks (several AI models compared, and how much one model varies). Only adds. | Its tables existed live on 14 Nov. | |
| 6 | `cards_sort_order.sql` | T105: manual reorder of the study-cards review queue. Additive only. | Its tables existed live on 14 Nov. | |
| 7 | `certificates.sql` | certificates: records issued certificates (admin-approved completion). | Its tables existed live on 14 Nov. | |
| 8 | `checkins_idempotent.sql` | Check-ins: idempotency + aggregate security. | Its tables existed live on 14 Nov. | |
| 9 | `credential_invites.sql` | credential_invites: the send queue for the roster credential emails. | Its tables existed live on 14 Nov. | |
| 10 | `credential_invites_password.sql` | credential_invites.password: the student's 8-char login password. | Its tables existed live on 14 Nov. | |
| 11 | `email_sends.sql` | email_sends: the /admin/emails control center's unified send history. | Its tables existed live on 14 Nov. | |
| 12 | `flags_lesson_status.sql` | 3-state go-live control for features + lessons (2026-08-26, per Kavya). | Its tables existed live on 14 Nov. | |
| 13 | `infra_metrics_revoke_public.sql` | Stops signed-out visitors from calling the server health numbers function. Only the server keeps it. | Its tables existed live on 14 Nov. | |
| 14 | `materials_assignments_submissions.sql` | Handouts, task and hand-in extras, course enrolment, and the access rules for them. | Its tables existed live on 14 Nov. | |
| 15 | `media_assets.sql` | media_assets: one row per published video, pointing at the storage provider. | Its tables existed live on 14 Nov. | |
| 16 | `media_location_status.sql` | Media location + status: record where files live, never infer it. | Its tables existed live on 14 Nov. | |
| 17 | `module_access_idempotent.sql` | Pressing Grant twice no longer makes two access rows: one grant per module, group and student. | Its tables existed live on 14 Nov. | |
| 18 | `perf_indexes.sql` | Performance pass Part 2: missing database indexes. | Its tables existed live on 14 Nov. | |
| 19 | `policy_acceptance.sql` | Policy acceptance: the audit trail for the no-refund term. | Its tables existed live on 14 Nov. | |
| 20 | `profiles_access_scope.sql` | Lecture-only access scope for the roster cohort. | Its tables existed live on 14 Nov. | |
| 21 | `profiles_mobile_number.sql` | Saves the student's WhatsApp number, asked for at first sign-in. | Its tables existed live on 14 Nov. | |
| 22 | `profiles_status_blocked.sql` | Account status: a blocked account is refused on every request, even with a correct password. | Its tables existed live on 14 Nov. | |
| 23 | `psychopharm_kms.sql` | psychopharm KMS: medication documents + versioning + roles | Its tables existed live on 14 Nov. | |
| 24 | `psychopharm_kms_fix.sql` | F1 (HIGH, BFLA) fix: an editor could publish a medication document. | Its tables existed live on 14 Nov. | |
| 25 | `psychopharm_tools.sql` | psychopharm_tools: the psychopharmacology reference ("Tools") | Its tables existed live on 14 Nov. | |
| 26 | `rate_limit_anon_revoke.sql` | Stops signed-out visitors from calling the request limiter directly. Only the server keeps it. | Its tables existed live on 14 Nov. | |
| 27 | `rate_limits_table.sql` | Durable rate limiting (free tier): a Postgres-backed fixed-window limiter. | Its tables existed live on 14 Nov. | |
| 28 | `rls_hardening.sql` | RLS hardening sweep (Round-16 architecture audit). | Its tables existed live on 14 Nov. | |
| 29 | `student_last_activity.sql` | /admin/pulse + /admin overview "last activity": a correct, bounded aggregate. | Its tables existed live on 14 Nov. | |
| 30 | `submissions_bucket.sql` | Private storage for audio hand-ins. Files open only through short-lived links made by the server after a check. | Its tables existed live on 14 Nov. | |
| 31 | `submissions_insert_published_course.sql` | Defense-in-depth: tighten the submissions INSERT policy. | Its tables existed live on 14 Nov. | |
| 32 | `test_account_flag.sql` | Adds a test mark to accounts so test accounts are easy to spot in the student list. | Its tables existed live on 14 Nov. | |
| 33 | `videos_bucket.sql` | Private storage for lecture videos. Uploads and playback go only through the server; the storage is never public. | Its tables existed live on 14 Nov. | |
| 34 | `videos_unlimited_size.sql` | Performance/UX pass: remove the admin video upload size cap. | Its tables existed live on 14 Nov. | |
| 35 | `2026_11_access_doubts.sql` | Per-student switches, the cohort Doubts board, and the master password. | Its tables existed live on 14 Nov. | |
| 36 | `2026_11_achievement_notifications.sql` | Achievement and certificate notices in the bell, with read and unread. Only adds. | Its tables existed live on 14 Nov. | |
| 37 | `2026_11_achievements.sql` | Achievements & Credentials: schema + RLS | Its tables existed live on 14 Nov. | |
| 38 | `2026_11_admin_redesign.sql` | Admin redesign (2026-11-06): additive and safe to run more than once. | Its tables existed live on 14 Nov. | |
| 39 | `2026_11_ai_cases.sql` | AI practice cases ("AI case") and the graded AI patient interview. | Its tables existed live on 14 Nov. | |
| 40 | `2026_11_all_full_access.sql` | Give every current student Full access (not "Lectures only"), as asked. | Its tables existed live on 14 Nov. | |
| 41 | `2026_11_answer_history.sql` | Answer history: which items each student has answered in each tool, and how. | Its tables existed live on 14 Nov. | |
| 42 | `2026_11_case_progress.sql` | Remembers where a student left a half-finished case, so it opens there again on any device. | Its tables existed live on 14 Nov. | |
| 43 | `2026_11_cohorts.sql` | Cohorts, lecture access by cohort, one-off lecture access, the first sign-in details form, and the level board totals. | Its tables existed live on 14 Nov. | |
| 44 | `2026_11_custom_credentials.sql` | Certificates for people who are not students (volunteers, guest speakers, helpers). No account is made for them. | Its tables existed live on 14 Nov. | |
| 45 | `2026_11_doubt_followups.sql` | Doubt answered → notify the student (owner decision 2026-11-06). | Its tables existed live on 14 Nov. | |
| 46 | `2026_11_drop_stored_passwords.sql` | Run ONLY after the platform rebuild is merged and live on production. | Its tables existed live on 14 Nov. | |
| 47 | `2026_11_games.sql` | Games: Daily Case, Criteria Sort, Differential Duel (ranked), Blitz. | Its tables existed live on 14 Nov. | |
| 48 | `2026_11_games2.sql` | Second wave of games: MSE Lab, Ward Week, Rx Detective, Team Escape Room and Comorbid. Only adds. | Its tables existed live on 14 Nov. | |
| 49 | `2026_11_games2_run_steps.sql` | Games dealt on the server keep one row per answer, so sending the same answer again cannot give a second try. | Its tables existed live on 14 Nov. | |
| 50 | `2026_11_hints.sql` | Hints and quests (plan section 9, owner decisions 7 Nov 2026). | Its tables existed live on 14 Nov. | |
| 51 | `2026_11_lab_flag.sql` | Psychology Lab switch. Additive, idempotent, no table changes. | Its tables existed live on 14 Nov. | |
| 52 | `2026_11_leagues.sql` | Leagues, XP ledger, standing snapshots, streak repairs, profile alias/title. | Its tables existed live on 14 Nov. | |
| 53 | `2026_11_learn.sql` | Learn (gamified lessons with Chai the cat). Additive and safe to run any time. | Its tables existed live on 14 Nov. | |
| 54 | `2026_11_learn_progress_server_writes.sql` | OPTIONAL. Only the server may save Learn points. Paste only after the server-side Learn saving is live. | Its tables existed live on 14 Nov. | |
| 55 | `2026_11_learning_engine.sql` | Learning engine: the adaptive student model ("like Duolingo"). | Its tables existed live on 14 Nov. | |
| 56 | `2026_11_library_seed_part1.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 1 of 8. | Its tables existed live on 14 Nov. | |
| 57 | `2026_11_library_seed_part2.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 2 of 8. | Its tables existed live on 14 Nov. | |
| 58 | `2026_11_library_seed_part3.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 3 of 8. | Its tables existed live on 14 Nov. | |
| 59 | `2026_11_library_seed_part4.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 4 of 8. | Its tables existed live on 14 Nov. | |
| 60 | `2026_11_library_seed_part5.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 5 of 8. | Its tables existed live on 14 Nov. | |
| 61 | `2026_11_library_seed_part6.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 6 of 8. | Its tables existed live on 14 Nov. | |
| 62 | `2026_11_library_seed_part7.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 7 of 8. | Its tables existed live on 14 Nov. | |
| 63 | `2026_11_library_seed_part8.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 8 of 8. | Its tables existed live on 14 Nov. | |
| 64 | `2026_11_mail_clear.sql` | Mail, Failed: a "Clear failed" button hides failed sends the admin has already dealt with. | Its tables existed live on 14 Nov. | |
| 65 | `2026_11_notes.sql` | Study notes and bookmarks, saved per student on the server. | Its tables existed live on 14 Nov. | |
| 66 | `2026_11_platform_rebuild.sql` | Secure account setup, email tracking and inbox, and the People list. Removes the stored plain passwords (a security fix). | Its tables existed live on 14 Nov. | |
| 67 | `2026_11_prep.sql` | Postgraduate prep: goal, first test, mock tests, seen questions and mock interviews. | Its tables existed live on 14 Nov. | |
| 68 | `2026_11_prep_bank.sql` | Exam Prep question bank: one row per student per question. | Its tables existed live on 14 Nov. | |
| 69 | `2026_11_progress_updated_at.sql` | OPTIONAL. Lecture progress keeps a save time, so the saved place in a video cannot jump ahead faster than real time. | Its tables existed live on 14 Nov. | |
| 70 | `2026_11_rbac.sql` | Strict RBAC: Super Admin + View Admin | Its tables existed live on 14 Nov. | |
| 71 | `2026_11_roll_numbers.sql` | Permanent student roll numbers: additive | Its tables existed live on 14 Nov. | |
| 72 | `2026_11_tips.sql` | First-time tips: which short how-to boxes a student has already closed | Its tables existed live on 14 Nov. | |
| 73 | `2026_11_14_certificate_studio.sql` | Certificate studio (2026-11-14) | Its tables existed live on 14 Nov. | |
| 74 | `2026_11_14_data_fixes.sql` | 2026-11-14  Data saving fixes (docs/qa/DATA_SAVING_2026_11.md) | Its tables existed live on 14 Nov. | |
| 75 | `2026_11_14_scaling_indexes.sql` | Adds missing indexes so student and admin pages that join tables read faster. Only adds. | Was waiting for the owner on 14 Nov. | |
| 76 | `2026_11_14_security.sql` | Security hardening, 14 Nov 2026. | Applied (its triggers were live on 14 Nov). | |
| 77 | `2026_11_14_ui_v2_flag.sql` | New design (ui_v2) for everyone. Additive and safe to run twice. | Its tables existed live on 14 Nov. | |
| 78 | `2026_11_15_app_deletion_requests.sql` | Keeps each request, made from the app, to delete an account (Google Play needs this). |  | |
| 79 | `2026_11_15_app_devices.sql` | Mobile app: phones, phone changes and notification preferences. |  | |
| 80 | `2026_11_15_people_payment.sql` | People (pipeline): record that someone has paid. |  | |
| 81 | `2026_11_16_clinic.sql` | Clinic: schedule, QR attendance, leave, OPD case quota and the OPD timetable. |  | |
| 82 | `2026_11_17_search.sql` | Search everything (17 Nov 2026). Optional speed-up, safe to run more than once. |  | |
| 83 | `2026_11_17_test_mode.sql` | Test mode for admins (owner decision, 17 Nov 2026). |  | |
| 84 | `2026_11_21_attendance_confirm.sql` | Attendance: the two step IN / OUT screens (21 Nov 2026). |  | |
| 85 | `2026_11_22_ALL.sql` | everything from the 22 Nov 2026 round, in one paste. | Bundle of the 22 Nov files: paste this OR its parts, not both. | |
| 86 | `2026_11_22_certificates.sql` | A certificate can never be issued twice, even with two clicks at once. Only adds. |  | |
| 87 | `2026_11_22_counts.sql` | Totals worked out inside the database, so admin numbers are never cut off at 1000 rows. Only adds. |  | |
| 88 | `2026_11_22_funnel.sql` | Private request-path counts for the public website (22 Nov 2026). |  | |
| 89 | `2026_11_22_reminders.sql` | Smart reminders for the clinic, by push and in the bell (OPD day, session soon, scan out). |  | |
| 90 | `2026_11_22_remove.sql` | Removing people: Remove access and Delete account. The website works without it. |  | |
| 91 | `2026_11_22_speed.sql` | Speed for the question bank (r2speed, 22 Nov 2026). |  | |
| 92 | `2026_11_22_status.sql` | The database refuses writes from a paused or ended student, and wall posts from a lectures-only student. |  | |
| 93 | `2026_11_28_ALL.sql` | 28 Nov 2026: all database steps from the reliability round, in one file. | Bundle of the 28 Nov files: paste this OR its parts, not both. | |
| 94 | `2026_11_28_access.sql` | 2026-11-28 access: students cannot write their own study-time rows. |  | |
| 95 | `2026_11_28_auth.sql` | Paused or ended students can no longer read lectures, handouts and modules, or save answers, straight from the database. |  | |
| 96 | `2026_11_28_email.sql` | a 'sending' state for waiting emails. |  | |
| 97 | `2026_11_28_integrity.sql` | Stops a phone retry from saving the same practice attempt or learning event twice. |  | |
| 98 | `2026_11_28_perf.sql` | Adds five indexes so busy pages (bell count, league points, sent messages, form emails, sort game) read faster. |  | |
| 99 | `2026_11_28_psychopharm_fixes.sql` | Medicine library corrections (dose bands). Safe to run more than once. |  | |
| 100 | `2026_12_05_notifications_duplicate_index.sql` | Two identical indexes on notifications (user_id, created_at desc). Drop one. |  | |
| 101 | `2026_12_05_rls_initplan.sql` | Speed: security rules check the signed-in user once per query, not per row. | Made from the live rules on 5 Dec. Its undo is in supabase/migrations_undo/. | |
| 102 | `2026_12_06_attendance_tracking.sql` | Attendance the admin starts: a Start tracking time per session, and "count as on time" per student (6 Dec 2026). |  | |
| 103 | `2026_12_06_lab_runs.sql` | Lab practicals: keeps each student's run and gives class totals, never single students. |  | |
| 104 | `2026_12_06_opd_teams.sql` | OPD by teams: morning and evening times per cohort, teams of 5 to 7 with a lead, and fixed weekday requests. | Very likely live: the OPD rounds file needs it first. | |
| 105 | `2026_12_07_testing_lab_flag.sql` | Testing Lab switch: gives the Testing Lab its own row in Admin -> What's live. |  | |
| 106 | `2026_12_13_clinic_skip_dates.sql` | Removed clinic sessions never come back, and attendance marks can never be deleted with a session. Safe to run twice. |  | |
| 107 | `2026_12_13_doubt_reports.sql` | Lets students report a doubt, an answer, or the person who wrote it, in the same reports list as the class wall. |  | |
| 108 | `2026_12_13_lecture_tasks.sql` | Lecture tasks: hand-in links, quizzes, task settings, do it again and rejected, marks, and what cohort students can see. | Live (pasted, checked 15 Dec). | |
| 109 | `2026_12_13_mobile_number_international.sql` | Let students outside India save their WhatsApp number. |  | |
| 110 | `2026_12_13_roll_number_on_delete.sql` | SEC-1: let a deleted account's roll number be cleared. |  | |
| 111 | `2026_12_14_attendance_end_session.sql` | End session: when the admin pressed End session on a tracked session, and who (14 Dec 2026). |  | |
| 112 | `2026_12_14_opd_invites.sql` | OPD preference invite list and save once. Safe to run twice. Only adds. | Live (pasted, checked 15 Dec). | |
| 113 | `2026_12_14_opd_rounds.sql` | OPD preference rounds: students choose morning or evening, days and dates away; the admin makes and publishes a schedule. | Very likely live: the live OPD invites file needs it first. | |
| 114 | `2026_12_15_fk_set_null.sql` | Removing an admin no longer fails because they once approved practice content. | New. Any time. 15 Dec check: cards, sim_cases and sct_items change; scoring_corrections and pair_sessions are left as they are (their columns must always have a value). | |
| 115 | `2026_12_15_keep_student_work.sql` | Keep student work: a task that has hand-ins can no longer be deleted by accident. | New. Paste only after the round 15 website update is live. 15 Dec check: the link still says "delete with it"; 0 hand-ins live. | |
| 116 | `2026_12_15_repo_backfill.sql` | Writes down rules that are already live (one hand-in per student per task, row security on two tables). Changes nothing live. | New. Any time. 15 Dec check: the one hand-in rule and both row security switches are already live, so this changes nothing. | |
| 117 | `2026_12_19_idempotency_and_job_runs.sql` | A write sent twice happens once; failed phone notifications are sent again; every scheduled job records its runs; a file is attached to a hand-in only once. | New. Paste any time. The site works without it. 19 Dec check: none of its tables exist live; 0 hand-in files live. | |
| 118 | `2026_12_23_points.sql` | Kept weekly points, hidden names on the leaderboard, the first answer to each question, the study reminder sent by the server; the seven league badges are switched off. | Tables `weekly_points` and `leaderboard_prefs`. | |
| 119 | `2026_12_26_clock.sql` | The exact clock: the database itself calls the reminder jobs on time. Switch off with `select clock.off();`. | New. Paste only after the website update with it is live, and after the job password is saved in the Vault as `cron_secret`. Tried on a test database with stand-ins for the timer and the sender, not on the live one. | |
| 120 | `2026_12_26_day_life.sql` | Reached, left, running late, leaving a class with one tap, and the switch "OPD present needs accepted papers" (off). | New. Changes no existing row. | |
| 121 | `2026_12_26_admin_today.sql` | Admin Today: things put off with Later, and notices that wait ten seconds so Undo can stop them. | New. Changes no existing row. | |
| 122 | `2026_12_26_server_day.sql` | Reflections, what to bring and the way to the room, asking the travel partner, missing papers by themselves, one question after a session. Every switch starts off. | New. After `2026_12_26_day_life.sql`. Changes no existing row. | |
| 123 | `2026_12_27_live.sql` | One small number that moves with every change (phones and website see it within about 10 seconds), messages for tomorrow at 9, "I have read it", kinds of sessions, joining online, and the new points kept beside the old ones. Switch only the numbers off with `select public.live_off();`. | New. Outside class hours. After `2026_12_23_points.sql`, `2026_12_26_day_life.sql` and `2026_12_26_server_day.sql`. Tried twice on a test database. Changes no existing row. | |
| 124 | `2026_12_27_website_facts.sql` | The facts of the public website (seats, start, contact, an optional price) can be changed by the admin, with Undo. Students' own words, with their consent. The switch that asks students starts off. | New. Paste any time. The site works without it. Tried twice on a test database. Changes no existing row. | |
| 125 | `2026_12_27_mended_later.sql` | A mistake gives points only when the right answer comes on a later day in India. | New. Any time after `2026_12_27_live.sql`. The site works without it. Adds one empty column and changes no existing row. | |
| 126 | `2026_12_27_leave_backs.sql` | The admin reads on a person's line when they pressed Leave and came back within 5 minutes. | New. After `2026_12_26_day_life.sql`. The site works without it. Changes no existing row. | |
| 127 | `2026_12_28_lecture_files.sql` | A list of the uploaded video files, so unfinished, replaced and deleted ones leave the storage. | New. Paste any time. Uploading, opening by itself and replacing work without it; old files then stay in the storage. Changes no existing row. | |
| 128 | `2026_12_27_team_numbers.sql` | The OPD team sees each other's numbers, after each student saw one page that says so. You can hide one person's number. | New. After `2026_12_23_team_updates.sql`. Until it has run, no team sees any number. Adds five empty columns. | |
| 128 | `2026_12_28_own_name.sql` | A name is changed by the server: at the first details form, and after that only by an admin. | New. After the website update of 28 December is live. Tried twice on a test database. Changes no existing row. | |
| 129 | `2026_12_28_journal_own_sign_in.sql` | The journal opens only for the student's own password sign-in (and for an admin's test student). | New. Paste any time. The website and the app, older versions too, work the same before and after. Tried twice on a test database. Changes no row. | |
| 130 | `2026_12_28_parent_yes.sql` | Who was under 18 when joining, and the signed yes of a parent or guardian with a private scan. | New. Paste any time. The site works without it. Tried twice on a test database. Changes no existing row. | |
| 131 | `2026_12_28_site_photos.sql` | The pictures of the public website: a public place for the shown ones, a private place for the hidden ones, one row per picture with codes instead of names. | New. Paste any time. The website works without it and then shows no pictures. Tried twice on a test database. Changes no existing row. | |

## Files in `src/migrations_pending/` (older practice features)

These are applied with `npx tsx scripts/apply-pending.ts <name>` or pasted.
On 14 Nov every table they make existed live.

| File | What it does | What we know | Live? (owner marks) |
| --- | --- | --- | --- |
| `ai_response_cache.sql` | AI response cache: saves AI answers so the same question does not call the AI again. | Its tables existed live on 14 Nov. | |
| `course_weeks.sql` | Add week support to courses, lessons, materials | Its tables existed live on 14 Nov. | |
| `enquiries.sql` | Enquiries: the public site's lead form (VIBHA landing CTA). | Its tables existed live on 14 Nov. | |
| `formulation_attempts_slug.sql` | Formulation attempts: slug on formulation_cases + richer attempts columns | Its tables existed live on 14 Nov. | |
| `harden_security_definer_functions.sql` | Harden SECURITY DEFINER functions (security audit 2026-08-14) | Its tables existed live on 14 Nov. | |
| `knowledge_concepts.sql` | Concept layer for the knowledge system: tags the book text by concept. | Its tables existed live on 14 Nov. | |
| `knowledge_layer.sql` | The psychology knowledge system built from the book text. | Its tables existed live on 14 Nov. | |
| `mse_attempts_slug.sql` | MSE attempts: slug on mse_stimuli + richer mse_attempts columns | Its tables existed live on 14 Nov. | |
| `mse_stimuli_expert_coding.sql` | MSE stimuli: expert_coding jsonb so levels 2/4 can read their ground truth | Its tables existed live on 14 Nov. | |
| `osce_stations_slug.sql` | OSCE stations: a fixed name for each station so the built-in stations can be loaded again safely. | Its tables existed live on 14 Nov. | |
| `practice_layer_chain.sql` | Practice Chains + Recurring Patients (v5.2 Casebook) | Its tables existed live on 14 Nov. | |
| `practice_layer_dictation.sql` | A7: Dictation as a conversation (v5.1 A7) | Its tables existed live on 14 Nov. | |
| `practice_layer_flags.sql` | VIBHA Practice Layer: feature flags (v5.1 A2), made reproducible | Its tables existed live on 14 Nov. | |
| `practice_layer_habit.sql` | VIBHA Practice Layer: habit layer: streaks, quests, cards (Rounds), goals | Its tables existed live on 14 Nov. | |
| `practice_layer_idioms.sql` | VIBHA Practice Layer: Idioms of Distress (v5 Part 1, §1.2) | Its tables existed live on 14 Nov. | |
| `practice_layer_infra.sql` | VIBHA Practice Layer: infra (v3 Part 3.6, made reproducible) | Its tables existed live on 14 Nov. | |
| `practice_layer_infra_caps_round2.sql` | VIBHA Practice Layer: infra round 2 (v5 Master §9.3, text-column size audit) | Its tables existed live on 14 Nov. | |
| `practice_layer_modules.sql` | VIBHA Practice Layer: Modules (v5 Part 7.4) | Its tables existed live on 14 Nov. | |
| `practice_layer_pair.sql` | VIBHA Practice Layer: Peer role-play message thread (Part 6.6) | Its tables existed live on 14 Nov. | |
| `practice_layer_rest.sql` | VIBHA Practice Layer: journal, check-in, wall, corpus, competencies, usage | Its tables existed live on 14 Nov. | |
| `practice_layer_rights.sql` | Casebook: rights_registry (the acquisition tracker) | Its tables existed live on 14 Nov. | |
| `practice_layer_sim.sql` | VIBHA Practice Layer: simulated patient (Consulting Room) | Its tables existed live on 14 Nov. | |
| `practice_layer_tools.sql` | VIBHA Practice Layer: SCT Arena, Formulation Forge, MSE Trainer, OSCE | Its tables existed live on 14 Nov. | |
| `psych_drug_classification.sql` | Psychopharm: assign consistent pharmacological classes to all medications | Its tables existed live on 14 Nov. | |
| `rate_limit_atomic.sql` | Atomic rate-limit increment (2026-08-14) | Its tables existed live on 14 Nov. | |
| `rights_all_acquired.sql` | Casebook: mark all rights acquired (2026-08-14) | Its tables existed live on 14 Nov. | |
| `rls_migrations_applied.sql` | Turns on row security on the list of pasted files, which signed-out visitors could read. | Its tables existed live on 14 Nov. | |
| `sct_items_slug.sql` | SCT items: slug so the seed items (sct-1..sct-7) can resolve a real FK | Its tables existed live on 14 Nov. | |
| `sim_debrief_idempotency.sql` | Make sim scoring idempotent under concurrency (2026-08-14) | Its tables existed live on 14 Nov. | |

## Undo files (`supabase/migrations_undo/`, not for pasting)

| File | Takes back |
| --- | --- |
| `2026_12_05_rls_initplan_UNDO.sql` | `2026_12_05_rls_initplan.sql`: puts every read rule back as it was on 5 Dec. |
| `2026_12_15_keep_student_work_UNDO.sql` | `2026_12_15_keep_student_work.sql`: deleting a task deletes its hand-ins again. |
| `2026_12_19_idempotency_and_job_runs_UNDO.sql` | `2026_12_19_idempotency_and_job_runs.sql`: removes its three record tables and the one-file-once rule. |
| `2026_12_27_website_facts_UNDO.sql` | `2026_12_27_website_facts.sql`: removes both tables with everything in them. The website then shows its first values and no students' words. |
| `2026_12_27_mended_later_UNDO.sql` | `2026_12_27_mended_later.sql`: a mistake counts again on the same day. Points already counted stay. |
| `2026_12_27_leave_backs_UNDO.sql` | `2026_12_27_leave_backs.sql`: removes the list of Leave presses that were taken back. |
| `2026_12_28_lecture_files_UNDO.sql` | `2026_12_28_lecture_files.sql`: the list of video files is gone, so old files stay in the storage. No lecture or video is deleted. |
| `2026_12_27_team_numbers_UNDO.sql` | `2026_12_27_team_numbers.sql`: no team sees any number, and it is forgotten who saw the page and whose number was hidden. |
| `2026_12_28_own_name_UNDO.sql` | `2026_12_28_own_name.sql`: takes away its two checks. No name is changed. |
| `2026_12_28_journal_own_sign_in_UNDO.sql` | `2026_12_28_journal_own_sign_in.sql`: only the owner-only rule stays. No entry is changed. |
| `2026_12_28_parent_yes_UNDO.sql` | `2026_12_28_parent_yes.sql`: every recorded yes of a parent is gone, with its history. The scans stay in the private store until you empty it by hand. |
| `2026_12_28_site_photos_UNDO.sql` | `2026_12_28_site_photos.sql`: the website shows no pictures and their addresses stop working. Which pictures were hidden is forgotten. The files stay in Storage; empty the two places by hand. |
