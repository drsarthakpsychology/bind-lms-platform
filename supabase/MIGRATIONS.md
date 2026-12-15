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

**Paste now (round 15)**

| Order | File | When |
| --- | --- | --- |
| 1 | `2026_12_15_repo_backfill.sql` | Any time. Writes down rules that should already be live; changes nothing if they are. |
| 2 | `2026_12_15_fk_set_null.sql` | Any time. Removing an admin who once approved practice content no longer fails. |
| 3 | `2026_12_15_keep_student_work.sql` | Only after the round 15 website update is live. A task with hand-ins can no longer be deleted by accident. |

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
| 3 | `ai_usage_quality_signals.sql` | T170: persist per-session conversation-quality signals so bad | Its tables existed live on 14 Nov. | |
| 4 | `assignment_multi_submission_types.sql` | Assignment submission types: multi-select support. | Its tables existed live on 14 Nov. | |
| 5 | `calibration_auto_signals.sql` | Automatic calibration signals (Part 2): multi-model consensus + self- | Its tables existed live on 14 Nov. | |
| 6 | `cards_sort_order.sql` | T105: manual reorder of the study-cards review queue. Additive only. | Its tables existed live on 14 Nov. | |
| 7 | `certificates.sql` | certificates: records issued certificates (admin-approved completion). | Its tables existed live on 14 Nov. | |
| 8 | `checkins_idempotent.sql` | Check-ins: idempotency + aggregate security. | Its tables existed live on 14 Nov. | |
| 9 | `credential_invites.sql` | credential_invites: the send queue for the roster credential emails. | Its tables existed live on 14 Nov. | |
| 10 | `credential_invites_password.sql` | credential_invites.password: the student's 8-char login password. | Its tables existed live on 14 Nov. | |
| 11 | `email_sends.sql` | email_sends: the /admin/emails control center's unified send history. | Its tables existed live on 14 Nov. | |
| 12 | `flags_lesson_status.sql` | 3-state go-live control for features + lessons (2026-08-26, per Kavya). | Its tables existed live on 14 Nov. | |
| 13 | `infra_metrics_revoke_public.sql` | infra_metrics() was only revoked from anon/authenticated: PUBLIC still has | Its tables existed live on 14 Nov. | |
| 14 | `materials_assignments_submissions.sql` | Phase 6: Materials, assignment/submission extensions, enrollment, and the | Its tables existed live on 14 Nov. | |
| 15 | `media_assets.sql` | media_assets: one row per published video, pointing at the storage provider. | Its tables existed live on 14 Nov. | |
| 16 | `media_location_status.sql` | Media location + status: record where files live, never infer it. | Its tables existed live on 14 Nov. | |
| 17 | `module_access_idempotent.sql` | grant_cohort idempotency: repeated clicks on Grant inserted duplicate | Its tables existed live on 14 Nov. | |
| 18 | `perf_indexes.sql` | Performance pass Part 2: missing database indexes. | Its tables existed live on 14 Nov. | |
| 19 | `policy_acceptance.sql` | Policy acceptance: the audit trail for the no-refund term. | Its tables existed live on 14 Nov. | |
| 20 | `profiles_access_scope.sql` | Lecture-only access scope for the roster cohort. | Its tables existed live on 14 Nov. | |
| 21 | `profiles_mobile_number.sql` | First-login mobile-number capture (Kavya: ask for Mobile + Confirm on first | Its tables existed live on 14 Nov. | |
| 22 | `profiles_status_blocked.sql` | Account status: an UNCONDITIONAL override checked on every authenticated | Its tables existed live on 14 Nov. | |
| 23 | `psychopharm_kms.sql` | psychopharm KMS: medication documents + versioning + roles | Its tables existed live on 14 Nov. | |
| 24 | `psychopharm_kms_fix.sql` | F1 (HIGH, BFLA) fix: an editor could publish a medication document. | Its tables existed live on 14 Nov. | |
| 25 | `psychopharm_tools.sql` | psychopharm_tools: the psychopharmacology reference ("Tools") | Its tables existed live on 14 Nov. | |
| 26 | `rate_limit_anon_revoke.sql` | rate_limit_incr() is only ever invoked by the server via the service-role | Its tables existed live on 14 Nov. | |
| 27 | `rate_limits_table.sql` | Durable rate limiting (free tier): a Postgres-backed fixed-window limiter. | Its tables existed live on 14 Nov. | |
| 28 | `rls_hardening.sql` | RLS hardening sweep (Round-16 architecture audit). | Its tables existed live on 14 Nov. | |
| 29 | `student_last_activity.sql` | /admin/pulse + /admin overview "last activity": a correct, bounded aggregate. | Its tables existed live on 14 Nov. | |
| 30 | `submissions_bucket.sql` | Private bucket for audio assignment submissions. Same pattern as the | Its tables existed live on 14 Nov. | |
| 31 | `submissions_insert_published_course.sql` | Defense-in-depth: tighten the submissions INSERT policy. | Its tables existed live on 14 Nov. | |
| 32 | `test_account_flag.sql` | Add an is_test flag to profiles so test accounts are clearly marked in the | Its tables existed live on 14 Nov. | |
| 33 | `videos_bucket.sql` | Private bucket for lesson videos. Admin-only RLS: signed upload URLs are | Its tables existed live on 14 Nov. | |
| 34 | `videos_unlimited_size.sql` | Performance/UX pass: remove the admin video upload size cap. | Its tables existed live on 14 Nov. | |
| 35 | `2026_11_access_doubts.sql` | Per-student switches, the cohort Doubts board, and the master password. | Its tables existed live on 14 Nov. | |
| 36 | `2026_11_achievement_notifications.sql` | Achievement & certificate notifications (in-app): additive | Its tables existed live on 14 Nov. | |
| 37 | `2026_11_achievements.sql` | Achievements & Credentials: schema + RLS | Its tables existed live on 14 Nov. | |
| 38 | `2026_11_admin_redesign.sql` | Admin redesign (2026-11-06): additive and safe to run more than once. | Its tables existed live on 14 Nov. | |
| 39 | `2026_11_ai_cases.sql` | AI practice cases ("AI case") and the graded AI patient interview. | Its tables existed live on 14 Nov. | |
| 40 | `2026_11_all_full_access.sql` | Give every current student Full access (not "Lectures only"), as asked. | Its tables existed live on 14 Nov. | |
| 41 | `2026_11_answer_history.sql` | Answer history: which items each student has answered in each tool, and how. | Its tables existed live on 14 Nov. | |
| 42 | `2026_11_case_progress.sql` | Case progress: where a student left a half-finished case (the Ward Week | Its tables existed live on 14 Nov. | |
| 43 | `2026_11_cohorts.sql` | Cohorts, lecture access by cohort, one-off lecture access, the first-login | Its tables existed live on 14 Nov. | |
| 44 | `2026_11_custom_credentials.sql` | Custom certificates for anyone (volunteers, guest speakers, helpers) | Its tables existed live on 14 Nov. | |
| 45 | `2026_11_doubt_followups.sql` | Doubt answered → notify the student (owner decision 2026-11-06). | Its tables existed live on 14 Nov. | |
| 46 | `2026_11_drop_stored_passwords.sql` | Run ONLY after the platform rebuild is merged and live on production. | Its tables existed live on 14 Nov. | |
| 47 | `2026_11_games.sql` | Games: Daily Case, Criteria Sort, Differential Duel (ranked), Blitz. | Its tables existed live on 14 Nov. | |
| 48 | `2026_11_games2.sql` | Second wave of games: MSE Lab, Ward Week, Rx Detective, Team Escape Room, | Its tables existed live on 14 Nov. | |
| 49 | `2026_11_games2_run_steps.sql` | Games dealt on the server (Escape Room practice, Rx Detective, MSE Lab, | Its tables existed live on 14 Nov. | |
| 50 | `2026_11_hints.sql` | Hints and quests (plan section 9, owner decisions 7 Nov 2026). | Its tables existed live on 14 Nov. | |
| 51 | `2026_11_lab_flag.sql` | Psychology Lab switch. Additive, idempotent, no table changes. | Its tables existed live on 14 Nov. | |
| 52 | `2026_11_leagues.sql` | Leagues, XP ledger, standing snapshots, streak repairs, profile alias/title. | Its tables existed live on 14 Nov. | |
| 53 | `2026_11_learn.sql` | Learn (gamified lessons with Chai the cat). Additive and safe to run any time. | Its tables existed live on 14 Nov. | |
| 54 | `2026_11_learn_progress_server_writes.sql` | OPTIONAL. Learn XP integrity (DISCOVERY_AUDIT H1). Safe to apply any time | Its tables existed live on 14 Nov. | |
| 55 | `2026_11_learning_engine.sql` | Learning engine: the adaptive student model ("like Duolingo"). | Its tables existed live on 14 Nov. | |
| 56 | `2026_11_library_seed_part1.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 1 of 8. | Its tables existed live on 14 Nov. | |
| 57 | `2026_11_library_seed_part2.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 2 of 8. | Its tables existed live on 14 Nov. | |
| 58 | `2026_11_library_seed_part3.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 3 of 8. | Its tables existed live on 14 Nov. | |
| 59 | `2026_11_library_seed_part4.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 4 of 8. | Its tables existed live on 14 Nov. | |
| 60 | `2026_11_library_seed_part5.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 5 of 8. | Its tables existed live on 14 Nov. | |
| 61 | `2026_11_library_seed_part6.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 6 of 8. | Its tables existed live on 14 Nov. | |
| 62 | `2026_11_library_seed_part7.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 7 of 8. | Its tables existed live on 14 Nov. | |
| 63 | `2026_11_library_seed_part8.sql` | Library seed (generated by scripts/library-seed-sql.ts). Safe to run more than once. Part 8 of 8. | Its tables existed live on 14 Nov. | |
| 64 | `2026_11_mail_clear.sql` | Mail → Failed: a "Clear failed" button hides failed sends the admin has | Its tables existed live on 14 Nov. | |
| 65 | `2026_11_notes.sql` | Study notes and bookmarks, saved per student on the server. | Its tables existed live on 14 Nov. | |
| 66 | `2026_11_platform_rebuild.sql` | Platform rebuild (2026-11): secure account setup, email tracking + inbox, | Its tables existed live on 14 Nov. | |
| 67 | `2026_11_prep.sql` | Postgraduate prep (/prep): goal, diagnostic, mock attempts, seen questions | Its tables existed live on 14 Nov. | |
| 68 | `2026_11_prep_bank.sql` | Exam Prep question bank: one row per student per question. | Its tables existed live on 14 Nov. | |
| 69 | `2026_11_progress_updated_at.sql` | OPTIONAL. Lecture progress integrity (DISCOVERY_AUDIT H1). Additive and safe | Its tables existed live on 14 Nov. | |
| 70 | `2026_11_rbac.sql` | Strict RBAC: Super Admin + View Admin | Its tables existed live on 14 Nov. | |
| 71 | `2026_11_roll_numbers.sql` | Permanent student roll numbers: additive | Its tables existed live on 14 Nov. | |
| 72 | `2026_11_tips.sql` | First-time tips: which short how-to boxes a student has already closed | Its tables existed live on 14 Nov. | |
| 73 | `2026_11_14_certificate_studio.sql` | Certificate studio (2026-11-14) | Its tables existed live on 14 Nov. | |
| 74 | `2026_11_14_data_fixes.sql` | 2026-11-14  Data saving fixes (docs/qa/DATA_SAVING_2026_11.md) | Its tables existed live on 14 Nov. | |
| 75 | `2026_11_14_scaling_indexes.sql` |  | Was waiting for the owner on 14 Nov. | |
| 76 | `2026_11_14_security.sql` | Security hardening, 14 Nov 2026 (docs/security/SECURITY_AUDIT_2026_11.md). | Applied (its triggers were live on 14 Nov). | |
| 77 | `2026_11_14_ui_v2_flag.sql` | New design (ui_v2) for everyone. Additive and safe to run twice. | Its tables existed live on 14 Nov. | |
| 78 | `2026_11_15_app_deletion_requests.sql` |  |  | |
| 79 | `2026_11_15_app_devices.sql` | Mobile app: phones, phone changes and notification preferences. |  | |
| 80 | `2026_11_15_people_payment.sql` | People (pipeline): record that someone has paid. |  | |
| 81 | `2026_11_16_clinic.sql` | Clinic: schedule, QR attendance, leave, OPD case quota and the generated OPD |  | |
| 82 | `2026_11_17_search.sql` | Search everything (17 Nov 2026). Optional speed-up, safe to run more than once. |  | |
| 83 | `2026_11_17_test_mode.sql` | Test mode for admins (owner decision, 17 Nov 2026). |  | |
| 84 | `2026_11_21_attendance_confirm.sql` | Attendance: the two step IN / OUT screens (21 Nov 2026). |  | |
| 85 | `2026_11_22_ALL.sql` | everything from the 22 Nov 2026 round, in one paste. | Bundle of the 22 Nov files: paste this OR its parts, not both. | |
| 86 | `2026_11_22_certificates.sql` |  |  | |
| 87 | `2026_11_22_counts.sql` |  |  | |
| 88 | `2026_11_22_funnel.sql` | Private request-path counts for the public website (22 Nov 2026). |  | |
| 89 | `2026_11_22_reminders.sql` | Smart reminders (22 Nov 2026): push and bell reminders for the clinic |  | |
| 90 | `2026_11_22_remove.sql` |  |  | |
| 91 | `2026_11_22_speed.sql` | Speed for the question bank (r2speed, 22 Nov 2026). |  | |
| 92 | `2026_11_22_status.sql` |  |  | |
| 93 | `2026_11_28_ALL.sql` | 28 Nov 2026: all database steps from the reliability round, in one file. | Bundle of the 28 Nov files: paste this OR its parts, not both. | |
| 94 | `2026_11_28_access.sql` | 2026-11-28 access: students cannot write their own study-time rows. |  | |
| 95 | `2026_11_28_auth.sql` |  |  | |
| 96 | `2026_11_28_email.sql` | a 'sending' state for waiting emails. |  | |
| 97 | `2026_11_28_integrity.sql` |  |  | |
| 98 | `2026_11_28_perf.sql` | Adds five indexes so busy pages (bell count, league points, sent messages, form emails, sort game) read faster. |  | |
| 99 | `2026_11_28_psychopharm_fixes.sql` | Medicine library corrections (dose bands). Safe to run more than once. |  | |
| 100 | `2026_12_05_notifications_duplicate_index.sql` | Two identical indexes on notifications (user_id, created_at desc). Drop one. |  | |
| 101 | `2026_12_05_rls_initplan.sql` | Speed: security rules check the signed-in user once per query, not per row. | Made from the live rules on 5 Dec. Its undo is in supabase/migrations_undo/. | |
| 102 | `2026_12_06_attendance_tracking.sql` | Attendance the admin starts: a Start tracking time per session, and "count as on time" per student (6 Dec 2026). |  | |
| 103 | `2026_12_06_lab_runs.sql` | Lab practicals: keeps each student's practical run (their trials and summary) and gives the class totals, never singl... |  | |
| 104 | `2026_12_06_opd_teams.sql` | OPD by teams: morning and evening times per cohort, teams of 5 to 7 students | Very likely live: the OPD rounds file needs it first. | |
| 105 | `2026_12_07_testing_lab_flag.sql` | Testing Lab switch: gives the Testing Lab its own row in Admin -> What's live. |  | |
| 106 | `2026_12_13_clinic_skip_dates.sql` | Removed clinic sessions never come back, and attendance marks can never be deleted with a session. Safe to run twice. |  | |
| 107 | `2026_12_13_doubt_reports.sql` | Lets students report a doubt, an answer on a doubt, or the person who wrote it, using the same reports list as the cl... |  | |
| 108 | `2026_12_13_lecture_tasks.sql` | Lecture tasks: link hand-ins, quizzes, task settings, do it again and rejected, marks, and task and handout visibilit... | Live (pasted, checked 15 Dec). | |
| 109 | `2026_12_13_mobile_number_international.sql` | Let students outside India save their WhatsApp number. |  | |
| 110 | `2026_12_13_roll_number_on_delete.sql` | SEC-1: let a deleted account's roll number be cleared. |  | |
| 111 | `2026_12_14_attendance_end_session.sql` | End session: when the admin pressed End session on a tracked session, and who (14 Dec 2026). |  | |
| 112 | `2026_12_14_opd_invites.sql` | OPD preference invite list and save once. Safe to run twice. Only adds. | Live (pasted, checked 15 Dec). | |
| 113 | `2026_12_14_opd_rounds.sql` | OPD preference rounds: students say morning or evening, days and dates away; the admin makes, previews and publishes ... | Very likely live: the live OPD invites file needs it first. | |
| 114 | `2026_12_15_fk_set_null.sql` | Removing an admin no longer fails because they once approved practice content. | New. Any time. 15 Dec check: cards, sim_cases and sct_items change; scoring_corrections and pair_sessions are left as they are (their columns must always have a value). | |
| 115 | `2026_12_15_keep_student_work.sql` | Keep student work: a task that has hand-ins can no longer be deleted by accident. | New. Paste only after the round 15 website update is live. 15 Dec check: the link still says "delete with it"; 0 hand-ins live. | |
| 116 | `2026_12_15_repo_backfill.sql` | Repo backfill: writes down rules that should already be on the live database, so a database | New. Any time. 15 Dec check: the one hand-in rule and both row security switches are already live, so this changes nothing. | |

## Files in `src/migrations_pending/` (older practice features)

These are applied with `npx tsx scripts/apply-pending.ts <name>` or pasted.
On 14 Nov every table they make existed live.

| File | What it does | What we know | Live? (owner marks) |
| --- | --- | --- | --- |
| `ai_response_cache.sql` |: AI response cache (cuts API calls per §37 model) | Its tables existed live on 14 Nov. | |
| `course_weeks.sql` | Add week support to courses, lessons, materials | Its tables existed live on 14 Nov. | |
| `enquiries.sql` | Enquiries: the public site's lead form (VIBHA landing CTA). | Its tables existed live on 14 Nov. | |
| `formulation_attempts_slug.sql` | Formulation attempts: slug on formulation_cases + richer attempts columns | Its tables existed live on 14 Nov. | |
| `harden_security_definer_functions.sql` | Harden SECURITY DEFINER functions (security audit 2026-08-14) | Its tables existed live on 14 Nov. | |
| `knowledge_concepts.sql` |: concept layer for the knowledge system | Its tables existed live on 14 Nov. | |
| `knowledge_layer.sql` |: persistent psychology knowledge system (book corpus) | Its tables existed live on 14 Nov. | |
| `mse_attempts_slug.sql` | MSE attempts: slug on mse_stimuli + richer mse_attempts columns | Its tables existed live on 14 Nov. | |
| `mse_stimuli_expert_coding.sql` | MSE stimuli: expert_coding jsonb so levels 2/4 can read their ground truth | Its tables existed live on 14 Nov. | |
| `osce_stations_slug.sql` | OSCE stations: slug column so the static SEED_OSCE_STATIONS content can | Its tables existed live on 14 Nov. | |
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
| `rls_migrations_applied.sql` | Security-audit finding (2026-08-14, auditing-app-security skill): | Its tables existed live on 14 Nov. | |
| `sct_items_slug.sql` | SCT items: slug so the seed items (sct-1..sct-7) can resolve a real FK | Its tables existed live on 14 Nov. | |
| `sim_debrief_idempotency.sql` | Make sim scoring idempotent under concurrency (2026-08-14) | Its tables existed live on 14 Nov. | |

## Undo files (`supabase/migrations_undo/`, not for pasting)

| File | Takes back |
| --- | --- |
| `2026_12_05_rls_initplan_UNDO.sql` | `2026_12_05_rls_initplan.sql`: puts every read rule back as it was on 5 Dec. |
| `2026_12_15_keep_student_work_UNDO.sql` | `2026_12_15_keep_student_work.sql`: deleting a task deletes its hand-ins again. |
