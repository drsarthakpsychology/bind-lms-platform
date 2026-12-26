# Teaching and sessions: plan of Kavya's side

Written 26 December 2026 from the brief, the feature map (parts D and F) and the code. All names and numbers in the examples are invented. "Session" means a discussion or a class. OPD is never called a session here and has its own file.

## 1. Screen list

| No | Screen | Its one job | Comes from | Goes to | Replaces today |
| --- | --- | --- | --- | --- | --- |
| T1 | Teaching | Says what is next to teach and what came back | Tab | T2, T4, T7, T12, T14 | (tabs) admin/teaching |
| T2 | Sessions | Shows every session, past and coming, on one calendar | T1, Today | T3, T4, T6 | Clinic tab class part, Calendar sheet, clinic/timetable (2 tabs), clinic/sessions |
| T3 | Make or change a session | Sets what, when, where and for whom | T1, T2, T4 | T2 | New session sheet, weekly slot sheet, Move sheet, Edit sheet (4 forms) |
| T4 | One session | Runs it: start, who is in, end, names | Today, T1, T2, notice | T5, student | clinic/session/[id], tracking panel, mark, time, end and on time sheets |
| T5 | The code | Lets the room scan | T4, Today | T4 | clinic/code/[id] |
| T6 | Online for some | Counts chosen students as online, for one or many dates | T2, T4, student | T4 | clinic/online, Recent sheet |
| T7 | Lectures | Shows every lecture and what students see | T1 | T8, T9, T11 | admin/lessons |
| T8 | One lecture | Changes everything about one lecture | T7, search | T10, T12 | Lecture sheet, sharing by batch |
| T9 | Add a lecture | Gets a video in | T7, T11 | T8 | admin/lecture-add |
| T10 | The task | Says what students must send after it | T8, T9 | T8 | Task editor, Default task sheet |
| T11 | One course | Holds name, files, people and open or draft | T7 | T9, student | Course, files and people sheets |
| T12 | What came back | Lists work to check, one queue | T1, Today, T8 | T13, M3 | admin/review (hand-ins and by lecture), written list, admin/lab list |
| T13 | One piece of work | Read, decide, next | T12, Today queue, student | Next one, student | Grade sheet, task sheet, marking page, lab/[userId]/[exp] |
| T14 | The class | Shows what many get wrong, and who is behind | T1, session line | Student, M3 | Class view, each student list, leaderboard |

Panels: T2 filter, calendar link. T3 "already something at that time". T4 mark one, mark many, end, names, the question, cancel. T8 who sees it, line to a subject, delete. T9 none. T11 files, people, order, delete. T12 filter. T13 send back.

**Merged on purpose.** Four session forms become one. Weekly slots, calendar and past list are the same thing at other dates. Lab work has nothing to accept, so it is a filter in What came back, not a place. One student's learning opens on the student page. **Kept apart:** the code, because it must fill the screen for a room. The task, because it can hold a whole quiz.

## 2. Each screen

### Same on every screen here
- **Loading:** saved content with "Updated 11:20", else shapes. After 3 seconds "Still loading." After 10 seconds "Try again", saved content stays.
- **Error:** "This did not load. Nothing is lost. Try again."
- **No internet:** saved content can be read. Changes that wait: titles, notes, the session question, marks on work. Changes that never wait: start, code, end, delete, attendance. They say "This needs internet."
- **Undo** 10 seconds for everything that can go back. Batch comes from the batch on top.
- **View only admins** see everything and one line: "Only a Super Admin can change this."

### T1 Teaching
- **Title:** "Discussion tomorrow at 11". Nothing planned: "6 answers wait for you". Neither: "Nothing waits in Teaching".
- **First:** the next session as one card, with the line "Many mix up mania and hypomania. 9 of 24 students." **Second:** What came back, "6 to check". **Third:** Sessions, Lectures, The class as rows.
- **Main button:** on the day of a session: Start. Else: Add a session.
- **Empty, first week:** "Add your first session or lecture." **1 or 200:** the page never grows.

### T2 Sessions
- **Title:** "4 sessions this week".
- **First:** today and the next ones, by day. **Second:** month calendar behind a small button, days with sessions marked. **Third:** Earlier, by scrolling up.
- **Main button:** Add a session.
- **A row:** "Tue 29 Dec, 11 to 1. Mood disorders. Room 2. Every week." After it: "21 of 24 came". Cancelled: struck through and the word Cancelled.
- **Swipe left, or more:** Change, Cancel, Put it back on, Stop repeating, Remove (only when nobody has a mark).
- **Filter:** Discussions, Classes, Online, Cancelled, dates. Search by name.
- **More menu:** share attendance as a file, calendar link for students, online for some, note for students today.
- **Cancel:** at once, Undo, "24 students get a notice." **Stop repeating** asks: "Mood disorders stops. 6 coming sessions go. Past ones and every mark stay."
- **Empty:** "No sessions this week. Add one, or make one repeat every week." **200 past ones:** 30 days at a time.

### T3 Make or change a session
- **Title:** "Discussion, Tue 29 Dec at 11".
- **First:** name, day, from, to. **Second:** In the room or Online, with place or link. **Third:** Once or Every week until a last day.
- **Shown behind "More":** which batches, does it count for attendance, a note, the question after it.
- **Main button:** "Add for 29 December" or "Add every Tuesday". Change: Save changes.
- **Fast start:** "Same as last Tuesday" fills everything.
- **Change of a weekly one asks one thing:** Only this day / This and all later ones.
- **Tell students:** on. Off says "Nobody is told."
- **Clash:** "Ethics class is at 11:30 that day. Add anyway?" **Mistakes in words:** "The end is before the start." "An online session needs a link."
- **No internet:** kept as a draft. **Empty, 1, 200:** not a list.

### T4 One session
The same page changes with time.

| When | Title | Main button | Under it |
| --- | --- | --- | --- |
| Before | "Discussion tomorrow at 11" | See who is coming; on the day: Start | The line about the shared mistake, on leave and online names, the question for after |
| Open | "18 of 24 are in" | Show the code | Not in yet first, then in, with time |
| By hand | "Everyone is present" | "Done, 22 came" | All names ticked. He takes off who is missing |
| Ended | "21 of 24 came" | Send the question, once; then none | The 3 names who did not come, left early with reasons, answers |
| Cancelled | "Cancelled" | Put it back on | The note students got |

- **Start** opens the code at once. "Mark by hand" stands beside it, chosen each time.
- **After Start, by itself:** a sound on phones. After 10 minutes a reminder to those not in. After 20 minutes one message. He sees one line: "Reminder sent to 6 at 11:10."
- **A row:** photo, name, "In 11:04", Late, Left 12:20 with the reason, On leave, Online. Tap for a panel: Present, Left, Not here, Online, time, count as on time, note (Phone dead, No camera, Scanned late).
- **Hold a name** to pick many: Present, In at, Left at, Online, On time, Clear.
- **Left early:** "Dev left at 12:20. Not feeling well." Buttons Fine, Refuse. Refuse can also be done later.
- **End:** asks nothing, everybody is signed out, Undo works as Reopen the same day. Panel with names: "3 did not come: Asha, Rohan, Zoya. Write to them?"
- **More menu:** pause and restart check in, everyone on time, share the list, note for students, change, cancel, online for some.
- **Forgot to start:** notice at the start and 15 minutes later, as now.
- **Filter:** Not in, In, Late, Left, On leave, Online. **Empty:** "No students in this batch yet." **1 student:** "Asha is in." **200:** search on top, not in first.
- **No internet:** the last list, "Marks need internet." The code screen says so too.

### T5 The code
- **Title:** "18 of 24 are in".
- **First:** the code, full brightness, new every 30 seconds. **Second:** six letters. **Third:** seconds left.
- **Main button:** none. Close on top, End at the bottom, quiet.
- **Not started:** "Press Start first." **Ended:** "This session is over." **No internet:** "The code needs internet. Mark by hand instead."

### T6 Online for some
- **Title:** "Asha and Dev, online on 4 Tuesdays".
- **Steps:** who, which sessions (pick, or weekdays between two dates), check.
- **Main button:** "Count 2 students as online". The check says "8 marks. 1 is already there."
- **Under it:** recent ones with Undo. A scan in the room wins over an online mark.
- **Empty:** "No sessions between these dates." **200:** search and ticks, chosen on top.

### T7 Lectures
- **Title:** "24 lectures, 2 hidden".
- **First:** lectures by week, newest week open. **Second:** course name with Change. **Third:** Add.
- **Main button:** Add a lecture.
- **A row:** "Week 3. Bipolar disorder. 14 of 24 watched it." State word: Open, Coming soon, Hidden, Video is getting ready, No video.
- **Swipe right:** Open it. **Left:** more. **Hold and drag** to order, Up and Down in more.
- **Filter:** course, state, batch, has a task. **More menu:** new course, usual task for new lectures, watch as a student.
- **Empty:** "No lectures yet. Add the first one." **200:** weeks closed, search.

### T8 One lecture
- **Title:** "14 of 24 watched Bipolar disorder".
- **First:** what students see: Open, Coming soon, Hidden. One tap, Undo. **Second:** who sees it: Cohort 2. **Third:** the task, "9 of 24 sent".
- **Then:** title, notes, week, video (replace), one line to a subject, watch it as a student.
- **Main button:** Open it, while hidden. When open: none.
- **Line to a subject:** off. On: pick the subject and write one line, "Read Mood first." Students see it under the lecture.
- **Who sees it:** ticks for each batch, plus students who have it on their own.
- **Delete**, last in more: panel "Delete Bipolar disorder? 14 students watched it, and that record goes too. It cannot come back." Buttons Hide it instead, Delete. With work sent in: "Students sent 9 pieces of work. You can hide it, not delete it." Only Hide.
- **Error on video:** "The video could not be read. Send it again as MP4."

### T9 Add a lecture
- **Title:** "Sending Bipolar disorder, 64 percent".
- **First:** the phone's own video picker opens. **Second:** title, filled from the file name, week, who sees it. **Third:** notes, task.
- **Main button:** Save lecture. It can be pressed while the video still goes up.
- **After saving:** "Saved. Hidden until you open it." with Open when ready.
- **Internet drops:** "Paused at 64 percent. It goes on by itself." **Test mode on:** "Lectures cannot be added in test mode. Turn it off."
- **Closing:** "The video still goes up. Leave anyway?"

### T10 The task
- **Title:** "Quiz, 5 questions, due in 3 days".
- **First:** what they send: Nothing, Quiz, Text, File, Link, LinkedIn post, More than one. **Second:** instructions or questions. **Third:** due, late allowed, must do.
- **Behind More:** goals, ideas, word count, marks, how it is marked, sending again, watched only after sending.
- **Main button:** Save task. Undo after it. **Someone sent already:** "The kind cannot change now. 9 students sent work."
- **Quiz mistakes:** "Question 3 has no right answer." Answers are mixed for students by itself.
- **Usual task:** the same page, title "Every new lecture starts with this".

### T11 One course
- **Title:** "Psychology, open to 48 students".
- **Holds:** name, open or draft, files and links (add, rename, replace, order, remove), people (add, take out, batch), order of lectures.
- **Main button:** Open to students, while a draft. Else none.
- **Delete:** the panel asks him to type the course name. With work sent in it only offers Draft.
- **Empty files:** "No files yet. Add a PDF or a link." **200 people:** search.

### T12 What came back
- **Title:** "6 to check".
- **First:** oldest waiting work, all kinds together. **Second:** filter. **Third:** By lecture, "Bipolar disorder, 9 of 24 sent".
- **Main button:** Start checking. Opens the first, the next follows by itself.
- **A row:** "Meera Joshi. Quiz, 4 of 5. Bipolar disorder. 1 day". **Swipe right:** Accept. Written answers have no swipe, they need marks.
- **Hold** to pick many and accept.
- **Filter:** kind (Task, Written, Lab), lecture, To check, Do it again, Accepted, Not accepted, Not sent.
- **With a lecture picked:** "15 have not sent it" and Remind them, once a day. More: share as a file.
- **Empty:** "Nothing to check. New work lands here." **200:** 40 at a time, grouped by lecture.

### T13 One piece of work
- **Title:** "Meera's quiz, 4 of 5 right".
- **First:** what was sent: text, file, link, voice, photo pages, quiz. **Second:** warnings: sent late, may name a patient, name not in the link. **Third:** comment and marks, both if he wants.
- **Main button:** Accept. For a written answer: "Give 7 of 10", ticks start from the student's own.
- **Other:** Ask to do it again (ready words, needs a note), Not accepted (asks once, "Meera cannot send it again"), Open student.
- **After:** the next one. "Accepted. 5 left." Undo reopens it.
- **Lab:** numbers, chart and report to read. No button except Next.
- **Changed meanwhile:** "Meera sent a new one. This is it." **File does not open:** "The file did not open. Ask for it again?"

### T14 The class
- **Title:** "Many mix up mania and hypomania".
- **First:** three shared mistakes with how many students. **Second:** hardest subjects. **Third:** who is behind, then all students.
- **Main button:** none; it is for reading before a discussion. Each mistake has Use as the question.
- **A student row:** "Rohan Desai. 3 of 24 lectures, tests 48 percent, last here 9 days ago." Opens the student.
- **Filter:** Behind, Most active, Name. **More menu:** leaderboard with all names, for him only.
- **Too little to say:** "Not enough answers yet. It starts when 5 students have answered." (5 is a guess.)

### The question after a session
Set in T3, T4 before the start, or in the end panel. Two ways: write one, or pick: three ready ones from the subject, with the shared mistake first. Students see it on Today after the end, one time, one answer. He sees "17 answered, 11 right" in the ended session. No question set: the app asks him once at the end, "Ask them something?" with Skip.

## 3. Taps

From Today with the app open. Typing and scrolling are not counted.

| Job | Today | Plan |
| --- | --- | --- |
| Start and show the code | 2 | 1 |
| All present but two, by hand | 6 | 4 (Mark by hand, two names, Done) |
| End a session | 3 | 2 |
| Write to those who did not come | No direct way | 3 (End panel, Write, Send) |
| Add a session once | 4 | 3 (Teaching, Add, save) |
| Repeat every week | 6 | 5 |
| Cancel one session | 4 (Clinic, day, Change, Cancel) | 4, or 3 from Today's card |
| Add a lecture | 6 | 6. The upload cannot get shorter |
| Open a lecture | 5 | 4, or 3 with a swipe |
| Delete a lecture | Cannot | 6, slow on purpose |
| Check one piece of work | 4 | 3, each next one 1 |
| See the shared mistake | 2 | 1, or 0 on the session card |

## 4. What each action changes elsewhere

| Action | What follows | Server today | Missing |
| --- | --- | --- | --- |
| Add, move, cancel, put back | Notice, calendar, Today of each student. Cancelled ones leave the attendance count | `clinic/admin/sessions`, `sessions/[id]`, `lib/clinic/timetable.ts` | The calendar link that updates itself |
| Start | Scanning opens, first press fixes the time | `lib/clinic/tracking-admin.ts` setTracking | The sound on student phones: Start tells nobody |
| 10 minute reminder, 20 minute message | Only those not in, not on leave, not online | Nothing for students. `start-reminder-run.ts` reminds only him | Both, sent once each. The timer runs every 5 minutes on GitHub and can come late |
| Student leaves at the end | One tap | `scan-flow.ts` confirm needs a fresh scan for OUT | Leave without a scan |
| Leaves in the middle | Reason, time, he sees it | `leave/early` makes a request that waits for him | Go first, ask later. A refusal changes no number today, because who came still counts as came |
| End | Everybody signed out, who never came counts as absent, "You can miss 2 more" changes | endSession, reopenSession | Names panel, the question |
| Join online | Link opens | `apps/mobile/src/clinic/session-sheet.tsx:79` only opens the link | Joining marks nothing. Attendance for online sessions needs a rule |
| Online for some | Full attendance after the class, notice, Undo | `clinic/admin/online/*` | Nothing |
| Attendance changed | Student's Today, warnings, certificate rule | `lib/clinic/attendance.ts` | Website shows it only after reload |
| Open a lecture | Students of the ticked batches see it, the task's time starts | `lessons/[id]` | Nothing |
| Line to a subject | Shown under the lecture | Nothing | A field and a route |
| Task shown | Notice, Today while due, reminders for must do tasks | `lib/notify/tasks.ts` | Nothing |
| Accept, do it again, not accepted | Notice, leaves the queue, points and progress | `admin/submissions/*` | Undo in one tap: Reopen needs a note today |
| Give marks | Student sees marks and comment | `admin/written/[id]` | Nothing |
| Delete lecture or course | Refused when work was sent in, written in the log | `lib/admin/delete-guard.ts`, website only | Phone routes, and a count of who watched |
| Question after a session | Student Today, his result, the shared mistake line | Nothing | All of it |
| Shared mistake | The line on card and T14 | `lib/app-api/admin-r2b.ts:69` gives mix ups for the whole school | For one batch and one subject |
| Batch ended | Weekly sessions stop, tasks close | `lib/cohorts/ended.ts` (not checked in detail) | Check that coming sessions go too |

## 5. Features check

| Row in the feature map | Place |
| --- | --- |
| Today's sessions (code, who is in, start) | Today card, T4, T5 |
| "Session not tracked" alert | Notice, opens T4 |
| Day's sessions, batch pick, came and late | T2, T4 |
| Add session, one-off or weekly | T3 |
| Month and week calendar, edit, cancel, put back | T2, T3 |
| Weekly slots, stop repeating, move, take off | T2, T3 |
| Note to students for today | T2 more, T4 more |
| Start, stop, end, reopen | T4 |
| Show the code | T5 |
| Mark one, time, on time, note | T4 panel |
| Everyone present, check all out | T4 by hand, End |
| Pick many, remove, late rule | T4 hold a name |
| Count everyone on time | T4 more |
| Share one list | T4 more |
| Past sessions, share all in dates | T2 |
| Mark online, recent and undo | T6 |
| Leaves allowed, attendance percent for the certificate | Rules, in the OPD or Students file. Not here |
| Student progress list | Students. Behind list in T14 |
| Courses: new, rename, draft or open | T7, T11 |
| Delete a course (missing) | T11 |
| Lecture: add, upload, replace, title, notes, week | T8, T9 |
| Lecture: open, coming soon, close, hide | T8, T7 swipe |
| Delete a lecture (missing) | T8 |
| Order of lectures | T7 |
| Who sees a lecture, batch shares lectures | T8. One student's extra lectures: student page |
| Watch as a student | T7 more, T8 |
| Course files and links | T11 |
| Course people, enrol, new batch | T11. New batch: Batches |
| Task, quiz, usual task, show or hide | T10, T8 |
| Tasks: accept, redo, reject, reopen, marks, many | T12, T13 |
| Remind who has not sent | T12 |
| Export task results (missing) | T12 more |
| Written answers | T12, T13 |
| Class view: hardest, mix ups | T14 |
| Learning: each student | T14, student page |
| Leaderboard | T14 more |
| Lab work: records, numbers, report | T12 filter, T13 |
| Lab experiments: show or hide, checked | settings.md, S2 |
| Batch calendar file | T2 more, as the self updating link |
| AI practice cases, practice patient review | Left out by his decision, code stays stored |
| Medicines editor | Later by his decision |
| Supervision sign-offs | Switched off on the website, stays off |

No row of this area is without a place.

## 6. Extras, as questions
1. Should the end panel offer "Upload the recording", with title and batch already filled?
2. Should a student who missed a session get the lecture and the question by themselves?
3. Should the session card show who is new or was absent last time?
4. Should he see the answers live in the room, without names?
5. Should a weekly session skip public holidays after asking him?

## 7. Questions for Kavya
1. **A student leaves in the middle and you refuse. What happens?** That session counts as missed / Only a mark that they left early / They lose one leave
2. **Online session: when is a student present?** They tap Join and tap Leave / You mark it by hand / They type a code you show on the screen
3. **Leave at the end without scanning: from when?** Only in the last 15 minutes, before that it asks for a reason / Any time / Only after you press End
4. **You forget to press End.** Ends by itself 30 minutes after the time / 1 hour after, as scanning closes now / Never
5. **The message after 20 minutes. What should it say?** "The session started at 11. Are you coming?" / "You are marked absent unless you come now" / I write it myself
6. **Do discussions and classes need two names?** Yes, students see which one it is / One word for both
7. **The question after a session: does it count?** Only for you to see what was understood / It also gives points / It is needed for attendance
8. **No question written: what then?** Ask me once at the end / Pick one by itself / Nothing
9. **You delete a lecture that students watched.** Only hiding is possible / Delete after a warning / Delete, but keep their record
10. **Who gets the reminder after 10 minutes?** Everyone not in, except leave and online / Also those on leave

## Report
STATUS: done
CHANGED: this file only
CHECKED: read only, code of the app and server. Nothing was run
FOUND:
- Deleting a lecture also deletes who watched it, and the safety check counts only work sent in: `supabase/schema.sql:52`, `src/lib/admin/delete-guard.ts`. The delete text must say it, or the check must grow
- A refused early leave changes nothing in the attendance count: `src/lib/clinic/attendance.ts:137`
- Start sends students no notice: `src/lib/clinic/tracking-admin.ts`, setTracking
- "Join online" records nothing: `apps/mobile/src/clinic/session-sheet.tsx:79`
- Four different forms make or change a session: `session-day.tsx`, `session-calendar.tsx`, and two in `timetable.tsx`
LEFT: OPD attendance, attendance rules, one student's page. They belong to other files
RISKS: the 10 and 20 minute steps need an exact timer. One tap Leave gives up the proof a scan gave, so question 3 decides how safe it is. Question 1 stands in today.md too (its question 3): ask it once
