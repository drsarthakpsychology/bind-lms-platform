# The server side of Kavya's Today

Built 26 December 2026 on branch `agent/queue`. Plan: `today.md`. All people here are invented.
Types: `src/lib/app-api/contract-today.ts`. The app copies that file as it is.

| Address (after /api/app/v1) | What it does | Who |
|---|---|---|
| `GET /admin/today?cohort=` | Everything in one answer. `cohort` is the batch filter | Any admin |
| `POST /admin/today/decide` | A yes or no the student is told about, with ten seconds of Undo | Super Admin. Papers also with the papers permission |
| `POST /admin/today/undo` | Takes it back before the student is told | The admin who decided |
| `POST /admin/today/later` | Put off, or bring back now | Super Admin |

Database step: `supabase/migrations_pending/2026_12_26_admin_today.sql` (two small tables, safe to run twice). Leaving early and the taps also need `2026_12_26_day_life.sql`, more days and the papers switch `2026_12_26_server_day.sql`.
Before it is run everything works. Only Later is off (`laterReady` false), and students are told at once, as now (`undo` null).

## The queue

`cards` is in the plan's order. The first one is the white card on Today. Every kind comes from the reader of its own page, so the numbers agree with those pages.

- `place`: 1 to 16. Waiting 3 days lifts to 7, waiting 7 days lifts to 5.
- `by`: the last moment. For a leave, day change or online request, the start of that OPD or session. For a letter, 6 pm on its date.
- `readFirst`: files to open once before the main yes. The phone keeps which were opened.
- `actions`: send `body` to `path`, with what `asks` names added. An admin who only looks gets only the ones that open something.
- `swipe`: false for papers, letters, deletion, a concern, and a leave over the limit.
- `closed`: kinds this admin may not see. `notYet` is empty: every kind of the plan is built.
- `missing`: a part that could not be read, with the batch when it is about one. Say so, never show a zero. After 9 seconds a part is given up (`slow` true).
- Ended batches: their OPD, sessions and leave are hidden. Calls, letters and deletion requests of those students show, with `batch` null. Unread papers of an ended batch show too, with `batch.ended` true. `endedHidden` counts what else was left out.
- `notRead`: four running batches are read at once. Ask for the others with `?cohort=`.

A concern has no name and no words. They come from `GET /doubts/:id` when he opens it.

The kinds that came last:

- `opdDay`: an OPD that is over with students who sent nothing and are not marked. `about.people[]` has what they tapped and `actions` for that one student: `remind`, `moreDays` (with the papers switch on), `absent`, `noPatient` (0 cases, present). The main button reminds all. With the papers switch of the batch on, a student is there only from the card day. Switch off: as soon as the OPD is over.
- `freeSeat`: only a seat somebody left, until 9 pm of the evening before. `about.suggest` is best first and he chooses: send the second `give` with `userId`. `leaveEmpty`: not asked again.
- `cancelledOpd`: one yes gives everybody in `picks` the suggested day. He may change `picks` first, from `others` of each student.
- `leftEarly`: a class left before its last 15 minutes, with the reason. `fine`, or `refuse` (counts as missed, only once the class is over). After 7 days without an answer it stays fine and goes.

Live card: `people[].reachedAt` and `leftAt` are what they tapped. Write "reached", never "present".

Example, shortened:

```json
{
  "v": 1, "now": "2026-12-30T05:50:00.000Z", "today": "2026-12-30", "canWrite": true, "laterReady": true,
  "batches": [{ "id": "b1", "name": "Batch 1" }], "cohortId": null, "notRead": [],
  "live": [{
    "id": "s1", "type": "opd", "state": "next", "title": "Evening OPD", "date": "2026-12-30", "start": "17:00", "end": "20:00",
    "place": "Room 2", "onlineLink": null, "opdBatch": "evening", "batches": [{ "id": "b1", "name": "Batch 1" }], "tracking": null,
    "counts": { "expected": 6, "in": 0, "out": 0, "late": 0, "onLeave": 0, "missing": 6 },
    "people": [{ "userId": "u2", "name": "Kabir Mehta", "roll": "V1", "state": "wait", "inAt": null, "outAt": null, "late": false }],
    "heldUp": [{ "userId": "u5", "name": "Meera Nair", "roll": "V4", "reachesAt": "17:40", "reason": "Train is late", "note": null, "at": "2026-12-30T04:50:00.000Z" }],
    "papers": null
  }],
  "cards": [{
    "key": "leave:l1", "kind": "leave", "place": 3, "who": { "userId": "u2", "name": "Kabir Mehta", "roll": "V1" }, "batch": { "id": "b1", "name": "Batch 1" },
    "since": "2026-12-30T03:50:00.000Z", "by": "2026-12-30T11:30:00.000Z",
    "later": [{ "choice": "hour", "at": "2026-12-30T06:50:00.000Z" }],
    "readFirst": [], "swipe": true,
    "actions": [
      { "key": "approve", "main": true, "method": "POST", "path": "/admin/today/decide", "body": { "door": "request", "source": "leave", "id": "l1", "decision": "approve" }, "undo": "hold" },
      { "key": "decline", "method": "POST", "path": "/admin/today/decide", "body": { "door": "request", "source": "leave", "id": "l1", "decision": "decline" }, "asks": ["note"], "undo": "hold" }
    ],
    "about": { "source": "leave", "what": "Evening OPD, Wed, 30 Dec, 17:00", "reason": "Fever since last night.", "date": "2026-12-30", "early": false, "opd": true, "leaves": { "uses": 1, "used": 1, "allowance": 3, "over": false }, "partners": ["Riya Shah"] }
  }, {
    "key": "paper:p1", "kind": "paper", "place": 7, "who": { "userId": "u1", "name": "Riya Shah", "roll": "V0" }, "batch": { "id": "b1", "name": "Batch 1" },
    "since": "2026-12-29T09:50:00.000Z", "by": null,
    "later": [{ "choice": "hour", "at": "2026-12-30T06:50:00.000Z" }, { "choice": "evening", "at": "2026-12-30T12:30:00.000Z" }, { "choice": "tomorrow", "at": "2026-12-31T05:30:00.000Z" }],
    "readFirst": [{ "path": "/clinic/admin/opd/papers/p1/file", "name": "case 1.pdf", "caseNo": 1 }], "swipe": false,
    "actions": [
      { "key": "accept", "main": true, "method": "POST", "path": "/admin/today/decide", "body": { "door": "paper", "paperId": "p1", "decision": "accept", "cases": 1 }, "undo": "hold" },
      { "key": "sendBack", "method": "POST", "path": "/admin/today/decide", "body": { "door": "paper", "paperId": "p1", "decision": "send_back" }, "asks": ["note"], "undo": "hold" }
    ],
    "about": { "source": "visit", "date": "2026-12-23", "batch": "evening", "sessionId": "s0", "sentAt": "2026-12-29T09:50:00.000Z", "cases": 1, "progress": { "done": 5, "total": 8 }, "check": { "scan": false, "found": ["phone"] }, "reached": null }
  }],
  "cut": 0,
  "later": [{ "key": "course:c1", "kind": "letter", "until": "2026-12-31T05:30:00.000Z", "...": "the whole card" }],
  "done": { "count": 14, "items": [{ "key": "online:o1", "kind": "online", "who": { "userId": "u3", "name": "Sana Iyer", "roll": "V2" }, "at": "2026-12-30T05:10:00.000Z", "yes": true, "takeBack": { "path": "/admin/today/decide", "body": { "door": "request", "source": "online", "id": "o1", "decision": "take_back" }, "tells": true } }] },
  "counts": { "waiting": 2, "byKind": { "leave": 1, "paper": 1 }, "dueToday": { "count": 1, "first": "2026-12-30T11:30:00.000Z", "last": "2026-12-30T11:30:00.000Z" }, "laterToday": 0, "laterTomorrow": 1, "enquiries": 2 },
  "missing": [{ "part": "written", "batch": null, "slow": true }],
  "closed": [], "notYet": ["freeSeat", "opdDay", "leftEarly"], "endedHidden": { "letter": 1 }
}
```

The sentence on top: `dueToday` gives "1 thing needs you before 5", `counts.waiting` the rest, `byKind` the parts.
The closing line: `done.count` and `counts.laterTomorrow`, with the names from `later`.
`done` is read from the decisions themselves, so a yes on the website counts and one taken back does not. Calls count whoever wrote them down.

## Later

`{ "key": "paper:p1", "choice": "evening" }` answers `{ "key": "paper:p1", "until": "2026-12-30T12:30:00.000Z" }`. `choice` null brings it back.

- One hour, 6 pm this evening, tomorrow at 11, in India time. After 6 pm the evening answers 409.
- It belongs to one admin. The student sees nothing.
- The server keeps only the key and the time. The card is always read afresh, so a finished thing cannot come back.
- It never stays away past `by`, whatever was chosen. Back again it has `back` true and stands first in its place.
- The sound when it returns needs the exact timer and is not built.

## Ten seconds: the server holds the notice

Decided: the phone sends the yes at once. The server saves it at once and only the notice waits.

| | Phone holds the yes | Server holds the notice (built) |
|---|---|---|
| App closed or battery empty in these seconds | The yes is lost. He saw "Approved" and the student still waits | The yes counts and the student is told |
| Someone else decided, or the student changed something | He finds out ten seconds later, two cards on | He knows on this card |
| Undo | Nothing had happened | Taken back by the rules that exist, nobody hears of it |
| Phone and website | Show different things for ten seconds | Show the same |
| Price | None | One small table. A student who has the app open may see the change some seconds early |

How it goes:
1. The decision runs as always. What it would send is kept in `notice_holds`. This also holds the email copy and the notice to a travel partner.
2. After 12 seconds it is sent, once. The phone shows 10, so an Undo in the last second still arrives.
3. Undo claims the line first. Either the notice goes or the Undo counts, never both.
4. If the server stops in between, the next look at Today sends it, or the clinic job.

What Undo takes back:
- **Papers**: the cases, the attendance it gave, days that fell away, the other files of that day. The card waits again.
- **Leave**: the leave and the student's OPD days as they were.
- **Day change**: the days and teams of everyone who moved. Nobody is told.
- **Online, letter, given OPD day**: the decision and what it did.
- When a leave or paper made the schedule move somebody else, that person is still told, because their day stays changed.
- When it cannot be taken back (a seat is gone), Undo answers why, the decision stands and the student is told.

`POST /admin/today/decide` answers:

```json
{ "key": "leave:l1", "message": "Approved. The student is told.", "undo": { "id": "h1", "seconds": 10 }, "newDays": [{ "date": "2027-01-02", "batch": "morning" }], "stillOwed": [] }
```

`stillOwed` not empty: "No free day found. Give one now?"

`POST /admin/today/undo` with `{ "id": "h1" }` answers `{ "key": "leave:l1", "message": "Taken back. It is waiting again." }`. Too late is 409 with `details.told` true: offer Take back, which tells the student.

What the phone does:
- Send at once, with an `Idempotency-Key`, so a second tap counts once.
- `undo` is an object: show "Approved. Riya is told. Undo." for `seconds`. `undo` null: she is told already, no Undo.
- An action with `undo` "silent": send `undoBody` to the same `path`. With "none": no Undo is shown.
- 409: show the words of the answer and fetch Today again.
- Hide a reported doubt: send `hide`, then `leaveIt`, which closes the report.
- Give an OPD day may answer 409 with `details.warnings`. Send it again with `ok` naming those he agreed to.

## More decisions with ten seconds

Tasks, written marks, offline papers, papers asked for again, keeping an account (his reason goes to the student, in the app and by email), Absent on an OPD, more days, reminders, a free seat, new days after a cancelled OPD, leaving early. Undo puts the old values back only while nothing else changed them. If the student changed something in between, Undo answers 409, the decision stands and the student is told.

No Undo, because there is no exact way back:
- cancelling a call
- asking again for papers of a day that was already accepted (its cases and attendance went with it)
- 0 cases with present
- sending, clearing or correcting emails
- deleting an account

"Not accepted" on a task tells the student nothing today. That is unchanged.

## What it costs

Measured with the project's stand-in database, every read 15 ms (`src/app/api/app/v1/perf-today.test.ts` keeps the limits):

| Running batches | Reads | One after another | Without sharing reads (before the last kinds) |
|---|---|---|---|
| 1 | 104 | at most 15 | 271 reads, 26 after another |
| 2 | 135 | at most 15 | 472 reads, 32 after another |
| 4 | 195 | at most 15 | 874 reads, 46 after another |

Not measured on the live server. Do not ask for the whole answer every 10 seconds: use the "has anything changed" number of connections.md first.
