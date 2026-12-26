# Connections: one tap, every place it belongs to

Whole app, both sides. 26 December 2026. Server lines are in /home/claude/wt-clean/src/lib (C = src/lib/clinic). Checked by reading, plus counts from the live database (read only). Words for tables are ideas, not SQL.

---

## A. How a phone learns something today

| Way | Today | Good enough for "at once"? |
|---|---|---|
| Live line between phone and server | **None.** No live channel in the app, on the website or in the database (no table is switched on for it) | No |
| Notice (push) | Sent right after most actions (`app-api/push.ts`). Always with sound, but **when the app is open there is no sound** (`apps/mobile/src/push/index.ts:25`, shouldPlaySound false) and **the screen does not refresh**: the app only listens for a tap on the notice | No |
| Coming back to the app | The screen in front is fetched again if older than 30 to 60 seconds, others after it (`apps/mobile/src/api/lifecycle.ts`) | Yes, for this case |
| Own tap | The person who tapped sees it: all admin or all clinic data is fetched again (`admin/api.ts:291`) | Yes, for him only |
| Open session page | Asks every 10 seconds in the app (`clinic/api.ts:196`), every 5 on the website (`live-attendance.tsx:110`) | Nearly |
| Today, OPD day, calendar, queue left open | Stay old until pulled down or left | **No** |
| Website | Only Activity (30 seconds) and the open session refresh by themselves | No |
| Timed jobs | Written as "every 5 or 10 minutes". **Measured, last 7 days: clinic reminders ran 18 times, about 8 hours apart. Start reminders 21 times, about 7 hours apart** | **No. Everything that waits for a clock is broken today** |

What that last line means right now, for live students: "OPD today at 7", "class in 30 minutes", "you forgot to scan out", "send your cases" at 8:30 pm, "call soon" and "nobody pressed Start" are sent only if a run happens to fall in the right window. The rules drop a moment that has passed (`reminders/rules.ts`), so most are simply lost. A push that failed is also tried again only at these runs.

### The plan for "at once"
1. **A clock that keeps time** (step 1 below). Without it: no reminder after 10 minutes, no message after 20, no evening question, no day 2 and day 4.
2. **A notice also refreshes.** When a notice arrives and the app is open: play the sound, fetch again the places it belongs to. Small, app only.
3. **One small "has anything changed?" question.** The server keeps a number for each batch and each person, raised by every action in table C. Phone and website ask every 10 seconds while Today, an OPD day, a session or the queue is open and in front, and fetch only when the number moved. Works also for people who refused notices. 200 phones asking is light, because the answer is one number (guess: measure it).
4. A true live line later, only if 10 seconds feels slow. It needs a new kind of sign in between phone and database, so it is large and not needed first.

Honest word for Kavya: "at once" will mean **within about 10 seconds when the screen is open, and at once with a sound as a notice.**

---

## B. Rules for all actions

1. **One truth, on the server.** Today, OPD day, calendar and counts are worked out from the same saved rows (already so for clinic: `C/data.ts` loadBundle). Never store a count twice.
2. **Undo for 10 seconds means: nobody was told yet.** Today the student is told at once, and an Undo sends a second notice "waiting again" (`C/admin.ts:966`, `C/visit-cases.ts:676, 705`). New: the notice waits 10 seconds, looks once more if the decision still stands, then goes. After that it is "Take back", and the student is told.
3. **Undo takes back everything or says what stays.** Leave, day change and papers already do this and remember the old days exactly (`C/opd-day-memory.ts`). A day the student already came to stays, and he is told.
4. **Without internet.** Waits and sends itself: papers, reflections, messages, leave requests, and new: reached, left, late, evening answer, leave from a session (with the time of the tap). Never waits: codes, Join, every decision of Kavya. A waiting thing says **Not sent yet**, in the same place as the button. Today only study work and doubts wait like this (`api/queued.ts`); papers, leave and messages do not yet.
5. **Late and offline:** "Not sent. Call the clinic" with the call sign, because a late message that arrives late helps nobody.
6. **Every action has its own key**, so two taps or a second try count once. Ready on the server (`idempotency`, attempt ids).

---

## C. The table

Notices: S = sound. "Has" = server does it now. "Missing" = must be built. Phone learns: N = notice, P = the 10 second question, both need steps 1 to 3 of part A.

### C1. OPD day, student side

| Action | Student | Partner | Kavya | Others | Server has | Missing | No internet | Undo takes back |
|---|---|---|---|---|---|---|---|---|
| **Get ready** ticks | Card shows what is left to pack | nothing | nothing | none | nothing | phone only is enough; his list "what to bring" (one, and for one day) | works | tick off |
| **Running late** | Card: "You said 5:40", change it | S, "Riya is late, 5:40" | S, line on OPD card, not a queue card | website same | saved once a day, notice to admins, second same tap is silent (`C/travel.ts:111-142`), count (145) | partner is told nothing; no way to take it back; notice opens a message page | says Not sent, call | line goes everywhere, partner and Kavya get "is on time after all" |
| **I have reached** | Same button becomes I have left. Line: attendance counts after papers | "Riya reached 4:52", no sound (guess) | name and time on card, number goes up, **no sound, never "present"** | late line ends | nothing | all: own place to save it | waits, sends with the time of the tap, shown "tapped 4:52, arrived 5:20" | for 30 minutes: reached, time, partner line, number, and the late line comes back. After: "Write to Kavya" |
| **I have left** | Card becomes Send papers | "left 7:58" | time on card, early is marked as a fact, not a fault | none | nothing | all | waits | 30 minutes: back to "reached" |
| **Forgot to leave**: evening question **When did you leave?** | One question at 8:30 pm or 30 minutes after the end: ready times, "I did not go" | nothing | time with a small "said later" | none | a like reminder for classes (`reminders/rules.ts:129-142`), broken clock | question, answer, asked only once | waits | change the answer until midnight |
| **Send papers** | "Sent" full screen, block half filled "with Kavya", then **the reflection** | nothing | S, queue card, grouped within 10 minutes | website same | send, count, checks for patient details, notice (`C/visit-cases.ts:252`, `papers/docs.ts:323`) | sending in the background and waiting without internet | waits | student may send again until Kavya opens it |
| **Send again** after "send back" | same | nothing | card returns to its place by age | | has: the good files wait again (301) | rule "whole PDF again" is already how it is | waits | none |
| **Write the reflection** | Case is **complete**, block full with a tick | nothing | can read it on the case, no card | none | **nothing** for OPD cases (only the lab has one) | all: question that changes, due 2 days after the OPD day ends, late mark, his number of days | waits | may edit until it is due (guess) |
| **Say I was absent** | Day closes | nothing | on the OPD day | planner may give a new day | has (`C/student.ts:379`) | a notice to him | waits | until marked by him |

### C2. Sessions, student side

| Action | Student | Kavya | Others | Server has | Missing | No internet | Undo |
|---|---|---|---|---|---|---|---|
| **Scan code**, in | "In since 11:04", button Leave | 24 of 31, late counted | attendance page, percentage, leaderboard (must stop, part F) | full (`C/scan-flow.ts`) | number on Today without opening the session | never waits | he corrects by hand |
| **Join** online | Opens the link, button Leave | "3 opened the link" | none | only the link | **Join proves nothing.** Attendance of an online session needs the code read out in the call (question 1) | not possible | none |
| **Leave** at the end | "You left 1:02", then the one question | number out | minutes on attendance page | leaving needs a **second scan** (`scan-flow.ts:81`, "OUT needs an IN") | leave without a code, only for someone who is in, writes only the leaving time | waits with the tap time | 10 seconds, then he corrects |
| **Leave** in the middle, with a reason | the same, "Kavya sees your reason" | one line on the session card and a quiet queue card: Fine / Not accepted | none | early leave exists only as *ask first, wait for yes* (`C/student.ts:305`) | leave first, judge later | waits | 10 minutes: "I am back", in again without a new scan? (question 2) |
| **Answer the question** after it | tick, right answer with one line why | how many knew it, in the session page | shown before the next discussion as the common mistake; points as a normal question | nothing | question for each session (he picks or writes), asked once, until next morning | waits | none |

### C3. Asks, student side

| Action | Student | Partner | Kavya | Server has | Missing | Undo |
|---|---|---|---|---|---|---|
| **I can't come**, OPD | Card: "Leave asked, waiting". The day stays until his yes | "Riya may not come on 30 December" (guess: only after his yes) | S, queue, place 3 or 5 | ask, balance, over limit, notice (`C/student.ts:274`) | partner | take back while waiting (323) |
| I can't come, session | choose leave or online | none | S, queue | both (`student.ts:274`, `online-store.ts:167`) | one door for both | same |
| **Ask for another day** | waiting | told after the yes | S, queue | `change-requests.ts:30` | nothing | withdraw (76) |
| **OPD choices** sent | block goes from Today | none | not chosen: one less | has (`rounds.ts`) | none | change until it closes |
| **Book or cancel a call** | card on Today near its time | none | S, queue near its time | has (`calls/store.ts:130-180`) | on his Today; 30 minute reminder needs the clock | cancel until it starts |
| **Letter, certificate, data** | stage shown | none | S, queue | has (`course-end/store.ts:119`) | on his Today | withdraw while waiting |
| **Delete my account** | "Asked on 26 December" | none | S, queue | has (`app-api/deletion.ts`) | student cannot see or withdraw it (not found in the code) | withdraw (missing) |
| **Report a doubt or a problem** | "Sent" | none | S, queue | saved (`doubts/actions.ts:297`) | no notice for reports; picture of the screen | none |
| **Hand in a task / written answer** | "With Kavya" | none | queue | saved | no notice to him | take back a task while waiting |
| **Change phone sharing** | | number appears or goes on the partner's row | none | has (`team-updates.ts:58`), only if the other said yes | "contact details" for partners means **both must have said yes** (question 3) | switch back |

### C4. Kavya's decisions

| Action | Student | Partner | Counts, calendar, certificate | Email | Server has | Missing | Undo must take back |
|---|---|---|---|---|---|---|---|
| **Accept papers** | S, block fills **when they open the app**, next case opens | none | cases up, present that day, later days no longer needed fall away, certificate line | none | all in one step or nothing (`C/visit-cases.ts:554-605`), days cut (`round-plan.ts:1267`) | block movement; "next case opens" is only a picture, nothing is locked today; freed seat noticed | cases, attendance, other files, cut days, the seat offer, the notice (`669-707` does all but the last two) |
| **Send back** | S, reason, button Send again on Today | none | none | none (guess: add, papers are money for the certificate) | `630-644` | ready reasons | waits again |
| **Approve leave**, OPD | S, new day on card and calendar | S, come alone or ask to move | leave used, both days | **yes** to partner by his decision | decision, day moved to the next free one, told (`C/admin.ts:833-905`, `rounds.ts:2211, 2262`) | partner, freed seat, email | leave, old day, partner's notice, offered seat |
| **Approve leave**, session | card says On leave | none | leave used, not counted as missed | none | has | none | same |
| **Decline** | S, reason | none | none | none | has | none | waits again |
| **Approve online** | S, Join on the card | none | full present after the class, without proof | none | has (`online-store.ts:241`, `online-apply.ts:74`) | proof of joining | mark goes |
| **Move a student** | S, both days change | **S, both partners: the one left and the one joined** | calendar, seats, OPD choices stay | yes when he was told by email before | move, one lock, told (`place-by-hand.ts:104-113`, `rounds.ts:1551`) | partners are told only if they moved too (`change-requests.ts:337`) | both days, both partners |
| **Give a free seat** | S, new day | new partner told | seat full | as OPD schedule | placing with warnings (`place-by-hand.ts:46-140`) | notice that a seat is free, pick one, stop two offers for one seat | day goes, seat free again |
| **Mark absent**, OPD | must be told, S | none | attendance down, cases do not count | none | mark and exact undo (`tracking-admin.ts:225, 319`) | plain Absent sends no notice at all | mark, notice |
| **Early leaving: Not accepted** | S, reason, what it costs | none | question 4 | none | nothing | all | back to Fine |
| **Call: done, missed, cancel** | cancel: S with reason | none | none | none | has | none | done and missed yes, cancel no |
| **Letter ready, posted, collected** | S, stage | none | certificate page | yes, when ready | has (`course-end/store.ts:275`) | none | one step back, silent |
| **Task accepted, redo** | S | none | points as today | no | has (`notify/tasks.ts:159, 175`) | true Undo | must be silent |
| **Written answer marked** | S | none | none | none | has | Undo | marks go, notice |
| **Hide a reported doubt** | writer: told kindly (question 5) | none | class sees it gone | none | hide, close | hide and close together | visible again, report open again |
| **Keep the account** | must be told | none | none | yes | closes it (`people/removal.ts:675`) | student hears nothing | request open again |
| **Delete the account** | signed out everywhere | partner shows as empty, days freed, seat offers | team one less, leaderboard, certificates (chosen) | goodbye email (guess) | has (`people/removal.ts:532`) | partner and seats | none, confirmed first |
| **Failed email sent again** | gets it | none | none | yes | has | none | none |
| **Later** | nothing | none | none | none | nothing | memory on the server, comes back by the clock | back in the queue |

### C5. Kavya runs a session or changes the plan

| Action | Student | Kavya | Server has | Missing | Undo |
|---|---|---|---|---|---|
| **Start session** | S "Case discussion has started. Scan code." Card opens with Scan code or Join | card shows 0 of 31, Show code | start only (`C/tracking-admin.ts:55-90`). **No notice to anyone** | notice to those expected: not on leave, not online already, batch not ended | 10 seconds: nobody told yet. Later: Stop |
| **10 minutes later**, not in | S "You are not in yet" | none | nothing (one before the start, `rules.ts:110`) | clock; skip those in, on leave, online, or who said they are late | none |
| **20 minutes later**, not in | one message | names kept for the end | nothing | same | none |
| **End session** | card: You left at 1:00, then the one question | **Not in: Dev, Sana, Ishan** | signs out all who are still in (`tracking-admin.ts:110-140`) | names, question | Reopen the same day clears exactly those sign outs (148) |
| **Correct a mark by hand** | attendance changes, silent | session page | has, with undo | a line "changed by Kavya" on their attendance page | old mark |
| **Add, move, cancel a session** | S, card and calendar | calendar | told (`C/admin.ts:326, 534-583`) | reminders follow by themselves | put back, told again |
| **Cancel an OPD day** | S, card gone, **new day** | seats | told (279-289). **The new day does not come by itself**: "cancelled" is left out of the self repair (`engine/guard.ts:111`) while automatic planning is off, as it is now | repair, partner, card "needs a day" | day back with everybody |
| **Publish the OPD schedule** | S and email, all days | not chosen list | has, held for Undo (`rounds.ts:1804`) | none | has |
| **Change cases asked, extra case** | ring changes | none | has (`C/admin.ts:1142, 1153`) | notice | old number |
| **Note for a day / what to bring** | line on the card | none | note has (601), silent | what to bring | old text |
| **Message to a team, day, batch** | S | sent list | has for people and batches | team and day in the app | none after sending |
| **Batch ended** | Today becomes lectures, certificates, help; "Your batch has ended" (told once, email) | leaves the queue | flag that stops reminders and most writes (`engine/ops.ts:170-193`, `cohorts/ended.ts`). **Open requests, days, calls and papers just stay open and unseen** | close everything open, tell students, warn first: "5 papers still wait" | Reopen must bring back exactly what was closed |
| **Certificate given / taken back** | S, email, card | list | has (`certificates/server.ts:191`) | none | revoke |
| **Pause or open a section, repairs switch** | section goes, "Back soon" | none | sections has; repairs switch **does not exist** | the switch, admins may still enter | same switch |

### C6. What happens by the clock

| When | Student | Partner | Kavya | Server has | Missing |
|---|---|---|---|---|---|
| Morning of the OPD | S "OPD today at 5" | none | none | has, broken clock | clock |
| 30 minutes before a session | S | none | none | same | clock |
| Evening, no papers | S "Send your cases" 8:30 pm | none | none | same | clock |
| **Day 2**, no papers | S one message, email too | none | none | message by hand only (`people/nudge.ts:20`) | by itself |
| **Day 4**, no papers | card "Late" | none | queue card F | days appear as soon as the OPD is over (`data.ts:425`) | day 4 rule. The batches have "last date" set to 2 and 3 days: must become one number |
| Reflection not written 2 days after | S, then "late", still possible | none | seen on the case, no card | nothing | all |
| 7 days quiet, or 3 days before their OPD | S, email | none | list in Students | list has | by itself |
| Later is over | none | none | S, card is back | nothing | all |
| Course ends | three questions, the journey | none | summary | nothing | later |

---

## D. The leaderboard, email, website, calendar link

- **Leaderboard:** no action above may give points, except a right answer in the question after a session. Today it does the opposite: 10 points for each accepted case and 10 for each class or OPD day (`points/rules.ts:26-38`).
- **Email** goes only for: partner of someone on leave, day 2, quiet students, OPD schedule and changes, letter ready, batch ended, account answer. Within the daily limit; over it they wait.
- **Website:** same server functions, so the result is the same. Seen at once only after step 3 of the build list.
- **Calendar link that updates itself:** does not exist. There is only a file for a new batch (`api/cohort-calendar`). When built it reads the same days, so every move follows by itself. Phones fetch such links only every few hours, so it never replaces the notice.

---

## E. Can any new tap count as attendance? Checked

**Where attendance is saved today:** one table, clinic_attendance. Everything that counts reads only that table and the case count (`C/data.ts:330-386`, `certificate-attendance.ts`, `points/data.ts:154`).

| Who can write it | OPD? |
|---|---|
| Student scan, both ways (`scan-flow.ts:88`, `student.ts:185`) | **Refused for OPD.** Good |
| Online marks | Only classes in person. OPD is excluded (`online.ts:23`) |
| Kavya accepts papers (`visit-cases.ts:462-500`) | Yes. This is the rule: papers and his yes |
| Kavya marks by hand: one (`admin.ts:745`), many "Present" (`tracking-admin.ts:300`), full attendance (476) | **Yes, and without any papers. This breaks the rule "No attendance unless a case is uploaded"** |
| Kavya writes a case count by hand (`papers/records.ts:575`) | Yes, also without papers |

In the live database: 6 OPD days marked present, all 6 with accepted papers. So nothing has to be corrected.

**What must hold for the new taps**
1. Reached, left, late and the evening answer live in **their own place**, never in clinic_attendance. Not as a note, not as a method, not as an empty row: an attendance row **with no time means "absent"** for an OPD (`data.ts:353, 395`). So even an innocent empty row would mark the student absent.
2. No screen, count, list to share or certificate reads that place, except the OPD card, the OPD day and the partner row. Words there are *reached* and *left*, never *present*.
3. The evening answer "I did not go" does not mark absent. It only shows it to him.
4. Leave from a session changes only the leaving time of a row that already has a scan in. It can never create a row. A test must prove it.
5. Join never writes attendance.
6. The server refuses "Present" for an OPD when no papers arrived, for one, many and full attendance, unless he chooses "0 cases that day" (question 6).
7. Tests: tap each new button for an OPD and a session; percentage, cases, points and certificate must be the same before and after.

**One hole that exists today, bigger with one tap Leave:** in at 11:00 and out at 11:01 counts as fully present, because minutes are never looked at (`attendance.ts:76-90, 137-146`). One tap makes it easy. Suggestion: leaving in the first half always makes a queue card.

---

## F. Things that already go against his decisions

| Decision | Today |
|---|---|
| "You can miss 2 more" is sessions only, never one number with OPD | OPD days are inside the attendance percentage, also for the certificate (`data.ts:344-347`, `student.ts:126`, `certificate-attendance.ts`) |
| Leaderboard never counts attendance or patients | Counts both (part D) |
| Attendance needs papers | "Present" without papers possible (part E) |
| Leave is one tap | Needs a second scan |
| Every notice has a sound | No sound while the app is open |
| Phone and website show the same at once | No live way |
| All notices on for students | Students can switch reminders off (`reminders/rules.ts:178`) |

---

## G. What must be built on the server, in order

Size: small = up to a day, medium = a few days, large = a week or more (guesses for a person building it). Risk = for students who use the app now.

| # | What | Size | Risk to live students | Why here |
|---|---|---|---|---|
| 1 | **A clock that keeps time.** Let the database itself call the job address every minute or five (the needed parts, pg_cron and pg_net, are offered by our database and not installed). Keep the old runs as a spare | small | **Medium.** Reminders that never came will suddenly come. Switch on kind by kind, tell students first | Everything with a time needs it. It also repairs the present app. Needs his yes and his paste |
| 2 | Notice also refreshes the open app, with sound (app part), and the notice carries which place it belongs to | small | low | Half of "at once" |
| 3 | The one number "something changed" per batch and person, raised by each action; phone and website ask it | medium | low, watch the load | Other half |
| 4 | Notices wait 10 seconds and look again before they go | small to medium | low | Every Undo needs it |
| 5 | **Reached, left, late, evening answer**: own place with day, student, times of tap and arrival, taken back when. Partner may read it. With the tests of part E | medium | low, it is new and separate | First visible win |
| 6 | Partner notices: late, reached, leave approved, day moved, account gone; "come alone" or "ask to move" | medium | medium: wrong partner would be told. Use the links of travel partners, only the same day (`travel-partners.ts:40`) | Uses 5 |
| 7 | Leave from a session without a code; early with a reason; Fine or Not accepted | medium | **medium: touches attendance.** Old app versions still scan out, both must work | |
| 8 | Start notice, 10 and 20 minutes, names at the end | medium | medium: 31 phones ring by mistake if he taps Start early. 10 second hold helps | Needs 1, 4 |
| 9 | Refuse OPD "Present" without papers | small | low, no old mark breaks it | Before 5 goes live |
| 10 | **One queue for his Today**: all kinds in one answer, same order for phone and website; Later, done today, closing line (a memory: which thing, until when, done when) | **large** | none for students | His whole Today stands on it. Can start beside 5 to 9 |
| 11 | Day 2 message, day 4 card, one number for the last date, more days for one student | medium | medium: old missing days would all be asked at once. Start only with OPD days after the switch | Needs 1, 10 |
| 12 | Reflection: question, answer, due, late, and **two counts: accepted and complete** | **large** | **high.** If "complete" replaced "accepted", every student's number would fall on that day, and the planner, which cuts days by cases done, would give days back. Planner and certificate keep using *accepted* until he says otherwise | |
| 13 | Free seat noticed, one student suggested, no double offer | medium | low, nothing without his yes | Needs 10 |
| 14 | Cancelled OPD day gives new days by itself | small | medium: moves real days. Show him the result first | |
| 15 | Batch ended closes everything open, remembers it for Reopen, warns first | medium | **high if papers are closed unread.** Never close papers by itself | |
| 16 | One question after a session | medium | low | Needs 8 |
| 17 | Attendance for sessions only; OPD in cases only | medium | **high: every percentage and certificate line changes.** First show him old and new side by side | His decision, own day |
| 18 | Points by the new rule, old weeks counted again | medium | medium: places on the board change. Say it in the launch message | |
| 19 | Calendar link, repairs switch, account answer, reports notice | small each | low | Any time |

Shortest way to something he can feel: **1, 2, 4, 5, 9, then 3 and 10.**

---

## H. Questions for Kavya

1. **Online session: when is a student "in"?** Code read out in the call / Tapping Join / You tick the names
2. **Left by mistake or came back?** They tap "I am back" within 10 minutes / They scan again / They ask you
3. **Partner's phone number: who may see it?** Partners always see each other's / Only if both said yes, as now
4. **You do not accept an early leaving. Then?** Only a note / That session counts as missed / One leave is taken
5. **You hide a doubt that was reported. Is the writer told?** Yes, kindly with the reason / No
6. **OPD without any case that day?** You choose "0 cases" and they are present / Always needs papers
7. **Does Riya hear a sound when her partner has reached?** No, she sees it / Yes
8. **Certificate: does it need accepted cases or complete ones, with the reflection?** Accepted, the reflection is asked separately / Complete ones
9. **A batch ends and 5 papers still wait. What then?** The app does not let you end it before they are read / They stay in your queue after the end / They are closed
10. **Reminders were mostly not sent until now. When they start to work, do we tell students?** Yes, one message the day before / Just switch them on

---

```
STATUS: done
CHANGED: /home/claude/plan/connections.md, /home/claude/plan/today.md (no project file)
CHECKED: code read, files named in the tables. Live database, read only, counts only: job_runs of 7 days, table names, live channel (none), OPD marks (6, all with accepted papers). Nothing run on a phone
FOUND: timed jobs run about every 8 hours; OPD "Present" possible without papers; an empty attendance row means absent; OPD is inside the attendance percentage; points count cases and attendance; cancelled OPD day gives no new day; ended batch leaves everything open
LEFT: sizes are guesses; load of the 10 second question not measured; tablets and old app versions not looked at
RISKS: steps 1, 7, 12, 15, 17 touch live students and need his yes one by one
```
