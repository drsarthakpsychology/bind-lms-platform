# At once, sessions, messages, settings: the server routes

26 December 2026. All under `/api/app/v1`. Every answer is `{ "ok": true, "data": ... }`; below is `data`. Times are UTC, dates and "HH:MM" are clinic time. Types: end of `src/lib/app-api/contract.ts`, same names in the app's copy.

**First:** paste `supabase/migrations_pending/2026_12_27_live.sql`. Before that everything works as today: `/live` says `ready: false`, and the few taps that need the new tables answer 503 with `details.reason: "not_ready"`. All other settings live in `admin_settings`, which exists.

## 1. At once

### GET /live
Type `LiveNumber`. Signed in. An admin may add `?cohort=`. The website has the same answer at `/api/live`.

```json
{ "v": 1, "ready": true, "n": "48213", "every": 10, "closed": false }
```

- `n` is a text to compare, never to read. It moved: fetch what the screen shows again.
- `every` is seconds until the next question. The server may raise it. Closed: 60.
- Student: moves for the student's own things, the travel partner's taps and the batch's sessions. Another student scanning in does not move it. Admin: moves for everything of the batch asked for, or of all batches.
- Phone: `useLive(keys)` in `apps/mobile/src/lib/live.ts`.
- A new table joins in with one line in its own database step: `select public.live_watch('my_table');`. It needs `user_id`, and `cohort_id` or `session_id`.

**Measured for 200 phones** (this route with a stand-in database, the number itself on a local Postgres 16): 20 questions a second. One database read each, 0.5 ms; five more reads once a minute for each phone. 0.7 ms of server time each. An unchanged answer has no body. If all 200 keep a live screen open for 2 hours a day that is 144,000 calls a day. Raise `LIVE_EVERY` in `src/lib/live/number.ts` to ask less, no new app needed. Twenty scans in the same instant: 11 ms each instead of 1.5.

## 2. Sessions

### Switch first
Notices of a started session are **off** until `session_notices` is on (part 5). Off: nobody is told, as today.

### POST /clinic/admin/sessions/:id/tracking
New action `{ "action": "undo_start" }`: back to not started, while nobody is in and nobody was told. Else 409, `details.reason`: `someone_in` or `told`.

Every answer of this route, and `GET .../attendance`, may carry `steps` (`ClinicSessionSteps`):

```json
"steps": { "on": true, "undoUntil": "2026-12-29T05:30:10.000Z", "told": 0, "reminded": 0, "asked": 0,
  "notIn": [{ "userId": "...", "name": "Dev Shah" }] }
```

- Start: phones ring after 10 seconds, if it still runs. 10 minutes: "You are not in yet". 20 minutes: "The session started at 11. Are you coming?". Not to those in, on leave, or online. Each once for each session, ever. The clock looks every 5 minutes, so 10 can be up to 15.
- `notIn` after End: the names who did not come. While open: who is not in yet.

### POST and PATCH /clinic/admin/sessions
New, optional: `"sort": "discussion" | "class" | "role_play"`. In every session answer once set. `kind` stays what it is for older apps.

### GET /clinic/sessions/:id/online
`ClinicOnlineInfo`. Join opens the link. Only the code shown in the call marks the student in.

```json
{ "v": 1, "ready": true, "sessionId": "...", "title": "Mood disorders", "link": "https://meet.example.com/abc", "joinedAt": null, "inAt": null, "outAt": null, "open": true }
```

### POST /clinic/sessions/:id/online
- `{ "action": "join", "attemptId": "join-0001" }`: keeps when the link was opened. **Never attendance.** Answers as GET.
- `{ "action": "join", "attemptId": "join-0001", "code": "K7M2QX" }`, or `"token"` from the QR: also marks IN. A wrong code is refused as when scanning.
- `{ "action": "leave", "attemptId": "left-0001", "code": "K7M2QX" }`: marks OUT with the code. Without a code use `POST /clinic/sessions/:id/leave`.

## 3. Messages

### POST /admin/messages
As before, plus:

```json
{ "to": "team", "toId": "<team id>", "title": "Room change", "body": "Come to room 3.", "alsoEmail": false }
{ "to": "opd_day", "toId": "<batch id>", "date": "2026-12-30", "batch": "evening", "title": "OPD at 5", "body": "Bring case sheets." }
{ "to": "cohort", "toId": "<batch id>", "title": "Tomorrow", "body": "Read Mood first.", "when": "tomorrow_9", "askRead": true }
```

Answer `AdminSendResult`, new: `emailQueued` and `scheduled: { "id": "...", "at": "2026-12-27T03:30:00.000Z" } | null`. A message for tomorrow goes to who is in the group tomorrow.

### GET /admin/messages/scheduled, DELETE /admin/messages/scheduled/:id
```json
{ "v": 1, "ready": true, "items": [{ "id": "...", "title": "Tomorrow", "text": "Read Mood first.", "to": "Cohort 2", "at": "2026-12-27T03:30:00.000Z", "alsoEmail": false, "askRead": true, "error": null }] }
```

### GET /admin/messages/:batchId
`AdminSentMessage`. Not opened first.

```json
{ "v": 1, "batchId": "...", "title": "OPD at 5", "text": "Bring case sheets.", "sentAt": "2026-12-26T06:10:00.000Z", "askRead": true, "total": 3, "opened": 2, "read": 1, "quiet": false,
  "people": [{ "userId": "...", "name": "Dev Shah", "openedAt": null, "readAt": null, "email": "arrived" }] }
```
`readAt` is the tap on I have read it. `email`: `sent`, `arrived`, `opened`, `came_back`, `failed`, `waiting` or null. `quiet`: two days old and someone has not opened it.

### POST /notifications/:id/have-read
`{ "readAt": "2026-12-26T06:20:00.000Z" }`. `GET /notifications/:id` says `"haveRead": { "asked": true, "at": null }` when it was asked.

### POST /admin/doubts/reply-many
`{ "ids": ["...", "...", "..."], "text": "No. Ask first about the kidneys." }` answers `{ "sent": ["...", "..."], "failed": [{ "id": "...", "message": "That doubt is gone." }] }`. At most 20.

### POST /admin/doubts/:id/hide
New, optional: `"reason": "It names a patient."`. With a reason the writer is told, kindly, and open reports about it are closed. Without one it stays silent, as today. Answer: `{ "hidden": true, "told": true }`, without a reason only `hidden`.

### Team messages
A team message is an email too only when the admin says so (`alsoEmail`). On the website: a tick, off at first.

### Many papers
Nothing new to call: the first paper rings, the next ones within 10 minutes only raise the number in the same notice ("3 case PDFs to accept").

### POST /admin/emails/designed
`{ "action": "check" | "test" | "send", "subject": "...", "parts": [...], "to": ... }`. Parts, in order: `{ "kind": "heading", "text": "New batch" }`, `{ "kind": "text", "text": "Hello {{first_name}}" }`, `{ "kind": "picture", "url": "https://...", "alt": "The building" }`, `{ "kind": "button", "label": "Open", "url": "https://..." }`. Or `"html"` instead of `parts` for a ready design. `to` as in messages: everyone, cohort, course, students, team, opd_day.

- check: `{ "html": "...", "problems": ["Button 1 has no link."], "people": 24, "leftToday": 62 }`
- test: `{ "sent": true, "message": "Test sent to your own email." }`
- send: `{ "sent": 20, "waiting": 4, "failed": 0, "alreadySent": 0 }`. Problems: 400 with `details.problems`.

### POST /admin/inbox/emails/:id/archive
`{ "archived": true }` answers the same.

### GET and POST /admin/lessons/:id/delete, /admin/courses/:id/delete
GET, `AdminDeleteWarning`:

```json
{ "title": "Bipolar disorder", "watched": 14, "handIns": 9, "tasks": 1, "lectures": 1, "allowed": true, "instead": "hide",
  "lines": ["14 students watched it. That record goes too.", "9 pieces of work go too.", "It cannot come back."] }
```
POST `{ "confirm": "Bipolar disorder", "handIns": 9 }`. Title typed exactly, and the number that was shown; more work since then: 409, `details.reason: "changed"`. A course with work sent in: `allowed: false`, set it to draft. Answer `{ "deleted": true }`.

### POST /admin/admins, POST /admin/admins/:id/resend
`{ "email": "neha@example.com", "role": "view_admin" }` answers `{ "added": true, "setupUrl": "https://..." }`. Email of a student: 409, `details: { "reason": "is_student", "name": "Asha Rao" }`, "Asha Rao is a student here. Make them an admin?". Send again with `"studentToo": true`. Resend answers `{ "sent": true }`.

## 4. Settings

### GET and PUT /admin/closed
`AdminClosed`:

```json
{ "v": 1, "closed": false, "message": "We are repairing the app. Your work is safe. Please come back at 4.", "backAt": null, "since": null,
  "students": 48, "usingNow": 6, "warnings": ["OPD starts at 5 pm.", "Scanning is open in Mood disorders."] }
```
PUT `{ "closed": true, "message": "...", "backAt": "2026-12-26T10:30:00Z", "anyway": true }`. Warnings without `anyway`: 409, `details: { "reason": "running", "warnings": [...] }`. Open again: `{ "closed": false }`.

While closed, for students only:
- `GET /config` has `"closed": { "message": "...", "backAt": "..." }`, else null.
- The next OPD, the own account, notices, sign in and devices work. Any other read: 403 `forbidden`. Any write: 500 `server_error`, so phones keep it and send it later. Both carry `details: { "reason": "closed", "message": "...", "backAt": "..." }`.
- Reminders to students wait. At `backAt` the admins get one notice, "Open the app again?". It never opens by itself.
- Admins are never stopped. If the setting cannot be read, the app is open. `APP_CLOSED_IGNORE=1` on Vercel opens it for everyone.

### Days off
`GET /me/calls` and `GET /config` have `"replyLine": "Sent. Kavya replies between 11 and 5, sometimes later."` On a day off: `"Kavya is away and is back on Monday."` Hours: `PUT /admin/reply-hours { "from": "11:00", "to": "17:00" }`.

### GET /admin/changes?before=
`{ "v": 1, "items": [{ "id": "...", "at": "...", "who": "Neha", "me": false, "line": "Changed what students can open" }], "next": null }`. 40 at a time. `?others=1` leaves out the own ones.

### One line every Monday
A notice to each Super Admin from 9 on Monday: "All fine. 62 percent of storage used, 3 emails did not arrive." Once a week.

### POST /admin/removal/requests/:id/decline
New, optional: `"reason": "Your batch ends in two weeks. Ask again then."`. The student gets a notice and an email with it. Without a reason: as today, silent.

## 5. Switches, all off at first

### GET and PUT /admin/app-switches
```json
{ "v": 1, "switches": [
  { "key": "session_notices", "on": false, "name": "Tell students when a session starts", "ready": true },
  { "key": "attendance_sessions_only", "on": false, "name": "Attendance counts sessions only", "ready": true },
  { "key": "points_v2", "on": false, "name": "New points rule", "ready": true } ] }
```
PUT `{ "key": "points_v2", "on": true }` answers the same.

### GET /admin/compare?what=attendance&cohort=, ?what=points&cohort=
`AdminCompare`. Works with the switches off.

```json
{ "v": 1, "what": "points", "week": "2026-12-21", "exact": false, "note": "Weeks before 27 December are counted from the first and last answer of each question.",
  "rows": [{ "userId": "...", "name": "Asha Rao", "before": { "value": 64, "place": 2 }, "after": { "value": 41, "place": 5 } }] }
```
Attendance: `value` is percent or null, `place` null, and `needed` and `below` say who falls under the line.

New points, 100 a week:

| Part | Most | One counts |
| --- | --- | --- |
| Right answers | 50 | hard 4, medium 2, easy 1. The same question once a week |
| Mistakes fixed | 25 | hard 5, medium 3, easy 2, when a question that was wrong before is right |
| Helping | 25 | 5 for a doubt answered, 5 more when it was marked as helpful or solved it. Own doubts give nothing |

`GET /leaderboards/points` keeps its shape. `parts` then has the keys `right`, `fixed`, `helping`.
