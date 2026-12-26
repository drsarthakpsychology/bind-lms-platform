# Feature map

Every feature of the app and website, read from the code on 26 December 2026, with its new home in the redesign. The tester compares each finished tab with this list: nothing may be missing. Rows marked QUESTION wait for Kavya's round four answers. Tap counts come from reading code, not from a phone.

## Student: daily

Nothing was run on a phone. Tap counts and offline notes come from reading code.
Paths: app screens are in apps/mobile/src, app routes in apps/mobile/app, website in src/app.
"API" means /api/app/v1. "none" means I found no page. "not sure" means code did not prove it.

### Where things stand now
- Student tabs: Today, Learn, Practise, Clinic, Me. Search and bell sit at the top (nav/top.tsx).
- Lectures only tabs: Home (/lo/home), Lectures, Doubts, Me (/lo/me).
- Placements marked QUESTION: the home map gives that feature no place. I add my suggestion.

### Feature table

#### Entry
| Feature | App screen now (route) | Website page | Server route it uses | Same thing also appears at | New home | Note |
|---|---|---|---|---|---|---|
| Welcome | /welcome | / | /public/home | Website landing | Before sign in (visitor) | Bundled words, so it opens offline |
| Request to join | /request | /waitlist | /public/request-invitation | /f/[slug] public forms | Before sign in (visitor) | Includes 16+ consent |
| Sign in | /sign-in | /login | /auth/sign-in | Ended account view | Before sign in | One phone limit notice |
| Forgot password | /forgot-password | none found (not sure) | none, WhatsApp message | Sign in notice | Before sign in | 3 manual steps |
| First setup, set password | /setup, /set-password | /setup, /set-password | /auth/setup/check, /complete | | Before sign in | 12 characters minimum |
| Missing details | DetailsStep (no route) | not sure | /me/details | Settings account info | Before Today, once | Shows only when asked |
| Profile photo | PhotoStep | Settings, Me | /me/photo, /me/photo/later | Me header, Settings, team | Before Today, then Me settings | Can block entry. Offers Mark attendance, help, sign out |
| PIN and fingerprint | SetPinScreen, LockScreen | none | on phone | Settings Change PIN | Before Today; Me settings | Every cold start and after 5 min away |
| Other device, update, paused | gate screens | /paused, /expired | config | | Gate screens, keep | |
| Lectures only gate | FirstRun (LecturesOnlyGate) | dashboard rules | me.access | | Lectures only shell | No welcome tour any more |
| Ask to allow notices | NoticeAsk | none | /devices/current | Settings, notice settings | After first useful action, keep | Asks again after 14 days, then never |

#### Today
| Feature | App screen now (route) | Website page | Server route it uses | Same thing also appears at | New home | Note |
|---|---|---|---|---|---|---|
| Today page | /home (screens/home) | /dashboard | /home, /clinic/today, /clinic/opd | /lo/home | Student: Today | |
| Next OPD / OPD day card | Today (tile or card) | /dashboard | /clinic/today, /clinic/opd | Clinic tab, My OPD days, Month | Today (changes into OPD day) | One card, three places. No "what to bring" |
| Scan tile | Today, only while class is open | /dashboard, /clinic row | /clinic/scan/identify | Clinic tab, Schedule, photo and details gates | Today (OPD day); Clinic | |
| OPD form due tile and pop up | PrefTile, PrefPopup | PrefPopup on /dashboard | /clinic/opd/round | Clinic tab, My OPD | Today | |
| Must fill OPD form | clinic/must-fill (modal) | not sure | /clinic/opd/prefs-check | My OPD answers | Today, blocking step | Only way out is sign out |
| Next class tile | Today -> /clinic/schedule | /schedule | /clinic/week | Month | Today | |
| Continue lesson | LessonTile | /dashboard | /home | Learn | Today, opens Learn > Lectures | |
| Assignments block | Today, /assignments | /assignments | /tasks, /assignments/[id] (not opened; not sure) | Lectures, Search, notices | QUESTION: suggest Learn > Lectures, due ones on Today | Map lists no place |
| Admin note and team lead update | UpdatesSlot | UpdateTile | /clinic/today, team updates | Team page, notices | Today | |
| My cases tile | CasesTile | /opd?view=papers | /clinic/opd/visits | Clinic tab, My OPD | Today and Clinic > cases | |
| Team tile | TeamTile | /team | /clinic/opd/team | Clinic tab, My OPD | Clinic > team | Drop from Today unless new message |
| Leave tile | CantCome, "N leaves left" | /leave | /clinic/leave | Clinic tab, My OPD | Clinic > leave | |
| Call and report problem tiles | HelpTiles | /dashboard calls tiles | /me/calls | Me > Get help | QUESTION: suggest Me > Help, one place | |
| Daily goal ring and streak | Today | /progress | quiz goal API | Progress, Settings | QUESTION: Today (small) or Me journey | Kavya to choose |
| Saving status line | SaveLine | SaveStatus | /save | every screen | Today, keep quiet | |
| One time hint | OnceHint | none | on phone | | Today | |
| Late joiner "You start on" | StartsOn on Today | layout blocks features | me.startsOn | Me trimmed | Today (waiting state) | Learn, Practise, Clinic hidden |
| Ended batch view | Today: lessons, certificates, doubts, help | dashboard | me.batchEnded | Leave asks closed | Today (ended state), only own things | |

#### Clinic and OPD
| Feature | App screen now (route) | Website page | Server route it uses | Same thing also appears at | New home | Note |
|---|---|---|---|---|---|---|
| Clinic tab | (student)/clinic | /clinic | /clinic/today, /clinic/opd | Today | Student: Clinic | |
| Month calendar | MonthCard on Clinic tab | /opd calendar (closed section) | /clinic/opd, /clinic/week | My OPD calendar, Schedule | Clinic > month | |
| Schedule, week | /clinic/schedule | /schedule (redirects to /clinic when new look on) | /clinic/week | Month | Clinic > month (week view) | |
| My OPD days | /clinic/opd | /opd | /clinic/opd | Card, Month | Clinic > month | Long page of many jobs |
| Morning or evening batch pick | /clinic/opd | /opd | /clinic/opd/batch | | Clinic, one time step | |
| OPD preferences round | /clinic/opd (PrefPart) | /opd | /clinic/opd/round, /round/pref | Today tile, pop up | Clinic, surfaced on Today when due | |
| OPD answers (availability) | /clinic/availability | /opd?view=availability | /clinic/opd/availability | Must fill modal | Clinic > month > "My answers" | |
| Away date ranges (OPD leave) | /clinic/opd, Leave | /opd, /leave | /clinic/opd/away-ranges | Leave | Clinic > leave | Two doors to "I am away" |
| Ask for a changed day | /clinic/opd (Changes) | /opd | /clinic/opd/change-request, /day-request | Team part | Clinic > leave (all asks) | |
| Tell admin OPD problem, interest extras | /clinic/opd | /opd | /clinic/opd/extras, /logs (not sure which) | | Clinic > month, under the day | |
| Case count ring | /clinic/opd, /clinic/papers | /opd | /clinic/opd/visits | Today tile, notices | Clinic > cases | |
| Send case PDFs and ask attendance | /clinic/papers (VisitSend) | /opd?view=papers | /clinic/opd/visits/[id]/upload, /send | OPD card button, My OPD rows | Clinic > cases; button on Today OPD day | Upload is the attendance request |
| Case papers list, review state | /clinic/papers | /opd?view=papers | /clinic/opd/cases, /papers/[id] | notices | Clinic > cases | |
| Scan attendance | /clinic/scan | /attendance/scan | /clinic/scan/identify, /confirm | Today, Clinic, Schedule, gates | Today (OPD day) and Clinic > attendance | Camera or 6 letter code, hold 1 s |
| Attendance | /clinic/attendance | /attendance | /clinic/attendance | Clinic tile % | Clinic > attendance | |
| Leave, leave early, my requests | /clinic/leave | /leave | /clinic/leave, /leave/early, /leave/[id] | Today tile, Clinic | Clinic > leave | |
| Online attendance | /clinic/leave (online part) | /leave | /clinic/online | | Clinic > leave | Shows when server has it on |
| Travel details | /clinic/travel | /clinic/travel | /clinic/travel | My OPD, Schedule | Clinic > month, on the OPD day | |
| Held up / running late | /clinic/travel?late=1 | /clinic/travel?late=1 | /clinic/travel/held-up | OPD card button | Today (OPD day) | Should be one tap |
| My team, call, WhatsApp | /clinic/team | /team | /clinic/opd/team | Card travel partner | Clinic > team | |
| Share my number | Settings, team | Settings | /clinic/team/share | two places | Clinic > team | |
| Team updates and replies | /clinic/team | /team | /clinic/team/updates, /replies | Today slot, notices | Clinic > team | A chat like feature outside Messages |

#### Me
| Feature | App screen now (route) | Website page | Server route it uses | Same thing also appears at | New home | Note |
|---|---|---|---|---|---|---|
| Me page | /me, /lo/me | /me | /me | | Student: Me | |
| Progress / journey | /progress and /journey (same screen) | /progress | /progress, /journey, /achievements | Me ring, points card | Me (journey to certificate) | Merge to one |
| Strengths, weak topics, course map | /progress, /map | /progress, /study/map | /progress | Practise, Learn | Me journey (map may sit in Learn) | |
| My record, PDF | /record | /me/record | /me/record, /me/record/pdf | Search, Progress | Me | |
| Certificates and badges | /certificates, /certificate/[id] | /achievements, /achievements/[id] | /achievements, /achievements/[id]/pdf | Me next certificate, Today (ended, lectures only) | Me | |
| Public certificate check | /verify/[id] | /verify/[id] | /public/certificates/[id] | share link | Public, no sign in | |
| Ask for letter, certificate, data | /requests | /me/requests | /me/requests | Certificates button | Me | |
| Leaderboard | /game/leaderboard | /leaderboard | (not sure) | Me, points tiles | Practise > leaderboard | Remove Me copy |
| Settings | /settings | /settings | /settings, PATCH /me | | Me, small icon | Theme, text size, colour blind, vibration, sounds, stickers, goal, PIN, WhatsApp |
| This phone / devices | Settings | Settings devices | /devices/current | | Me settings | |
| Ask to delete account | Settings | /delete-account | /me/deletion-request | policy | Me settings | |
| Privacy and terms | Settings, /help | /policies | none | Visitor | Me settings and visitor | |
| Help and about | /help | /free/help (visitor) | none | Settings, Me | Me > Help | |
| Get help: book a call, report problem | /calls | /calls | /me/calls, /doubts | Today tiles, gates use WhatsApp | QUESTION: suggest Me > Help | Report makes a private doubt |
| Doubts | /doubts, /doubt/[id], /lo/doubts | /doubts | /doubts | Me tile, Today (ended), search, notices | QUESTION: map lists none. Suggest Learn, plus lectures only tab | |
| Journal | /journal | /reflect | /journal | Me row | QUESTION: suggest Me | Blocked by flag and access |
| Calm and self checks | /calm, /selfcheck, Me extras | /me/care, /free/calm, /free/tests | on phone | Search | QUESTION: suggest Me, "Look after yourself" | Answers stay on phone |

#### Everywhere and special accounts
| Feature | App screen now (route) | Website page | Server route it uses | Same thing also appears at | New home | Note |
|---|---|---|---|---|---|---|
| Notification list | /notifications, /notification/[id] | /notifications | /notifications | Me tile, top bell | QUESTION: suggest top bell only | |
| Notification settings | /notification-settings | Settings switches | /notifications/preferences | Settings | Me settings | |
| Search | /search | site search (not sure) | /search, local index | top bar | Search near the thumb | No leave, scan, OPD, calls, journal in its screen list |
| Lectures only account | /lo/home, /lo/lectures, /lo/doubts, /lo/me | dashboard, /courses | me.access.lecturesOnly | Medicines, Practise rules not checked | Own shell: Today, Lectures, Me (plus Doubts: QUESTION) | |
| Ended batch | same tabs, trimmed | dashboard, /expired | me.batchEnded | | Today, Lectures, certificates, Me only | |
| Late joiner | waiting state | layout block | me.startsOn | | Today waiting state | |
| Visitor | welcome, sign in, request | landing, /psychology-internship, /free, /free/tests, /free/calm, /free/help, /policies | /public/* | | Before sign in | |

### 1. On the website but missing in the app
- Journal "Help me think" (AI) and sharing one entry. Website /reflect; app screen says no teacher or admin sees it. API has /api/practice/journal/share and /help.
- Visitor free pages: /free, free self tests, free calm, /free/help. App has calm and self checks only after sign in.
- /psychology-internship public page.
- Public forms /f/[slug].
- /delete-account page for people who are signed out (app has the in app request).
- Practice patient (/practice/consulting-room): no app route. Practise scope, please hand to that mapper.
- Not sure: "Speaking instead of typing" tools (policy 6.4A says website).

### 2. Same thing in several places
- OPD day card: Today, Clinic tab, My OPD days. Small "Next OPD" tile too.
- Scan: Today, Clinic tab, Schedule, photo step, details step.
- Leave: Today tile, Clinic tab, My OPD (away ranges), Schedule. "I am away" has leave, OPD leave, day request, change request.
- Cases: Today tile, OPD card button, My OPD rows, Clinic tile, /clinic/papers.
- OPD form: Today tile, pop up, Clinic tab, My OPD, availability, blocking modal.
- Help: Today tiles, Me Get help, Me Help and about, Settings help, gate WhatsApp.
- /progress and /journey are one screen with two addresses.
- Certificates: Me tile, Me next certificate, Progress badges, Requests, Today (ended).
- Team number share: Settings and Team.
- Notifications settings: Settings and /notification-settings. Entry: bell and Me tile.

### 3. Dead or switched off, with proof
- apps/mobile/src/clinic/today.tsx: TodayBlock, TodayBlockView, TodaySkeleton. No file imports "@/clinic/today" (grep of src and app). The admin imports "./today" are clinic/admin/today.tsx. So its link to the week view is dead too.
- app/study/index.tsx: only a Redirect to Study modules.
- app/casebook/saved.tsx: only a Redirect to /casebook.
- app/kit.tsx: design page. lib/shown.ts: never in a release build.
- Prep diagnostic and goal: nav/targets.ts says off on the website too.
- Class wall: nav/targets.ts says it is gone; /wall goes to /doubts. API wall routes still exist.
- Daily digest email task: api/internal/cron/route.ts says no digest exists and it is not scheduled.
- Welcome tour: removed; FirstRun now only holds the lectures only gate.
- Admin push "falling behind": a preference and type exist (lib/app-api/admin-push.ts, contract.ts) but grep found no sender.
- Feature flags (lib/flags.ts): consulting_room, decoder, mse, judgment, rounds, journal, formulation, osce, ethics, case_library, landmark, two_minute_clinic, weak_spots, modules, knowledge_tutor, learn, lab, testing_lab. Live on or off values are in the database: not sure.
- Per student blocks (lib/access/features.ts): notes, games, practice, medicines, rankings, doubts, journey, journal, tools. Not dead.

### 4. Notices
Facts about sound today:
- Every push has sound "default" and priority high (lib/app-api/push.ts). Android: reminders channel is HIGH, messages and achievements DEFAULT. While the app is open no sound plays.
- So there is no quiet push today. "Quiet" below is a proposal: list and badge, no sound.
- Every notice to a student is also a row in the bell list (notifications table). Exceptions are noted.

#### To students (paths under src/lib)
| Notice (title) | Made in | Suggest |
|---|---|---|
| OPD today, batch and times (07:00) | reminders/rules.ts, run.ts | Must know |
| {session} in N minutes (30 before) | reminders/rules.ts | Must know |
| You forgot to scan out | reminders/rules.ts | Must know |
| Send your cases (20:30) | reminders/rules.ts | Must know |
| Only 1 leave left | reminders/rules.ts | Quiet |
| Today's case is ready / Time for a short study | reminders/study.ts, study-run.ts | Quiet (own chosen time may sound) |
| Cancelled, Moved, Back on, Changed | clinic/admin.ts notifySession | Must know if within 48 h, else quiet |
| New session, New weekly session | clinic/admin.ts | Quiet |
| Leave approved / not approved / changed | clinic/admin.ts | Must know |
| Leave or request "waiting again" | clinic/admin.ts, change-requests.ts, online-store.ts, away-ranges.ts, visit-cases.ts | Quiet |
| Your OPD day moved / earlier / New / removed / days changed | clinic/admin.ts, rounds.ts, engine/notify.ts, teams.ts, change-requests.ts, visit-cases.ts | Must know |
| You have finished your OPD cases / day no longer needed | clinic/engine/notify.ts | Quiet (day removed: must know) |
| Send your OPD cases | clinic/admin.ts, lib/people/nudge.ts | Must know |
| OPD day request approved / not approved / changed | clinic/day-requests.ts | Must know |
| OPD change approved / not approved | clinic/change-requests.ts | Must know |
| OPD preference is open; OPD preference | clinic/rounds.ts | Quiet |
| Last day for your OPD preference | clinic/round-reminders.ts | Must know |
| Fill your OPD preferences again (plus email) | clinic/engine/prefs-refill.ts | Must know |
| Round notice to one student (plus email) | clinic/round-notice.ts | Quiet |
| OPD leave approved / not approved | clinic/engine/away-ranges.ts | Must know |
| Your OPD team (admin message, plus email) | clinic/teams.ts | Quiet |
| Team has a new lead / You lead a new team | clinic/rounds.ts | Quiet |
| Update from your team lead | clinic/team-updates.ts | Must know on OPD day, else quiet |
| Lead, teammate or admin replied | clinic/team-updates.ts | Quiet |
| OPD cases accepted | clinic/visit-cases.ts | Quiet |
| Fix your case PDF / Send PDFs again | clinic/visit-cases.ts | Must know |
| Your paper is approved / needs changes / not accepted | clinic/papers/review.ts | Approved quiet; others must know |
| Online attendance approved / not / added | clinic/online-store.ts, online-apply.ts | Approved quiet; not approved must know |
| New task; do task again; task accepted; task waiting; due tomorrow or now | notify/tasks.ts | Again and due now: must know. Rest quiet |
| New answer to your doubt | notify/doubts.ts; api/cron/doubt-followup | Quiet |
| Call cancelled / Call soon | calls/store.ts | Must know |
| Badge earned; certificate ready or new | achievements/notify.ts, certificates/server.ts | Certificate must know once; badge quiet |
| Letter, certificate, data: preparing, declined, posted, collected, ready | course-end/store.ts noticeFor | Ready and declined: must know. Rest quiet |
| Your answer is marked | prep/written-server.ts | Quiet |
| Last week points; first in month | leagues/jobs.ts | Quiet |
| Admin message | admin/emails/notify-actions.ts, API admin/messages | Admin picks; default quiet |
| Nudges: send cases, send assignment, low attendance, We miss you | lib/people/nudge.ts, lib/nudge/send.ts | Low attendance must know; rest quiet |

#### To admins
| Notice | Made in | Suggest |
|---|---|---|
| New doubt / New complaint (also Report a problem) | notify/doubts.ts notifyAdminsOfDoubt | Complaint must know; doubt quiet |
| "{who} asked" / "N requests waiting" | notify/admin-waiting.ts (day-requests, online-store, student, change-requests, away-ranges) | Same day requests sound; else quiet |
| "{who} sent a case PDF" / "N case PDFs" | notify/admin-waiting.ts (papers/docs.ts) | Quiet |
| New enquiry (push only, no bell row) | app-api/admin-push.ts from lib/enquiry.ts | Quiet |
| "{who} booked / cancelled a call" | calls/store.ts | Quiet |
| Call with {who} soon | calls/store.ts | Must know |
| {who} is held up | clinic/travel.ts | Must know |
| Session started, attendance not tracked | clinic/start-reminder-run.ts | Must know |
| OPD planning needs you | clinic/engine/run.ts | Must know |
| Account deletion request | app-api/deletion.ts | Quiet |
| Letter, certificate or data asked | course-end/store.ts | Quiet |
| Job failed / uptime | ops/alerts.ts | Must know |

Note: admin-waiting.ts already has a loud or silent update idea. It can be the base for quiet pushes.

### 5. Exact taps today (app open and unlocked; PIN entry not counted)
| Goal | Taps | Path |
|---|---|---|
| See next OPD | 0 | Card or tile on Today |
| See what to bring | Cannot | No such field or line found in opd-day, card or tiles. Only a sample admin note says "Bring your case sheets". The admin day note may carry it: not sure it shows for students |
| Send case papers (2 cases) | about 8 to 10 | My cases tile (1); case count already 2; per case choose PDF and pick file (about 2 each); patient details tick (1); Next or Check answers; Send. From code, not tried on a phone |
| Ask for leave (one day) | about 6, plus typing if "Other" | Leave tile (1); choose kind (1); pick day (1); Next; pick reason (1); Check answers; Send request |
| See cases left | 0 | My cases tile on Today. Fuller count: 1 tap |
| Scan at a discussion | 2 plus 1 s hold | Scan tile (1); camera reads; press and hold IN or OUT (1). Tile shows only while class is open |
| Ask for a certificate | 3 plus the form | Me (1), Certificates (2), Ask for my certificate (3), answer, send. Also Me, Letters and certificates, certificate (3). Only after the certificate has been given |

### 6. What works without internet today
Works:
- Reading what was loaded before. Saved copy kept 14 days (api/queries.ts). Never saved: video address, test questions, admin answers and a few others (NEVER_PERSIST).
- Saved and sent later: lecture progress, history, written tries, study state (/save outbox), practice marks, doubts "ask here", mark all read (queued writes).
- Journal (kept on phone, sent later). Form drafts. Search of what is on the phone. Welcome words. Calm and self checks.
- PIN unlock (local; not sure of every server check after unlock).

Does not work:
- Scan (never queued), sign in, request to join, sending leave or case PDFs (buttons need the server), lecture video, posting, handing in.

So the OPD day card can be read offline, but nothing on an OPD day can be sent offline.

### Not checked
- Learn and Practise screens (assumed to be another mapper).
- Website pages were scanned by their headers and links, not read line by line.
- Live flag values, and anything needing a database or a phone.

## Student: learning and practice

Read only check of /home/claude/bind-lms-platform. Server paths are under /api/app/v1. App routes are expo routes in apps/mobile/app. Web pages are under src/app/(dashboard).
On/Off values come from a read only query of the feature_flags table in the Supabase project "plms" (not sure it is the live one, but it looks like it).

### 0. Questions the new home map does not answer
These things have no clear home in the given map. A suggestion is in each row.
- Q1 Exam practice (question bank, mocks, written answers, interview). Not one of the five games. Suggest: Practise, own door under Start.
- Q2 Revise today. Suggest: Practise "Start" button (when something is due).
- Q3 Casebook, Psychology Lab, Psychological testing. Reading plus doing. Suggest: Learn, one shelf "Try it".
- Q4 Calm, Self checks, Journal (private wellbeing). Suggest: Me, "Look after yourself".
- Q5 Doubts. Student needs them from Learn and from any page. Suggest: Learn, plus "Ask" on each page; my replies show in Me.
- Q6 Compare, Quick notes, Reference, Saved. Suggest: compare inside Medicines; notes and reference inside Subjects and Search; Saved in Learn.
- Q7 Goal of the day and daily streak use old learn XP, not the new weekly points. Keep it, or drop it?

The "five games" in code (apps/mobile/src/practise/catalog.ts, src/lib/practise/places.ts): Daily case, Guess from clues, Patient decisions, Quick quiz, Mental state exam.

### 1. Feature table

| Feature | App screen now (route) | Website page | Server route | Same thing also at | New home | Note |
|---|---|---|---|---|---|---|
| Lectures list | /lectures, /lo/lectures | /courses | /courses | Learn tile, This week, Search, Today tile | Learn > Lectures; lectures only: Lectures tab | DB today: 2 courses, 18 lessons |
| Course (weeks, materials, assignments tabs) | /course/[courseId] | /courses/[courseId] | /courses/[id] | Lectures list, Learn "All lectures" | Learn > Lectures > course | |
| Lecture and player | /lecture/[lessonId] | /courses/[id]/lessons/[id] | /lectures/[id], /stream, /progress, /complete | Today, Learn Continue, Search, notices | Learn > Lectures > lecture | Has About, Materials, Task tabs. Ask a doubt on the page |
| Materials | /material/[id] (also inside course and lecture) | /courses/[id]/materials/[id] | /materials/[id], /file | Course tab, lecture tab, Search ("file") | Learn > Lectures > that lecture | 0 materials in DB today |
| Assignments | /assignments, /assignment/[lessonId] | /assignments (hand in on the lesson page) | /assignments, /assignments/[id]/(text, audio, files, link, quiz, uploads, submission) | Today block, Learn pebble and This week, lecture Task tab, course tab | Learn > Lectures > To hand in; due items on Today | 4 doors today |
| Subjects home (modules) | /library?side=modules (/study redirects here) | /study | /study/modules | Learn "Study" tile, Practise "Learn this" links, Search | Learn > Subjects | 40 modules |
| Module, section | /study/[moduleId], /study/[moduleId]/[sectionId] | same paths | /study/modules/[id], /sections/[sid] | Map, Search, medicine "related study" | Learn > Subjects > subject | 1051 sections |
| Checkpoints, module test | /study/[moduleId]/checkpoint/[n], /test | /study/[m]/checkpoint/[n] (test page not found on web; not sure, it may be inside the module page) | /study/modules/[id]/checkpoints/[n], /answers, /test | Subject page | Learn > Subjects > subject | |
| Learning map | /map, /map/practice | /study/map, /study/map/practice | /study/map, /study/map/practice, /answers | Study tab, My progress | Learn > Subjects > Your map (link from Me) | |
| Quick notes | /notes, /notes/[id], also /library?side=notes | /study/notes, /study/notes/[id] | /study/notes, /study/notes/[id] | Learn tile, Study tab "Notes" side, Search | Learn > Subjects (inside each subject) and Search | 197 typed notes + 41 older summaries, two note screens |
| Quick reference (disorders, medicines, words) | /reference, /reference/[slug] | /study/reference/[slug] (list redirects to notes) | /library/terms, /library/terms/[slug] | Quick notes "Every word", term pop up in reader | Search, and word pop ups | 82 disorders, 67 medicines, 210 words |
| Medicines | /medicines, /medicine/[id], /medicine/class/[id] | /practice/medicines, /[id], /class/[id], /tools/psychopharm/[drug], /tools/psychopharm/learn | /library/medicines, /[id], /classes/[id], /library/reference | Learn tile, Quick notes rows, Search, Reference, web side menu "Library" | Learn > Medicines (own door) | 67 medicines |
| Compare medicines | /medicine/compare | /tools/psychopharm/compare | /library/reference/compare | Medicine page, Quick notes hub | Learn > Medicines > Compare | |
| Saved (bookmarks, my notes) | /saved | /prep/saved; reader marks on /study | /study/marks | Learn pebble, Quick notes hub; exam saved is separate (/prep/set?list=saved) | Learn > Saved | Two "Saved" lists today |
| Doubts | /doubts, /doubts/ask, /doubt/[id], /lo/doubts | /doubts, /doubts/[id] | /doubts, /[id], /replies, /vote, /solved, /reports | Learn, Me, Today tile (ended batch), Ask link on lecture, medicine, note, case, quiz | Learn > Doubts + Ask on each page (Q5) | |
| Practise tab | /practise | /practise | /practise | Today "All caught up" | Practise (Start) | |
| Daily case | /case/daily (and /case/investigate for old cases) | /practice/daily | /play/[game]/[action] (not sure which action names), /practise | Practise, Search | Practise > five games | 119 cases |
| Guess from clues | /case/detective | /practice/detective | /play/... | Old "two minute clinic" link lands here | Practise > five games | |
| Patient decisions | /case/wwyd | /practice/scenarios | /play/..., /practise/records/[kind] | Ethics and "refer on" topics live here | Practise > five games | 534 scenarios |
| Quick quiz | /game/quiz | /games/quiz | /prep/smart/* , /play/... | Medicine page "Quiz me", study coach links, moved rx/sort/words games | Practise > five games | |
| Mental state exam | /game/mse | /games/mse | /play/... | "Write it yourself" /case/mse-trainer (flag mse, off) | Practise > five games | |
| Revise today | /game/revise | /revise | /prep/smart/revise | Practise tile, old /prep/review and /wrong links | Practise > Start (Q2) | |
| Against the clock | /game/blitz | /games/blitz | /play/... | Quick quiz "Change topic" | Practise > Quick quiz | |
| Duel | /game/duel | /games/duel | /practise/duel | Quick quiz "Change topic" | Practise > Quick quiz | |
| One patient, a week (ward) | /game/ward | /games/ward | /play/... | Patient decisions "Longer cases" | Practise > Patient decisions | |
| Solve together (escape) | /game/escape | /games/escape | /play/... | Patient decisions "Longer cases" | Practise > Patient decisions | |
| Extra case tools: judgment, practical exam (OSCE), formulation, weak spots, write MSE | /case/[id] | /practice/judgment, /osce, /formulation, /weak-spots, /mse | /practise/tools/[tool] | Exam practice "practical" rows | Hidden. If switched on: Practise > Exam practice | All flags OFF today |
| Casebook | /casebook, /casebook/[id] | /games/lab/cases, /[id] | /casebook, /casebook/[id]/done | Learn shelf, Lab page card, Search | QUESTION Q3 (suggest Learn) | 36 cases. Not the same as OPD patient cases |
| Psychology Lab | /lab, /lab/[id] (some have 6 stage practicals) | /games/lab, /[id] | /lab, /lab/[id]/(run, check, reflect, practical/*) | Learn shelf, web side menu "Lab" | QUESTION Q3 (suggest Learn) | 12 experiments. Flag lab ON |
| Psychological testing | /testing, /testing/[id], /testing/case | /practice/testing, /[id] | /practise/tools/[tool] (not sure; screens use src/practise/testing/data.ts) | Exam practice row | QUESTION Q3. Hidden while off | Flag testing_lab OFF |
| Exam practice home, subject, question sets | /prep, /prep/[subject], /prep/set | /prep, /prep/[subject], /prep/[subject]/[topic] | /prep, /prep/subjects/[s], /prep/lists/[list] | Practise tile, Search | QUESTION Q1 (suggest Practise) | 10,691 questions, 22 subjects |
| Long and short answers, written | /prep/long, /prep/short, /prep/written | /prep/long, /short, /written/... | /prep/long/... | Subject page rows | QUESTION Q1 (with Exam practice) | 1,010 items |
| Smart lessons | /prep/smart/play | /prep/smart/play | /prep/smart/play/[lesson], /coach | Module activities, notes | With the subject it belongs to | |
| Mock tests | /prep/mock, /mock/[spec], /mock/result/[id] | same under /prep/mock | /prep/mock, /mock/result/[id] | Exam practice | QUESTION Q1 (with Exam practice) | |
| Mock interview | /interview | /prep/interview | /prep/interview | Exam practice | QUESTION Q1 | 341 questions |
| Leaderboard | /game/leaderboard | /leaderboard | /leaderboards/points | Practise link, Me tile, My progress tiles | Practise > Leaderboard | See part 5 |
| Points this week and all time | on /game/leaderboard and /progress | /leaderboard, /progress | /leaderboards/points, /journey | Me | Practise > Leaderboard; summary in Me | |
| Streak | Today goal card, leaderboard, /progress | dashboard, /progress | /home, /leaderboards/points | Study tab, Me numbers | Today (one line), detail in Me | |
| Badges and certificates | /certificates, /certificate/[id] | /achievements | /achievements | Me tile, My progress, Today (ended, lectures only) | Me (journey to certificate) | Badges come from study, practice, daily cases |
| Goal of the day | Today bottom card; change in /settings | /dashboard | /home; PUT /prep/smart/quizzes | Study tab "points today" | Today (Q7) | 20, 40 or 60 learn XP |
| My progress | /progress and /journey (same screen) | /progress | /journey | Me card | Me | |
| Calm tools | /calm, /calm/[id] | /me/care, /me/care/[id], public /free/calm | none (on the phone; not sure if anything is saved) | Me "Look after yourself", Search | QUESTION Q4 (suggest Me) | App has 4, web has 5 |
| Self checks | /selfcheck, /selfcheck/[id] | /me/care/[id], public /free/tests | none (scored on phone) | Me | QUESTION Q4 (suggest Me) | 6 in both |
| Journal | /journal | /reflect | /journal | Me row | QUESTION Q4 (suggest Me) | Flag ON. Private |
| Search | /search | command search, /api/search/index | /search | Top bar on every tab | Search near the thumb | Types: lecture, file, module, section, note, medicine, word, case |

### 2. Lists

#### 2.1 On the website, missing in the app
- Calm bubbles (src/lib/free/calm.ts "bubbles"). App has no such tool; its link opens /calm (nav/targets.ts).
- AI patient "consulting room" (/practice/consulting-room). Flag off. No app screen.
- Case library (/practice/library). Flag case_library off. App sends "library" to /practise.
- Nothing else found for student learning pages. Checked page list against app routes and nav/targets.ts. Screen by screen feature parity inside pages was NOT checked.

#### 2.2 Same thing in several places, with merge idea
1. Notes: Quick notes, 41 older summaries, Quick reference, Search. Merge: one library, one note screen, reached from a subject or Search.
2. Medicines: Learn tile, Quick notes rows, Reference cards, web "Library", /tools/psychopharm. Merge: one Medicines door; others link into it.
3. Subjects: "Study" tile, "Quick notes" tile, one screen with a switch (/library), titled "Modules and notes". Merge: "Subjects" only, notes inside each subject.
4. Subject names: 40 modules, 22 exam subjects, 16 quick note topics, 8 lab areas. Merge: one subject list (see part 4).
5. Saved: study marks (/saved), exam saved (/prep/set?list=saved), web /prep/saved. Merge: one Saved.
6. Lectures: Learn Continue tile, This week list, Lectures tile, course page, Today tile. Merge: Today has Continue; Learn > Lectures has the rest.
7. Assignments: Today, Learn (2 spots), lecture tab, course tab, /assignments. Merge: Today (due) and the lecture; one list under Lectures.
8. Casebook and Lab: Learn shelf, Lab page card, web side menu. Merge: one door each.
9. Doubts: Learn and Me (and Today for ended batches). Merge: one inbox, plus Ask on a page.
10. Leaderboard: Practise, Me, Progress. Merge: Practise; Me links.
11. Progress: /progress and /journey are one screen; Me card; map. Merge into Me.
12. Cases, a naming clash: Daily case, case tools (/case), Casebook (/casebook), Case files, OPD patient cases. Use different words for practice cases and patient cases.

#### 2.3 Dead or switched off (proof)
Flags that are OFF (feature_flags table; code treats anything not "unlocked" as off, src/lib/flags.ts plainState): consulting_room, case_library, mse (written MSE), osce, formulation, judgment, testing_lab, weak_spots, two_minute_clinic, landmark, decoder, knowledge_tutor, modules, rounds, checkin, learning_profile, peer_roleplay, personalised_patients, skills_passport, supervision.
Flags ON: learn, lab, journal, ethics, ui_v2, look_blocks.
Other proof:
- Exam tracks: EXAM_TRACKS_ENABLED = false (src/lib/prep/catalog.ts). No goal picker, no exam pattern mocks.
- AUDIT test tool: enabled: false (src/lib/testing/tools/index.ts, waits for WHO permission).
- Redirected in next.config.ts: /practice/two-minute-clinic (page file still exists), /practice/ethics, /out-of-depth, /landmark, terms, /games/rx, sort, comorbid, coach, quizzes, /leaderboard/shop, /study/reference list, /prep/diagnostic and goal, /practice/check-in, supervision, passport, role-play.
- XP shop: page redirected; /leaderboards/shop route still exists; no app screen calls it.
- Old lists OLD_TOOLS and OLD_GAMES (src/lib/practise/tools.ts): kept only so old phones keep working.
- /casebook/saved only redirects to /casebook. /study only redirects to /library.
- Admin app still calls the old /leaderboards/[board] (apps/mobile/src/admin/screens/leaderboard.tsx). The student app uses only /leaderboards/points.
- Stale copy: Me leaderboard tile says "Your league and the boards"; journey rank is always null (src/lib/journey/model.ts line with rank: null).
- /kit is a design page, redirected away unless design pages are on.
Note: a person can also have a section switched off (access_blocks: games, practice, medicines, notes, rankings, doubts, journey, journal). The new nav must handle a missing door.

### 3. How content is organised by subject

The key that already exists is the STUDY MODULE ID (40 ids, listed in src/lib/games/tags.ts STUDY_MODULES; content in src/content/study/*.ts, meta.id). Counts were made by loading the content files.

| Content | Count | Linked to one subject today? | Field and file |
|---|---|---|---|
| Study modules / sections | 40 / 1,051 | Yes (it is the subject) | meta.id, src/content/study |
| Questions inside modules | 3,990 MCQ, 3,217 recall, 1,038 viva, 1,708 Q and A | Yes, by the module they sit in | blocks in the module |
| Quick notes | 197 | Yes, all | links.moduleId, src/lib/quick-notes/notes |
| Older summary notes | 41 | Indirect: a module names one (meta.noteId, 21 modules). The rest: not sure | src/lib/learn/notes |
| Medicines | 67 | Yes, by rule: antidepressants 19, stabilisers 20, antipsychotics 17, substance 5, child 3, neurocognitive 3 | studyModuleFor(), src/lib/meds/study-link.ts |
| Disorder cards | 82 | Indirect only: noteId and chapter (20 chapters) | src/lib/reference/disorders.ts |
| Glossary words | 210 | Not sure. No module field on the reference entry | src/lib/reference/data.ts |
| Exam questions | 10,691 | Yes, all. Has subject (22) and topic (2,980), and every one resolves to a module | learnHrefForQuestion(), src/lib/prep/bank.ts |
| Long answers | 1,010 | Subject all; module field on 331 (rest by subject rule) | src/content/prep-long |
| Interview questions | 341 | 240 have a module; 101 need it | module, prep bank |
| Daily cases | 119 | Yes | module, src/lib/games/daily |
| Casebook | 36 | Yes | module, src/content/casebook |
| Decision scenarios | 534 | Yes | moduleId, src/lib/learn/scenarios.ts |
| Against the clock questions | 994 | 710 yes; 284 no | module, src/lib/games/blitz |
| Duel items | 500 | Yes | module, src/lib/games/duel/items |
| MSE excerpts | 506 | Yes, all one subject (mse-deep) | module "mse-deep/x-y" |
| OSCE / formulation | 518 / 406 | Yes | tags.module |
| Lab experiments | 12 | Several modules each, not one | related[], src/lib/lab/experiments.ts |
| Case files | 80 | No. Has topic only (20 words, e.g. grief, forensic) | needs a small topic to module table |
| Guess from clues | 32 + 500 clinic items | No. Family or answer only | needs tagging |
| Lectures | 18 (DB) | NO. lessons table has course_id, week, title; no subject column | NEEDS NEW TAGGING (18 rows, admin picker) |
| Materials, assignments | 0 and 1 (DB) | No. Can inherit from the lecture once tagged | materials.lesson_id, assignments.lesson_id |
| Doubts | 2 (DB) | Partly. doubts.topic holds the page it was asked from, or free text | src/lib/doubts/place.ts |
| Patient OPD cases | not counted | No subject, and not learning content | clinic_case_records |

Verdict: most practice content already links to a module. New tagging is needed for lectures (18), case files (80, or 20 topic words), clue items (532), 284 blitz items, 101 interview questions, and maybe 210 words. 40 modules is long for a "Subjects" screen: a grouping into about 10 to 22 groups would be new data. The 22 exam subjects (src/lib/prep/types.ts) are a ready candidate, but a subject to module table is only one way today (question to module).

### 4b. Lectures and Subjects
Keep two doors. Lectures = courses, weeks, videos, materials, tasks. Subjects = the 40 modules, notes, tests, map. Today nothing joins them: a lecture has no subject.

### 5. How points are earned now
File: src/lib/points/rules.ts (rules), src/lib/points/data.ts (which saved records count), src/lib/points/board.ts (boards).

Weekly total is 0 to 100, resets Monday (India time):
| Part | Max | Rule | Source table |
|---|---|---|---|
| Right first time | 35 | hard 4, medium 2, easy 1 (easy stops at 10); daily case solved = hard | answer_history, prep_answers, daily_case_results, item_stats |
| Days with real work | 25 | 5 a day, up to 5 days | answers, learn_progress, daily case, AND class/OPD attendance |
| OPD cases | 20 | 10 per accepted case, up to 2 | clinic_case_papers, clinic_case_logs |
| Attendance | 20 | 10 per class or OPD day, up to 2 | clinic_attendance, clinic_sessions |

YES: attendance and patient cases give points now. In the new leaderboard they must not. 40 of 100 points come from them, and attendance also feeds the "days" part (count(), rules.ts: every fact except "cases" sets the day bit; "attended" does). So three things must change, not two.
Also affected: kept totals in weekly_points (old weeks already include them; columns cases, attendance, total), "All time", "Most improved", the "OPD teams" board (average of the same points), last week's winners, and POINTS_TABLE words shown on web and app. Server change needed, not only UI.

A SECOND system still runs: learn XP (learn_progress + xp_ledger, src/lib/leagues/xp.ts) for goal of the day, levels, XP shop, quests. Attendance and patient cases are not among its sources as far as I saw (XP_SOURCES in xp.ts; src/lib/hints/server.ts quests).

### 6. Taps today (student, app open on Today)
1. Continue a lecture: tap the lesson tile on Today (1), tap Play (2). From Learn: Learn (1), lime Continue (2), Play (3). The tile can sit below OPD and class tiles, so may need a scroll.
2. Read about one medicine: Learn (1), Medicines (2), the medicine row (3), plus scroll or typing. By Search: search icon at top (1), type, tap result (2).
3. Play one round: Practise (1), a game tile (2). The first question is already on screen. Then answer.
4. Ask a doubt: Learn (1), Doubts (2), "Ask a doubt" (3), type, Post (4). A first time "I agree" step may show (seen on the in page sheet). From a lecture, medicine, note, case or quiz page: "Ask a doubt" (1), type, Send (2).

### Not sure / not checked
- Exact server action names used by each game under /play/[game]/[action].
- Whether the web has a separate module test page.
- Whether the flags read are from the live project.
- Tap counts are from reading code, not from running the app.

## Admin

How to read
- App routes are in apps/mobile/app/(admin) unless said. Screen code: src/admin/screens, src/clinic/admin, src/calls, src/course-end.
- "Web" is src/app/(dashboard) + the path shown (all start /admin unless said).
- "Server" is the app API under /api/app/v1. The website mostly uses server actions and the same libraries, not these routes.
- "Also at" = other places the same thing shows up.
- New home: Today, Students, OPD-Day, OPD-Month, OPD-Requests, OPD-Rules, Teaching, Messages, Settings, Settings-Maintenance.
- QUESTION = the new home map has no clear place. My suggestion follows it.
- Proven by reading code only. Nothing was run.

### A. Today and finding people

| Feature | App screen now | Website | Server | Also at | New home | Note |
|---|---|---|---|---|---|---|
| OPD days over and not marked (tiles) | admin/home | /admin | GET /clinic/admin/overview | Session page | Today | First block |
| Today's sessions (Show code, Who is in, Start tracking) | admin/home | /admin, /clinic | overview, POST sessions/[id]/tracking | Clinic tab | Today | |
| Waiting tiles: held up, requests, offline papers, needs OPD day, new enquiries | admin/home | /admin | travel, overview, opd/papers, /admin/people | Each queue screen | Today | |
| To do list (concerns, tasks to check, logs due, reports, failed emails) | admin/home | /admin | GET /admin/home | Each queue | Today | |
| On VIBHA now, This week rows | admin/home | /admin | /admin/activity, /admin/this-week | Activity | Today | |
| Search students, people, batches (top icon) | admin/search | top search bar (also courses, sessions, pages) | /admin/students, people, cohorts | Clinic "Find a student", many list searches | Today (search) | App search has no courses, sessions or pages |
| Send a message (pen icon) | /compose (outside admin group) | /emails?folder=notify | POST /admin/messages | Messages, student page, batch page, list select | Messages | |
| Notifications bell | /notifications (outside admin group) | /notifications | /notifications | | Today | |
| Admin alerts: which notices reach this phone | admin/alerts | none found | GET/PUT /admin/push-preferences | | Settings | App only. 4 switches |
| "Session not tracked" alert (no switch) | push opens session | start banner on /clinic | none | Clinic start banner | Today | src/admin/push.ts |

### B. Students

| Feature | App screen now | Website | Server | Also at | New home | Note |
|---|---|---|---|---|---|---|
| Student list, filters, order | (tabs) admin/students | /students | GET /admin/students | Batch members, trackers, certificates | Students | |
| Select many: login link, pause, resume | admin/students | /students | students/[id]/login-link, lock, unlock | Student page | Students | |
| Select many: message | admin/students (and swipe) | /students | POST /admin/messages | Compose | Students | |
| Export: share or download list (CSV) | admin/students "Share the list" | /students download | none (built on device) | | Students | |
| Add students by email, first day, access, OPD yes/no | admin/students/new | /students/add | POST /admin/students/add | Batch page (web) | Students | |
| Import students from a spreadsheet file | MISSING | /students/add?way=file | web action | /tools says it moved | Students | |
| Make one student account by form | MISSING as a form (email paste only) | /students/add create form | web action createStudent | | Students | |
| Student page: status and "Next" step | /student/[id] (outside admin group) | /students/[id] | GET /admin/students/[id] | | Students | Tabs: OPD, Lectures, Login, Other |
| Student: attendance, cases, leaves left | /student/[id]?tab=opd | /students/[id]?tab=clinic | /clinic/admin/trackers | Progress, allowances | Students | |
| Student: lectures, progress, task results | tab Lectures | tab Overview/Activity | students/[id], /admin/learning/[id] | Teaching | Students | |
| Give or take away single lectures | tab Login | /students/[id] access | GET/POST students/[id]/lectures | Batch lectures | Students | Has Undo |
| Switch sections off, full or lectures only | tab Login | /students/[id], /access | students/[id]/access | Access for many, batch Settings (web link) | Students | |
| Access for many at once | admin/access | /access | GET/POST /admin/access | Students select menu, Students "More" | Students | |
| Phone: see device, allow one more change | tab Login | not sure (no web button found) | POST /admin/devices/allow-change | | Students | |
| Send login link (email, WhatsApp, share) | student menu, Next button, bulk | /students/logins, student page | students/[id]/login-link | | Students | |
| Login links list, copy setup link, who never signed in | partly: students filter (todo goes to ?flag=login) | /students/logins | web actions | Emails "Login emails" | Students | No one Logins screen in app |
| Copy login details | MISSING | student page side rail | web | | Students | |
| Pause / resume sign in | student menu, bulk | student page, logins | lock, unlock | | Students | |
| Edit details (name etc.) | tab Other "Edit details" | student page | students/[id]/details | | Students | |
| Edit login: change sign-in email, roll number | same sheet | student page | students/[id]/sign-in | Failed/bounced address fix | Students | |
| Ask for a clearer photo | student photo sheet | student page photo | people/[id]/photo-again | | Students | |
| Ask student to fill details again | MISSING | batch Members | web action reopenDetails | | Students | |
| Their doubts and concerns | tab Other | tab Overview | /admin/doubts | Doubts inbox | Students | |
| Their messages (emails, notices, replies) | tab Other | tab Messages | students/[id]/messages | Messages | Students | |
| Their activity, minutes per day, timeline | tab Other | tab Activity | students/[id] | Activity | Students | |
| Their certificates, give one | tab Other, menu | tab Credentials | /admin/certificates | Certificates | Students | |
| Course record PDF | tab Other | student page (not sure) | students/[id]/record/pdf | | Students | |
| End student (keep or delete all) | student menu | student menu, /remove | /admin/removal/[id]/remove, delete | Remove screen | Students | |
| Ended people: reopen, delete for good | admin/remove, ended student page | /remove | removal/[id]/restore, delete | Batches page (ended) | Students (Ended filter) | |
| Requests to delete an account | admin/remove | /remove | removal/requests/[id]/decline | | Students | Should also raise a Today item. It does not now |
| Delete test account, reset test password | MISSING | student menu (test accounts only) | web actions | | Settings-Maintenance | |
| Batches: make, rename, dates, course | admin/cohorts | /cohorts, /cohorts/[id] | cohorts/create, [id]/settings | Course people "New batch", search | Students | |
| Batch: members, progress, sent messages | admin/cohort/[id] | /cohorts/[id] | GET cohorts/[id] | | Students | |
| Batch: share lectures | admin/cohort/[id] | /cohorts/[id]?lectures | cohorts/[id]/lectures | Course lecture "who sees" | Teaching | |
| Move student between batches / add to another | Courses > Manage > People and batches > person | batch Members, student rail | courses/[id]/people | | Students | Hidden deep in app. Has Undo |
| Take out of one batch | same course people sheet | batch Members (with Undo) | courses/[id]/people | | Students | |
| Change a member's first day | MISSING (only set when adding) | batch Members | web action setJoinDay | | Students | |
| Batch session calendar file (.ics) | MISSING | batch Settings | GET /api/cohort-calendar | | Settings | Old style: dates typed by hand |
| Which batches I see | admin/cohorts | /cohorts | GET/POST /admin/batches | Clinic batch pills | Settings | |
| End, reopen, delete a batch | admin/cohort/[id] menu | /cohorts, /remove | removal/batches, cohorts/[id] | Remove screen | Students | |
| Activity: live, who is where, time use | admin/activity | /activity | /admin/activity | Today row, student page | Students | |
| Students who need help, message all | admin/activity?view=behind | /pulse | /admin/need-help | Today tile, filter in students, Nudge, batch "behind" | Today (queue) + Students filter | |
| This week against last week | admin/activity?view=week | /activity?view=week | /admin/this-week | Today row | Students | |
| Learning: each student | (tabs) admin/teaching, admin/learning/[id] | /learning | /admin/learning | Student Lectures tab | Teaching | |

### C. Certificates and letters

| Feature | App screen now | Website | Server | Also at | New home | Note |
|---|---|---|---|---|---|---|
| Give certificate (steps, preview, email) | admin/certificates/new | /credentials/studio | certificates/issue, preview, studio | Student menu, tab, letter requests | Students | |
| Certificate for anyone without account | admin/certificates/anyone | /credentials/studio?what=anyone | certificates/anyone(+preview) | | Students | |
| Issued list, PDF, public page, resend | admin/certificates | /credentials/issued | issued, [id]/pdf, resend | Student page | Students | |
| Correct and reissue, cancel (revoke) | admin/certificates | /credentials/issued | [id]/revoke, issue | | Students | |
| Drafts: make for who is eligible, issue | admin/certificates (types) | /credentials/types | types/[id]/drafts, issue-draft | | Students | |
| Give a badge, give all earned badges | admin/certificates | /credentials/studio?what=badge, types | badges/[id]/award, award-all | | Students | |
| Kinds of certificates and badges, rules | admin/certificates menu | /credentials/types | certificates/types | | Settings | |
| Who signs, signature images, email count | admin/certificates menu | /credentials/settings | certificates/settings, signatures | | Settings | |
| Send certificate emails held back | admin/certificates notice | issued, settings | certificates/send-waiting | Messages Waiting | Messages | |
| Letters, certificates, data requests | admin/course-requests | /credentials/requests | /admin/course-requests | More row | Today (queue) + Students | Not on Today now |
| Write and print a letter | admin/course-letter/[id] | /credentials/requests | course-requests/[id]/letter | | Students | |

### D. Clinic sessions and attendance (class days, not only OPD)

| Feature | App screen now | Website | Server | Also at | New home | Note |
|---|---|---|---|---|---|---|
| Day's sessions, batch pick, came/late | (tabs) admin/clinic | /clinic | overview | Today | QUESTION: map has no class place. Suggest Today + a Sessions page under Teaching | |
| Add session (one-off or weekly) | admin/clinic sheet, admin/clinic/timetable | /clinic, /clinic/timetable | POST sessions, timetable | 2 app forms | QUESTION (same as above) | |
| Month/week calendar, edit, cancel with Undo, put back | admin/clinic Calendar sheet | /clinic/timetable | sessions PATCH | Card "Change" | QUESTION (same) | |
| Weekly slots, stop repeating, move, take off | admin/clinic/timetable | /clinic/timetable | timetable, [id]/stop, apply | | QUESTION (same) | |
| Note to students for today | admin/clinic | /clinic (not sure) | PUT /clinic/admin/notes | | Today | |
| Start, stop, end, reopen tracking | session/[id], today cards | /clinic/session/[id] | sessions/[id]/tracking | Clinic banner | Today | |
| Show attendance code (QR) | clinic/code/[id] | /clinic/session/[id]/code | sessions/[id]/code | | Today | |
| Mark one by hand, time, on time, note | session/[id] | /clinic/session/[id] | sessions/[id]/attendance | | Today | |
| Mark everyone present / check all out | session/[id] | same | attendance/full, check-out-all | | Today | |
| Pick many: present, in/out at time, remove, late rule | session/[id] | same | attendance/bulk | | Today | Has Undo |
| Count everyone on time | session menu | same | attendance/on-time | | Today | |
| Share one session list (CSV) | session menu | same | attendance/csv | | Today | |
| Past sessions, share all in dates | admin/clinic/sessions | /clinic/attendance | attendance/sessions, attendance/csv | Calendar | QUESTION (same as sessions) | |
| Mark students online for classes, recent + undo | admin/clinic/online | /clinic/requests#online | clinic/admin/online, assign, undo | Requests screen link | OPD-Requests | It is for classes too: check the name |
| Leaves and cases allowed, extra cases, time of day | admin/clinic/allowances | /clinic/allowances and /clinic/opd?part=cases | PUT allowances, quotas, extras | OPD hub "Cases per student" | OPD-Rules | Two web pages |
| Attendance % needed for certificate | admin/clinic/trackers | /clinic/trackers | PUT attendance-min | | OPD-Rules | Applies to all attendance |
| Student progress list, remind logs due | admin/clinic/trackers | /clinic/trackers | trackers | Clinic find box, Today list | Students | |

### E. OPD

| Feature | App screen now | Website | Server | Also at | New home | Note |
|---|---|---|---|---|---|---|
| This week's OPD names, any day calendar | clinic/opd-hub | /clinic/opd-day | opd/schedule, plan | OPD board | OPD-Day / OPD-Month | |
| Put student(s) on a day; extra visit; instead of a day | clinic/opd-day | /clinic/opd-day | opd/round/[id]/place, opd/days | Board seat, student OPD tab, add students | OPD-Day | Has Undo |
| Move, pin, remove, "why this day", history | /student/[id]?tab=opd day sheet | /clinic/opd-board (student) | opd/days, why, history | Round preview, opd timetable | OPD-Day | Move exists 4 ways |
| Mark who came (OPD session) | clinic/session/[id] | /clinic/session/[id] | attendance/bulk | Today, hub | OPD-Day | |
| Approve / send back / refuse OPD case PDF; approve all; take back; remove and ask again | clinic/session/[id] | /clinic/session/[id], /opd-board/papers | opd/visits/[paperId], papers/[id]/review | clinic/papers | Today (queue) + OPD-Day | Has Undo |
| Present without PDF, absent (keep or take back cases) | session/[id] | same | attendance/bulk, visits | | OPD-Day | |
| Offline case papers: accept, send back, missing, late | clinic/papers?show=waiting | /opd-board/papers | opd/papers | Today tile, board link | Today (queue) + OPD-Day | |
| Move a paper to another case | clinic/papers sheet | /opd-board/papers | papers/[id]/relink | | OPD-Day | Has Undo |
| Remove old paper files | MISSING | /opd-board/papers | opd/papers/remove-old | | Settings-Maintenance | |
| Student's cases: see, add offline, correct, remove | clinic/cases/[id] | /opd-board/papers | opd/cases, cases/[id], case-logs | Student OPD tab | Students | |
| Leave, OPD leave, online requests: approve, decline, take back | clinic/requests | /clinic/requests | requests, requests/decide | Today, clinic button, hub | OPD-Requests (count on Today) | Has Undo. One batch at a time |
| Needs an OPD day list | clinic/requests, Today | /clinic/requests | requests | | OPD-Requests | |
| Days away for a student (add, approve, change, remove) | student OPD tab | /opd-board (student) | opd/away-ranges | Requests | OPD-Requests | |
| OPD list, start/end dates, last day to change | clinic/rules | /opd-board?view=list | opd/list, engine, start-rules | Hub, not-doing lists | OPD-Rules | |
| Clear all preferences (typed confirm, undo window) | clinic/rules | /opd-board | opd/prefs-clear(+undo) | | Settings-Maintenance | |
| Automatic planner: mode, plan now, apply, discard | clinic/rules | /opd-board (rules) | opd/engine, runs | | OPD-Rules | |
| Planner numbers, hold days, MMCQ paper, weekly run | clinic/rules | /opd-board?view=rules | opd/engine | | OPD-Rules | |
| Reminder and short-notice emails, words, test send | clinic/board (lower part) | /opd-board?view=emails | opd/email-reminders | | OPD-Rules | Hard to find in app |
| Not doing OPD: add back | clinic/teams, trackers | teams, trackers | opd/list | Student sheet switch | Students | |
| Ask students their choices; open, close, extend, remind, invite list, fill for one | clinic/schedule?tab=prefs | /clinic/schedule | opd/round, round/[id] | | OPD-Month | |
| Pick team leads | schedule?tab=leads | /clinic/schedule?tab=leads | round/[id] | Teams screen also picks leads | OPD-Month | |
| Make schedule (seats, dates, per date changes) | schedule?tab=make | /clinic/schedule | round/[id]/make | 3 makers, see list 2 | OPD-Month | |
| Review: move, swap lead, take out; publish; undo publish | schedule?tab=preview | /clinic/schedule | round/[id]/preview, publish | | OPD-Month | Has Undo |
| Published schedule: live changes, add student, resend | schedule?tab=published | /clinic/schedule | round/[id]/live | | OPD-Month | resend: not sure app uses it |
| Old OPD timetable: seats per weekday, generate, move, publish | clinic/opd | /clinic/opd | opd/settings, generate, publish, move | Hub "OPD days and seats" | QUESTION: keep or retire? Replaced for team batches | |
| Teams: make, rename, delete, move, lead, times, update schedule | clinic/teams | /clinic/teams | opd/teams, times | Schedule leads | OPD-Month | |
| Team schedule by day | clinic/teams | /clinic/teams?schedule | opd/teams | | OPD-Month | |
| Message one team | MISSING | /clinic/teams "Message team" | web action | | Messages | |
| Team updates: reply, remove | clinic/team-updates | /clinic/team-updates | team-updates, replies | Teams screen button | Messages | |
| Travel pairs, link, unlink, "travel together, days apart" | clinic/board, student sheet, travel | /opd-board, /clinic/travel | opd/pairs | | OPD-Month | |
| Travel: who comes with whom, guests | clinic/travel | /clinic/travel | /clinic/admin/travel | | OPD-Day | |
| Held up today (late) | Today tile, clinic/travel | /clinic/travel | travel | | Today | |
| Offer extra days, give slots | MISSING | /opd-board?view=extras | opd/extras | | OPD-Month | |
| Board: all students with chips (lists), week seats, planning notes, priority | clinic/board | /opd-board | opd/board, students/[userId] | Hub, student OPD tab | OPD-Month (notes on Students) | |
| Undo publish / recent planner changes | schedule, rules | same | | | OPD-Month | |

### F. Teaching

| Feature | App screen now | Website | Server | Also at | New home | Note |
|---|---|---|---|---|---|---|
| Courses: new, rename, draft/open | admin/lessons | /courses, /courses/[id] | /admin/courses | Teaching row | Teaching | |
| Delete a course | MISSING | course menu | web deleteCourse | | Teaching | |
| Lecture: add, upload, replace video, title, notes, week | admin/lessons, lecture-add | /courses/[id] | lessons, upload, video, details | | Teaching | |
| Lecture: open, coming soon, close, hide | admin/lessons | /courses/[id] | PATCH lessons/[id] | | Teaching | |
| Delete a lecture | MISSING | /courses/[id] | web action | | Teaching | |
| Order of lectures | Manage sheet (Up/Down) | /courses/[id] drag | courses/[id]/order | | Teaching | Has Undo |
| Who sees a lecture (batch) | lecture-add, cohort page, student | /courses/[id], /cohorts/[id] | cohorts/[id]/lectures | 3 places | Teaching | |
| Watch as a student | only via View as student | lecture list button | none | | Teaching | |
| Course files and links | Manage > Files and links | /courses/[id] | courses/[id]/materials | | Teaching | Has Undo |
| Course people, enrol, new batch | Manage > People and batches | /courses/[id] | courses/[id]/people | Batches | Teaching (moving batch goes to Students) | |
| Task on a lecture incl quiz, default task, show/hide | admin/lessons | /courses/[id] | lessons/[id]/task, task-default | | Teaching | |
| Tasks to check: accept, redo, reject, reopen, marks, accept many | admin/review | /submissions, /submissions/review/[id] | /admin/submissions/* | Today list, student page | Today (queue) + Teaching | |
| Remind who has not sent | admin/review?lesson= | /submissions | submissions/remind | Nudge | Teaching | |
| Export task results (CSV) | not found | /submissions | web | | Teaching | src .../submissions/review-csv.ts |
| Written answers marking | admin/written | /submissions/written | /admin/written | | Today (queue) + Teaching | |
| Class view: hardest modules, mix-ups | admin/teaching?view=class | /learning | /admin/learning | | Teaching | |
| Leaderboard (all students, batch, order) | admin/leaderboard | /leaderboard (not under /admin) | GET /leaderboards/[board] | Teaching row | Teaching | No admin "leaderboard settings" found. Only the "rankings" on/off per student or batch |
| Lab work: records, numbers, report | admin/lab, lab/[userId]/[exp] | /lab, /lab/[userId]/[exp] | /admin/lab | | Teaching | |
| Lab experiments: show/hide, checked | admin/lab/experiments | /lab/experiments | lab/experiments | | Teaching | |
| AI practice cases: keep, remove, restore | MISSING | /ai-cases (no menu link found) | web | | Teaching | Ask: still wanted? |
| Practice patient sessions review, faculty comment | MISSING | /sim-review (hidden in menu) | /api/admin/sim-corrections (not sure) | | Teaching | Ask: still wanted? |
| Medicines editor | none | old editor redirects away | /api/psychopharm | | QUESTION: no live editor anywhere | |

### G. Messages, calls, admissions, forms

| Feature | App screen now | Website | Server | Also at | New home | Note |
|---|---|---|---|---|---|---|
| Inbox: doubts, concerns, email replies; reply | admin/messages, thread/[id] | /emails?folder=inbox | /admin/inbox, emails/[id]/reply, read | Doubts screen | Messages | |
| Archive an email reply | MISSING | /emails inbox | web setArchived | | Messages | |
| New message: students, batch, everyone; also email | /compose | /emails notify tab | POST /admin/messages | | Messages | |
| Designed email (rich text, plain/formatted, test send, pick by filter) | MISSING | /emails compose | web sendCampaignEmail | | Messages | |
| Sent list with opened count | admin/messages Sent | /emails | /admin/messages | Batch Messages | Messages | |
| Email delivery and open/click list | MISSING | /emails Sent filters | web | | Messages | |
| Waiting emails (over daily limit): send | admin/messages?tab=waiting | /emails?folder=waiting | emails/waiting | Certificates, forms, enquiries notices | Messages | |
| Addresses that bounce: correct | same tab | /emails | emails/address | | Messages | Also changes login email |
| Failed emails: send again, clear | admin/failed-emails | /emails?folder=failed | emails/failed/* | Today, More | Messages (count on Today) | |
| Nudge students (PDFs, work, attendance, any) | admin/nudge | /nudge | /admin/nudge | Need help tile, student page | Messages | |
| Doubts: answer, AI draft, hide/show | admin/doubts, doubt/[id] | /doubts, /doubts/[id] | /admin/doubts/* | Inbox, student page | Messages | |
| Reported doubts: mark handled | admin/doubts?view=reported | /doubts?view=reported | wall-reports | Today | Messages | |
| Calls: coming, how did it go, take back, note, cancel | admin/calls | /calls | /admin/calls, decide | More count | Today (queue) + Messages | Not on Today now |
| Calls: your hours, days off, pause booking | admin/calls | /calls | PUT /admin/calls | | Settings | |
| Enquiries pipeline: stages, follow up, notes, paid, undo paid | admin/people, person/[key] | /people, /people/[id] | /admin/people/* | Today tile, search | QUESTION: map has no Admissions. Suggest Students > Enquiries | |
| Email or WhatsApp many enquirers | admin/people | /people | people/email, whatsapp | | QUESTION (same) | |
| Invite / make them a student | person/[key] "invite" | person page "convert" | people/[key]/invite | | QUESTION (same) | not sure both do exactly the same |
| Enquiry form messages | admin/people tab "Form messages" | /enquiries goes to /people | /admin/people | | QUESTION (same) | |
| Forms builder: make, change questions, order, rules, copy, close, delete | admin/forms, form-edit | /forms, /forms/new, /forms/[id]/edit | /admin/forms/* | | QUESTION: suggest Messages > Forms | |
| Form answers, pick, email them, send waiting, share link | admin/form/[id] | /forms/[id] | forms/[id]/email | | QUESTION (same) | |
| One contact across forms | MISSING as a page | /forms/contacts/[id] | web | Person page | QUESTION (same) | |
| Export form answers | not found in app | /forms/[id] (not sure) | web | | QUESTION (same) | looked in forms.tsx |
| Where visitors stop (funnel) | MISSING | /requests | web | | Settings-Maintenance | |

### H. Settings, account, technical

| Feature | App screen now | Website | Server | Also at | New home | Note |
|---|---|---|---|---|---|---|
| What students can open (switches), Undo | admin/switches | /flags | /admin/switches | | Settings | |
| Admins: change role | admin/admins | /management | /admin/admins/[id]/role | System has a web link | Settings | |
| Admins: add new, resend link, remove | MISSING | /management | web | | Settings | App has role change only |
| Devices signed in, sign out others | admin/devices | /settings | devices/mine | /settings has own settings | Settings | |
| This phone: look, text, PIN, notifications | /settings (outside admin group) | /settings | /settings | | Settings | |
| Help | /help | not sure | | | Settings | |
| Test mode: on/off, open as test student, reset data | admin/test-mode | header switch and bar | PUT /test-mode, POST /test-mode/reset | More row, strip, bar | Settings-Maintenance | |
| View as student, back to admin | More > View as student | admin More, Me toggle | none (on device) | | Settings | |
| Support keys: make, change, stop, old key off, recent uses | admin/system | /tools | /admin/system/support-keys | | Settings-Maintenance | |
| Database updates waiting | admin/system | home/infra (not sure) | /admin/database-steps | | Settings-Maintenance | |
| How full storage is | admin/system | /infra, Today warning | /admin/system | | Settings-Maintenance | |
| AI providers and use | MISSING | /infra | web | | Settings-Maintenance | |
| Log out | More | menu | | | Settings | |

"Maintenance": I found no maintenance-mode feature. If the new map means a "site under maintenance" switch, it does not exist yet.

### 1. On the website, missing in the app
Proven by no screen or call in apps/mobile:
1. Message one OPD team (web clinic/_ui/teams.tsx "Message team").
2. Offer extra days (web opd-board?view=extras). App "extras" is only extra cases.
3. Remove old paper files.
4. Designed email, test send, archive a reply, delivery/open/click list.
5. Import students from a spreadsheet; single create-student form.
6. Delete a lecture; delete a course.
7. Add, resend link to, or remove an admin.
8. Ask a student to fill details again; change a member's first day; batch calendar file.
9. Copy login details; full Logins page.
10. Delete test account; reset test password.
11. Where people stop; AI providers.
12. AI practice cases review; practice patient review (web pages are hidden too).
13. Task results CSV; forms contact page.
App only (not found on web): admin push alert switches; allow one more phone change (not sure).

### 2. Same thing in several places
- Put or move a student on an OPD day: opd-day, student OPD tab, board seat sheet, published schedule, old timetable "Move".
- Make an OPD schedule, 3 systems: old seats generate/publish (clinic/opd), rounds (clinic/schedule), automatic planner (clinic/rules). Teams also has "Update schedule".
- Approve OPD cases: session page, clinic/papers list, papers review sheet, web opd-board/papers.
- Leads: schedule "leads" tab and Teams "Pick leads".
- OPD list on/off: rules list, student sheet switch, not-doing-OPD on teams and trackers, add students.
- Cases per student: allowances screen, web /clinic/opd?part=cases.
- Add a session: clinic "Add session" sheet and timetable "New session" (two different forms).
- Find a student: top search, students tab, clinic find box, trackers, plus search boxes on most lists.
- Who is behind: Need help, students "Needs" filter, Today to-do flags, batch "behind", learning "behind", trackers chips.
- Messaging: compose, nudge, need help "Message all", team reply, forms email, enquirers email, OPD reminder emails.
- Doubts: doubts screen, inbox, student page, Today.
- Certificates: certificates screen, student menu, student tab, letter requests.
- Lecture access: course lecture, batch lectures, student lectures.
- Section switches: platform switches, access for many, one student.
- Progress numbers: trackers, student page, learning, batch, activity week.
- End/reopen people: student menu, batch menu, Ended screen, batches page.
- Test mode: More > For the technical side > Test mode, strip, bar.

### 3. Dead or switched off (with proof)
| Thing | Proof |
|---|---|
| Supervision sign-offs in app | src/admin/screens/review.tsx comment "switched off on the website"; exported as SupervisionSignOffs only. Web flags/page.tsx RETIRED includes "supervision". Server route /admin/review/signoffs still exists |
| Retired switches: modules, rounds, learning_profile, personalised_patients, decoder, knowledge_tutor, peer_roleplay, supervision, skills_passport, checkin | flags/page.tsx RETIRED, hidden from the list. (This hides the switch; not proof every page is gone) |
| Old medicine editor | psychopharm-review, [table] and psychopharm/editor/[drug] pages only redirect. _v2/medicine-editor.tsx is kept but hidden |
| App redirect-only routes | admin/inbox, admin/insights, admin/clinic/leaves, admin/wall-reports, admin/clinic/board/[id] |
| Web redirect-only pages | /inbox, /enquiries, /wall-reports, /credentials, /psychopharm* |
| TestModeSection (app) | exported in src/admin/test-mode.tsx, no importer |
| "Catch up" of old case logs (app) | boardCalls.catchUp in src/clinic/plan-api.ts, no screen calls it |
| Old OPD timetable for team batches | clinic/admin/opd.tsx: "the case-based timetable is retired" when teams are on. Still live for other batches |
| /sim-review, /ai-cases | not dead (pages load) but not linked: nav-config marks sim-review hidden; no menu link for ai-cases |

### 4. Six jobs, exact taps today (from app open on Today, Super Admin)
Typing and scrolling are not counted as taps.

1. Approve a leave request: **2 taps**
   1. Today: tile "Requests" (shows only if something waits; with more batches it has the batch name).
   2. Requests: "Approve" on the row ("Approve together" if they travel as a pair). Undo is in the toast.
   Without the tile: Clinic tab, "Requests", "Approve" = 3.

2. Approve one OPD case paper: **2 taps** (3 if you open the PDF)
   1. Today: the blue "OPD" tile (day over, not marked), or "Mark who came" on today's session card.
   2. Session: (optional "Open PDF") then "Approve" on the student's row. One more confirm if you had marked them absent.
   Long way: Clinic tab, "OPD", "OPD attendance", the session, "Approve" = 5.
   Paper of an offline case: Today tile "Papers of offline cases", the paper, "Accept" = 3.

3. Mark a class present for all but two: **6 taps** (I read "discussion" as a class session; there is no "discussion" kind in the code)
   1. Today: "Who is in" on the session.
   2. "Pick students".
   3. "Pick all N".
   4. Untick student 1.
   5. Untick student 2.
   6. "Mark present". Undo in toast.
   Not offered before the session starts.
   Other way: "Mark everyone present", choose, confirm, then fix two one by one = about 10.

4. Move a student to another OPD day: **6 taps** (7 if the session is full)
   1. Today: search icon.
   2. Type the name, tap the student. Page opens on OPD tab (if full access and in a batch).
   3. Tap the OPD day.
   4. "Move to another day".
   5. Pick the date on the calendar.
   6. Pick the session. It moves at once.
   (plus "Add anyway" if full.)

5. Message one team: **no direct way in the app**
   Today: pen icon, "Pick students", tick each member (names only, no team filter), "Done", type title and message, "Send". = 4 taps + one per member (team of 5 = 9 taps). You must already know who is in the team.
   Only other way: Clinic > OPD > Set up OPD > Teams > Team updates > "Reply to team", and only if that team has posted an update.
   Website: Teams page, "Message team" (one button).

6. Find one student and see cases left: **2 taps**
   1. Today: search icon. 2. Type name, tap student. The OPD tab shows "cases done of total" and leaves left. "Cases left" is not written: you subtract.
