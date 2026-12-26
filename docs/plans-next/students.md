# Students: Kavya's side, screen by screen

Read from the code on 26 December 2026. Nothing was run. All people here are invented. "Server" paths start at `/home/claude/wt-clean/src`. "Exists" means I read the code. "Missing" means I did not find it. "Guess" is written where I guess.

**The idea in four lines**
- One list. Who needs help, who never signed in and who has ended are filters of it, not screens.
- One page for each student. It opens with one sentence and one button. Everything else is a door below.
- One thing is built once and used for one student or for many: what they can open, give a certificate, message, end.
- Enquiries live alone under More. They touch Students at one point: Make a student.

---

## 1. Screen list

17 screens belong here. Two more are shared with other areas (Find, and One conversation).

| # | Screen | Its one job | Comes from | Goes to | Replaces today |
|---|---|---|---|---|---|
| S1 | **Students** | Find the right people and act on them | Students tab, a Today item, One batch | S2, S9, S10, S13, S16, message | Student list, Trackers ("Student progress"), Need help, "Batches" list, "Ended" list, web Logins page |
| S2 | **One student** | Show what matters now and the next step | S1, Find, any name in the app | S3 to S8, S12, S16, message, OPD day | Student page, its four tabs |
| S3 | **Days and sessions** (of one student) | Where they were, where they go next | S2 | OPD day, session, leave request | Student OPD tab, day sheet, days away, travel partner, "why this day" |
| S4 | **Cases** (of one student) | Each case with its papers and its reflection | S2, OPD day, Read the papers | The PDF, the OPD day | Cases screen, case sheet. Reflections are new |
| S5 | **Lectures and activity** (of one student) | How the learning goes | S2 | Task review, a doubt | Lectures tab, Activity part, learning page of one student |
| S6 | **Details and login** | Reach them and get them in | S2 | WhatsApp, S7 | Login tab (login, phone), "Their details", edit sheets, photo sheet |
| S7 | **What they can open** (one or many) | Open or close parts of VIBHA | S6, S1 with people picked, S10 | Back | Sections on the Login tab, "What many can open", single lectures |
| S8 | **This week** | How the week went, in names | S1 three dots, S10 | S2 | Activity (Live and This week) |
| S9 | **Add students** | Get new people in, three ways | S1 plus button, S10, S17 | S1, OPD day | Add students, web spreadsheet import, web single form |
| S10 | **One batch** | Dates, size and state of a batch | Batch picker | S1, S7, S8, Teaching, message | Batch page, batch sheet, "Batches I see" |
| S11 | **Certificates and letters** | See what is asked, being made, and given | More, S2, Today item | S12, S13, S14 | Issued list, Letters certificates data, certificate tab of a student |
| S12 | **Give** | Give a certificate or a badge | S2, S1 with people picked, S11 | S11 | Give certificate, someone without an account, give badge, make drafts, give all badges |
| S13 | **Letter** | Correct the hours, then approve | Today item, S11 | PDF, S11 | Letter screen |
| S14 | **Kinds and signatures** | Set up what can be given | S11 three dots, Settings | Back | Types tab, who signs, email count |
| S15 | **Delete for good** | Make a mistake nearly impossible | End panel, Today item | S1 | Delete steps in the remove sheet, for a student and for a batch |
| S16 | **Enquiries** | Who to contact next | More, Today item | S17, message | Enquiries, "Form messages" tab, forms contact page (web) |
| S17 | **One enquiry** | Move one person a step forward | S16, Find, a notice | WhatsApp, call, S9 | Person page |
| Shared A | **Find** | Any person in one tap | Round search button, everywhere | S2, S17, S10 | Search page. Built once, with the Today area |
| Shared B | **One conversation** | Everything written with one person | S2, Messages | Answer | "Messages" part of the student page. Owned by Messages |

**Panels, listed under their screen**
- S1: batch picker, filter, more for picked people, pause, end
- S2: three dots, end, reopen, pause
- S3: one day, days away
- S4: one case, add cases done offline
- S6: edit one thing, photo, first day, move to another batch
- S9: check before adding (it is a step, not a panel, because it can hold 200 rows)
- S10: change name and dates, end, reopen, make a batch
- S11: one certificate, cancel it, answer a request
- S17: where are they now, mark paid, note

### Which screens I argued away
| Gone as a screen | Why nobody misses it |
|---|---|
| Who needs help | Same people, same rows, same button as the list. It is a filter, and an item on Today |
| Logins | "Not signed in yet" is a filter. Pick all, send link |
| Trackers | Its four numbers are charts. Its four chips are filters now |
| Batches list | The batch picker at the top already is that list |
| Ended | A filter. Reopen sits on the ended student's page |
| Someone without an account | One extra choice in "Who?" of Give |
| Reflections of a student | A reflection belongs to a case. It is read there |
| Certificates of one student | The same list, already narrowed to that student |

### Which ones I kept apart, and why
- **S3 and S4:** days answer "where", cases answer "what is still owed". Together it is a page of 40 rows.
- **S15:** counting, a tick and typing a name need the whole screen and the keyboard. It is the one place that should feel heavy.
- **S14:** used about twice a year (guess). It must not stand beside Give.

---

## 2. Each screen

### The same everywhere (not repeated below)

| State | What he sees |
|---|---|
| Loading | The last list from this session at once, with "Updated 11:40". First time: shapes of the real rows. After 3 seconds: "Still loading." After 10: "This is slow today." with **Try again** |
| Error | "Could not load the students. Nothing is lost." **Try again** |
| No internet | "No internet. This is from 11:40." Buttons that write are off, with the words "Needs internet" |
| Not allowed (a View Admin) | He reads everything. No action buttons. One line: "You can look, not change." |
| Done | The change shows at once, with **Undo** for 10 seconds |

> Today nothing from the admin side is kept on the phone after the app is closed (`apps/mobile/src/api/queries.ts:365`, the word "admin" in the never keep list). So "saved content first" does not work for him after a restart. See question 9.

---

### S1. Students

**Title:** `3 students need you` with small `Cohort 2, evening` above it, which opens the batch picker. When nobody needs help: `All 48 are on track`.

**Seen first:** the title. **Second:** search box with the filter button. **Third:** the rows.

**Main button:** none while reading, the row is the action. With people picked: **Message 6**.

**A row**
- Photo, name, then two facts: `5 of 8 cases` and `OPD Tue 29 Dec`
- Under it, only if true, one reason in amber with an icon: `Not opened for 9 days`
- Not started yet: `Starts 4 January`. Lectures only: `Lectures only, 12 of 30 done`. No OPD day: `No OPD day yet`
- With a filter on, the second line shows what the filter is about, for example `Login link ran out on 21 Dec`

**Top right:** plus (Add students), three dots (This week, Certificates and letters, Share this list).

**Filter panel.** One choice per group, then **Show 7 students**. Afterwards one line: `Showing not signed in, Cohort 2` with **Clear**.

| Group | Choices |
|---|---|
| Show | Everyone, Needs help, Not signed in yet, Paused, Not doing OPD, Lectures only, Starts later, Ended |
| Needs help because | Quiet, OPD cases behind, Sessions too low, Lecture tasks not sent, Behind on lectures |
| To fix by you | Login stuck, Emails do not arrive, No mobile number, Details not filled, No OPD day, Case count due, No leave left |
| Order | Name, Roll number, Last seen, Cases fewest first, Sessions lowest first, Lectures most first |

**Batch picker panel:** All running batches, then each batch with its size and dates, then `Ended (2)` closed. Each has a small arrow to S10. Last row: **Make a batch**.

**Picking many:** hold a name, or press Select. Ticks appear, chosen names stay on top. The bar says `6 picked` with **Message 6**, and **More**:
- Send login link
- What they can open
- Remind about papers
- Give a certificate or badge
- Give an OPD day (opens the OPD area with these names)
- Move to another batch
- Share this list
- Pause sign in
- Resume sign in

**Swipe:** left opens More for that one student. Nothing on the right here, because there is nothing to approve in this list.

**Quiet students.** Shown under Needs help after 7 days, or when their OPD is within 3 days and they have been silent. The row says what already happened: `Not opened for 9 days. Email sent Thursday.` So he writes only if the email did not work. After he writes: `You wrote yesterday`, and the row moves to the end for 3 days.

| State | Words |
|---|---|
| Empty, no students | "No students yet. Add the first ones by email." **Add students** |
| Empty after a filter | "Nobody here. That is good." for Needs help. "No one matches." **Clear** for others |
| 1 student | The title is the name: `Meera Joshi`. No Select button |
| 200 students | Only rows on screen are drawn. Letters on the right edge to jump. "Select all 200" asks once more before sending |
| Part of the check failed | "Could not check cases just now. The rest is right." |

**Undo or confirm:** message to more than one shows who it reaches before sending. Pause has Undo. Login links cannot be undone: "Send 6 login links? Older links stop working."

---

### S2. One student

**Title:** the name, and under it one sentence that says what matters:
`Meera Joshi` / `Papers for 2 cases are missing since Tuesday.`

**Which sentence wins, in this order.** Only one is shown, the rest are small lines behind `2 more things`.

| Order | Sentence | Main button |
|---|---|---|
| 1 | Ended on 12 December. | Reopen |
| 2 | Paused since 3 December. | Resume sign in |
| 3 | Cannot get in: the login link ran out. | Send login link |
| 4 | Asked for leave on Tuesday. | Answer |
| 5 | Sent papers for 2 cases. | Read the papers |
| 6 | Running 20 minutes late today. | Call |
| 7 | Papers for 2 cases are missing since Tuesday. | Remind |
| 8 | Not opened for 9 days, and OPD is on Tuesday. | Message |
| 9 | No OPD day yet, 3 cases left. | Give a day |
| 10 | Can miss 0 more sessions. | Message |
| 11 | On track. OPD on Tuesday at 11. | Message |

**Second:** three facts, never made into one number:
- `5 of 8` cases
- `2 more` sessions can be missed (discussions and classes only)
- `Tue 29 Dec, 11:00` next OPD, with the partner's name

Each opens its door. Not doing OPD: only the sessions fact and the lectures fact.

**Third, the doors.** Each says its state, so he often need not open it.

| Door | Example line |
|---|---|
| Days and sessions | Came to 9 of 11 |
| Cases | 1 to read, 2 missing |
| Lectures and activity | 14 of 30. On VIBHA yesterday |
| Messages | They answered on Monday |
| Certificates and letters | None yet. Asked for a letter |
| Details and login | Signed in, phone changed once this month |
| Notes for myself | "Travels from Anand, evening is better" |

**Top right, three dots:** WhatsApp, Call, Send login link, Give a certificate or badge, What they can open, Move to another batch, Pause sign in, End student.

**Fixed at the bottom:** the one main button. When it is not Message, a quiet **Message** stands beside it.

**End student panel:** `End Meera?`
- **End and keep the records.** "Out of every list. Nothing is deleted. You can reopen." Asks a reason only he sees. It lists what closes: `1 OPD day, 1 leave request. Aditi will be told she comes alone.`
- **Delete everything for good.** Opens S15.

**Ended student:** same page, grey, title sentence 1, doors can be read, buttons **Reopen** and in the dots **Delete for good**.
**Deleted while open:** "This account was deleted." **Back to students**

| State | Words |
|---|---|
| New, nothing yet | "Joined today. Login link sent, not opened yet." The three facts say `0 of 8`, `No sessions yet`, `No OPD day yet` |
| In two batches | The batch names stand under the name. The facts are for the batch picked on top, and say so |
| No batch | "Not in a batch, so no OPD and no sessions." **Put in a batch** |
| Very long name | Goes over two lines, never cut |

---

### S3. Days and sessions (of one student)

**Title:** `Next: OPD, Tuesday at 11`. Nothing planned: `No day planned`.

**First:** the days to come. **Second:** the days that were. **Third:** leave and days away.

**Main button:** **Give a day** (opens the OPD picker with only the allowed days bright). Hidden when all cases have a day.

**A row**
- To come: `Tue 29 Dec, morning. OPD with Aditi Rao`
- Past OPD: `Reached 10:52, left 13:40. 1 case accepted`
- Past session: `Discussion. Came, 6 min late` or `Did not come` or `On leave`

**Filter:** Everything, OPD, Sessions, Leave.

**One day panel:** Move to another day, Take off this day, Keep this day fixed, Why this day, Change what is marked, Message both.

**Below the list:** Leave used and left. Days away (add, change, remove). Comes together with (partner in travel). OPD times they chose. OPD list on or off, with "Not doing OPD: they are asked for no cases." Extra cases given.

| State | Words |
|---|---|
| Empty | "Nothing yet. Their first day is 4 January." |
| 40 past days | The last 5, then **Show all 40** |

**Undo:** move, take off and days away have Undo. Moving says who else changes: `Moved to Fri 1 Jan. Aditi and Ishaan were told.`

> Owned by the OPD area: the day picker, allowed days, and giving a day. This screen only opens it with the student already chosen.

---

### S4. Cases (of one student)

**Title:** `5 of 8 cases done` and under it `1 to read, 2 missing`.

**First:** cases that need him. **Second:** the eight blocks. **Third:** all cases, newest first.

**Main button:** **Read the papers** when one waits. Otherwise none.

**A row:** `Case 6. Tue 22 Dec` / `Papers accepted` / `Reflection written, 2 days late`

**One case panel**
1. The papers: **Open PDF**, stage, remark if sent back
2. **The reflection, to read only.** The question, the three sentences, the day it was written, `Late` if so. No buttons, no marks, no answer box
3. More: change the date, name of the case, mark not done, count it again, move papers to another case

**Reflection states:** `Not written yet, due Thursday` / `Not written, 3 days late` / the text. A case reads `Complete` only with papers accepted and reflection written.

**Other action, top right:** **Add cases done offline** (how many, date, checked by staff, remark).

**Filter:** All, To read, Papers missing, Reflection missing.

| State | Words |
|---|---|
| Empty | "No cases yet. The first comes with their OPD on Tuesday." |
| Extra cases | `5 of 8, and 2 extra` |
| Mark not done | Asks a reason. Has Undo |

> His decision: he can read reflections and does nothing else with them. So no count of words, no "good", no share, and no export from this screen.

---

### S5. Lectures and activity (of one student)

**Title:** `14 of 30 lectures. Last here yesterday`

**First:** where they stopped, `Mood disorders, minute 22`. **Second:** lecture tasks not sent. **Third:** the last things they did.

**Main button:** none. This is for reading. **Remind** appears on a task that is due.

**Parts, each showing three rows, then more**
- Tasks: `Sent 6 of 9 must do tasks`
- Lectures: done, open, not opened, with minutes
- Doubts and concerns they wrote
- What they mix up, tests passed
- Activity: minutes on each of the last 14 days as small bars, then the timeline

**Empty:** "They have not opened a lecture yet."
**Lectures only student:** the same, without points and tests.

---

### S6. Details and login

**Title:** `Signed in, all fine` or `Cannot get in: link ran out` or `Invited on 20 Dec, not opened`

**First:** login state. **Second:** how to reach them. **Third:** who they are.

**Main button:** **Send login link** until they are in. After that none.

| Part | What it holds |
|---|---|
| Login | State in words. **Send login link**, **Copy for WhatsApp**. "The link works once, for 3 days. A new one stops the old one." |
| Phone | `Redmi Note 12. Changed once this month, 2 allowed.` **Allow one more change** |
| Reach them | Mobile (tap for WhatsApp or call), email |
| Course | Batch, first day, full or lectures only, last day of access, **What they can open** |
| About them | City, study, work. `Changed on 14 Dec by them` |

Every line opens a small panel with one field and **Save**. The panel says what it changes:
- Email: "They sign in with the new address from now on. Tell them."
- First day: "Nothing before this day counts. 2 sessions will no longer count as missed."
- Batch: "Meera leaves Cohort 2. Her first day stays 9 November."

**Three dots:** Ask for a clearer photo, Change photo, **Ask them to fill their details again**. After that: "They are asked when they next open VIBHA. What they wrote before stays until then."

**Undo:** batch, first day, phone change. Email asks first, because it changes how they get in.
**Errors:** "This email belongs to someone else in VIBHA." / "Type the full mobile number, 10 digits."

---

### S7. What they can open (one or many)

**Title:** `Meera can open everything` or `Change it for 6 students`

**First:** Full or Lectures only. **Second:** the parts with switches, in groups. **Third:** single lectures given to this person.

**Main button:** for one student none, a switch saves at once with Undo. For many: **Change for 6 students**.

**For many:** each part starts at **Keep as it is**. Above the button one sentence: `Opens Casebook. Closes Psychology Lab. The rest stays.` Then a confirm panel with the names.

**A row:** `Casebook` / `Closed for everyone in Settings`, so he understands why a switch has no effect.

**Single lectures (one student only):** a list with search. Taking one away that the batch also has says: "Still open through Cohort 2."

**Empty for lectures only:** "Lectures only. The other parts stay closed until you choose Full."

---

### S8. This week

**Title:** `39 of 48 were here this week`

**First:** six lines in words, each with last week in grey, for example `Sessions: 41 came, 5 did not. Last week 38 and 8`. **Second:** tap a line and the names open under it. **Third:** `On VIBHA now: 6`, opened by a tap.

**Main button:** none. **Message these** appears under opened names.
**Other:** arrows for the week before and after. Where the time goes, as plain lines, at the end.
**Empty (Monday morning):** "The week has just begun. Here is last week."
**Part failed:** "Could not count attendance just now."

> Kavya does not read charts. This screen is a candidate to drop later if he never opens it. Nothing else depends on it.

---

### S9. Add students

One screen, three ways, the same three steps.

**Title:** step 1 `Who is new?`, step 2 `Check 24 people`, step 3 `22 students added`

**Step 1. Three choices on top**
| Way | What he does |
|---|---|
| One | Name, email, mobile (mobile can stay empty) |
| Many emails | Paste. A line counts while he pastes: `24 emails, 1 looks wrong` |
| Spreadsheet | **Choose the file.** "An Excel or CSV file. It needs a column called Email. Name and Mobile are used if they are there." |

**Step 2. For all of them:** batch (never chosen for him when there are two), first day (Today, Tomorrow, Pick a day), Full or Lectures only, Does OPD, Send the login link now.
Then the list with problems on top:
- `priya@gmial.com` / Is this right? Did you mean gmail.com? **Fix** or **Leave out**
- `rohan.d@example.com` / Already in Cohort 1. Will be added to this batch too
- `Row 14` / No email. Left out
- Everyone else in one line: `21 are fine`

**Main button:** **Next**, then **Add 24 students**

**Step 3.** `22 added, 2 did not work` with the reason and **Try these 2 again**. Below: `20 login links sent, 2 go tomorrow`, **Give them an OPD day**, **Done**.

| State | Words |
|---|---|
| No batch yet | "Make a batch first." **Make a batch** |
| Internet drops while adding | "The connection broke. Press Add again. Nobody is added twice." (true on the server) |
| Wrong file | "I cannot find a column called Email. The columns are: Naam, Phone." |
| Over 300 | "300 at a time. The first 300 are ready." |
| Later student | "Starts 4 January. No reminders and no missed days before that." |

**Undo:** none for new accounts, so step 2 is the safety. A person added to the wrong batch can be moved.

---

### S10. One batch

**Title:** `Cohort 2 has 7 weeks left` / before the start `Cohort 3 starts on 4 January` / after `Cohort 1 ended on 12 December`

**First:** dates, size, how many need help. **Second:** next session and next OPD. **Third:** doors: Students (S1, this batch), Lectures it can see (Teaching), Messages sent with how many opened them, What they can open (S7), This week (S8).

**Main button:** **Message the batch**. For a batch with no people: **Add students**.

**Three dots:** Change name and dates, Make another batch, Hide from my lists, Session calendar file, End this batch.

**Change name and dates panel:** Name, State (Starting soon or Running), Starts, Ends, Course (only when making it). Error: "The end must be after the start."

**End panel**
`End Cohort 2?`
"Everything still open is closed: 3 leave requests, 2 papers to read, 1 letter being made, 4 OPD days to come. Students keep lectures and certificates. Reminders stop."
- **Look at the open ones first**
- **End and keep the records**
- Delete everything for good (small, opens S15)

**Reopen:** "Back in all lists. Reminders start again. What was closed stays closed."
**Undo:** ending has Undo, reopening has Undo.

---

### S11. Certificates and letters

**Title:** `2 letters to write` / nothing open: `31 given`

**First:** Asked and being made. **Second:** Given, newest first.

**Main button:** **Give** at the bottom.

**A row, asked:** `Kabir Shah` / `Letter for a college, needed by 10 January` / stage `Being written`
**A row, given:** `Ananya Iyer` / `Completion certificate, 12 Dec` / `Emailed`

**Stages he moves by one tap**
- Letter: Asked, Being written, Ready
- Printed certificate: Asked, Printed, Posted or Collected
- Copy of my data: Asked, Ready for 7 days

**Decline** asks for a reason, and the student reads it.

**Filter:** Everything, Asked, Being made, Certificates, Badges, Letters, Drafts, Cancelled. Search by name or number.

**One certificate panel:** picture, given to, number, date, runs out, email state. **Open PDF**, **Send again**, Open its public page, Correct it and send a new one, Cancel it.
**Cancel:** "Its public page will say it was cancelled. This cannot be undone. You can give a new one." Reason needed.
**Emails held back:** "3 certificate emails wait for tomorrow." **See them** (Messages).
**Three dots:** Kinds and signatures.
**Empty:** "Nothing given yet. The first one is always special."
**Opened from a student:** the same list with `Showing Meera Joshi`, plus **Course record (PDF)**.

---

### S12. Give

**Title by step:** `What do you give?`, `Who gets it?`, `Meera's certificate`, `Given to 6 students`

1. **What:** Completion, For now (has an end date), Special recognition, Own words, a Badge
2. **Who:** picked people, a batch, everyone who has earned it, or someone without an account (name, email, phone)
3. **Look:** the real certificate, one for each person, swipe sideways. **Change the words** opens title, lines, date, who signs
4. **Main button:** **Give to 6**

**Before step 4, only if true:** "2 of 6 have not done everything. Rohan Das: 6 of 8 cases. Zoya Khan: missed 1 session too many. You can still give it." **Leave these 2 out**

**From a student or a request:** opens on step 3, ready to give.
**Badge:** skips step 3.
**Confirm:** needed, because an email goes out. "Give and email 6 certificates?"
**Part failed:** `5 given. 1 did not work: no email address.` **Fix the address**
**Save as draft:** in the three dots. Drafts wait in S11.

---

### S13. Letter

**Title:** `Kabir's letter: check the hours`

**First, the hours. Four lines, he corrects each one.**

| Kind | From VIBHA | He writes |
|---|---|---|
| OPD | 96 h, from 24 OPD days | 96 |
| Discussions | 42 h, from 21 sessions | 42 |
| Role plays | not counted in VIBHA yet | 18 |
| **Together** | | **156 h** |

A changed line keeps the old number beside it: `was 42`. A tap on the VIBHA number shows the days it comes from. A letter can leave out a line with 0 hours.
**No number is suggested that VIBHA cannot prove.** 180 is never filled in.

**Second:** what the student wrote: for what, to whom, needed by.
**Third:** the letter itself, to edit. Hours in the text follow the table.

**Main button:** **Approve the hours**, then **Approve the letter**. Then **Open PDF to print**, and last **It is signed and ready**, which tells the student.

**Other:** Save for later, Start the text again, Decline.
**Signature:** always a blank line. He signs on paper.

| State | Words |
|---|---|
| Hours changed after the text was edited | "The hours in the letter still say 42. Change them to 48?" **Change** |
| Attendance has gaps | "2 OPD days have no time of leaving. They count as 0 until you write it." |
| Approved, then edited | "This was approved. Approve it again." |

**Undo:** each step can go one step back. After Ready the student was told, so going back says so.

---

### S14. Kinds and signatures

**Title:** `4 certificates and 6 badges`
**First:** kinds, each with what earns it and how many got it. **Second:** who signs, with the signature picture. **Third:** emails left today.
**Main button:** **Make a new kind**
**Actions on a kind:** change, switch off, make drafts for who earned it, give earned badges now.
**Also here:** what a batch needs for a certificate (cases, sessions), a link to the rule in OPD rules.
**Confirm:** "Change the rule? Certificates already given stay as they are."
**Empty signature:** "No picture. The certificate gets a blank line."

---

### S15. Delete for good

**Title:** `Delete Meera Joshi for good?`

**First:** what goes, in numbers: 1 certificate, 14 attendance marks, 6 cases, 6 PDFs, 9 tasks, 3 doubts.
**Second:** what happens: "Their certificate page stops working. Their name disappears everywhere. This cannot be undone."
**Third, only for a batch:** people who are also in another batch, by name, with a tick: "Erase what they did in this batch too."

**Main button:** **Delete everything**, off until the numbers have loaded and the name is typed.
**Beside it, stronger:** **End and keep the records instead**

**When the student asked for it (Today item):** shows their reason and day. Buttons: **Delete everything** and **Say no**. Saying no asks for a sentence the student reads.

**While working:** `Deleting. 12 people left. You can close this, it goes on when you come back.`
**Not finished:** "3 files could not be deleted. Press again to finish."
**Counts failed:** "Could not count. Nothing can be deleted until this works." **Try again**

---

### S16. Enquiries (under More)

**Title:** `4 people to contact today` / nothing due: `Nobody waits for you`

**First:** due today and overdue. **Second:** new. **Third:** the rest by last contact.

**A row:** `Farah Sheikh` / `Asked about fees, 2 days ago` / right side: `New`. With a follow up: `Call back today`

**Main button:** none, the row is the action. With people picked: **Message 5**, which asks Email or WhatsApp.

**Filter:** To contact, New, Contacted, Call done, Fee shared, Joined, Not paid yet, Invited but not in, Went quiet, Not interested, Everyone. Second group: How they came (form, website, other).

**Swipe:** left for more: Call back later, Mark paid, Not interested.

**Email many:** each gets their own. Blanks such as first name fill themselves. **See what one person gets** before sending. "20 go today, 5 tomorrow."
**WhatsApp many:** a list of names, each opens WhatsApp with the message ready. "Press send there." A sent one gets a tick when he comes back (guess: he confirms it himself).

| State | Words |
|---|---|
| Empty | "No enquiries yet. People who fill the form on the website appear here." |
| 200 | Search on top, only rows on screen are drawn |
| After Undo of paid | The amount comes back too |

---

### S17. One enquiry

**Title:** `Farah Sheikh` / `Fee shared 3 days ago. Call back today.`

**First:** the sentence. **Second:** what they wrote and answered, across all forms. **Third:** everything that happened, newest first.

**Main button follows the stage**
| Stage | Button |
|---|---|
| New | WhatsApp |
| Contacted | Call |
| Call done | Fee shared |
| Fee shared | Mark paid |
| Paid | **Make a student** |
| No reply | Try once more |
| Joined | Open student |

**Other actions, quiet row:** Call, WhatsApp, Email, Note. Three dots: change stage, call back on a day, not interested, mark not paid, make a student now.

**After a call or WhatsApp** he comes back to one question: `How did it go?` Call done, No answer, Call back on..., Not interested. One tap saves stage, day and history together.

**Mark paid panel:** amount, note, **Mark paid**. Undo brings back the old state.

**Make a student** opens S9 with name, email and mobile filled in. He only picks batch and first day. The enquiry then says Joined and links to the student. Their history stays readable.

**Already a student:** "Farah is a student in Cohort 2." **Open student**

---

### Shared A. Find (from anywhere)

Round search button beside the bottom bar. One tap, the keyboard is open.

- Before typing: the last 5 people he opened
- From 2 letters: students, enquiries, batches, then features and settings
- A student row carries the facts: `5 of 8 cases, OPD Tue 29 Dec`, plus small **Message** and **Call**. For a quick question the student page need not open at all
- Ended people only at the end, in grey: `Ended 12 December`
- Two people with the same name: roll number and batch are shown
- Nothing found: "Nobody called 'Meera J'. Try the mobile or the roll number."

**Rule for the whole app:** any student name on any screen can be tapped and opens S2. Back returns to the exact place, so the Today queue is not lost.

---

## 3. Taps

From the open app on Today. Typing is not counted. Today numbers come from the feature map or from reading code.

| Job | Today | Plan | How |
|---|---|---|---|
| Find a student, see cases and next OPD | 2, and cases left are not written | **1** | Search, type. Facts stand on the row |
| Open a student | 2 | 2 | Search, name |
| Message the students who need help | 3 | **3** | Item on Today, Message all, Send. Ready words |
| Send login links to all who never came in | 6 | **5** | Students, Filter, Not signed in, Select all, Send links |
| Move a student to another batch | 6 or more, hidden under Courses | **5** | Search, name, Details, Batch, new batch |
| Add 24 students from a spreadsheet | Not possible on the phone | **6** | Students, plus, Spreadsheet, file, Next, Add |
| Pause one student | 4, then confirm | **4** | Search, name, dots, Pause. Undo in place of a question |
| Read a reflection | Does not exist | **4** | Search, name, Cases, the case |
| Give one certificate | About 7 | **5** | Search, name, dots, Give, Give and email |
| Approve a letter with hours | Not possible with hours | **4** | Item on Today, hours, letter, ready |
| Enquiry to student | 3, then batch by hand elsewhere | **5** | More, Enquiries, name, Make a student, Add. Batch included |
| Allow one more phone change | 4 | **4** | Search, name, Details and login, Allow |
| End a batch | 5 | **5** | Students, batch picker, batch, dots, End |
| Reopen an ended student | 5 | **5** | Students, Filter, Ended, name, Reopen |

---

## 4. What each action changes elsewhere

| Action | Student | Partner or team | Notices | Calendar and OPD | Counts | Certificate | On the server today |
|---|---|---|---|---|---|---|---|
| **Add students** | Account, batch, lectures open | None yet | Login link by email | On the OPD list if chosen | Batch size | None | **Exists** `app/(dashboard)/admin/cohorts/actions.ts` addPeopleToCohort. The app sends emails only, so a name from a spreadsheet is lost. **Missing:** names and mobiles in the app route |
| **Spreadsheet** | Same | None | Same | Same | Same | None | **Website only** `admin/students/bulk-import.ts`, reads name and email from CSV. **Missing:** app route, mobile, real Excel files |
| **Change first day** | Nothing before it counts | None | None | Planner looks again | Sessions, leave, reminders | Dates on record | **Website only** setJoinDay in `cohorts/actions.ts` |
| **Move to another batch** | New sessions and lectures | Old partner alone, new team | Both should be told | Old OPD days freed, new ones needed | Both batches | Keeps cases? See question 4 | **Faulty in the app.** See the note below |
| **Pause** | Out at once on every phone | Partner is not told | None | OPD days stay | Unchanged | Unchanged | **Exists** setAccountStatus in `admin/students/actions.ts`. **Missing:** a warning when an OPD day is near |
| **End student** | Out at once, records kept | Partner must be told | None to them | Days should be freed | Out of all lists | Kept, still checkable | **Exists** `lib/people/removal.ts` removeAccess. **Missing:** freeing OPD days, closing requests, telling the partner. I found none of these there |
| **Reopen student** | Back in. If paused before, paused again | None | None | No OPD day comes back | Back in lists | Unchanged | **Exists** restoreAccess |
| **End batch** | Keep lectures and certificates | Teams stop | Automatic ones stop | Planning is view only | Out of lists | Kept | **Exists** `lib/clinic/engine/ops.ts` completeCohort. **Missing:** closing what is open. It only marks the batch |
| **Delete for good** | All gone | Name becomes "Deleted account" | None | Rows gone | Down | Gone, or kept if chosen | **Exists** `lib/people/removal.ts`, `end.ts`, with counts and typed name |
| **Say no to a deletion request** | Should read why | None | None goes out today | None | Request closed | None | **Half** `removal.ts` declineDeletionRequest. **Missing:** telling the student |
| **Login link** | Old link stops | None | Email, up to the daily limit | None | "Not signed in" shrinks | None | **Exists** `students/[id]/login-link` |
| **Ask for details again** | Form opens at next visit | None | None | None | "Details not filled" grows | None | **Website only** reopenDetails in `cohorts/actions.ts` |
| **Allow phone change** | Can sign in on the new phone | None | None | None | None | None | **Exists** `admin/devices/allow-change`. **Missing:** a notice "You can change your phone now" |
| **What they can open** | Part appears or disappears at once, progress kept | None | None | None | None | None | **Exists** `students/[id]/access`, `/admin/access` |
| **Quiet for 7 days** | Gets an email | None | Email by itself, he sees it on the row | None | Needs help | None | Rule **exists** `lib/people/need-help.ts`. **Missing:** the automatic email and the 3 days before OPD rule. The daily jobs have no such task |
| **Papers accepted** (from Cases) | Block fills, next case opens, sound | None | "Accepted" | Next OPD can be planned | Cases go up in list, Find and page | Closer | Owned by OPD. This area must refresh S1, S2 and Find |
| **Reflection written** | Case complete | None | None to him | None | Case row, batch | Case counts only with it | **Missing completely.** No place to save it was found. Old cases need one too |
| **Give certificate** | Sees it, gets the PDF | None | Email and notice | None | Given list | It is this | **Exists** `certificates/issue` |
| **Cancel certificate** | Shows as cancelled | None | None found | None | Given list | Public page says cancelled | **Exists** `certificates/[id]/revoke` |
| **Give badge** | On their page | None | Notice | None | Badge count | None | **Exists** `badges/[id]/award` |
| **Approve letter** | "Ready, collect it" with email | None | On ready | None | Queue shrinks | None | **Exists** `lib/course-end/store.ts`. **Missing:** hours by kind, his corrections, who approved when. `letter.ts` writes cases and percent, no hours |
| **Enquiry paid** | None | None | None | None | "Not paid yet" shrinks | None | **Exists** markPaid in `admin/people/actions.ts`. The app sends no amount |
| **Make a student** | Account and login link | None | Email | None until in a batch | Enquiry becomes Joined | None | **Half** convertToStudent and sendInvite. **Missing:** batch and first day. The person is in no batch afterwards |
| **After a call: how did it go** | None | None | He is reminded on the day (missing) | None | "To contact today" | None | Stage, follow up and note **exist** as three separate calls. **Missing:** a notice on the follow up day |

**The batch move fault, worth fixing before anything else here.** In the app, moving goes through `app/(dashboard)/admin/courses/[courseId]/people-actions.ts:90` changeCohortMembership. It takes the student out and puts them in with no first day, so the first day becomes the moment of the move. It also never tells the OPD planner. "Take out" followed by Undo has the same effect: the old first day is lost. The website's batch page does it right (restoreToCohort, with the date kept). From reading, not from a test.

**Data the list needs that it does not get:** `/admin/students` has lectures and last seen, but no cases, no next OPD and no sessions that can be missed. `/clinic/admin/trackers` has cases for one batch at a time, without the next OPD. One joined answer is needed for S1, S2 and Find.

---

## 5. Features check

Every row of the feature map for this area.

### A. Finding people
| Feature | Place |
|---|---|
| Search students, people, batches | Shared A |
| On VIBHA now, This week rows on Today | S8, and a closed line on Today (Today area decides) |

### B. Students
| Feature | Place |
|---|---|
| Student list, filters, order | S1 |
| Select many: login link, pause, resume | S1 picked, More |
| Select many: message | S1 picked, main button |
| Export or share the list | S1 three dots, and picked |
| Add by email, first day, access, OPD yes or no | S9 |
| Import from a spreadsheet | S9, Spreadsheet |
| Make one account by form | S9, One |
| Status and Next step | S2 title and main button |
| Attendance, cases, leaves left | S2 three facts, S3, S4 |
| Lectures, progress, task results | S5 |
| Give or take away single lectures | S7 |
| Switch sections off, full or lectures only | S7 |
| Access for many | S7 |
| Phone: see it, allow one more change | S6 |
| Send login link (email, WhatsApp, share) | S2, S6, S1 picked |
| Login links list, who never signed in | S1 filter Not signed in yet |
| Copy login details | S6, Copy for WhatsApp |
| Pause and resume | S2 three dots, S1 picked, S7 for a whole batch through S1 Select all |
| Edit details | S6 |
| Change sign in email, roll number | S6 |
| Ask for a clearer photo, change photo | S6 three dots |
| Ask to fill details again | S6 three dots |
| Their doubts and concerns | S5 |
| Their messages | Shared B, door on S2 |
| Their activity, minutes, timeline | S5 |
| Their certificates, give one | S11 narrowed, S12 |
| Course record PDF | S11 narrowed |
| End student, keep or delete | S2 panel, S15 |
| Ended people: reopen, delete | S1 filter Ended, S2, S15 |
| Requests to delete an account | Today item, opens S15 |
| Delete test account, reset test password | Settings, Repairs (Settings area). The test student's page links there |
| Batches: make, rename, dates, course | S1 batch picker, S10 |
| Batch: members, progress, sent messages | S1 with the batch picked, S10 |
| Batch: share lectures | Door on S10, owned by Teaching |
| Move between batches, add to another | S6 Batch, S1 picked |
| Take out of one batch | S6 Batch |
| Change a member's first day | S6 |
| Batch session calendar file | S10 three dots. The new self updating link may replace it |
| Which batches I see | S10, Hide from my lists. The picker shows hidden ones at the end |
| End, reopen, delete a batch | S10, S15 |
| Activity: live, who is where, time use | S8 |
| Students who need help, message all | S1 filter, Today item |
| This week against last week | S8 |
| Learning: each student | S5. The class view stays in Teaching |

### C. Certificates and letters
| Feature | Place |
|---|---|
| Give certificate, preview, email | S12 |
| Certificate for anyone without an account | S12, Who |
| Issued list, PDF, public page, send again | S11 |
| Correct and give again, cancel | S11 |
| Drafts for who is eligible, issue | S12 Who, S11 filter Drafts, S14 |
| Give a badge, give all earned | S12, S14 |
| Kinds and rules | S14 |
| Who signs, pictures, email count | S14 |
| Certificate emails held back | Line on S11, list in Messages |
| Letters, certificates, data requests | Today item, S11 |
| Write and print a letter | S13 |

### Rows of other parts that land here
| Feature | Place |
|---|---|
| Student progress list, remind logs due (D) | S1 filters, Remind |
| Student's cases: see, add offline, correct, remove (E) | S4 |
| Not doing OPD, add back (E) | S1 filter, S3 |
| Planning notes on a student, priority (E) | S2 Notes for myself. Priority belongs to OPD |
| Days away, travel partner, why this day (E) | S3 |
| Leaves allowed, extra cases for one student (D) | S3. For a batch: OPD rules |
| Attendance needed for a certificate (D) | OPD rules, linked from S14 |
| Course people, enrol, new batch (F) | Batch parts in S6 and S10. Remove from a course: Teaching |
| Enquiries: stages, follow up, notes, paid, undo paid (G) | S16, S17 |
| Email or WhatsApp many enquirers (G) | S16 |
| Invite, make them a student (G) | S17 to S9 |
| Enquiry form messages (G) | S16 filter New, text on S17 |
| One contact across forms (G) | S17, second part |
| Pause or resume every student at once (web, setAllStudentsStatus) | S1, Select all. The repair switch covers the other need |

**Not in the map, found while reading**
- **Last day of access.** It is shown, and the app says "Extend access", but it can only be set when an account is made on the website. I found no way to change it. Place: S6.
- **Past students.** A nightly job turns people into "alumni" on a date (`app/api/internal/cron/route.ts:97`). I did not find what sets that date.

**Without a place: none.**

---

## 6. Extras

1. Should a student's page keep the last thing you promised them, such as "Give an evening day in January", and remind you?
2. When two students in the same week ask for the same thing, should the app say so on Today?
3. Should a new student get one short hello from you on their first evening, written once and sent by itself?
4. Should an enquiry who went quiet for 14 days get one last email by itself, and then close?
5. Should students be able to check a letter draft for spelling of the college name before you approve it?

---

## 7. Questions for Kavya

1. **A quiet student and an OPD in 3 days. When do they count as quiet?**
   - Not opened since the day was given or changed (my suggestion)
   - Not opened for 3 days
   - Not opened for 1 day
2. **The automatic email to a quiet student. How often?**
   - Once, then you see the name (my suggestion)
   - Once a week, three times at most
   - Every week until they come back
3. **You end a student who has an OPD day next week. What happens to the day?**
   - It is freed, the partner is told, and the app suggests someone for the seat (my suggestion)
   - It is freed, nobody is told
   - The app asks each time
4. **A student moves to another batch in the middle. What moves with them?**
   - Cases and first day move, sessions start new (my suggestion)
   - Everything moves
   - Everything starts new
5. **Hours for the letter. How is one OPD day counted?**
   - From I have reached to I have left (my suggestion)
   - The planned length of the OPD
   - A fixed number that you set
6. **Role plays are not a kind of session in VIBHA today. How shall they get hours?**
   - A session can be marked as Discussion, Class or Role play when you make it (my suggestion)
   - You type the role play hours in each letter
   - Both, and you can correct it
7. **Paused students: do they lose their coming OPD days?**
   - Keep the days, and warn you when one is 3 days away (my suggestion)
   - Free them at once
8. **You say no to a request to delete an account. What does the student get?**
   - A message with your reason (my suggestion)
   - Only "Your account stays"
   - Nothing, you write yourself
9. **Without internet, may the student list stay on your phone, behind your PIN?**
   - Names, cases and next OPD only (my suggestion)
   - Also mobile numbers
   - No, nothing stays on the phone
10. **The screen "This week". Do you want it?**
    - Yes, under the three dots (my suggestion)
    - Only as one line on Today each Monday
    - No

---

## Report

STATUS: done
CHANGED: /home/claude/plan/students.md only. No project file
CHECKED: Read the brief, the admin part of the feature map, FACTS.md, the app screens and the server code named above. Nothing was run. Taps come from reading
FOUND: Moving a student between batches in the app loses their first day and does not tell the OPD planner. Ending a batch closes nothing that is open. Ending a student frees no OPD day. Reflections, hours by kind, the quiet email and role plays do not exist on the server
LEFT: The Today, OPD, Messages, Teaching and Settings areas must agree on the shared parts: Find, One conversation, the day picker, the attendance rule
RISKS: The list needs one joined answer from the server for cases, next OPD and sessions. A case that counts only with a reflection changes every case number shown today
