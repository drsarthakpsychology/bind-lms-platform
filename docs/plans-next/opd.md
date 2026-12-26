# OPD, Kavya's side

All people and numbers in the examples are invented. "Server has it" means I read it in the code. "Missing" means I looked and did not find it. "Guess" means guess.

**The idea in three lines**

1. OPD is one place with a calendar on top and one day below it. Everything about a day happens on that day.
2. The schedule is one road with three stops: Ask, Answers, Check. After publishing, the calendar itself is the schedule. There is no "Published" page.
3. A decision (a request, a paper, a free seat) comes to him in the Today queue. The OPD tab is for looking and changing.

**Today: 17 pages, one of them with 5 tabs. Plan: 12 screens, plus one part of the student page.**

---

## 1. Screen list

| # | Screen | Its one job | Comes from | Goes to | Replaces today |
|---|---|---|---|---|---|
| 1 | **OPD** (tab) | See who comes on a day and put right what is wrong with it | Bottom bar, Today, a notice, search for a date | 2, 3, 4, 5, 6, 9, 10, 11, 12, a student | OPD hub, OPD day, OPD session page, OPD attendance list, board week view, Travel, team schedule by day, published schedule by day, old OPD timetable calendar |
| 2 | **Fill a seat** | Choose who takes a free place | A free seat on 1, "Needs a day" on 5 | Back to 1 | OPD day "Add student", board "Put a student on this day", extra days (website) |
| 3 | **Case papers** | Find any case and see its paper and reflection | 1, Today, student page | 4 | OPD attendance "Papers of cases done offline", website papers page |
| 4 | **Read a paper** | Read one student's day, then Accept or send back | Today queue, 1, 3, a notice | The next paper, then back | Paper review sheet, approve row on the session page |
| 5 | **Requests** | Answer an ask, or change an answer given earlier | Today queue, 1 | 2, a student | Requests, change requests in the schedule |
| 6 | **Schedule: Ask** | Set dates and seats, then ask the students | 1 | 7 | Schedule "Answers" (opening), "Make" (dates and seats), OPD list and dates, old timetable settings |
| 7 | **Schedule: Answers** | See who has not answered, choose leads, let the planner fill | 6, Today | 8 | Schedule "Answers" and "Leads", Teams "Pick leads" |
| 8 | **Schedule: Check** | Fix what is wrong in the plan, then publish | 7, Today | 1 | Schedule "Make", "Review", "Published" by team, Teams "Update schedule" |
| 9 | **Teams** | Find a team | 1 | 10 | OPD teams, Team updates (list) |
| 10 | **One team** | Message a team and change who is in it | 9, 1, a student | A student, 1 | Team rows and sheets, Team updates, website "Message team" |
| 11 | **Before the OPD** | Write once what students read before they come | 1 | - | Nothing. New: what to bring, steps to the room, first OPD |
| 12 | **OPD settings** | Change a rule or a message that goes out by itself | 1, Settings | - | Rules, planner, cases allowed, OPD emails (lower part of the board), morning and evening times |
| S | **OPD part of the student page** | See and change one student's days and cases | Search, any name | 3, 4 | Student OPD tab, OPD board row, Cases page, travel partner sheet |

The student page belongs to the Students area. I list its OPD part so nothing is lost between the two plans.

### Why each one stays, and what I threw out

- **Month and day as two screens:** one. A month alone answers nothing he can act on. Pull the week down and it becomes a month. Tap a day and it closes again.
- **Attendance page:** gone. Marking happens on the same day list.
- **Travel page:** gone. "With Rohan" and "Reaching 11:40" stand on the student's row, where he needs them.
- **Board with all students:** gone. It is the Students list with OPD filters. Two lists of the same people would drift apart. **This needs the Students plan to carry these filters:** Behind on cases, No day planned, Papers missing, Not doing OPD, Changed this week, Not answered.
- **Free seats page, extra days page:** gone. A free seat is a row on its day. An extra day is a day he opens on the calendar.
- **Reminders page:** a group inside Settings.
- **Read a paper and Case papers kept apart:** yes. The first is a decision. The second is a search ("did Meera send the third one?").
- **Teams and One team kept apart:** yes. One message and five members do not fit into a list row with large text.
- **Ask, Answers, Check kept apart:** yes. Days pass between them, and each has a different main button. They show the same three steps on top.

---

## 2. Each screen

**Same on every screen**

- Batch is chosen once at the top and stays. With one running batch it is not shown.
- **No internet:** saved content stays, with "Saved at 10:42. No internet." Buttons that change something say "Needs internet" when tapped. Nothing is sent later by itself: a move or a cancel must never happen hours after the tap.
- **Loading:** saved content first. The first time only, shapes of the real rows. After 3 seconds: "Still loading." After 10: "Try again".
- **Error:** "This did not load. Nothing is lost." Button: Try again.
- **Someone else changed it:** "This changed a moment ago. Here is the new one."
- **View-only admin:** sees everything, buttons are replaced by one line: "You can look. Kavya makes changes."
- **Ended batch:** "This batch has ended. You can look, not change."

### Screen 1. OPD

**Title says the state of the chosen day**

| When | Title | Line below | Main button |
|---|---|---|---|
| A coming day | Thursday: 6 come | 1 seat is free in the evening | Fill the seat |
| A coming day, full | Thursday: 6 come | Nothing to do | none |
| Today, before it starts | OPD at 11: 3 come | Aarav is late, reaching 11:40 | none |
| Running | OPD now: 2 of 3 reached | Tara has not reached | Mark who came |
| Over, not marked | Who came this morning? | 3 were planned | Mark who came |
| Over, papers wait | 2 papers to read | 1 is still missing | Read papers |
| All done | Thursday is done | 3 came, 6 cases accepted | none |
| No OPD | No OPD on Sunday | | none |
| Cancelled | Thursday morning is cancelled | 3 of 3 have read it. 1 needs a new day | Give a day |

**Seen first:** the title. **Second:** the people of that day. **Third:** the week.

**Order on the page**

1. Title and line.
2. Week, six days, today marked. Under a day: a filled mark = OPD, an open mark = free seat, a warning mark = something to do. Each also has a word for screen readers. Pull down or tap "Month" for the whole month.
3. **Morning, 11 to 2** with its people, then **Evening, 5 to 8** with its people.
4. "The plan", five quiet rows, each with its state: Requests, 2 waiting. Case papers, 3 to read. Schedule, published till 22 Feb. Teams, 10. Before the OPD, and OPD settings.

It opens on today. If today has no OPD, on the next OPD day. After the evening is done, still on today until midnight.

**A person's row:** photo, name, one line, one state.

| Moment | Line | State |
| --- | --- | --- |
| Before | Case 5 and 6, with Rohan | Coming |
| Late | Traffic. With Rohan | Reaching 11:40 |
| Here | Case 5 and 6 | Reached 10:52 |
| Gone | Reached 10:52 | Left 1:35 |
| After | 2 cases | Papers missing, Read paper, Sent back, or Accepted |
| Accepted, no reflection | 2 cases | Reflection missing |
| On leave | Leave approved | On leave |
| Did not come | | Did not come |

Extra marks only when true: First OPD, Extra visit, 1 guest, Going back 2 pm.

**Tap a name:** a panel. First line: "Ishita Rao, 4 of 8 cases. Next OPD Tue 12 Jan". Then: Move to another day, Take off this day, Call, WhatsApp, Message, What was said about travel, Open student. After the OPD also: Open the papers, Read the reflection, Present without a paper, Did not come.

**Hold a name:** goes straight to Move.

**Free seat row,** in the place where the person would stand: "Free seat. Suggested: Meera Shah, 2 of 8 cases, free that day". Buttons: Give it to Meera, Someone else. "Someone else" opens screen 2. Only seats below the usual 3 are suggested. A fourth place is possible but never offered by itself, or every day would show a free seat.

**Menu of one session** (three dots beside Morning): Message these 3, Change what to bring this day, Change the time, Change the seats, Cancel this OPD, Share the list.

#### Panel: Mark who came

- Title: "Who did not come?"
- Everyone starts ticked. The row says Reached 10:52, or Did not tap reached.
- Students on leave stand below, greyed: "On leave".
- Main button: **Done, 2 came**. The number follows the ticks.
- Line above the button: "It counts when the case papers are accepted."
- Before the start time the panel is not offered.
- Undo for 10 seconds. Later: tap the name, then Came or Did not come.
- If someone marked "did not come" has accepted cases: "Tara has 2 accepted cases on this day. Take them back too?" Take back, Keep the cases.

#### Panel: Move

- Title: "Move Ishita to"
- Calendar. Possible days are bright with a number: 1 free. Other days are faded. A tap on a faded day says why: Full, Away that day, Already comes that day, No OPD, Joins later.
- Morning or evening is chosen by itself from what the student asked for. Two small buttons change it.
- Partner line, ticked: "Move Rohan too. They travel together."
- If a rule bends, one line and the button changes: "Ishita asked for the morning. This is the evening." Button: Move anyway.
- Main button: **Move both to Tue 12 Jan**.
- Undo for 10 seconds: "Moved. Ishita and Rohan are told."
- Nothing possible: "No day fits both before 22 Feb." Buttons: Move only Ishita, Open an extra day.

#### Panel: Cancel this OPD

- Title: "Cancel Thursday morning?"
- "3 students come. They are told at once, with a sound."
- Reason, one line, optional.
- Choice: **Give each the next free day** (list: Ishita Tue 12, Rohan Tue 12, Tara Wed 13). Or: Decide later.
- Main button: **Cancel and tell 3**. This asks first because it messages several people.
- After it the day shows who has read it. Button in the menu: Put it back on.

#### Panel: Message

- To: these 3 students. Names shown, each can be taken off.
- Ready lines: "Please come 15 minutes early", "The room changed to", "Bring your case sheet".
- Also by email: off, one tick.
- Main button: **Send to 3**.

#### Open an extra day

- Tap a day without OPD, then "Open this day". Morning or evening, how many seats (3).
- Choice: **Ask those who are behind** (Meera, Kabir, Dev). Or: Only I choose.
- Main: **Open the day**. Those asked can say "I can come". The day then says: "2 want to come". He taps Give for each. The seat never fills without his yes.

**Filters:** none. The batch and the date are the filters.

**Empty:** "No schedule yet. Students say when they can come, the planner fills the days, you check." Button: Make the schedule.
**1 person:** the same row, no headings changed.
**200 students, 3 batches:** a day still has at most 8 names in one batch. With "All batches" the names stand under each batch name.

### Screen 2. Fill a seat

- **Title:** "Who comes Thursday evening?" Line: "1 free, Rohan and Tara come already".
- **First:** one suggestion with its reason: "Meera Shah. 2 of 8 cases, no day in the next two weeks, asked for evenings." **Second:** the others who can. **Third:** those who cannot, faded, with the reason.
- **Main button:** Give it to Meera. It follows the choice: Give it to Meera and Dev.
- **A row:** photo, name, "4 of 8 cases, next OPD Tue 12 Jan". Tick at the side.
- **Search** below, in reach. **Filter,** one button: Behind on cases, No OPD that week, Asked for this time.
- After a choice, one line: "This is an extra visit" or "This replaces Tue 12 Jan". Tap it to change.
- Partner of the chosen one: "Rohan travels with Ishita. Add Rohan too?"
- **Errors:** "The seat was just taken. 0 are free."
- **Empty:** "Nobody is free that day." Button: Ask everyone who is behind.
- **1 item:** the suggestion only. **200:** the first 10, then search.
- **Undo** for 10 seconds.

### Screen 3. Case papers

- **Title:** "3 papers to read". When none: "Every paper is read".
- **First:** the count. **Second:** the list, oldest first.
- **Main button:** Read papers. It starts with the oldest.
- **Filter,** one button with one choice: To read, Paper missing, Reflection missing, Sent back, Accepted, Written late. After choosing: "Showing paper missing, 4".
- **Search** by name.
- **A row:** "Tara Menon, case 5 and 6" and "Thu 7 Jan, sent 6:12 pm". State at the end. Missing: "2 days late, reminded once".
- **Swipe left** on a missing row: Remind, Call, More time.
- **Add a case done outside:** in the three dots. Student, how many, a note, seen by staff yes or no.
- **Reflection filter:** the row shows the first line of what the student wrote. Tap to read all. No button, no mark, no reply.
- **Empty:** "No papers yet. They arrive after the first OPD."
- **200 items:** grouped by day, 30 at a time.
- **Remind all shown** asks first: "Remind 4 students?" Button: Remind 4.

### Screen 4. Read a paper

- **Title:** "Tara Menon, case 5 and 6". Line: "Thu 7 Jan morning, reached 10:52, left 1:35".
- **First:** the PDF, open on this screen, full width. Several PDFs of one day: tabs Case 5, Case 6. **Second:** the reflection under it: "What surprised you: ..." or "Reflection not written yet, due tomorrow". **Third:** the buttons.
- **Main button:** Accept. It is quiet until the first PDF is on the screen, then full. No forced waiting, no counting pages.
- **Beside it:** Send back.
- **Three dots:** This belongs to another case, Change the number of cases, Refuse for good, Remove and ask again, Open student.
- **After Accept:** "Accepted, 6 of 8 cases now." with Undo, and the next paper slides in. After the last: "All read. Tara, Kabir and Dev are told."
- **Panel: Send back.** Title: "What should Tara fix?" Choices, more than one allowed: Page is blurry. A patient name is visible. Pages are missing. Wrong case. Treatment plan is missing. My own words. Main: **Send back**. Line: "Tara sends the whole PDF again." Undo for 10 seconds.
- **Problem states:** "The PDF did not open. Try again, or open it in another app." "Tara sent a newer PDF. Here it is." "You marked Tara as did not come. Accept makes that right too." Button: Accept, Tara came.
- **No internet:** papers already opened can be read. Accept waits for the internet and says so.

### Screen 5. Requests

The same request card is used in the Today queue. This screen is where he sees all of them and changes an earlier answer.

- **Title:** "2 students wait for an answer". When none: "Nobody is waiting".
- **First:** needs a day (someone lost a day and has none). **Second:** waiting, oldest first, today and tomorrow on top. **Third:** answered, folded.
- **A card:** "Rohan Iyer cannot come Thu 7 Jan, evening." Why: "Exam at college." Rule: "Uses 1 leave, 2 are left" or "This is 1 more than allowed". What follows: "Yes moves Rohan to Tue 12 Jan. Ishita travels with Rohan."
- **Main button on the card:** Yes. **Beside it:** No. Not two strong buttons.
- **Panel: No.** Ready reasons: Too late to change, No seat is free, You have no leave left, My own words. Main: **Say no**.
- **When a partner is there:** Yes, both move. Or: Yes, only Rohan.
- **Kinds,** as a word on the card: Leave, OPD leave, Leaving early, Another day, Morning or evening, Join online, Away for some days, Cannot come today.
- **Filter:** kind, team. Search by name.
- **Answered:** row with Yes or No and "Change". Change puts it back to waiting and puts the days back. If a day cannot come back: "Tue 12 Jan was used. Give Rohan another day."
- **Three dots:** Mark someone as away, Mark students online for a class.
- **Undo** for 10 seconds on every answer.
- **Empty:** "Nobody is waiting. Leave and day changes come here."
- **1 item:** the card fills the top. **200:** 20 at a time, "Say yes to all 6 without a problem" only for those inside the rules. It asks first.

### Screen 6. Schedule: Ask

- Steps on top, words only: **Ask**, Answers, Check.
- **Title:** "When should OPD run?" With a schedule running: "Published till 22 Feb".
- **First:** From and To. **Second:** days of the week with morning and evening seats. **Third:** who is asked and until when.
- Filled in already from last time. He only corrects.

| Row | Example | Tap opens |
|---|---|---|
| Dates | 1 Mar to 30 Apr | Calendar |
| Days | Monday to Saturday | Seven day buttons |
| Seats | 3 in the morning, 3 in the evening | Two plus and minus |
| Some dates are different | 14 Mar closed | Dates, 0 means no OPD |
| Who does OPD | 55 students | List with ticks, search, "Paste emails" |
| Answers until | Fri 19 Feb, 9 pm | Date and time |

- Check line, counted live: "55 students need 220 visits. There are 312 places." If too few: "38 places are missing. Add a day, seats or a later end."
- **Main button:** Ask 55 students. It asks first: "55 students get a message with a sound now."
- **Quiet button:** Use their last answers. Nobody is asked and it goes straight to Answers.
- **When published,** the same page shows instead: Plan the next months (main), Give the days again with the same teams, Send everyone their days again, Earlier schedules.
- **Error:** "The end is before the start." Shown at the date, not at the bottom.

### Screen 7. Schedule: Answers

- **Title:** "41 of 55 have answered". Line: "Open until Fri 19 Feb, 9 pm".
- **First:** the count. **Second:** who has not answered. **Third:** leads.
- **Main button** follows the state: Remind 14. When all answered or time is over: **Fill the schedule**.
- **Not answered** is a list with names, seen first. Answered is folded: "41 answered".
- **A row:** "Kabir Sethi, not answered, reminded yesterday" or "Ishita Rao, morning, Mon, Tue, Thu, away 3 days". Tap: Answer for Kabir, Let them change it once more, Take off this list.
- **Leads:** "10 leads chosen, 5 morning, 5 evening. Change". The leads of the last schedule are ticked first. The planner cannot start without leads, so with none the main button says "Choose leads".
- **Three dots:** Close now, Give more time, Stop asking, Add students.
- If he fills early: "14 have not answered. They get places where there is room." Buttons: Fill anyway, Wait.
- **Empty:** "Nobody has answered yet. The first answers usually come within a day." (guess, take the second sentence out if not true)
- **200:** not answered first, search, 30 at a time.

### Screen 8. Schedule: Check

- **Title:** "Ready to publish" or "2 things to fix". Line: "55 students, 10 teams, 1 Mar to 30 Apr".
- **First:** what must be fixed, each with its button: "Tara has only 3 of 4 visits. Give a day." **Second:** worth a look, folded: "4 students did not get the time they asked for". **Third:** the plan.
- **The plan in two views:** By day (the calendar of screen 1, same rows) and By team.
- **Tap a name:** Move this visit, Move to another team, Make lead, Take out.
- **Main button:** Publish. Off while something must be fixed, with the reason under it.
- **Three dots:** Shuffle the teams again (keeps his changes by default), Start again, Different seats on some dates.
- **Panel: Publish?** "55 students are told once. You can undo for 5 minutes, before they are told." Tick: Tell students. Main: **Publish**.
- **After it:** screen 1 opens on the first OPD day, with a strip for 5 minutes: "Published. Students are told at 4:35. Undo".
- **While it works:** the button fills like a bar. "Placing 55 students." Leaving is allowed.
- **It could not be made:** "The schedule was not made. Nothing changed." with the reason and one button to the step that fixes it.
- **Things changed since:** "Kabir is on leave since you made this. Fill again?"

### Screen 9. Teams

- **Title:** "10 teams, 1 has no lead". When fine: "10 teams".
- **First:** teams without a lead or with unread updates. **Second:** the others, morning then evening.
- **A row:** "Team Banyan, lead Ishita" and "5 students, next OPD Thu 7 Jan".
- **Main button:** none on the page. A list acts on its rows. Swipe left: Message.
- **Below:** "3 students have no team" with a button for each: Put in a team.
- **Search** finds a team by its student.
- **Three dots:** Make a team.
- **Empty:** "Teams are made with the schedule." Button: Make the schedule.
- **1 team:** opens that team at once. **200 students:** about 40 rows, search.

### Screen 10. One team

- **Title:** "Team Banyan, 5 students". Line: "Morning, next OPD Thu 7 Jan".
- **First:** members, lead on top. **Second:** updates from the lead and the replies. **Third:** their days.
- **Main button:** Message the team.
- **A member's row:** "Rohan Iyer, 4 of 8 cases". Tap: Make lead, Move to another team, Take out of the team, Call, Open student.
- **Panel: move to another team.** Teams with the same time first, each with its size. "Rohan's coming days change to Team Neem's days. Ishita travels with Rohan and moves too." Main: **Move both**.
- **Updates:** newest 3, then all. Three dots on one: Reply, Remove for students.
- **Three dots:** Rename, Swap leads with another team, Delete (only when empty, asks first).
- **Empty updates:** "No updates from the lead yet."
- Undo for 10 seconds, except Delete.

### Screen 11. Before the OPD

- **Title:** "What students read before they come". Line: "Steps are not added yet, so students do not see them".
- **Three parts,** one page:
 1. **What to bring:** a list. Case sheet. Pen. College ID. White coat. Hold a line to move it. Add a line at the end. (The four words are examples. He writes the list.)
 2. **Steps to the room:** photo and one sentence for each step. "Enter by the main gate." Add a step: take or choose a photo, write one sentence.
 3. **First OPD:** one text, shown once to a new student, later found by search.
- **Main button:** See it as a student.
- Saves by itself, "Saved" for a moment. Undo for 10 seconds.
- **Show to students** is one switch for the steps. It cannot be on with no photo.
- Before a photo is saved: "No patient in the picture?" Buttons: No patient, use it. Take another.
- **Empty:** each part shows one line and one Add button.
- **A photo did not go up:** "The photo is kept on your phone. Try again."
- **For one day only:** on screen 1, session menu, "Change what to bring this day". Those students see "Also bring: ..." on that day.

### Screen 12. OPD settings

- **Title:** "OPD settings". The only plain title, because nothing here is urgent.
- Each row shows its value. A tap opens a small panel with one thing to change. No long form, no page wide Save.

| Group | Rows (example value) |
|---|---|
| Cases | Cases for each student: 8. Cases in one visit: 2 |
| Times | Morning 11 to 2. Evening 5 to 8 |
| Papers and reflections | Remind after 2 days. In my queue on day 4. Reflection within 2 days. Paper for a case done outside: 14 days. Largest PDF: 15 MB. Also ask for the MMCQ paper: off |
| Asking students | They can change their answer until: Fri 19 Feb, 9 pm. First OPD day by length of internship |
| Sent by itself | OPD today, 7 am. Send your papers, 8:30 pm. When did you leave, evening. Papers missing, day 2. Your day changed. Your next OPD days, once a week by email. Last day to answer |
| Clear | Clear all answers. He types the batch name. Undo for 5 minutes |

- Tap a line under **Sent by itself:** on or off, time, the words, who gets it, Send me a test. For the email also: how often, first name and link in the text, a preview.
- **Main button:** none. Each panel has Save. Undo after it.
- **Error in a panel:** "Choose 1 to 14."
- **Planner numbers** (days held, notice, most changes in a week, most OPD days in a week, smallest gain, taking a seat for high priority, gaps between plans, weekly run, the modes Off, Show me first, On): these belong to the second, automatic planner. It is off in every batch. See question 1. If it stays, it is one more row: "Automatic planner: off".

### S. OPD part of the student page

- **First line:** "4 of 8 cases, next OPD Thu 7 Jan". Then eight blocks, blue and grey.
- **First:** coming days. Each row: "Thu 7 Jan, morning, with Rohan". Tap: Move, Take off, Keep this day fixed, Why this day.
- **Second:** cases 1 to 8, each with paper and reflection. Tap opens screen 4. Wrong count: "Change the number of cases", with a reason.
- **Third,** one row each: OPD answers, Away days, Travels with, Cases needed (8, changed only for this student), OPD on or off, First and last OPD day, Priority, Note only you see, What happened (history).
- **Main button:** Give an OPD day.
- For many students at once: Students list, hold to pick, then: Cases needed, OPD on or off, Give a day, Message.

---

## 3. Taps

Counted from the app open on Today. Typing and scrolling are not counted. "Today" numbers come from the feature map or from counting in the code.

| Job | Now | Plan | How |
|---|---|---|---|
| Read and accept one paper | 3 | **2** | Read, Accept |
| Accept five papers after reading each | 11 | **6** | Read, then Accept five times. The next opens by itself |
| Send back with a reason | 3 and typing | **4**, no typing | Read, Send back, reason, Send back |
| Mark an OPD, one of three missing | 5 (counted by me: Mark who came, two "Present without a PDF", one Absent, one confirm if marked early) | **3** | Mark who came, tap the name, Done |
| Say yes to a leave request | 2 | **1** | Yes on Today, when it is the first item |
| Move a student who comes today | 6 or 7 | **4** | OPD, hold the name, the date, Move |
| Move a student on another day | 6 or 7 | **5** | OPD, the day, hold the name, the date, Move |
| Fill a seat that became free | 6 or more | **1** | Give it to Meera, on Today |
| Cancel one OPD | 5 or more, and days are not given again | **4** | OPD, three dots, Cancel this OPD, Cancel and tell 3 |
| Message the students of one OPD | 5 or more, he must know the names | **5** | OPD, three dots, Message, a ready line, Send |
| Message one team | not possible in the app | **5** | OPD, Teams, the team, Message, Send |
| Make and publish a schedule, all answers in | about 12 over 4 places | **6** | OPD, Schedule, Fill the schedule, Publish, confirm, plus leads once |
| Who is late | 1 | **0** | It stands on his OPD card on Today |

---

## 4. What each action changes elsewhere

**First, how the parts talk today.** I found no live connection between phone and website. Open pages ask again after some time, a session page every 10 seconds (apps/mobile/src/clinic/api.ts:196). "At once" is **missing** and is one job for the whole app, not only OPD.

| Action | Student | Partner and team | Notices | Calendar | Counts and certificate | Server today |
|---|---|---|---|---|---|---|
| **I have reached / I have left** | Button changes. Can be taken back for 30 minutes | Partner sees it | Evening question if left is forgotten | Row on that day | None. Information only | **Missing:** a place to keep both times |
| **Running late** | Shows new time | Partner sees it | Sound for Kavya | Line on the row and on his OPD card | None | Has it for Kavya: travel.ts saveHeldUp. **Missing:** telling the partner |
| **Mark who came** | "You were there. Send your papers." or "Marked as did not come" | None | Did not come: a notice | State on the row | Counts only with accepted papers | Bulk mark and undo exist (tracking-admin.ts). **Missing:** "came, papers not in yet". Today a hand mark counts at once. I found no notice in that file when somebody is marked absent |
| **Accept** | Blocks fill, next case opens | None | "Your OPD cases are accepted", with sound | Later days that are no longer needed go away | Cases, attendance, certificate | Has it, all or nothing, with take back: visit-cases.ts acceptVisit. The freed days are not given to anyone |
| **Send back** | Day opens again for a new PDF | None | Reason, with sound | State on the row | Stays uncounted | Has it: sendVisitBack. All PDFs of that day go back together. **Missing:** the ready reasons |
| **Paper missing** | Message on day 2 | None | Then his queue on day 4 | Warning mark on the day | Behind on cases | **Partly:** a reminder at 8:30 pm the same day (reminders/rules.ts). Day 2 message and day 4 queue rule are missing. The big batch now allows 3 days, he said 2 |
| **Reflection written** | Case is complete | None | None | None | Case complete | **Missing** completely in the clinic code |
| **Move** | Both days change | Partner moves too when ticked. Team stays | Both told, also by email | Both days | None | Has it: place-by-hand.ts, rounds.ts, move-together.ts |
| **Take off a day** | Day goes | Partner stays | Told | Seat becomes free | Behind on cases | Has it. **Missing:** the suggested student |
| **Yes to OPD leave** | Day moves to the next free day | Partners who travel together move with the student, without being asked | Told | Both days | Uses 1 leave | Has it: admin.ts decideLeave, then rounds.ts repairPublished. **Differs from the brief:** the partner should choose alone or move. **Missing:** showing the new day before he says yes |
| **Yes to another day** | Day moves | "Both" or "only one" | Both told | Both days | None | Has it: change-requests.ts |
| **No** | Told, with reason | None | Sound | None | None | Has it |
| **Change an answer** | Waiting again, days go back | Goes back too | Told | Days go back if still free | Leave comes back | Has it: requests.ts takeBack. It says so when a day cannot return |
| **Cancel an OPD** | Today becomes the message | Both told | Sound | Day shows cancelled, who has read it | Not counted as missed (guess) | Tells the students: admin.ts notifySession. **Fault, see below:** nobody gets a new day. **Missing:** who read it |
| **Open an extra day** | Those asked see "I can come" | None | Told | New day | More cases possible | Has it for the server: extras.ts. Not in the app, and used by nobody so far |
| **Give a free seat** | New day | Partner is offered too | Told | Seat closes | Catches up | Placing exists. The order of who needs it most exists (engine/rank.ts) but only inside the automatic planner |
| **Ask students** | Question on Today | None | Sound, last day reminder | None | None | Has it: rounds.ts openRound, round-reminders.ts |
| **Publish** | All days appear | Teams, leads, partners | One notice each, after 5 minutes | Everything | Case number set where empty | Has it, with undo: publishRound, undoPublish. The 5 minutes can take up to 15, because the job runs every 10 |
| **Move to another team** | New team, new days | Partner too, both teams told | Told | Days change | None | Has it: rounds.ts liveEdit |
| **Message a day or a team** | In the app and by email | None | Sound | None | None | Team: teams.ts messageTeam, only the website can call it. Day: **missing** |
| **OPD off for a student** | OPD disappears | Leaves the team | Told | Days go | No cases asked | Has it (repair after "off the list") |
| **What to bring, steps, first OPD** | Get ready page | None | None, except a change for tomorrow | None | None | **Missing** completely |
| **Batch ends** | OPD closes | Teams rest | Told once | No open days | Frozen | Not checked by me |

### Faults and gaps found on the way

1. **A cancelled OPD leaves students without a day.** After a cancel the server marks the plan as changed, but "cancelled" is not in the list of reasons that repair the plan (src/lib/clinic/engine/guard.ts:111, called from admin.ts:583). The students also do not appear under "Needs an OPD day". Found by reading, not by trying.
2. **Fewer seats on some dates** has the same gap ("seats" is not in that list either).
3. **Students are asked twice.** One form asks for length and time (OPD list), another asks for time and weekdays (schedule). The plan has one question.
4. **Two planners exist.** The one in "Make" is used. The automatic one is off in all batches, and while it is on it blocks making a schedule and moving by hand.

### The old timetable: the check is done

I counted in the live database, reading only. Three batches exist. One has ended. One has a published schedule with 10 teams made the new way. The third has one member and a schedule in preparation. No batch has old draft days, and none has OPD days without teams. **So the old timetable page can go.** Its seats, dates and cases per visit are still read by the new way, so the stored settings must stay.

Other live counts that shaped this plan: every session has 2 or 3 students, never more. The same period was published 4 times, so "do it again" is a real job and has its own button. Team updates: 0. Extra days: 0. These two get no screen of their own.

---

## 5. Features check

Every row of "E. OPD", and the rows of other groups that touch OPD.

| Feature today | Place in the plan |
|---|---|
| This week's OPD names, any day calendar | 1, week and month |
| Put a student on a day, extra visit, instead of a day | 2, and free seat on 1 |
| Move, pin, remove, why this day, history | 1 (tap or hold a name), S |
| Mark who came | 1, Mark who came |
| Approve, send back, refuse, take back, remove and ask again | 4 |
| Approve all | Not offered. He chose to read first. Accepting opens the next at once. See question 3 |
| Present without PDF, absent, keep or take back cases | 1, name panel |
| Offline papers: accept, send back, missing, late | 3 and 4 |
| Move a paper to another case | 4, three dots |
| Remove old paper files | Settings, maintenance (other plan). Not OPD work |
| Student's cases: see, add, correct, remove | S, and 3 for adding |
| Leave, OPD leave, online: approve, decline, take back | Today queue, 5 |
| Needs an OPD day | Today queue, 5, and 1 on a cancelled day |
| Days away: add, approve, change, remove | S, and 5 three dots |
| OPD list, start and end, last day to change | 6 (who, dates), 12 (last day) |
| Clear all preferences | 12, Clear |
| Automatic planner: mode, plan now, apply, discard | 12, one row, waits for question 1 |
| Planner numbers, hold days, MMCQ, weekly run | 12: papers and MMCQ stay. The rest waits for question 1 |
| Reminder and short notice emails, words, test | 12, Sent by itself |
| Not doing OPD, add back | Students filter "Not doing OPD", S, 6 who does OPD |
| Ask for choices: open, close, extend, remind, list, fill for one | 6 and 7 |
| Pick team leads | 7 |
| Make schedule: seats, dates, per date | 6. The planner starts on 7 |
| Review, move, swap lead, take out, publish, undo | 8. The undo strip is on 1 |
| Published: live changes, add a student, resend | 1, 10, S. Resend on 6 |
| Give days again, same teams | 6, when published |
| Old timetable | Goes. Seats and dates on 6, times on 12 |
| Teams: make, rename, delete, move, lead | 9 and 10 |
| Morning and evening times | 12, Times. One session only: 1, session menu |
| "Update schedule" of teams | Goes by itself. If something waits, 8 says "Fill again?" |
| Team schedule by day | 1, and 10 for one team |
| Message one team | 10 |
| Team updates: reply, remove | 10. Unread ones also in Messages (other plan) |
| Travel pairs: link, unlink, days apart | S "Travels with". Days apart: 8 "worth a look" and a line on 1 |
| Who comes with whom, guests, going back | 1, on the row and in the name panel |
| "Keep them together" from what a student wrote | 1, name panel: "Meera wrote: with Tara. Keep them together?" |
| Held up today | Today card, 1 |
| Offer extra days, give slots | 1, Open an extra day |
| Board lists, week seats, notes, priority | Students filters, 1, S |
| Recent planner changes, undo publish | S history, 1 strip. Earlier schedules on 6 |
| Days to fix by hand | 1 warning mark, 5 "Needs a day" |
| Cases allowed, extra cases, time of day | 12 for all, S for one, Students list for many |
| Leaves allowed | Not OPD only. Settings or Students plan must take it |
| Attendance % for certificate | Settings plan. Applies to sessions too |
| Student progress, remind papers due | Students filters. Reminding: 3 |
| Mark students online for classes | 5, three dots. It is for classes, so the Teaching plan may take it |
| Share one list (CSV) | 1, session menu |
| Note to students for today | 1, Message, or "Change what to bring this day". The general day note belongs to sessions |
| Staff who may only review papers | 3 and 4 only. No other OPD button |

**New from the brief and its place:** reached, late, left (1). Everyone starts as present (1). Free seat with a suggestion (1, Today). What to bring, steps, first OPD (11). Reflections, read only (3, 4). Missing papers after 2 and 4 days (Today, 3, 12). Partner comes alone or moves (5, waits for question 4). Who has read a cancel (1).

**Without a place in my area:** leaves allowed, attendance %, removing old files. I name the plan that must take each. If those plans do not, it is a fault.

---

## 6. Extras, as questions

1. The evening before an OPD, one line on your Today: "Tomorrow 6 come, all have read it". Do you want it?
2. When two students on one day both have their first OPD, should the app warn you?
3. Should the calendar show public holidays, so you see them before you publish?
4. Should a student who is late more than twice in a month show a small mark for you only?
5. Two weeks before the end, should the app show "5 students cannot finish in time" with ready days?

---

## 7. Questions for Kavya

1. **There is a second planner that changes days by itself, every week. It is off everywhere, and while it is on you cannot move anybody by hand. What should happen to it?**
 a. Hide it, keep the code (my suggestion)  b. Show it as one row in settings  c. Remove it

2. **You said: no attendance unless the case is uploaded. When exactly does the OPD day count?**
 a. When you accept the papers, as now (my suggestion)  b. As soon as the papers are sent

3. **Papers accepted but the reflection is missing. What does the student see?**
 a. The case counts, with a mark "reflection missing", and the certificate waits for it (my suggestion)  b. The block stays empty until the reflection is there

4. **Two students travel together and one gets leave. Today the app moves both at once. What do you want?**
 a. The other is asked: come alone, or move too (my suggestion, as you said before)  b. Move both at once, as now  c. You decide each time

5. **Today "Approve all" accepts every paper of a session without opening them. You said read first. Shall it go?**
 a. Yes, it goes (my suggestion)  b. Keep it in the three dots

6. **You cancel an OPD. What happens to the students' day?**
 a. The app shows a new day for each, you confirm once (my suggestion)  b. It gives new days without asking  c. You give each day by hand

7. **Someone was marked "did not come". What then?**
 a. They are told, and come first when a seat is free (my suggestion)  b. They are told, nothing else  c. They get a new day at once

8. **A seat becomes free on the day itself. Until when should the app still suggest somebody?**
 a. Until the evening before (my suggestion)  b. Until 3 hours before  c. Until it starts

9. **How many students for one session?**
 a. 3 is normal, you can add a 4th by hand, as now (my suggestion)  b. Never more than 3  c. 4 is normal

10. **Who may see "Reaching 11:40"?**
 a. You and the travel partner (my suggestion)  b. You and everybody who comes that session

---

STATUS: done, as a plan. Nothing was built.
CHANGED: /home/claude/plan/opd.md only. No project file, no commit, no database write.
CHECKED: brief, feature map part E and the OPD rows of A, D and G, facts file. Admin OPD screens in apps/mobile/src/clinic/admin and the server in src/lib/clinic, read in large part, not every line. Read-only counts in the live database, no names read. No app was run and no test was started.
FOUND: a cancelled OPD gives nobody a new day (src/lib/clinic/engine/guard.ts:111). No batch uses the old timetable. Reached, left, reflections, what to bring and steps have no place on the server. The rest is in part 4.
LEFT: "Batch ends" was not checked. Leaves allowed, attendance % and removing old files need a place in the Settings or Students plan.
RISKS: the OPD board disappears only if the Students plan takes its six filters. "Came" without counting needs a change to how attendance is stored, which is one of the things that may never break. Taps in the plan are counted on paper.
