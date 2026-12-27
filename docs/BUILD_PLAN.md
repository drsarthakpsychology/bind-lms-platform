# Building the new app: the running plan

One place for what is built, by whom, and what is left. The design is in `VIBHA_BRIEF.md`; every feature and its new home in `FEATURE_MAP.md`; the screen plans in `docs/plans-next/`. The main session keeps this page true.

## How the new app stands beside the old one

- The new app is its own tree: routes in `apps/mobile/app-next/`, code in `apps/mobile/src/next/`. `VIBHA_LOOK=next` makes the build use it (the expo-router `root` setting in `app.config.ts`). Without it the app is exactly today's.
- It shares with today's app: `src/api` (client, queries, offline queue), `src/auth`, `src/push`, `src/lib`, `src/study` and other logic without a look. It never imports `src/ds`, `src/theme` or a screen of the old app. If logic sits inside an old screen, move it to a plain file both can use.
- At the switch the old tree is stored for a week, then deleted.
- Kavya sees it as a web build with the mock server: `EXPO_PUBLIC_API_MODE=mock VIBHA_LOOK=next npx expo export -p web`. Invented people only.

## Rules for every builder

1. Own worktree, own files. The kit (`src/next/kit`) belongs to one builder; ask for a missing part, do not copy one into a screen.
2. A screen is done when it has: loading, empty, error, no internet, one item, many items, very long names, night, large text (100, 130, 160 and 200 percent), 320 to 430 wide, tablet, less movement, screen reader names.
3. Every action changes all places it belongs to (`docs/plans-next/connections.md`). Queries to refresh are named in one shared list, not in the screen.
4. Words come from the plans. Medicines and case text are never retyped.
5. Something the server can not do yet: build the screen against a typed contract in `src/next/api/`, with the mock answering, and write it in the table "Waits for the server" below. Never pretend in the live mode: the part is hidden there until the server has it.
6. Checks: `gate.sh tsc-app`, `gate.sh jest` for your files, `gate.sh eslint-app`, pictures opened and judged.

## Order

| Step | What | State |
| --- | --- | --- |
| 1 | Kit, frame, tab bars, web preview | started 26 December |
| 2 | Kavya's side: Today, OPD, Students, Teaching and sessions, Messages, More | after the kit |
| 3 | Student side: Today, OPD day, sessions, Clinic, Learn, Medicines, Practise, Me | after his yes to step 2 |
| 4 | Phone browser, then computer | later |

## Server work

| # | What | State |
| --- | --- | --- |
| 1 | A clock that keeps time | being built |
| 2 | A notice also refreshes the open app | waits |
| 3 | One number "something changed" | waits |
| 4 | Notices wait 10 seconds | started |
| 5 | Reached, left, late | started |
| 9 | No OPD Present without papers, except his 0 cases | started |
| 10 | One queue for his Today | started |
| others | See `docs/plans-next/connections.md`, part G | waits |

## Waits for the server

| Screen | Part | Contract file |
| --- | --- | --- |
| Medicines | All 67 pages in one answer, so a phone keeps them at once. Until then the app fetches them one after another, slowly | none needed, `src/next/medicines/data.ts` |
| Lab: reflection | The words stay on the phone, as on the website. The server only stores that one was written | `src/next/lab/data.ts` |
| Messages, designed email | Pictures from the phone (they need a public place on the server), a line between two parts, and the list of designed emails sent before. The rest is live: POST /admin/emails/designed | `src/next/api/messages.ts` |
| Messages, inbox | `lastReplyAt` on a doubt row, so a student who wrote again waits from that moment, not from the first question | same |
| Messages, sending | Reminders (nudge), email replies and team replies need protection against a double send, then they can wait without internet too | same |
| Student, OPD day and Today | "I have read it" on a cancelled OPD (GET, POST `/clinic/opd/day/read`) | `src/next/api/day.ts` |
| Section, note, Saved | Lines kept with the highlighter: `GET` and `PUT /study/lines` | `src/next/api/learn.ts` |
| Lecture | The one subject Kavya chose for a lecture: `GET /lectures/:id/subject` | `src/next/api/learn.ts` |
| Me, My journey, My record | The day of each stamp, hours by kind, reflections still to write (GET /me/stamps) | src/next/api/me.ts |
| The last day | Line from Kavya and three questions (GET, POST /me/finish) | src/next/api/me.ts |
| The Sunday note | GET /me/sunday | src/next/api/me.ts |
| My character, leaderboard | GET, PUT /me/character | src/next/api/me.ts |
| Delete my account | See that it is asked, take it back (GET, DELETE /me/deletion-request) | src/next/api/me.ts |
| Report a problem | The picture of the page (POST /me/problems). The phone also needs a part that takes the picture | src/next/api/me.ts |
| Journal | Remove an entry (DELETE /journal/:id) | src/next/api/me.ts |
| Admins | Who was added and has not come in yet (`waiting` in GET /admin/admins). Without it the link can not be sent again from the phone | `src/next/api/settings.ts` |
| Storage and keys | How full videos and papers are, computer helpers, where visitors stop, the Monday line | `src/next/api/settings.ts` |
| See it as a student | Reset the test login, delete the test account | `src/next/api/settings.ts` |
| Students, one student | Next OPD, cases and sessions of everybody in one answer, "can miss 2 more" (sessions only), late today, the leave asked, often late | `Student`, `StudentPage` (today put together from four routes) |
| Details and login | Change the first day; ask to fill the details again; move to another batch and keep the first day | `save({ firstDay })`, `askDetails`, `move` |
| One student | A note only Kavya sees | `setNote` |
| Days and sessions | Why it is this day, and keeping one day fixed in a published schedule | `dayFixed`, `DayRow.why` |
| Add students | Names and mobiles from a spreadsheet (the server takes emails only) | `AddBody.people` |
| Letter | Hours by kind, corrected and approved, the hours of one OPD day | `Letter.hours`, `saveLetter` |
| Kinds and signatures | Make a new kind with a rule in plain words | `makeKind` |
| Students | The email to a quiet student by itself, and "Email sent Thursday" | `Student.already` |
| Today, Good to know | Quiet lines: tomorrow 6 come and all have read it, the line every Monday (`lines`) | `src/next/api/today.ts` |
| Find | Next OPD and cases in a student row of the list | `/admin/students` |
| OPD | Everything from `api-server-day.md` (what to bring, steps, reflections, more days, new days after a cancel, seats of one day) is wired and shows by itself when the server has it | `src/next/api/opd-live.ts` |
| OPD | "Came" before the papers are there: kept only on his phone | `opd.ts` markDay |
| OPD | How many have read a cancel; often late; public holidays | `opd.ts` told, oftenLate, holidays |
| OPD | All running batches in one view | `opd.ts` can.allBatches |
| OPD | Open an extra day and ask those who are behind (the server has offers, but not for chosen students) | `opd.ts` openDay |
| Requests | What a yes does, before he says yes | `opd.ts` Ask.then, can.askDetails |
| Schedule, Check | One more visit inside a plan that is not published | `opd.ts` editPlan "add" |
| Teams | Make an empty team by hand | `opd.ts` makeTeam |
| OPD settings | The messages by themselves, one switch and own words for each (only the weekly email has it); hours for one OPD day | `opd.ts` auto, opdHours |
| Teaching, One session, The class | The mistake many share, for one batch. `GET /clinic/admin/mistakes?cohort=`. Until then the whole school is shown | `src/next/api/teaching.ts`, `has.mistakes` |
| Sessions | A calendar link that updates itself. `GET /clinic/admin/calendar-link` | `src/next/api/teaching.ts`, `has.calendar` |
| One lecture | One line to a subject. `GET, PUT /admin/lessons/:id/line` | `src/next/api/teaching.ts`, `has.line` |
| Lectures | How many watched each lecture. `GET /admin/lessons/watched` | `src/next/api/teaching.ts`, `has.watched` |
| Student, leaderboard | The new weekly 100 (50 right answers, 25 mistakes fixed, 25 helping), old weeks counted again, the all time board, a place with neighbours (GET /leaderboards/week). Until then the live app shows the present board with the server's own words for its parts, and no All time | `src/next/api/practise.ts` (`Board`) |
| One session, One lecture, One course | Leaving, the question, what students heard, undo of Start, deleting: finished on agent/day-life, agent/server-day and agent/server-live. The screens use those routes and hide the part on an older server | `src/next/api/teaching.ts` |
| Details and login | The login link itself, to copy for WhatsApp: POST /admin/students/:id/login-link only emails it | `loginLinks` |
