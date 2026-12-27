# Today, Kavya's side

Plan of 26 December 2026. All people are invented. "Server" lines were read in the code in /home/claude/wt-clean. "Guess" is written where it is a guess.

Three things to know first
1. **One route for the whole queue does not exist.** Today is put together on the phone from about eight reads, and half of the kinds below never reach it.
2. **The timed jobs run about every 8 hours, not every 10 minutes** (measured in job_runs, last 7 days). So "call in 30 minutes" and "send your cases tonight" mostly never go out. See connections.md, step 1.
3. **Later, the strip, the closing line and one shared order need a small memory on the server.** Kept on the phone only, the website would show something else.

---

## 1. Screen list

| Screen | Its one job | Comes from | Goes to | Replaces |
|---|---|---|---|---|
| **T1 Today** | Say what needs his yes now, and who is in the clinic now | App opens, Today tab, double tap a title | T2, OPD day, Session, Find, Notices | admin/home (all its tiles, To do list, Sessions today, Waiting tiles, Need help tile) |
| **T2 One thing** (the queue, one card filling the screen) | Read, decide, next one comes by itself | T1 waiting card, a notice, the strip | T3, student page, next card, closing line | clinic/requests, clinic/papers?show=waiting, the approving part of clinic/session/[id], admin/calls (to mark), admin/failed-emails, doubts?view=reported, admin/review (waiting), written answers (waiting), letter requests (waiting), Ended > "Asked to delete" |
| **T3 Read the papers** | Read the PDF, then accept or send back | T2, OPD day, student page | Back to T2 with the next card | PDF opened outside the app from visits.tsx and papers.tsx |
| **T4 Find** | Reach any student, feature or setting | Round button beside the bar, on every tab | Student page, the place itself | admin/search, clinic "Find a student" |
| **T5 Notices** | What happened while he was away | Bell on top | The card or place it is about | /notifications (admin use) |

Panels, not screens
- On T1: **All waiting** (the list by kind, also the filter), **Skip to one batch**.
- On T2: **Send back**, **Decline**, **Later**, **Pick another day**, **Give a day**, **Confirm delete**.

Merged after arguing with myself
- *A list screen of requests, one of papers, one of calls*: who misses them? He does only when he looks for one name. Find and "All waiting" do that. Dropped.
- *History of decisions*: it belongs to the person and to the OPD day, not to Today. "Take back" lives there and in "Done today" inside All waiting.
- *T3 inside T2?* No. A PDF needs the whole screen and its own zoom. Kept apart.
- *On VIBHA now, This week*: numbers, not decisions. Moved to Students. Nobody misses them at 11 am. (He should see this move: question 9.)
- *Need help*: a list to act on, so it lives in Students. Today gets it as one part of the opening sentence only when somebody has an OPD in 3 days.

---

## 2. Each screen

### T1 Today

**Title says what matters.** Built from what is true now, first match wins:

| When | Title | Line under it |
|---|---|---|
| Something waits and has today's deadline | **2 things need you before 5** | 6 more can wait |
| Something waits | **8 things need your yes** | 5 papers, 2 leaves, 1 call |
| Session running | **24 of 31 are in** | Case discussion, until 1 pm |
| Nothing waits, day not over | **Nothing waits for you** | Next: Evening OPD at 5 |
| Queue finished after 4 pm or OPD over | **14 done, 2 wait for tomorrow** | Good evening, Kavya |

Every part of the line can be tapped: "5 papers" opens T2 with papers only.

**First: the live card** (blue, the one running or next). Swipe for the next three, each with its day. A finished one slides behind.

OPD card
- Before: **Evening OPD at 5** / Today, 6 students / buttons: **See who comes**
- During: **4 of 6 have reached** / Riya 4:52, Kabir 4:58, Dev 5:03, Sana 5:05 / *Meera is late, reaches at 5:40. Train is late.* / *Not heard from: Ishan* with a call sign
- After: **OPD ended at 8** / 6 reached, 5 left, papers from 2 / the open names come as cards when it is time
- Main button: See who comes, then **See who is here**

Session card
- Before: **Case discussion at 11** / Today, Room 2, 31 students / **See details**
- At its time, not started: **Start session** (stands first and rings, see order rules)
- Running: **24 of 31 are in** / 3 late, 2 on leave, 1 left early (Kabir, 11:40, "Not feeling well") / main button **Show code**, second **Who is in**
- From 10 minutes before the end: main button **End session**
- After: **Not in: Dev, Sana, Ishan** / one message was sent at 11:20 / second button **Message them**

"Reached" is written as *reached*, never *present*. Under the names, once: **Reached is what they told us. Attendance comes with the papers.**

**Second: one waiting thing**, white card. Real card, not a count:
> **Riya Shah, case 3 papers** / Sent 20 minutes ago, 6 pages / **Read the papers**

Under it, quiet: **7 more after this**. Tap opens T2.

**Third: nothing.** No tiles, no numbers. Need more? All waiting, from the title line.

- Other actions: bell on top, Message (pen) on top. Search is the round button beside the bar.
- Filter: batch, once on top, applies everywhere. Off by default: Today counts all running batches, as now (up to 4, `MAX_BATCHES`).
- Empty: **Nothing waits for you.** Papers, leaves and calls come here by themselves.
- Loading: last saved Today with "Updated 10:42". After 3 seconds "Still working". Shapes only on the very first opening.
- Error: **Could not get the newest list.** Nothing is lost. **Try again**. Saved cards stay readable, decisions are off. If only one part failed: **Papers could not be read** as a line, never a zero (the website already does this, `today-rows.ts`).
- No internet: saved list with "No internet. You can read, decisions wait until you are back." Buttons are grey with that reason.
- 1 item: title **1 thing needs your yes**, no "more after this".
- 200 items: title **200 things wait. 6 are for today.** T2 brings the 6 first, then asks "Go on with papers?" so he never faces 200.

### T2 One thing

**Top:** `3 of 8` and a cross. **Middle:** the card. **Bottom, fixed:** main button; beside it the second. **Later** is quiet, top right.

What he sees in this order: who and what (big), the fact that decides it, then buttons.

After a yes the card flies off, the next grows in, and a line stays 10 seconds: **Approved. Riya is told. Undo.**
Swipe right = the main yes where nothing must be read first. Swipe left = more. Papers, letters and deletion cannot be swiped.

**The strip.** Leaving the queue shrinks it to **4 left** above the bar, on every tab. Tap returns to the same card. It hides during a running session code screen and while typing. It goes away at 0 with **All done**.

**Something new arrives while he is inside:** it joins behind, the count changes, the card in front never moves. Only two things may knock (a line on top, not a swap): *a private concern* and *a session that should have started*.

**Someone else decided it, or the student took it back:** the card says **Riya took this back. Nothing to do.** and the next comes after 2 seconds. (Server answers 409 with plain words today.)

- Empty after the last: closing line, full screen, once: **14 done. 2 wait for tomorrow.** Below: *Kabir's letter, tomorrow 11. Emails, this evening.* Button **Back to Today**.
- Loading next: the next two cards are already fetched. PDF of the next paper too, on wifi only.
- Error on a yes: card comes back, **Did not go through. Riya was not told. Try again.**
- No internet: he may read. The buttons say **Needs internet**. Decisions never wait and send themselves, because the student may change it in between. Guess, but the safer one.
- 200 items: groups by kind come one after another, with a stop between: **40 papers left. Go on, or stop here?**

### Order rules: what comes first and why

Each card has a **must be answered by**. Sorting is only this, top to bottom:

| Place | What | Why |
|---|---|---|
| 1 | Session past its start and not started | 31 people stand at the door. A code cannot open without it |
| 2 | Private concern from a student | A person first. *Not on your list, but it exists and is on Today now* |
| 3 | Leave, day change or online for **today** | They are on the way or not |
| 4 | Call within 30 minutes, or just over: how did it go? | Fresh in his head |
| 5 | Leave, day change, online for **tomorrow** | Must be known by this evening |
| 6 | Free seat within 3 days | Goes stale fast |
| 7 | Papers, oldest first, same OPD day together | Their case count and attendance wait |
| 8 | OPD day not finished (day 4) | |
| 9 | Student without an OPD day | |
| 10 | Other leave, day change, online | By date of the day asked for |
| 11 | Reported doubts | Others may be reading it now |
| 12 | Early leave to look at | Already happened |
| 13 | Letters and certificates with a date, by that date | |
| 14 | Tasks, written answers | |
| 15 | Failed emails (one card for all) | |
| 16 | Deletion requests | Not urgent, but may never be forgotten |

Two more rules
- Inside one place: oldest first. So nobody is overtaken twice.
- **Getting old lifts a card**: after 3 days waiting it moves up to place 7, after 7 days to place 5. Guess at the numbers.

**Never pushed down:** places 1 to 3, a card whose own date is today, anything older than 7 days, and a deletion request older than 7 days. Later cannot carry these past their date (see Later).

### Later (panel)

Title: **Bring it back**
- **In 1 hour** (3:20 pm)
- **This evening** (6 pm) *hidden after 6*
- **Tomorrow** (11 am, or his next working day)

Rules
- A choice after the card's own deadline is not shown. The panel says why: **Kabir's OPD is tomorrow at 11, so this cannot wait longer than this evening.**
- Coming back: it stands first in its own place in the order, with a small **You asked for this now**. One sound for all that return at the same minute.
- The student sees no change. For him it is still waiting.
- If the student takes it back meanwhile, it never returns.
- Counted in the closing line as "wait for tomorrow".
- Undo for 10 seconds.

Server today: nothing. Missing: a small memory for each card (which thing, whose, until when, done when).

### One card per kind

For all: *First read* = what must be seen before a yes is possible. *Undo* is 10 seconds on the card; afterwards "Take back" on the person or day.

**A. Papers**
> **Riya Shah, 2 cases**
> Evening OPD, Wed 23 December. Sent today, 10:40.
> She reached 4:52, left 7:58. *Has 5 of 8 cases.*
> *A phone number was seen on page 2.* (only if the check found something)

- Main: **Read the papers**. After the file was opened: **Accept 2 cases**.
- Second: **Send back**. In the dots: Wrong day (move it), Remove and ask again, Mark absent.
- First read: every file opened once, and the number of cases. The server refuses if the number changed.
- Reasons ready: Page is blurry / Patient name is visible / Pages are missing / Wrong case / Treatment plan is missing / My own words. Several can be tapped.
- After yes: **Accepted. 2 cases count, Riya is present on 23 December.**
- Server has: accept with number seen, count, attendance, notice, take back that restores all (`visit-cases.ts:554-605, 669-707`), send back with one text (630-644), the check for patient details (408). Offline case papers go a second way (`papers/review.ts`).
- Missing: reached and left times, "opened" memory (phone only is enough), list of ready reasons (phone only is enough), both ways in one list, page count.

**B. Leave** (class or OPD)
> **Kabir Mehta cannot come tomorrow**
> OPD, Wed 30 December, 5 pm. *"Fever since last night."*
> Leaves: 1 of 3 used. This is the second.
> *Travels with Riya. She would come alone.*

- Main: **Approve**. Second: **Decline**.
- First read: the reason, leaves left, the partner line. All on the card, so no extra tap.
- Over the limit: line **This is one more than allowed**, main button **Approve anyway**.
- Reasons to decline: Too late to change / No leaves left / This day is needed for your cases / Talk to me first / My own words.
- After yes: **Approved. New OPD day: Sat 2 January. Kabir is told.** or **No free day found. Give one now?**
- Server has: decide, undo with the old days put back, over limit, balance, new day found by itself (`admin.ts:833-960`, `rounds.ts:2211`).
- Missing: partner line on a leave card (only day changes have it, `requests.ts:142`), the new day in the answer, a notice to the partner.

**C. Leaving a session early** (new, already happened)
> **Kabir left at 11:40**
> Case discussion, planned until 1. *"Not feeling well."*
> In since 11:04.

- Main: **Fine**. Second: **Not accepted**. Reasons: Too short to count / No good reason / Talk to me.
- If he does nothing it stays fine after 7 days and leaves the queue by itself. Guess.
- Server has: an *ask first* early leave (`student.ts:305`), which decides nothing about attendance today. Missing: leave first, refuse later, and what refusing means (question 3).

**D. Day change**
> **Sana Iyer wants another day**
> Cannot come Fri 1 January. *"College exam."*
> Free: **Sat 2, morning** / Tue 5, evening / Other day
> *Travels with Dev. Both move?*

- Main: **Move to Sat 2** (the first fitting day is chosen already). Second: **Decline**.
- With a partner: main **Move both to Sat 2**, in the dots: Move only Sana. The server refuses to part travel partners in this step today, so *only Sana* is missing.
- Reasons to decline: No free seat / Too close to the day / Your partner cannot / My own words.
- Server has: decide and exact undo (`change-requests.ts:272-425`), replacement days (`day-requests` with `kinds=all`). Trap: the one door for all requests (`requests/decide`) cannot carry the picked day; the older day-requests door can.
- Missing: free days inside the same queue answer.

**E. Online**
> **Dev Patel wants to join online**
> Case discussion, today at 11. *"Bus strike."*

- Main **Allow online**, second **Decline**. Reasons: Please come, it is practical / You were online last time / My own words.
- Server has all, with take back (`online-store.ts:241, 436`). Note: it counts as full present after the class with no proof that he joined.

**F. OPD day not finished** (late papers and "not marked" are the same fact, so one kind, from day 4)
> **3 have not sent papers**
> Evening OPD, Wed 23 December. Reminded on Friday.
> Ishan: reached 4:58, left 7:40 / Meera: reached 5:40 / Dev: never reached

- Each name: **Ask again**, **2 more days**, **Absent**. Main for all: **Ask all again**.
- First read: nothing. Absent on a student who tapped "I have reached" asks once: **Ishan said he reached at 4:58. Mark absent anyway?**
- There is no "Present" here. Your rule: no papers, no attendance.
- Server has: days with nobody marked (`data.ts:425`), absent with undo (`tracking-admin.ts:225`), a cases message (`people/nudge.ts:20`). Missing: the day 2 message, the day 4 rule, more days for one student. Today the card appears as soon as the OPD is over, not on day 4.

**G. Student without an OPD day** (exists today, not on your list, would be lost)
> **Sana Iyer has no OPD day** / Her day on 30 December was taken off. / **Give Sat 2, morning** / Pick another day
- Server has: list and place by hand (`needs-day.ts`, `place-by-hand.ts`). Missing: the suggested day.

**H. Free seat** (new)
> **A seat is free on Sat 2, morning**
> Ishan is 2 cases behind and is free that day.

- Main **Give it to Ishan**. Second **Someone else** (next two suggestions, then the list). Dots: Leave it empty.
- First read: nothing. A suggestion never appears for a student who is away, at a time he did not ask for, or whose partner would be left alone, unless the card says so.
- Server has: who is behind, who is away, seats, placing with warnings and undo (`place-by-hand.ts:46-113`). Missing: noticing that a seat became free, choosing one student.

**I. Call**
> before: **Call Riya at 3:30** / Leave and days. *"I may have to stop for a month."* / **Call now**, Cancel the call
> after: **Did you speak to Riya?** / **Yes, done** / Did not pick up / Add a note

- Cancel reasons: Something came up / Please write to me instead / My own words.
- Server has all, with undo for done and missed (`calls/store.ts:210-250`). Missing: calls are not on Today at all. A cancelled call cannot be brought back.

**J. Letters, certificates, data**
> **Kabir needs a letter by 5 January** / For: MSc application, St. Mary's College / *What he wrote about himself* (open) / 7 of 8 cases, 88% attendance
- Main **Start the letter** (opens the draft page, server makes a draft). Certificate: **Approve printing**. Data: **Allow the download**.
- Second **Decline**: Finish your cases first / The college needs its own form / My own words.
- First read: the letter must be saved before "Ready".
- Hours: he sees each kind (OPD, discussions, role plays), corrects, then approves. Missing: that hours part.
- Server has: all steps, take back, notices (`course-end/store.ts`, `rules.ts`). Missing: not on Today in the app; cases and attendance only on certificate requests.

**K. Asked to delete the account**
> **Meera Nair wants her account deleted** / Asked 4 days ago. *"I finished."* / 1 certificate would stop working.
- Main **Talk to her first** (call, message). Second **Delete** then a panel: what goes, what stays, type her name. Third **Keep the account**.
- Never swiped, no Undo, always confirmed.
- Server has: list, delete with typed name, decline (`people/removal.ts:532, 675, 735`). Missing: declining tells the student nothing; no light read for the queue (it loads everybody).

**L. Reported doubt**
> **A doubt was reported** / *"Rude to me."* Reported by Dev. / the words themselves, and who wrote them
- Main **Hide it**, second **Leave it**, dots: Message the writer.
- Server has: list, close, hide (`admin-r2b.ts:231`, `wall-reports/[id]/close`, `doubts/[id]/hide`). Missing: hide and close in one step, reopening a closed report (Undo), a notice to him, the doubt's own id is not given to the phone.

**M. Tasks**
> **Dev handed in: Mental state examination** / Lecture 12, 1 day late / file, words or sound right on the card
- Main **Accept**, second **Ask to redo**. Dots: Not accepted, Give marks. Reasons to redo: Too short / Not in your own words / A part is missing / My own words.
- Groups: *5 more for the same lecture*.
- Server has: accept, redo, reject, accept many (`submissions/[id]/*`). Missing: a true Undo. Reopen demands a note and puts it on "do it again", so the student is told twice.

**N. Written answer**
> **Sana wrote: What is thought disorder?** / her answer or photo, her own ticks, the point list
- Main **Send marks** (after ticking points), second **Later**.
- Server has: list, one answer, marking with a notice (`prep/written-server.ts:189-240`). Missing: not on Today, no Undo, no way to change marks once sent.

**O. Failed emails** (one card for all)
> **3 emails did not arrive** / Riya: the mailbox is full. Kabir: the address is wrong.
- Main **Send again** (those that can), second **Correct the address** for a wrong one, dots: Clear.
- Server has: list with a plain reason, again, clear, correct (`admin-r2b.ts:104`, `emails/address`). Clear and send cannot be undone: Clear asks once.

**P. Private concern** (exists on Today now, keep)
> **A private concern from a student** / Only you and the student can see this. / **Read it**
- Name and words appear only after opening. Server has it.

**New enquiries** are not cards here: their place is More. Today says it once in the line: *2 new enquiries*. The notice still comes.

### Send back and Decline (one panel, two titles)

Title: **What should Riya fix?** / **Why not, for Kabir?**
Ready reasons as buttons, several allowed for papers. Below them the sentence the student will read, which he may change:
> *Your papers for Wed 23 December: a page is blurry, and the treatment plan is missing. Please send the whole PDF again.*

Button: **Send back** / **Decline**. No reason chosen: button is off.
Server: papers need a text, up to 500 letters. Leave note may be empty and up to 200 letters. I ask for one always.

### T3 Read the papers

Title: **Riya, case 1 of 2**. The page fills the screen, zoom with fingers. Bottom fixed: **Next case**, on the last one **Accept 2 cases**; beside it **Send back**.
- Seen first the page, second the warning line if a name or number was found, third the buttons.
- No internet: **This PDF needs internet.** Later is offered.
- Broken file: **This file cannot be opened.** Main button becomes **Ask for a new one**.
- 1 case: no "Next case". 20 cases: numbers on the side to jump.
- Pictures of this screen: admin may take them. Files are private, address works for minutes only (server has it).

### T4 Find

Title: **Find**. Typing starts at once. First people, then places and settings, then batches.
- Row: photo or letters, **Riya Shah**, *5 of 8 cases, OPD tomorrow 5 pm*, call and message signs.
- Before typing: last five opened.
- Nobody found: **No student called "Rya".** Try a part of the name, a phone number or the roll number.
- No internet: searches saved names. 200 students: first 20, then more.
- Server has students, enquiries, batches. Missing: features and settings (can live on the phone), next OPD in a student row.

### T5 Notices

Title: **3 new**. Row: who, what, when. Tap opens the exact card, or **Already done by you at 11:20**.
- Everything reaches him, any hour, all with sound.
- Same kind within 10 minutes comes as one: **4 papers wait**. Server does this now (`admin-waiting.ts:19`). It means a second student within 10 minutes makes no sound (question 7).
- Empty: **Nothing new.** Mark all read, with Undo.
- Missing: notices for reported doubts, tasks, written answers and failed emails do not exist. Held up, calls and letters open a message page first instead of the card.

---

## 3. Taps

| Job | Today | Plan |
|---|---|---|
| Approve one leave | 2 | 2 (open card, Approve). The next one: 1 |
| Read and accept papers | 3, PDF opens outside | 2 with one case (Read, Accept), one more for each further case |
| Send back with "blurry" | 4 and typing | 3, no typing |
| 6 leaves and 5 papers | about 25, two places | about 17, one place |
| Start a session | 1 | 1 |
| See who reached | cannot | 0 |
| Move a student who asked | 3 to 6 | 2 |
| Answer a letter request | not from Today, 4 | 2 to the draft |
| Mark a call done | 3 through More | 2 |
| Put off until evening | cannot | 2 |

---

## 4. What each action changes elsewhere

Full table with the server lines: `/home/claude/plan/connections.md`. In short:

| His tap | Student | Partner | Counts and certificate | Calendar | He sees |
|---|---|---|---|---|---|
| Accept papers | sound, block fills, next case opens | nothing | cases up, present that day; later days not needed any more fall away | those days free | maybe a free seat card |
| Send back | sound, reason, "Send again" | nothing | none | none | leaves the queue |
| Approve leave | sound, new day | must be told (missing) | leaves used up | both days change | maybe a free seat card |
| Move | sound | told only if moved along | none | both days | seat card |
| Absent | must be told (missing for a plain Absent) | nothing | attendance down | none | |
| Give free seat | sound, new day | told (missing) | none | new day | seat filled |
| Not accepted (early leave) | sound | nothing | question 3 | none | |

---

## 5. Features check (feature map, part A, and what this area takes from others)

| Row of the map | Place in the plan |
|---|---|
| OPD days over and not marked | Card F |
| Today's sessions, Show code, Who is in, Start tracking | Live card on T1 |
| Waiting: held up | Late line on the OPD card, with sound |
| Waiting: requests | Cards B, C, D, E |
| Waiting: offline papers | Card A |
| Waiting: needs OPD day | Card G |
| Waiting: new enquiries | Part of the line on T1, place under More |
| To do: concerns | Card P |
| To do: tasks to check | Card M |
| To do: logs due | Gone as a number. Day 2 message, card F on day 4 |
| To do: reports, failed emails | Cards L, O |
| To do on the website only: doubts without an answer, email replies not read, OPD days not chosen | Messages (badge on the tab); not chosen: OPD month |
| To do on the website only: storage nearly full, logins waiting | Settings, maintenance. Storage above 90%: one card, guess |
| Need help and Nudge tiles | Students |
| On VIBHA now, This week | Students (question 9) |
| Search | T4 |
| Send a message | Pen on top |
| Bell | T5 |
| Admin alerts switches | Settings. He said everything reaches him, so all on |
| "Session not tracked" alert | Place 1 in the order, with sound |
| Note to students for today | On the OPD day and the session page, not here |
| Start, stop, end, reopen; mark by hand; everyone present; pick many; on time; share list | Session page (OPD and session area). T1 only starts, shows code, ends |
| Approve all papers of a session | Dropped here: he must read first. Stays possible on the OPD day only if he says yes (question 5) |
| Present without PDF | No place, on purpose, because of his rule. It exists today (question 2) |
| Calls: coming, how did it go, note, cancel | Card I. Hours and days off: Settings |
| Letters, certificates, data | Card J, draft page in the certificates area |
| Deletion requests | Card K |
| Written answers | Card N |
| Supervision sign offs | Switched off, stays off |
| Update line (new app version) | Quiet line at the bottom of Settings, on Today only when the old one stops working |

Nothing else of part A is without a place.

---

## 6. Extras, as questions

1. Shall Today read the first five cards aloud while you drive to the clinic?
2. Shall a card for your phone's home screen show "8 wait" and the next OPD?
3. Shall swiping be off for the first week, so nothing is approved by mistake?
4. Shall the closing line also come as one notice at 6 pm?
5. Shall two papers with the same content from different students show a warning?

---

## 7. Questions for Kavya

1. **When is "this evening"?** 6 pm / 5 pm, when you stop / 8 pm
2. **A student came but had no case that day. What then?** You write "0 cases" and they are present / They must upload something / Counts as absent
3. **You refuse an early leaving. What does it cost?** Only a note to the student / That session counts as absent / One leave is taken
4. **Papers: may Accept work before every file was opened?** No / Yes, after the first file / Yes, always
5. **Accept many papers at once, without reading?** Not possible / Only on the OPD day page / Yes
6. **The free seat: who first?** The one with the fewest cases / The one whose next OPD is far away / The one who asked for more days
7. **Ten papers in ten minutes: how many sounds?** One sound, the number grows / Ten sounds
8. **Undo and the student: when are they told?** 10 seconds after your tap, so a wrong tap is never seen / At once
9. **Who is online now and the week numbers: where?** Move to Students / One line at the end of Today / Drop them
10. **OPD day with missing papers after your day 4 card: what if you do nothing?** Card stays until you decide / Absent after 7 days, you see it

---

```
STATUS: done
CHANGED: /home/claude/plan/today.md (no project file)
CHECKED: docs/VIBHA_BRIEF.md, docs/FEATURE_MAP.md part A, C to H, code named above. Nothing was run on a phone. Read only counts from the live database (job_runs, table names)
FOUND: queue is eight reads on the phone; calls, letters, deletion, written answers are not on Today in the app; private concerns and "needs an OPD day" were not in the task but are on Today now, so I kept them
LEFT: session page, OPD day page, letter draft page belong to other areas
RISKS: "Present without PDF" exists today and breaks his rule; order numbers (3 and 7 days) are guesses
```
