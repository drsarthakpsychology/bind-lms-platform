# Clinic API (schedule, QR attendance, leave, OPD cases)

Part of the app API v1 (see `API_CONTRACT.md` for headers, the answer shape and error codes). Types: the `Clinic*` block at the end of `src/lib/app-api/contract.ts` (copied to `apps/mobile/src/api/contract.ts`). Website code imports the same types from `src/lib/clinic/types.ts` and calls the server actions in `src/lib/clinic/actions.ts`, which answer the same shapes.

Database: `supabase/migrations_pending/2026_11_16_clinic.sql` (the owner pastes it). Before it runs, every clinic route answers 503 `unavailable` ("This isn't set up yet.").

Dates are `YYYY-MM-DD`, times `HH:MM`, clinic local time (India, UTC+05:30). Instants are ISO strings.

Status: **built** = route file exists with tests.

## Rules everyone can rely on

- A student acts only for themselves; the user id always comes from the token.
- `auth: "admin"` routes: Super Admin and View Admin can read. Every write is Super Admin only (View Admin gets 403 `forbidden`). `canWrite` in the overview says which.
- Cohort: student routes use the student's cohort (the one with a clinic set up, newest first). `?cohort=<id>` picks another of their own cohorts. Admin routes take `?cohort=` (GET) or `cohortId` (body); without it the first cohort is used.
- Session open window: from 30 minutes before start to 60 minutes after end. Scans and Show code work only then.
- QR text: `vibha-att:1:<sessionId>:<window>:<token>`. A new token every 30 seconds; the server accepts the current and the previous window. The 6-character code (letters and digits, no 0/O/1/I) changes with it.
- One scan per direction per session. Scanning without `direction` scans in first, then out.
- Late: scanned in after start + `lateMinutes` (OPD settings, default 10).
- Leave: one session = one leave. Early leave is free. Asking with no leaves left still works; the request carries `overLimit: true` and the admin decides. Approved leave marks the sessions "on leave".
- A missed assigned OPD day (day over, no scan, no approved leave, or the student logged "I was absent") becomes an approved `missed` leave (over the limit when none are left) and its cases go back to pending.
- Notices (bell and phone push, through the existing notify system): leave approved or rejected; a session added, moved or cancelled (when `notify` is not false); OPD days published; case log reminders.

## Student routes

| Method | Path | Body / query | Answer | Status |
|---|---|---|---|---|
| GET | `/clinic/today` | `?cohort=` | `ClinicToday` | built |
| GET | `/clinic/week` | `?start=YYYY-MM-DD&cohort=` (start defaults to this Monday) | `ClinicWeek` | built |
| POST | `/clinic/scan/identify` | `ClinicScanIdentifyBody` (`token` or `code`) | `ClinicScanIdentify` (session, my state, which of IN and OUT is allowed, a 2 minute `ticket`). Saves nothing | built |
| POST | `/clinic/scan/confirm` | `ClinicScanConfirmBody` (`ticket`, `direction`, `attemptId`) | `ClinicScanConfirm` | built |
| POST | `/clinic/scan` | `ClinicScanBody` (`token` or `code`, optional `direction`). One step, for app versions before the two step screens | `ClinicScanResult` | built |
| GET | `/clinic/attendance` | `?cohort=` | `ClinicMyAttendance` | built |
| GET | `/clinic/leave` | `?cohort=` | `ClinicMyLeave` | built |
| POST | `/clinic/leave` | `ClinicLeaveBody` | `ClinicLeaveRequest` | built |
| POST | `/clinic/leave/early` | `ClinicEarlyLeaveBody` | `ClinicLeaveRequest` | built |
| DELETE | `/clinic/leave/:id` | | `{ cancelled: true }` (pending only) | built |
| GET | `/clinic/opd` | `?cohort=` | `ClinicMyOpd` | built |
| PUT | `/clinic/opd/batch` | `ClinicBatchBody` (first choice only; after that 409 `conflict`) | `ClinicMyOpd` | built |
| POST | `/clinic/opd/logs` | `ClinicCaseLogBody` (assigned day, today or past; can be corrected) | `ClinicVisit` | built |

Marking in two steps (current app and website): identify checks the code while it is live and answers a ticket for this student and this session, good for 2 minutes, so the QR can rotate while the student reads the screen. Confirm always carries `direction` (never guessed) and an `attemptId` made once per Confirm press and sent again on a retry: the same press saves once. OUT needs an IN. A mark that is already there is answered with `already: true` and its first time, never moved. Refusals carry `error.details.reason`: `not_a_code`, `code_expired`, `wrong_cohort` (403), `not_open_yet` (409), `closed` (409), `cancelled` (409), `ticket_expired`, `out_before_in`.

One step scan errors: 400 `bad_request` (code or token wrong, too old, already scanned that way, out before in), 403 `forbidden` (not in this session's cohort), 409 `conflict` (session not open), 429 `rate_limited`.

## Admin routes

| Method | Path | Body / query | Answer | Status |
|---|---|---|---|---|
| GET | `/clinic/admin/overview` | `?cohort=&date=` (date: any day, default today) | `ClinicAdminOverview` (with `date`, `sessionDays`, each session's `removable`) | built |
| GET | `/clinic/admin/timetable` | `?cohort=` | `{ slots: ClinicSlot[] }` | built |
| POST | `/clinic/admin/timetable` | `ClinicSlotBody` | `ClinicSlot` | built |
| PUT | `/clinic/admin/timetable/:id` | `ClinicSlotBody` | `ClinicSlot` | built |
| DELETE | `/clinic/admin/timetable/:id` | | `{ deleted: true }` (sessions already made stay) | built |
| POST | `/clinic/admin/timetable/:id/stop` | `ClinicStopRepeatBody` (`dryRun` only counts) | `ClinicStopRepeatResult` (ends the slot; removes its future sessions nobody has a mark or leave request on) | built |
| POST | `/clinic/admin/timetable/apply` | `ClinicApplyBody` (at most 120 days) | `ClinicApplyResult` | built |
| GET | `/clinic/admin/sessions` | `?cohort=&from=&to=` (defaults: this week) | `{ sessions: ClinicSession[]; notes: { date: string; note: string }[] }` | built |
| POST | `/clinic/admin/sessions` | `ClinicSessionBody` (ONE day; `repeatUntil` makes a weekly slot and its sessions; `checkOverlap` answers 409 reason `overlap`) | `ClinicSession` | built |
| DELETE | `/clinic/admin/sessions/:id` | | `ClinicRemoveSessionResult` (409 reason `has_marks` when anyone has a mark or leave request: cancel instead) | built |
| PATCH | `/clinic/admin/sessions/:id` | `ClinicSessionPatch` (move, edit, cancel, restore, note) | `ClinicSession` | built |
| PUT | `/clinic/admin/notes` | `ClinicDayNoteBody` (empty note removes it) | `{ date: string; note: string \| null }` | built |
| GET | `/clinic/admin/sessions/:id/code` | (call again when `refreshInMs` runs out) | `ClinicShowCode` | built |
| GET | `/clinic/admin/sessions/:id/attendance` | | `ClinicLiveAttendance` | built |
| POST | `/clinic/admin/sessions/:id/attendance` | `ClinicManualMarkBody` | `ClinicLiveAttendance` | built |
| POST | `/clinic/admin/sessions/:id/tracking` | `ClinicTrackingBody` (`start`, `stop` check-in, `resume`); 409 `reason: "not_ready"` before the database step | `ClinicLiveAttendance` | built |
| POST | `/clinic/admin/sessions/:id/attendance/bulk` | `ClinicBulkMarkBody` (many students: in, out, clear, on_time, late_rule; `at`, `onTime`) | `ClinicBulkMarkResult` | built |
| POST | `/clinic/admin/sessions/:id/attendance/on-time` | `ClinicOnTimeAllBody` (`checked_in` or `expected`) | `ClinicBulkMarkResult` | built |
| POST | `/clinic/admin/sessions/:id/attendance/check-out-all` | `ClinicCheckOutAllBody` (`at` default: planned end, or now while running); works before the database step | `ClinicBulkMarkResult` | built |
| POST | `/clinic/admin/sessions/:id/attendance/full` | `ClinicOnTimeAllBody`; in at the planned start and out at the planned end where missing, on time; approved leave and early leave untouched; `onTimeSaved: false` before the database step | `ClinicBulkMarkResult` | built |
| GET | `/clinic/admin/sessions/:id/attendance/csv` | | `ClinicAttendanceCsv` | built |
| GET | `/clinic/admin/attendance/sessions` | `?cohort=&from=&to=&q=&kind=` (default: last 30 days and next 7) | `ClinicSessionAttendanceList` | built |
| GET | `/clinic/admin/leave` | `?cohort=&status=pending\|approved\|rejected\|all` | `ClinicLeaveQueue` | built |
| POST | `/clinic/admin/leave/:id` | `ClinicLeaveDecisionBody` | `ClinicLeaveRequest` | built |
| POST | `/clinic/admin/leave/bulk` | `ClinicLeaveBulkBody` (approve, reject, or undo a decision of the last 15 minutes) | `ClinicLeaveBulkResult` | built |
| GET | `/clinic/admin/allowances` | `?cohort=` | `ClinicAllowances` | built |
| PUT | `/clinic/admin/allowances` | `ClinicAllowanceBody` (`set` or `add`; no `userIds` = whole cohort) | `ClinicAllowanceResult` | built |
| GET | `/clinic/admin/opd/settings` | `?cohort=` | `ClinicOpdSettings` | built |
| PUT | `/clinic/admin/opd/settings` | `ClinicOpdSettings` | `ClinicOpdSettings` | built |
| GET | `/clinic/admin/opd/quotas` | `?cohort=` | `ClinicQuotas` | built |
| PUT | `/clinic/admin/opd/quotas` | `ClinicQuotaBody` | `{ changed: number }` | built |
| POST | `/clinic/admin/opd/extras` | `ClinicExtraBody` | `ClinicQuotaRow` | built |
| PUT | `/clinic/admin/opd/batch` | `ClinicAdminBatchBody` | `{ batch: ClinicBatch }` | built |
| POST | `/clinic/admin/opd/generate` | `ClinicGenerateBody` | `ClinicPlan` (the draft) | built |
| GET | `/clinic/admin/opd/plan` | `?cohort=&state=draft\|published` | `ClinicPlan` | built |
| POST | `/clinic/admin/opd/move` | `ClinicMoveBody` (409 `conflict` when the day is full and `force` is not set) | `ClinicPlan` | built |
| POST | `/clinic/admin/opd/publish` | `ClinicPublishBody` | `ClinicPublishResult` | built |
| DELETE | `/clinic/admin/opd/plan` | `?cohort=` (throws the draft away) | `{ deleted: number }` | built |
| POST | `/clinic/admin/opd/remind` | `{ cohortId }` | `ClinicRemindResult` | built |
| GET | `/clinic/admin/trackers` | `?cohort=` | `ClinicTrackers` | built |
| GET | `/clinic/admin/students/:id` | `?cohort=` | `ClinicStudentDetail` | built |

## Attendance tracking (src/lib/clinic/tracking.ts)

After `supabase/migrations_pending/2026_12_06_attendance_tracking.sql`: a session takes no scans until
the admin presses Start tracking (students are told "Attendance has not started yet. Wait for your
teacher to start it."). Late = IN more than the cohort's `lateMinutes` after the Start press (the
planned start when nobody pressed it). Stop ends IN; OUT stays open until 60 minutes after the end.
An admin's "count as on time" on a row always wins. Before the SQL: the old 30/60 minute window and
lateness from the planned start; `tracking.ready` is false and the Start and on-time actions answer
409 `not_ready`. Every view (scan answer, live list, student's attendance, trackers, CSV) uses the one
rule in `tracking.ts`.

## The OPD generator (src/lib/clinic/opd.ts, `generatePlan`)

- Visits needed per student = ceil(pending cases / cases per visit). Pending = base + extras minus cases logged (an attended day with no log yet counts as cases per visit until logged; a missed day counts nothing).
- Candidate days: date range from the settings, from today on, weekday x batch with seats > 0, minus holidays, minus days whose OPD session for that batch is cancelled, minus the student's approved leave days, never two visits on one day, never before the student joined.
- Published visits from today on are kept (that is "Generate again": only the gaps are filled). A kept visit is dropped only if its day is now a holiday, cancelled or on approved leave, or the student needs fewer visits (the latest ones go first, never inside `freezeDays`).
- New visits are spread evenly over each student's remaining days and over the days' free seats. When seats run out the students left short are listed in `short`.
- The draft replaces any earlier draft. Publish swaps the published days from today on for the draft; past days never change.

## OPD teams (src/lib/clinic/teams.ts, team-plan.ts, day-requests.ts)

SQL: `supabase/migrations_pending/2026_12_06_opd_teams.sql`. Before it runs, every read answers `ready: false` (students see nothing new) and every write answers 503 `unavailable`. Types: the `Clinic*Team*`, `ClinicDayRequest*`, `ClinicTeamSchedule` and `ClinicScheduleSync` blocks at the end of the contract. All new; older apps never call these.

| Method | Path | Body / query | Answer | Who |
| --- | --- | --- | --- | --- |
| GET | `/clinic/opd/team` | `?cohort=` | `ClinicMyTeam` (my time of day with times, my team only, my request) | student |
| POST | `/clinic/opd/day-request` | `ClinicDayRequestBody` (409 when one is waiting or approved) | `ClinicMyTeam` | student |
| DELETE | `/clinic/opd/day-request/:id` | (own waiting or approved request) | `ClinicMyTeam` | student |
| GET | `/clinic/admin/opd/teams` | `?cohort=` | `ClinicTeamsView` | any admin |
| POST | `/clinic/admin/opd/teams` | `ClinicBuildTeamsBody` (409 with "Pick N more" when a team would be over 7) | `ClinicTeamsResult` | Super Admin |
| PATCH | `/clinic/admin/opd/teams` | `ClinicTeamEditBody` (move, lead, rename) | `ClinicTeamsResult` | Super Admin |
| PUT | `/clinic/admin/opd/times` | `ClinicTimesBody` | `ClinicBatchTimes` | Super Admin |
| GET | `/clinic/admin/opd/day-requests` | `?cohort=&status=pending\|approved\|rejected\|withdrawn\|all` | `ClinicDayRequestQueue` | any admin |
| POST | `/clinic/admin/opd/day-requests/:id` | `ClinicDayDecisionBody` | `ClinicDayRequest` | Super Admin |
| GET | `/clinic/admin/opd/schedule` | `?cohort=` | `ClinicTeamSchedule` | any admin |
| POST | `/clinic/admin/opd/schedule` | `{ cohortId, notify? }` ("Update schedule") | `{ sync, schedule }` | Super Admin |

Rules:
- Teams are per time of day. One team per lead; the rest are dealt evenly (sizes differ by at most one), aiming for 6, never over 7. Too few leads: refused with how many more are needed. Making teams only uses students not in a team, so existing members never move. Students added later go into a new team with the next name and no lead (flagged), when the owner makes it or taps Update schedule.
- Names: brain parts in a fixed order (`TEAM_NAMES`, 36 of them), never reused in a cohort; after the list, "Team Cortex 2".
- Rotation: per time of day, the open OPD days (settings dates, seats, holidays, cancelled OPD sessions) go to the teams in turn, carrying on from the last team that came. A student on approved leave that day, or before they joined, is left out.
- Fixed weekday: an approved request places the student on that weekday instead of their team's days, as many times as the team comes (the nearest free day of that weekday to each team turn). Fewer such weekdays than turns is reported in `short`. Seats are not a hard limit: days with more people than seats are reported in `overflow`.
- Automatic, never a surprise: making teams, moving a student and deciding or withdrawing a request update the published OPD days at once, but only from the end of the freeze window (`freeze_days`) on. Inside the freeze window nothing that is published changes; making teams and "Update schedule" also fill days in it that nobody has yet. Logged days never change. Students whose days change get a notice ("Your OPD days changed", with their next days). Settings changes (seats, holidays, dates) show as "would change" on the schedule until the owner taps Update schedule.
- While a cohort has teams, the case based "Generate" is refused (409), so the two planners never undo each other.

## OPD preference rounds (src/lib/clinic/rounds.ts, change-requests.ts, round-plan.ts)

Round 13. Students say morning or evening (or either), the days that suit them and the dates they cannot come; the admin picks leads, makes a schedule (a draft kept on the round), edits the preview and publishes. Only Publish writes live teams and OPD days. Database step: `supabase/migrations_pending/2026_12_14_opd_rounds.sql`. Before it runs every read answers `ready: false` and every write 503 `unavailable` ("OPD preferences are not switched on yet. They start once the OPD preferences database update is run."). Types: the "OPD preference rounds" block at the end of `src/lib/app-api/contract.ts`.

Student routes (bearer):
- `GET /clinic/opd/round?cohort=`: `ClinicMyRound`. `round: null` means no round: show what shows today. `round.status`: `open` (form), `closed` (summary, read only), `published` (`schedule`, `change`).
- `PUT /clinic/opd/round/pref` `{ roundId, timePref, weekdays, unavailable }`: `ClinicMyRound`. 400 "Tick at least two days." (two when OPD runs on three or more weekdays, else one), 400 for a date that is not in `round.openDates`, 400 "That is the most dates you can mark. Ask the admin if you need more.", 409 "Preferences are closed now. Your last saved answer is kept." The first save time never moves.
- `POST /clinic/opd/change-request` `{ kind: "date" | "batch" | "other", fromDate?, toBatch?, reason }`: `ClinicMyRound`. Only after publish; one waiting request at a time. `toBatch` defaults to the other time of day.
- `DELETE /clinic/opd/change-request/:id`: withdraw a waiting change request. `ClinicMyRound`.
- `PUT /clinic/opd/team/chat-link` `{ link | null }`: the team's lead only (403 otherwise); `https://` only, 300 characters. `ClinicMyRound`.

Admin routes (GET any admin; writes Super Admin, test mode sandboxed; a view-only admin gets 403):
- `GET /clinic/admin/opd/round?cohort=`: `ClinicRoundAdmin` (`canWrite`, answers, counts, people, lead estimate, Make schedule defaults, history).
- `POST /clinic/admin/opd/round` `ClinicRoundOpenBody`: open preferences (every student told once). Closing time: `closesAt`, or `closesOn` + `closesTime` in India time, default 5 days from now at 9 pm. `copyFromRoundId` copies those answers and starts closed (nobody told). 409 while another round is going.
- `PATCH /clinic/admin/opd/round/:id` `ClinicRoundPatchBody`: `close`, `reopen` / `extend` (new closing time), `cancel` (not once published), `leads`, `pref` (fill for a student; the away limit does not apply).
- `POST /clinic/admin/opd/round/:id/remind`: students with no answer. `{ notified }`. Rate limited like the case log reminder.
- `POST /clinic/admin/opd/round/:id/make` `ClinicRoundMakeBody`: refused while answers are open. `reroll` shuffles again (new seed); `keepHandMoves` keeps students moved by hand. `keepTeams` defaults to false for a cohort's first schedule and true after one was published. Answers `ClinicRoundPreview`. A 409 names the time of day that needs more leads.
- `GET|PATCH /clinic/admin/opd/round/:id/preview`: `ClinicRoundPreview`. PATCH `move | lead | swapLead | visit | discard`; an edit that cannot be done is 409 with a plain line. `problems[].hard` blocks Publish; others are warnings. `stale` lists what changed since the preview was made. `handLeads` counts lead changes by hand, which a new shuffle does not keep.
- `POST /clinic/admin/opd/round/:id/publish` `{ notify? }`: `ClinicRoundPublishResult`. Claims the round, checks it again, saves the teams as they were (`before`), reuses team rows (same name, kept team, same lead, then any), archives the rest (never deletes), writes members, time of day, days (from tomorrow inside the round's dates; logged days never change), missing case quotas (7), the OPD settings dates and seats, then one notice per student. Pressing again after a failure finishes the job; after success it answers `already: true` and tells nobody.
- `PATCH /clinic/admin/opd/round/:id/live` `ClinicRoundLiveEdit`: `move`, `lead`, `visit`, `add` (to the smallest team of their time of day unless `toTeamId`), `remove`, `chatLink`. Only students whose team or days change are told.
- `GET /clinic/admin/opd/day-requests?kinds=all`: adds change requests (`kind`, `fromDate`, `toBatch`, and `replacements` for a waiting date request). Without `kinds` only fixed weekday requests, as before.
- `POST /clinic/admin/opd/day-requests/:id` with `apply: { toDate?: string | null, toTeamId? }` decides a change request: a date request moves that visit to `toDate` (or drops it with `null`); a time of day request moves the student to `toTeamId` or the smallest team of that time of day.

Round mode (the cohort's newest round that is not cancelled is published): the old rotation is off. `syncSchedule` does nothing; making teams, moving, taking out or deleting through OPD teams, Update schedule, asking for or approving a fixed weekday, and the admin's change of morning or evening answer 409 "This cohort's OPD schedule is made from preferences. Open OPD schedule to change it." Rename and lead still work. `GET /clinic/opd/team` answers `batch: null` and `canRequest: false` unless `?mode=round` (older apps then hide "Same day every week"); it adds `mode` and `chatLink`. Archived teams never show.

Optional fields on older answers: `GET /clinic/today` `prefDue`, `nextOpd`; `GET /clinic/opd` `round`, and `teamName` / `guest` on each visit; `GET /clinic/admin/opd/teams` and `/schedule` `mode`. Older apps: `PUT /clinic/opd/batch` (pick once) also saves an answer while a round is open.

Reminders: the `clinic-reminders` cron sends one "Last day for your OPD preference" notice per round in the last 24 hours, to students with no answer (send-once key `opd-round:<roundId>:last-day`).

### Invite list and save once (round 13b)

Database step: `supabase/migrations_pending/2026_12_14_opd_invites.sql` (table `clinic_opd_round_invites`; `locked`, `unlocked_by`, `unlocked_at` on `clinic_opd_round_prefs`). Every field below is optional; older apps ignore them.

- Invite list per round, with a mode stored on the round (`invite_mode`). "everyone" (the default, and before the step) = every student of the cohort, as before. "list" (invite only, set by opening with emails, copying a list, or any invite action) = only invited students; an EMPTY list then means nobody, so removing the last student or clearing the list never opens the form to everyone. Only `inviteAll` switches back to "everyone" (the list rows are kept but unused; `count` is 0 in this mode; students who were not on it are told while answers are open). In invite only mode, only invited students see the form, `prefDue` on `/clinic/today`, `round` on `/clinic/opd`, the "preferences open" notice, the Remind and last-day reminders, count in `answered`/`counts`, can be a lead, can be filled for, and are placed by Make. `ClinicMyRound.invited: false` then `round` and `pref` are null; `schedule`/`change` still come from the newest published round. Not invited: `PUT /clinic/opd/round/pref` answers 403 "This OPD round is not open for you."
- `PATCH /clinic/admin/opd/round/:id`: `invite { emails }` (each string may hold many emails, split by lines, commas, spaces or semicolons; case ignored; duplicates dropped; only students of the round's cohort match; answers `inviteResult { added, already, notFound, notInCohort }`; newly added students are told when the list was already on and answers are open), `uninvite { userIds }` (the answer is kept; they leave the list and the leads), `clearInvites` (stays invite only), `inviteAll`, `unlock { userId }`. All five answer 503 before the step, and the list cannot change once published.
- `POST /clinic/admin/opd/round` takes `emails`. With none, the mode and list of the cohort's newest earlier round that is not cancelled are copied (invite only stays invite only, even with an empty list); `inviteCopied` says how many. Only invited students are told. `ClinicRoundAdmin.invite { on, count, mode }` (absent before the step; `on` is `mode === "list"`; while no round is going it describes what the next open would copy); with `on: false` while a round is open the admin screen warns that everyone in the cohort can see the form. People rows add `invited`, `locked`, `email`.
- Save once: a student's answer saves one time. Again: 409 "Your preference is saved. Only the admin can change it now." `ClinicMyRound.locked`; `canEdit` is false when locked. The admin's `pref` still works. `unlock` lets the student save once more, then it locks again. Answers saved before the step count as locked.
- Invite only is decided before the round is made: opening with emails, or copying a list-mode round, inserts the round already in "list" mode, so a failure while adding the list leaves an invite only round (nobody else sees the form or is told). `invite.kept` (everyone mode, the round being worked on): list rows kept from before `inviteAll`; adding students switches back to invite only with them too. In invite only mode a lead must be on the list: leads not on it are dropped when the list changes, and Make refuses "{name} is a lead but not on the invite list. Pick another lead." The open and patch routes take bodies up to 128 KB (about a thousand pasted emails or more). An answer made by an older app's morning or evening pick is saved unlocked (no days ticked), so the form can still be saved once.

## Adaptive OPD (Phase 3: per student planning, case records, case papers)

Status: **contract and database only** (WP1). Routes and screens come in later steps; until they exist, nothing below is served. Types: the "Clinic: adaptive OPD" block at the end of `src/lib/app-api/contract.ts` (copied word for word to `apps/mobile/src/api/contract.ts`). Row mapping for the planner: `src/lib/clinic/opd-store.ts`. Planner: `src/lib/clinic/engine/`.

Database steps (the owner pastes, in this order): `supabase/migrations_pending/2026_12_20_opd_adaptive.sql`, then `2026_12_20_opd_permissions.sql`. Read-only check before and after: `2026_12_20_opd_adaptive_PRECHECK.sql`. Undo: `supabase/migrations_undo/2026_12_20_opd_*_UNDO.sql`. Before the step, every new read answers `ready: false` or leaves the new fields out, and every new write answers 503 `unavailable` ("Automatic OPD planning is not switched on yet. It starts once the OPD planning database update is run."). After it, automatic planning is `off` for every cohort and reminder emails are off: nothing changes until the admin switches them on.

What the database keeps:
- `clinic_opd_settings` (one row per cohort) holds the planner rules: `engine_mode` (`off` | `review` | `auto`), `hold_days`, `notice_days`, `change_budget`, `min_gain_days`, `max_per_week`, `bump`, `expected_cases_per_visit` (what one visit is expected to bring; students state the real count), `engine_seed`, `plan_version`, weekly run day and time (India), `auto_topups`, "needs re-planning" (`dirty_at`, `dirty_reasons`), the last run and its input hash, and the paper rules (`doc_grace_days`, `offline_doc_days`, `paper_max_mb`, `doc_kinds`).
- `clinic_opd_assignments` gains `origin` (`legacy` | `round` | `engine` | `admin`), `pinned`, `run_id`. The planner never moves a pinned or `admin` day.
- `clinic_opd_start_rules` (start date per internship length), `clinic_opd_students` (status, length, time of day, start and end overrides, details locked after the first save; the student can read their own row), `clinic_opd_student_staff` (staff only: priority, admin note, cases per visit set by an admin), `clinic_opd_away` (dates away: `away` by the student, `blocked` by an admin).
- `clinic_opd_runs` (one per planner run; only one `running` per cohort), `clinic_opd_events` (every automatic and manual change; the planner's weekly change limit and "not given back within 48 hours" are read from here).
- `clinic_case_records`: one row per case, the only count of cases done. A case log of N cases makes N records (slots 1..N, never twice); records made from logs sent before this update have no paper due date and are never overdue; offline cases are records with `source = 'offline'`. Void records do not count.
- `clinic_case_papers`: one row per uploaded PDF version. The file is on Cloudflare R2 under the private prefix `opd-papers/<cohort>/<user>/<case>/<paper>.pdf`; nothing is public, every read goes through the server with a short-lived address and a history row.

### Case papers on the website need one storage setting (owner, once)

The phone app sends a paper straight to storage and needs nothing more. The website sends it straight from the browser to Cloudflare R2, and a browser only does that when the bucket allows it (a "CORS" rule). Without the rule, uploads from the website fail with a network error. The bucket stays private: this rule only lets the website send files with a link the server signed. Never switch on public access for this bucket.

1. Sign in at dash.cloudflare.com.
2. In the left menu, click **R2 Object Storage**.
3. Click the bucket the website already uses for lectures (its name is the `R2_BUCKET_NAME` setting in Vercel).
4. Open the **Settings** tab and scroll to **CORS Policy**.
5. If there is no policy yet, click **Add CORS policy**. If there is one already (lecture uploads may have one), click **Edit** and add the parts below to it instead of deleting anything.
6. Paste this, then click **Save**:

```json
[
  {
    "AllowedOrigins": ["https://vibhapsychology.com", "https://www.vibhapsychology.com"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"],
    "MaxAgeSeconds": 3600
  }
]
```

7. Do not change **Public access** (it must stay off) and do not add a custom domain for this bucket.

Opening and downloading papers needs no rule: the website opens the short signed link directly.
- `clinic_opd_email_settings` and `clinic_opd_email_sends` (one row per student per period, so a re-run sends nothing).
- `staff_permissions` and `has_staff_permission(user, permission, cohort)`: `opd.papers.review`, `opd.schedule`, `opd.cases`, `opd.settings`, `cohorts.manage`. The Super Admin always may; a View Admin only with the permission. Every View Admin starts with `opd.papers.review`.
- Row security: students read only their own profile, dates away, case records and papers; admins read those; nobody signed in writes them directly. Runs, history, email and permission tables are server only.

The one write path: `clinic_opd_apply(p_cohort, p_version, p_origin, ...)` (server only). One transaction under a per-cohort lock. It refuses, writing nothing: `stale` (the version moved on), `refused` (a past, logged, attended or counted day; for the planner also a pinned or admin day; a Sunday, a holiday, not a member, or for the planner a past date), `conflict` (the student already has a day that date), `over_seats` (unless `p_allow_over` after the admin confirmed), `completed`, `no_settings`, `engine_off` (planner only). On success it writes the days, pins and history, raises `plan_version` by one, clears "needs re-planning" only if nothing marked it during the run, and marks the run applied. Answer: `{ ok, status, version, deleted, inserted, rows: [{ id, user_id, date, batch }] }`. Admin edits use it too, with `p_mark_dirty` set.

Student routes (planned):

| Method | Path | Body / query | Answer |
| --- | --- | --- | --- |
| GET | `/clinic/opd` | `?cohort=` | `ClinicMyOpd & ClinicMyOpdPlanFields` (`plan` added when it can be read, left out otherwise; `quota.done` now also counts offline cases) |
| GET | `/clinic/today` | `?cohort=` | adds `ClinicTodayOpdPlanFields.opdPlan` (left out when there is no plan) |
| PUT | `/clinic/opd/availability` | `ClinicOpdAvailabilityBody` | `ClinicMyOpd & ClinicMyOpdPlanFields` |
| POST | `/clinic/opd/logs` | `ClinicCaseLogBody` (the stated count) | `ClinicVisit & ClinicVisitPlanFields` |
| GET | `/clinic/opd/cases` | `?cohort=` | `ClinicMyOpdCases` |
| POST | `/clinic/opd/cases/:id/papers/upload` | `ClinicOpdPaperUploadBody` | `ClinicOpdPaperUpload` |
| POST | `/clinic/opd/papers/:id/done` | | `ClinicOpdPaperDone` |
| GET | `/clinic/opd/papers/:id/file` | | `ClinicOpdFileLink` |
| DELETE | `/clinic/opd/papers/:id` | (only while submitted) | `ClinicOpdCase` |
| POST | `/clinic/opd/away-ranges` | `ClinicOpdAwayRangeBody` (a first and last day, both included, from `availability.editableFrom` on) | `ClinicOpdAwayRangeResult`: up to `availability.maxRangeDays` (31) calendar days is `approved` and used by the planner at once; longer is `pending` until an admin approves. Before 2026_12_20_opd_followups.sql: up to 31 days is saved as single dates away and `range` is null; longer answers 503. |
| DELETE | `/clinic/opd/away-ranges/:id` | (a pending stretch, or an approved one that starts on or after `editableFrom`; otherwise 409 "Ask the admin") | `ClinicOpdAwayRangeResult` (`range` null) |

The 31 day limit is per block: a new stretch is joined with the student's own approved and waiting stretches and single dates away that overlap or touch it (the next calendar day, or only a Sunday between). If the block is over 31 days the new stretch is `pending`. Single dates that would grow a block past 31 days are refused (400) with a plain line. `byAdmin` says who made a stretch; approving, declining, changing and Undo never change it.

My stretches come back in `plan.availability.ranges` (newest first) with `maxRangeDays`. Show each as one line ("Mon 4 Jan to Wed 10 Feb, 38 days"), with "Waiting for the admin's OK" for `pending` and "Not approved" for `declined`. `availability.away` stays the single dates only.

Admin routes (planned; reads any admin, writes the Super Admin or a View Admin with the matching permission; a completed cohort is view only):

| Method | Path | Body / query | Answer |
| --- | --- | --- | --- |
| GET | `/clinic/admin/opd/board` | `?cohort=&list=&q=&sort=` | `ClinicOpdBoard` (adds `awayRequests`: stretches waiting for approval, with the student's name; rows add `staffNote`, admins only) |
| PATCH | `/clinic/admin/opd/engine` | `ClinicOpdRulesBody` | `ClinicOpdRules` |
| PUT | `/clinic/admin/opd/start-rules` | `ClinicOpdStartRulesBody` | `ClinicOpdRules` |
| POST | `/clinic/admin/opd/engine/run` | `ClinicOpdRunBody` | `ClinicOpdRun` |
| POST | `/clinic/admin/opd/engine/runs/:id/apply` or `/discard` | `ClinicOpdRunBody` | `ClinicOpdRun` |
| PATCH | `/clinic/admin/opd/students/:userId` | `ClinicOpdStudentPatch` | `ClinicOpdBoardRow` |
| POST | `/clinic/admin/opd/days` | `ClinicOpdDayActionBody` (409 with `ClinicOpdApplyRefusal`). Action `restore` with `restore` (the `undo` a remove answered) puts a removed day back exactly: its pin and origin, the block it made taken away, the student's own away mark back. | `ClinicOpdDayActionResult` (a remove adds `undo`; no `undo` means no exact undo) |
| GET | `/clinic/admin/opd/why` | `?cohort=&user=&date=&batch=` | `ClinicOpdWhy` |
| GET | `/clinic/admin/opd/history` | `?cohort=&user=&entity=&cursor=` | `ClinicOpdHistory` |
| POST | `/clinic/admin/opd/cases` | `ClinicOpdOfflineCasesBody` | `ClinicOpdCase[]` |
| PATCH | `/clinic/admin/opd/cases/:id` | `ClinicOpdCaseCorrectBody` | `ClinicOpdCase` |
| PATCH | `/clinic/admin/opd/case-logs/:assignmentId` | `ClinicOpdCaseLogCorrectBody` | `ClinicVisit` |
| GET | `/clinic/admin/opd/papers` | `?cohort=&student=&from=&to=&state=&kind=&cursor=` | `ClinicOpdAdminPapers` |
| POST | `/clinic/admin/opd/papers/:id/review` | `ClinicOpdPaperReviewBody` | `ClinicOpdAdminPaper` |
| GET | `/clinic/admin/opd/papers/:id/file` | `?download=1` | `ClinicOpdFileLink` |
| POST | `/clinic/admin/opd/papers/:id/relink` | `ClinicOpdPaperRelinkBody` | `ClinicOpdAdminPaper` |
| GET, PUT | `/clinic/admin/opd/email-reminders` | `?cohort=` / `ClinicOpdEmailRemindersBody` | `ClinicOpdEmailReminders` (adds `nextSendAt`: when the next email really goes; a period that fell due before emails were switched on is never sent) |
| POST | `/clinic/admin/opd/away-ranges` | `ClinicOpdAdminAwayRangeBody` (any length; `approved` unless `status` is given; made by the admin) | `ClinicOpdAdminAwayRangeResult` |
| PATCH | `/clinic/admin/opd/away-ranges/:id` | `ClinicOpdAdminAwayRangePatch` (new dates, or `status` approved / declined / pending; Undo of an approve is `status: "pending"`) | `ClinicOpdAdminAwayRangeResult` |
| DELETE | `/clinic/admin/opd/away-ranges/:id` | `?cohort=` | `ClinicOpdAdminAwayRangeResult`: the removed stretch with the status it had. Undo: `PATCH .../:id { cohortId, status }` with that status puts back the same stretch (same maker). |
| PATCH | `/admin/cohorts/:id` | `CohortCompleteBody` | the cohort |

Stretches of days away (`clinic_opd_away_ranges`, 2026_12_20_opd_followups.sql): the planner keeps a student off every Monday to Saturday date of an `approved` stretch, like a single date away; `pending` and `declined` are not used. Admin changes and removals are overrides and mark the cohort for re-planning. The student panel on the board lists a student's stretches to change or remove (admin detail: `ranges`).

When the planner runs: weekly at the cohort's day and time; "Plan again now"; and, with `auto_topups`, straight after a student finishes and on the first cron tick after a missed day. Approved leave, a cancelled session, fewer seats, a holiday, on hold or withdrawn, and every admin edit mark the cohort for re-planning. A run whose input hash equals the last applied one is `noop`. Every plan goes through `checkPlan` first: any broken rule means `refused`, nothing is written, and the admin is told with the broken rules (student, date, rule).

## Requests, OPD day cases, attendance needed (23 Dec 2026)

| Method | Path | Body | Answer |
|---|---|---|---|
| GET | `/clinic/admin/requests` | `?cohort=` | `ClinicRequests`: Leave, OPD leave, Online; each `waiting` (oldest first) and `decided` (newest first) |
| POST | `/clinic/admin/requests/decide` | `ClinicRequestDecideBody` (`approve`, `decline` with an optional `note`, `take_back`) | `ClinicRequestDecideResult` |
| GET | `/clinic/opd/visits` | | `ClinicMyVisitCases`: my OPD days up to today and what I sent |
| POST | `/clinic/opd/visits/:assignmentId/upload` | `ClinicVisitUploadBody` | a private place for the day's one PDF (PUT the file there) |
| POST | `/clinic/opd/visits/:assignmentId/send` | `ClinicVisitSendBody` (number of cases, the PDF, and `detailsRemoved: true`: the student ticked that the patient's name, phone and address are not in it; refused without it) | `ClinicVisitCase` |
| GET | `/clinic/admin/opd/visits` | `?cohort=` | `ClinicAdminVisitCases` |
| POST | `/clinic/admin/opd/visits/:paperId` | `ClinicVisitDecideBody` | `accept`: cases counted and present that day; `send_back` needs a `note`; `take_back` undoes both |
| DELETE | `/clinic/admin/opd/case-extras/:id` | | takes one gift of extra cases away; the base stays |
| PUT | `/clinic/admin/attendance-min` | `{ cohortId, min }` (0 to 100) | the attendance a certificate needs in that batch; read back in `ClinicTrackers.attendanceMin` |
| POST | `/admin/certificates/attendance` | `{ userIds }` | `CertAttendance`: each student's percent and what their batch needs (it only warns) |

- Accept never overwrites attendance an admin set by hand; a real check-in stays. What Accept or an approved OPD leave changed is kept on a `clinic_opd_events` row, so Take back restores it exactly, or refuses in plain words.
- After the OPD schedule is published, a new day away is an OPD leave: one leave, always decided by the admin.
- Bulk mark `present` works for classes too: planned times where missing, or `at` and `outAt`.
- `clinic_opd_settings.attendance_min` comes with `2026_12_23_attendance_min.sql`. Before it is run everything uses 75 and saving answers 503 with that reason.
