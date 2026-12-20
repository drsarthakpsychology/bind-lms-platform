# Online attendance for in-person classes

Owner decision, 20 Dec 2026. A student who cannot come to an in-person class
watches the recording. They ask for online attendance and the admin approves,
or the admin marks students online present directly (for example a student
with college every Tuesday). Online present is **full present** in every count
and percentage. It only carries a small "Online" label.

Code: rules `src/lib/clinic/online.ts`, store `src/lib/clinic/online-store.ts`,
applying held marks `src/lib/clinic/online-apply.ts` (called by `loadBundle`).
Database: `supabase/migrations_pending/2026_12_20_online_attendance.sql`
(undo: `supabase/migrations_undo/2026_12_20_online_attendance_UNDO.sql`).
Types: the `ClinicOnline*` types at the end of `src/lib/app-api/contract.ts`
(the app's copy `apps/mobile/src/api/contract.ts` is word for word the same).

## Rules

- **Which classes.** In-person classes only: kinds `class`, `early_class`,
  `other`. Never OPD (`opd_morning`, `opd_evening`) and never `online_class`.
  Not cancelled. A student may only ask for a class that is compulsory for
  them (optional classes do not count anyway).
- **When a student may ask.** Any coming class (the list shows the next 60
  days), and a past class until exactly **2 days after it ends**
  (`askUntil` = planned end + 48 hours). After that only the admin can mark it.
- **One request per student per class.** A waiting, approved or declined
  request blocks another (declined: "talk to the admin"). A withdrawn one does
  not. Sending the same classes again (double tap, Try again) answers the
  requests already stored; nothing is stored twice. Database guard: a unique
  index on (student, class) for waiting, approved and declined.
- **Refused in words:** already present in person, on approved leave, already
  marked online, more than 2 days after the class, not an in-person class.
- **Withdraw** while waiting only.
- **Approve or decline**: one or many at once (Super Admin). Approving skips
  (and counts as skipped) a class the student has approved leave for. A decided request
  can be turned the other way. The student gets one notice per action
  ("Online attendance approved" / "not approved", with the note if any).
- **Admin assign ("Mark online")**: pick students (finder, pick all shown)
  and classes: listed ones, or every in-person class on chosen weekdays
  between two dates (at most six months; at most 5000 student and class
  pairs at once). Past and future. Skipped and counted: already online, came
  in person, on approved leave. The press first asks the server what would
  happen (`dryRun`) and shows "X will be marked online, Y held for future
  classes, Z skipped (came in person or on leave)"; only Confirm saves.
- **Notices for Mark online** are not sent at the press. Each student is told
  once per action, after their marks count (the class is over) and 2 minutes
  have passed (`clinic_online_marks.notified_at`, `tellDue` in
  online-apply.ts, run whenever clinic data is read). An Undo inside those 2
  minutes sends nothing; a class still to come is told only after it.
- **Undo**: every approve, decline and assign is one action with a
  `batchId`. Undo puts it back exactly: an assign's marks and the present rows
  they wrote are removed; decided requests return to their state before
  (status, who decided, when, note), and their marks follow. A request changed
  again since is left alone. Undo twice is refused. Every Undo step can be
  repeated, and the action is marked undone only after all steps worked, so
  an Undo that fails partway is simply pressed again.

## How a mark becomes present

- Every grant is a **mark** (`clinic_online_marks`): student, class, who gave
  it (`granted_by`), why (`source` request or admin, `request_id`, `reason`),
  and the action (`batch_id`).
- A mark is written to attendance once **scanning for the class has closed**
  (60 minutes after the planned end; never for a cancelled class): an
  attendance row with `mode = 'online'`, in at the planned start, out at the
  planned end (so full minutes, never late), `online_mark_id` pointing back.
- Until then the mark is **held**. Screens show "Online" (student) or
  "Online, counted after the class" (admin session screen), and the CSV says
  "Waiting".
- **A scan in person wins.** If the student scans in (or is marked in by
  hand) the mark closes as `outcome = 'in_person'` and writes nothing. Two
  readers at once never write twice (the mark is claimed first; the attendance
  unique key settles a race with a scan).
- Held marks are applied the first time anyone looks after the class
  (`loadBundle`: student screens, admin session screen, trackers, the student
  page, CSV exports) and right after an approve or assign for classes already
  over. No timer is needed.
- An admin's hand mark IN on an online row (one student or many, with or
  without a time picked) turns it in person: in at that time (the default
  time when none is picked), by hand, the planned check-out kept unless it is
  before the new check-in. "Clear"
  removes it (the mark stays closed, so it does not come back). Reopen after
  End session and "remove check-out" never touch online rows.

## Counts

`summarize` (attendance.ts) counts an online row exactly like any present
row: in the percentage top and bottom, in `attended` and `present`. The
summary gains `online` (how many of those were online) only when there is at
least one, so older answers keep their exact shape. Trackers, the student's
own page, the Clinic tab on the admin student page, session counts and the
CSV exports all read the same rows.

## Routes (app API, `/api/app/v1`)

| Method | Path | Who | Body / query | Answer |
| --- | --- | --- | --- | --- |
| GET | `/clinic/online?cohort=` | student | | `ClinicMyOnline` (`ready`, `choices`, `requests`) |
| POST | `/clinic/online` | student | `{ sessionIds, reason?, cohortId?, clientId? }` | `{ requests }` |
| DELETE | `/clinic/online/:id` | student | | `{ withdrawn: true }` (409 once decided) |
| GET | `/clinic/admin/online?cohort=&status=` | any admin | status `pending` (default), `approved`, `declined`, `all` | `ClinicOnlineQueue` with `counts` |
| POST | `/clinic/admin/online/decide` | Super Admin | `{ ids, decision: "approve" \| "decline", note? }` | `{ changed, skipped, batchId, requests }` |
| GET | `/clinic/admin/online/assign?cohort=&from=&to=` | any admin | default today to 30 days on | students, in-person classes, recent actions |
| POST | `/clinic/admin/online/assign` | Super Admin | `{ cohortId, userIds, sessionIds? , rule?: { weekdays, from, to }, reason?, dryRun? }` | `{ batchId, sessions, students, marked, held, skipped }` |
| POST | `/clinic/admin/online/undo` | Super Admin | `{ batchId }` | `{ undone }` |

New optional fields on existing answers (older apps ignore them):
`ClinicMySession.my.online`, `my.onlineHeld`; `ClinicAttendanceRow.online`,
`onlineHeld`; `ClinicAttendanceSummary.online`.

## Before the database step

Reads answer `ready: false` with empty lists (the student sees nothing new;
the admin page says "not switched on yet"). Writes answer 503
"Online attendance is not switched on yet." Every other clinic screen works
as before (`loadBundle` treats the missing table as no marks).

## Website

- Student: the Leave page has an "Attend online" section (pick classes, an
  optional reason, send; my requests with Withdraw). Hidden until switched on.
- Admin: Clinic, **Online** tab (`/admin/clinic/online`): Waiting, Approved,
  Not approved, All (finder, quick filters Class over / Coming, pick many,
  Approve or Decline with Undo in the notice), and Mark online (students,
  Pick classes or Every week, Mark online present, Undo; a Recent list with
  Undo on each action). View Admin reads only.

## Edge cases

- A class moved or cancelled after a mark: a cancelled class never applies
  its mark; if it is brought back the mark applies after it.
- A class deleted: its marks and requests go with it.
- Reopen after End session, then a scan by a student who already has an
  online row: the scan says "You already scanned in" (the online row stands).
  The admin marks them IN by hand (no time needed), which turns the row in person.
- Approved leave and online present on the same class: leave wins (the class
  shows On leave, as before). Assign skips such pairs and says so.
- Account deleted: marks and requests are removed with the account.
