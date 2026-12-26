# OPD day and leaving a class: the server routes

26 December 2026. All under `/api/app/v1`. Every answer is `{ "ok": true, "data": ... }`; below is `data`. Times are UTC, dates and "HH:MM" are clinic time. Types: `src/lib/app-api/contract.ts`, last section.

**First:** paste `supabase/migrations_pending/2026_12_26_day_life.sql`. Before that, reads say `ready: false` (or `dayReady: false`) and taps answer 503 `unavailable` with `details.reason: "not_ready"`. Everything else works as today.

## Student

### GET /clinic/opd/day
My OPD today. `day` is null when there is none.

```json
{ "v": 1, "ready": true, "today": "2026-12-16",
  "day": { "date": "2026-12-16", "batch": "evening", "start": "17:00", "end": "20:00", "sessionId": "5e5e...", "cancelled": false,
    "reached": { "at": "2026-12-16T11:22:00.000Z", "arrivedAt": "2026-12-16T11:50:00.000Z", "undoUntil": "2026-12-16T12:20:00.000Z" },
    "left": null, "notThere": false, "late": null,
    "question": { "key": "left_when", "text": "When did you leave?", "until": "2026-12-16T18:30:00.000Z",
      "choices": [{ "time": "19:30", "label": "7:30 pm" }, { "time": "20:00", "label": "8 pm" }], "canSayNotThere": false, "answer": null },
    "partners": [{ "name": "Riya", "reachedAt": null, "late": { "newTime": "17:20", "at": "2026-12-16T11:10:00.000Z" }, "phone": null }] } }
```

- `undoUntil` null: only Kavya can change it now.
- `question` is null until 8:30 pm, or 30 minutes after the end when that is later. Show it when `answer` is null. It can be changed until midnight.
- `phone` only when the partner is in the same team and said yes to sharing.

### POST /clinic/opd/day
Answers the same as GET. `clientId` is one for each tap, the same on every try. `tappedAt` is the moment of the tap.

```json
{ "action": "reached", "date": "2026-12-16", "clientId": "a1b2c3d4", "tappedAt": "2026-12-16T11:22:00Z" }
{ "action": "left", "date": "2026-12-16", "clientId": "a1b2c3d5" }
{ "action": "late", "minutes": 20, "date": "2026-12-16", "clientId": "a1b2c3d6" }
{ "action": "undo", "what": "reached", "date": "2026-12-16", "clientId": "a1b2c3d7" }
```

- Reached and left may wait for internet: taken until noon of the next day when tapped on the day.
- Late never waits: older than 10 minutes is refused (`details.reason: "too_old"`, "Call the clinic"). The new time is the start, or now when it already began, plus the minutes.
- Undo after 30 minutes: 409, `details.reason: "too_late"`. The 30 minutes begin when the server got the tap.

### POST /clinic/opd/day/left-when
`{ "date": "2026-12-16", "clientId": "a1b2c3d8", "leftAt": "19:30" }` or `{ ..., "notThere": true }`. Answers the same as GET. Marks nobody absent.

### GET /clinic/sessions/:id/leave
```json
{ "v": 1, "ready": true, "sessionId": "5e5e...", "inAt": "2026-12-16T05:32:00.000Z", "outAt": null, "canLeave": true,
  "freeFrom": "2026-12-16T07:15:00.000Z", "reasonNeeded": true, "reasons": ["Not feeling well", "Travel", "Family", "College or work", "Other"] }
```

### POST /clinic/sessions/:id/leave
`{ "attemptId": "leave-0001", "reason": "Travel", "tappedAt": "2026-12-16T06:30:00Z" }`

```json
{ "sessionId": "5e5e...", "title": "Case discussion", "at": "2026-12-16T06:30:00.000Z", "already": false, "early": true, "reason": "Travel", "minutes": 58,
  "message": "You left at 12:00 pm. The admin sees your reason." }
```

Refusals in `details.reason`: `reason_needed` (with `freeFrom`), `not_in`, `closed` (an hour after the end), `not_ready`. Scanning out works as before.

## Kavya

### GET /clinic/admin/sessions/:id/attendance
As before, plus `life`. The marks in `rows` never change because of it.

```json
"life": { "dayReady": true, "papersFirst": false, "people": {
  "<student on an OPD>": { "assignmentId": "a5a5...", "day": { "reached": { "at": "...", "arrivedAt": "..." }, "left": null, "notThere": false,
    "late": { "minutes": 20, "newTime": "17:20", "reason": null, "at": "..." } } },
  "<student in a class>": { "leaving": { "at": "...", "arrivedAt": "...", "early": true, "reason": "Travel", "decision": null } } } }
```

`minutes: null` with a reason is "I am held up" from an older app.

### POST /clinic/admin/opd/day/undo
`{ "cohortId": "...", "userId": "...", "date": "2026-12-16", "what": "reached" }` answers `{ "day": { "reached": null, "left": null, "notThere": false, "late": null } }`. At any time.

### POST /clinic/admin/sessions/:id/leaving
`{ "userId": "...", "decision": "absent", "note": "Too short" }`. Decisions: `fine`, `left_early` (still counts), `absent` (counts as missed, the student is told). Any other decision after `absent` gives the exact times back.

```json
{ "leaving": { "at": "...", "arrivedAt": "...", "early": true, "reason": "Travel", "decision": "absent" }, "message": "Marked absent. The class counts as missed." }
```

### POST /clinic/admin/sessions/:id/tracking
New, optional: `{ "action": "end", "at": "2026-12-16T07:25:00Z" }`. The time it really ended. Send it again with another time to correct it. Not later than now, and not before the last student came in.

### GET and PUT /clinic/admin/opd/papers-first
`?cohort=` or `{ "cohortId": "...", "on": true }` answers `{ "cohortId": "...", "ready": true, "on": true }`. **Off at first.** While on, no mark by hand makes an OPD present without accepted papers; 409 with `details: { "reason": "papers_needed", "userIds": [...] }`, and nobody is marked:

> Nothing was marked. Riya has no accepted case papers for this OPD. Accept the papers first. If they saw no patient, set 0 cases for that day.

### PATCH /clinic/admin/opd/case-logs/:assignmentId
0 cases that day and present: `{ "cases": 0, "present": true, "reason": "No patient that day" }`. Works with the switch on or off.
