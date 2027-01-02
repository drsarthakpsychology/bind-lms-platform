# Reflections, OPD info, cancelled OPD, free seats, papers, question, batch: the server routes

26 December 2026. All under `/api/app/v1`. Every answer is `{ "ok": true, "data": ... }`; below is `data`. Times are UTC, dates and "HH:MM" are clinic time. Types: `src/lib/app-api/contract-day.ts`, copied word for word to `apps/mobile/src/api/contract-day.ts`.

**First:** paste `supabase/migrations_pending/2026_12_26_server_day.sql` (after `2026_12_26_day_life.sql`). Before that, reads say `ready: false`, and writes answer 503 `unavailable` with `details.reason: "not_ready"`. Cancelled OPDs, free seats and the check before ending a batch work without it.

**Three switches start off**, for each batch: reflections, papers by themselves, ask the travel partner. While a switch is off, no student sees or gets anything new.

## Student

### GET /clinic/reflections?cohort=
```json
{ "v": 1, "ready": true, "cohortId": "c0c0...", "days": 2, "maxLength": 600,
  "questions": [
    { "key": "surprised", "text": "What surprised you about this patient?" },
    { "key": "differently", "text": "What would you ask differently next time?" },
    { "key": "hard", "text": "What did you find hard?" } ],
  "counts": { "accepted": 4, "complete": 3, "missing": 1 },
  "cases": [
    { "caseId": "ca5e...", "assignmentId": "a5a5...", "date": "2026-12-16", "batch": "evening", "caseNo": 1, "accepted": false,
      "state": "todo", "dueAt": "2026-12-18T18:30:00.000Z", "canEdit": true, "written": null } ] }
```
- `ready: false`: show nothing. `todo` until `dueAt`, then `late` (still possible), `old` for cases from before reflections began (never late, no `dueAt`), `written`.
- A case is listed as soon as its PDF is sent. `accepted` and `complete` are two numbers. Never show them as one.
- `canEdit` on a written one: until `dueAt`; for a late or old one, until the end of the day it was written.
- Never write that a reflection is private.

### PUT /clinic/reflections
```json
{ "caseId": "ca5e...", "clientId": "a1b2c3d4", "writtenAt": "2026-12-17T15:10:00Z",
  "answers": { "surprised": "...", "differently": "...", "hard": "..." } }
```
Answers `{ "case": {...}, "counts": {...} }`. All three answers are needed (`details.fields`). May wait for internet: `writtenAt` decides if it was in time, up to 3 days back. A patient's detail: 400 with `details.patientDetails`; send again with `"falseAlarm": true` after the student says so.

### GET /clinic/opd/info?date=
Without `date`: my next OPD. The Get ready page.
```json
{ "v": 1, "ready": true, "slot": { "date": "2026-12-30", "batch": "evening" },
  "bring": ["Case sheet", "Pen", "White coat"], "onlyThisDay": ["White coat"],
  "steps": [{ "id": "s1", "text": "Enter by the main gate.", "photo": { "id": "f0f0...", "url": "https://..." } }],
  "first": { "text": "Come 15 minutes early.", "show": true } }
```
An empty list means: show nothing. Photo links work for one hour, so cache by `photo.id`. `first.show`: open it once, then call the next route.

### POST /clinic/opd/info/first-seen
No body. Answers `{ "seen": true }`. After that `first.show` is false; the text stays there for search.

### GET /clinic/opd/partner-asks
```json
{ "v": 1, "ready": true, "asks": [{ "id": "9a9a...", "slot": { "date": "2026-12-30", "batch": "evening" }, "partner": "Riya",
  "partnerDay": { "date": "2027-01-05", "batch": "evening" }, "text": "Riya does not come on Wed 30 Dec. Come alone, or move too?",
  "canMove": true, "until": "2026-12-30T11:30:00.000Z" }] }
```
No answer means they come alone, as planned.

### POST /clinic/opd/partner-asks/:id
`{ "answer": "alone" }` or `{ "answer": "move" }`
```json
{ "answer": "move", "result": "moved", "day": { "date": "2027-01-05", "batch": "evening" }, "message": "Moved. You come on Tue 5 Jan with Riya." }
```
`result: "asked"`: no place on that day, so it became a normal request to Kavya. The same answer twice is safe; another answer after that: 409, `details.reason: "answered"`.

### GET /clinic/question
For Today: `{ "v": 1, "open": { "sessionId": "5e5e...", "title": "Case discussion", "question": "What is the first thing you check in delirium?", "until": "2026-12-17T06:30:00.000Z" } }` or `"open": null`.

### GET and POST /clinic/sessions/:id/question
POST `{ "clientId": "a1b2c3d9", "answer": "Attention" }` or `{ "clientId": "...", "skip": true }`. Both answer:
```json
{ "v": 1, "ready": true, "sessionId": "5e5e...", "title": "Case discussion", "question": "What is the first thing you check in delirium?",
  "until": "2026-12-17T06:30:00.000Z", "canAnswer": true, "answer": "Attention", "skipped": false }
```
Only for students who were in. Open from the moment they left or he ended it, until noon of the next day. No right or wrong, no points. Only Kavya reads the answers. May wait for internet.

## Kavya

### GET (?cohort=) and PUT /clinic/admin/opd/day-settings
```json
{ "v": 1, "ready": true, "cohortId": "c0c0...", "reflections": false, "reflectionDays": 2, "reflectionsFrom": null, "certificateWaits": false,
  "papersAuto": false, "papersMessageDay": 2, "papersCardDay": 4, "papersLastDay": 2, "papersFrom": null, "askPartner": false, "seats": 4 }
```
PUT `{ "cohortId": "...", "reflections": true }`: only what changes. The two paper days follow the batch's own last date (`papersLastDay`, and 2 days more for the card) until he sets them; `null` follows it again. Switching reflections or papers on starts with today's OPD: earlier ones are "old cases", and nobody is reminded about earlier papers.

### GET /clinic/admin/reflections?cohort=&user=&date=
```json
{ "v": 1, "ready": true, "on": true, "cohortId": "c0c0...", "questions": [],
  "people": [{ "userId": "...", "name": "Riya", "roll": "R1", "accepted": 4, "complete": 3, "missing": 1, "late": 1 }],
  "items": [{ "userId": "...", "name": "Riya", "roll": "R1", "caseId": "...", "assignmentId": "...", "date": "2026-12-16", "batch": "evening", "caseNo": 1,
    "accepted": true, "state": "written", "dueAt": "2026-12-18T18:30:00.000Z",
    "written": { "answers": { "surprised": "...", "differently": "...", "hard": "..." }, "at": "2026-12-17T15:10:00.000Z", "changedAt": null, "late": false }, "falseAlarm": false }],
  "more": false }
```
Reading only. There is no reply. Needs the same permission as reading papers.

### GET and PUT /clinic/admin/opd/info
One text for every batch.
```json
{ "v": 1, "ready": true, "bring": ["Case sheet", "Pen"], "first": "Come 15 minutes early.",
  "steps": [{ "id": "s1", "text": "Enter by the main gate.", "photo": null }], "stepsOn": false, "stepsShown": false, "updatedAt": "2026-12-26T10:00:00.000Z",
  "days": [{ "cohortId": "c0c0...", "date": "2026-12-30", "batch": "evening", "bring": ["Case sheet", "Pen", "White coat"] }] }
```
PUT only what changes: `{ "bring": ["Case sheet", "Pen"] }`, `{ "steps": [{ "id": "s1", "text": "Enter by the main gate.", "photoId": "f0f0..." }] }`, `{ "stepsOn": true }`. The switch needs at least one photo (409, `details.reason: "no_photo"`) and goes off by itself when the last photo goes. Undo: send the old value.

### PUT /clinic/admin/opd/info/day
`{ "cohortId": "...", "date": "2026-12-30", "batch": "evening", "bring": ["Case sheet", "Pen", "White coat"], "tell": true }` answers `{ "bring": [...], "onlyThisDay": ["White coat"], "own": true, "told": 3 }`. `"bring": null`: the one list again. `tell` reaches students only for an OPD of today or tomorrow, and only when a line was added.

### POST /clinic/admin/opd/info/photos
`{ "contentType": "image/jpeg", "bytes": 812345, "noPatient": true }` answers `{ "photoId": "f0f0...", "url": "https://...", "headers": { "Content-Type": "image/jpeg" }, "expiresAt": "..." }`. PUT the file to `url`, then save the step. Largest 10 MB. Ask "No patient in the picture?" first.

### GET /clinic/admin/opd/cancelled?cohort=
OPDs that are cancelled and still hold students.
```json
{ "v": 1, "cohortId": "c0c0...", "canWrite": true, "blocked": null,
  "items": [{ "date": "2027-01-07", "batch": "evening", "sessionId": "5e5e...", "title": "OPD Evening",
    "people": [{ "userId": "...", "name": "Riya", "roll": "R1", "partners": ["Rohan"], "why": null,
      "suggest": { "date": "2027-01-12", "batch": "evening", "free": 2 }, "others": [{ "date": "2027-01-13", "batch": "evening", "free": 1 }] }] }] }
```
`blocked`: words to show when no day can be given here (no published schedule). `why`: words when this one student has no free day.

### POST /clinic/admin/opd/cancelled/confirm
`{ "cohortId": "...", "sessionId": "5e5e...", "picks": [{ "userId": "...", "date": "2027-01-12", "batch": "evening" }] }`
```json
{ "message": "1 student has a new day and is told.", "moved": [{ "userId": "...", "date": "2027-01-12", "batch": "evening" }], "undoId": "77aa...", "next": { "v": 1, "items": [] } }
```
All or nothing. A place that was just taken: 409, nothing changed, load again. POST `/clinic/admin/opd/cancelled/undo` with `{ "cohortId": "...", "undoId": "77aa..." }` gives the days back as they were; the students are told again.

### GET /clinic/admin/opd/free-seats?cohort=&days=14
```json
{ "v": 1, "cohortId": "c0c0...", "canWrite": true, "blocked": null,
  "items": [{ "date": "2027-01-07", "batch": "evening", "seats": 4, "ownSeats": false, "free": 1, "freed": true, "suggestUntil": "2027-01-06T15:30:00.000Z",
    "people": [{ "userId": "...", "name": "Rohan", "roll": "R2" }],
    "suggestions": [{ "userId": "...", "name": "Meera", "roll": "R3", "why": "Missed an OPD. 2 of 8 cases. No OPD day ahead.", "cases": { "done": 2, "total": 8 }, "nextDay": null, "owed": true, "partners": [] }] }] }
```
`freed: true` means somebody left that seat: only those deserve a card. Order: who missed an OPD or lost a day, then the fewest cases, then the longest wait. After 9 pm of the evening before `suggestions` is empty; he can still choose somebody himself.

### POST /clinic/admin/opd/free-seats/give
`{ "cohortId": "...", "date": "2027-01-07", "batch": "evening", "userIds": ["..."], "instead": { "<student>": "2027-01-12" } }` answers `{ "message": "Meera comes on Thu 7 Jan, evening. An extra visit.", "undo": [...], "next": {...} }`. Two taps never give one seat twice: the second gets 409. Undo: POST `/clinic/admin/opd/free-seats/undo` with `{ "cohortId": "...", "undo": <the list from the answer> }`.

### PUT /clinic/admin/opd/free-seats/seats
`{ "cohortId": "...", "date": "2027-01-07", "batch": "evening", "seats": 5 }`, or `null` for the batch's number. Answers the free seats. The batch's number is `seats` in day-settings, 4 to begin with.

### GET /clinic/admin/opd/partner-asks?cohort=
```json
{ "v": 1, "ready": true, "items": [{ "id": "9a9a...", "who": { "userId": "...", "name": "Rohan", "roll": "R2" }, "partner": { "userId": "...", "name": "Riya", "roll": "R1" },
  "slot": { "date": "2026-12-30", "batch": "evening" }, "partnerDay": null, "answer": null, "result": null, "askedAt": "2026-12-26T10:00:00.000Z", "answeredAt": null }] }
```

### GET and POST /clinic/admin/opd/papers-missing
GET `?cohort=`
```json
{ "v": 1, "ready": true, "on": true, "canWrite": true, "cohortId": "c0c0...",
  "items": [{ "assignmentId": "a5a5...", "userId": "...", "name": "Riya", "roll": "R1", "date": "2026-12-16", "batch": "evening", "sessionId": "5e5e...",
    "daysAgo": 4, "remindedAt": "2026-12-18T04:40:00.000Z", "moreUntil": null, "reachedAt": "2026-12-16T11:22:00.000Z", "leftAt": null }] }
```
POST `{ "assignmentId": "a5a5...", "action": "more_days", "days": 2 }`, `"leave_it"` or `"undo"`; answers `{ "message": "...", "next": {...} }`. The card also goes when papers come, or when he marks the day: absent or present on the session page, 0 cases with PATCH `/clinic/admin/opd/case-logs/:assignmentId`.

### GET and PUT /clinic/admin/sessions/:id/question
```json
{ "v": 1, "ready": true, "canWrite": true, "sessionId": "5e5e...", "question": null, "askNow": true, "canChange": true, "present": 24, "skipped": 0, "answers": [] }
```
PUT `{ "question": "What is the first thing you check in delirium?" }`. `null`: no question, and he is not asked again. After the first answer the words cannot change (409). `askNow`: the session ended and nothing was written; ask him once.

### GET and PUT /clinic/admin/sessions/:id/recording
```json
{ "v": 1, "ready": true, "canWrite": true, "sessionId": "5e5e...", "linked": { "id": "1e55...", "title": "Mood disorders" }, "lectures": [{ "id": "1e55...", "title": "Mood disorders", "week": 3, "courseTitle": "Foundations", "only": ["Batch 2"] }] }
```
PUT `{ "lessonId": "1e55..." }`, or `null` to take the link away. Only for a session that is over, never an OPD, and only a lecture that a batch of the session can open now. `only`: not every batch can. A student whose batch can not open it, or when it is hidden later, gets no `recordingLessonId` and sees "All lectures".

### GET /admin/cohorts/:id/end-check
```json
{ "v": 1, "canEnd": false, "papersWaiting": 5, "people": [{ "userId": "...", "name": "Riya", "roll": "R1", "papers": 2 }],
  "open": { "leave": 1, "dayChanges": 0, "daysAhead": 6 }, "message": "5 case papers still wait. Read them first, then end the batch." }
```
The same rule holds when he ends it (PATCH `/admin/cohorts/:id`): 409, `details: { "reason": "papers_waiting", "count": 5 }`.

### GET /clinic/admin/opd/paused-days?cohort=
`{ "v": 1, "cohortId": "c0c0...", "items": [{ "userId": "...", "name": "Riya", "roll": "R1", "date": "2026-12-29", "batch": "morning", "inDays": 3 }] }`. He also gets one notice 3 days before.

### Ending a student
No new route. POST `/admin/removal/:id/remove` and `/delete` now free the coming days, tell the travel partners, and mark the seats `freed` in free-seats.

## By the clock (every 10 minutes, each once)

| When | Who | What |
|---|---|---|
| Papers message day, from 10 am | student, also by email | Send your OPD cases (switch: papers) |
| Papers card day, from 10 am | Kavya | one notice for the batch (switch: papers) |
| Last day of a reflection, from 6 pm | student | Write your reflection (switch: reflections) |
| 3 days before a paused student's OPD, from 10 am | Kavya | one notice for each day |
| A session ended | students who were in | the question, once |
