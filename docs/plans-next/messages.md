# Messages: plan of Kavya's side

Written 26 December 2026 from the brief, the feature map (part G and what other parts say about messages) and the code. All names and numbers in the examples are invented. "Guess" marks a guess.

**The answer first: yes, Messages deserves its own tab.** Bar: Today, Students, OPD, Teaching, Messages, with the round search button beside it. More leaves the bar and opens from his photo, top right on every first page.

| Job | Inside More: taps | Own tab: taps |
| --- | --- | --- |
| Open the inbox | 2 | 1 |
| Open a doubt and answer it | 4 | 3 |
| Write to a team | 6 | 5 |
| See who opened a message | 4 | 3 |
| Fix a wrong address | 5 | 4 |
| Open Enquiries, Batches or Settings (they live in More) | 2 | 2, photo then row |

Reasons: he writes and answers daily, he named Messages among the four worst places, and nothing in More gets longer. Against it: urgent things already come to the Today queue, and the photo is high up, far from the thumb. Six tabs plus search would be too tight on a 360 wide phone, so More has to go if Messages comes in.

## 1. Screen list

| No | Screen | Its one job | Comes from | Goes to | Replaces today |
| --- | --- | --- | --- | --- | --- |
| M1 | Messages | Shows who needs an answer, and what he sent | Tab, notice, Today | M2, M3, M5, M6, M7 | admin/messages (Inbox, Sent), admin/doubts with its 5 views, admin/calls list, clinic/team-updates list, More rows |
| M2 | One conversation | Read it, answer it, next one comes | M1, Today queue, notice, student page | Next one, student, the page asked about | doubt/[id], thread/[id], reported doubts, one team update, one call |
| M3 | New message | Say something to one, some or all | Write button, pen on Today, Message button on student, team, OPD day, batch, form | M1 Sent, M4 | compose, nudge, "Message all" in need help, the form email sheet |
| M4 | Designed email | Make a good looking email and test it | M3 | M3 check panel | Missing in the app (website compose) |
| M5 | One sent message | Who opened it, who did not | M1 Sent, batch, student | M3 filled in for those who did not open | The dead Sent rows, website delivery list |
| M6 | Emails that did not go | Get stuck emails out, repair addresses | Line on M1, Today queue | Student | Waiting tab, failed-emails, address repair, email count in certificate settings |
| M7 | Forms | Find a form or make one | M1 | M8, M9 | admin/forms |
| M8 | One form | Read answers, write to those people | M7, notice | M3, student or enquiry | form/[id], answer sheet |
| M9 | Build a form | Ask the right questions | M7, M8 | M8 | form-edit |

Panels: M1 filter. M2 report details, private note, cancel a call, hide, more. M3 who gets it, check before sending. M5 not opened list. M8 one answer, more. M9 one question.

**Merged on purpose.** Doubts, concerns, email replies, team updates and calls are all "somebody waits for me", so one list and one page. Nudge is a message whose people are already picked. Forms email is a message to people who answered. **Kept apart:** designed email (rare, long, needs a test) and stuck emails (a repair job, not a conversation).

## 2. Each screen

### Same on every screen here
- **Loading:** saved list at once with "Updated 11:20". Nothing saved: row shapes. After 3 seconds "Still getting your messages." After 10 seconds "This is slow today. Try again."
- **Error:** "Messages did not load. Nothing is lost. Try again."
- **No internet:** saved list stays, one line "No internet. You see 11:20." What he writes says "Waiting to send" and goes by itself, with a key so it can never go twice.
- **Typed words are always kept,** also after a call or a closed app.
- **After a filter** one line: "Showing doubts, Cohort 2." Batch comes from the batch picked on top.
- **View only admins** read everything and see "Only a Super Admin can send."

### M1 Messages
- **Title:** "6 people wait for you". None: "Everybody is answered".
- **Seen first:** the longest waiting private concern, else the longest waiting row. **Second:** the rest. **Third:** "3 emails did not arrive", only when true.
- **Main button:** Write, fixed at the bottom.
- **Other actions:** two words on top, Waiting and Sent. Filter button. Forms as a quiet row under the title.
- **Filter:** Everything, Concerns, Doubts, Answer looks wrong, Reported, Emails, Teams, Calls, Answered.
- **A row shows:** name, kind, first line, how long it waits. "Zoya Khan. Doubt. Is lithium safe with..., 2 days". Call: "Dev Shah. Call today 4:15 pm. Attendance". Private concern: a lock and the word Private, never the text.
- **Sent row:** "OPD on Friday starts at 5. To Team Neem. 4 of 5 opened."
- **Swipe left:** more (open student, hide, archive an email). No swipe right, because an answer needs words.
- **Empty, Waiting:** "Nobody waits. New doubts, concerns, calls and email replies come here." **Empty, Sent:** "Nothing sent yet. Press Write to send the first one."
- **1 item:** title "Zoya waits for you". **200 items:** oldest first, 40 at a time, search box on top.

### M2 One conversation
- **Title:** the question, "Is lithium safe with ibuprofen?" Concern: "Private concern from Meera". Call: "Call Dev today at 4:15 pm".
- **First:** what they wrote. **Second:** where they were: the page, the question, the right answer, what they picked, Open the page. **Third:** earlier answers. A "may name a patient" mark stands above the text.
- **Main button:** Send answer. For a call before its time: Call 98250 00000. After it: Done.
- **Beside the text box:** Help me answer. It writes a draft into the box and never sends. Line: "Check it before you send."
- **More menu:** open student, WhatsApp, hide from students, archive, open enquiry.
- **Report:** a panel on top, "Reported by a student: Rude words", buttons Leave it, Hide it, Open the writer.
- **Call:** Done, Did not pick up, Private note ("Only admins see it"), Cancel ("Why? The student reads this").
- **Team update:** Reply to the team, or to one member. Remove hides it for students.
- **After sending:** the next one slides in. "Sent. 5 left." Undo for 10 seconds: the phone holds it that long, then sends.
- **Hide:** done at once with Undo. **Cancel a call:** asks for the reason, then goes.
- **Empty:** "This was deleted or answered already. Back to Messages."
- **1 answer or 40:** newest at the bottom, older ones behind "Show 32 earlier".
- **Error on send:** "Not sent. Your words are kept. Send again."

### M3 New message
- **Title:** "Message to 5 students". Before picking: "Who is it for?"
- **First:** who. **Second:** the words. **Third:** Also as email.
- **Main button:** "Send to 5 students". It always says the number.
- **Who, one panel:** Students (search and ticks, chosen names stay on top), Team, OPD day, Batch, Lecture course, Everyone, and Who owes something: OPD papers, Task, Low attendance, Not opened for 7 days. The last kind ticks the right people and fills the words. For papers each student also gets their own day and last date, as today.
- **Ready words, also from Undo of a sent one:** "OPD timing changed", "Bring your case sheets", "Class moved", his own last three.
- **Also as email:** off. Next to it "62 of 100 emails left today". If too few: "38 go today, 4 go tomorrow morning."
- **Make it a designed email:** quiet button, opens M4.
- **From a form:** the people are fixed, email only, name fields offered.
- **Check panel** only for a batch, a course or everyone: "Send to 42 students? OPD on Friday starts at 5. It cannot be taken back." Buttons Send, Change it. One, some or a team: no question, 10 seconds of Undo.
- **Empty:** "Pick who gets it." **Nobody owes:** "Everybody has sent their papers. Nobody to remind."
- **200 people:** no names listed, "Cohort 2, 200 students" and See names.
- **Partly failed:** "Sent to 40. 2 did not get it. Send to those 2 again."

### M4 Designed email
- **Title:** "New batch starts 5 January".
- **First:** the email as it will look on a phone. **Second:** its parts: subject, picture, heading, text, button. Tap a part to change it. **Third:** name fields.
- **Main button:** "Send me a test". After one test it becomes "Next: who gets it".
- **Other:** paste a ready design, plain or designed, use an old one, see it on a computer.
- **Test:** "Test sent to your own email." The email is marked TEST.
- **Checks in words:** "One button has no link." "{first nam} is not a field. Did you mean first name?"
- **Empty:** "Start with a heading, or paste a design." **Error:** "Test not sent. Your design is kept." **No internet:** he can build, not test.
- **Confirm:** the M3 check panel. **1 or 200 people:** the same.

### M5 One sent message
- **Title:** "31 of 42 opened it".
- **First:** the message. **Second:** Not opened yet, 11 names. **Third:** Opened, with time.
- **Main button:** "Remind the 11". Opens M3 with those people and "Did you see this?".
- **A row:** name, Opened 2 hours ago, or Not opened, and for email: Arrived, Opened, Clicked, Came back. Small line: "Some phones hide that an email was opened."
- **Filter:** Not opened, Opened, Did not arrive. **Other:** send the same again.
- **All opened:** "Everybody opened it." No button. **1 person:** "Asha opened it at 11:40." **200:** not opened first, 40 at a time.

### M6 Emails that did not go
- **Title:** "3 emails did not arrive". Good: "Every email arrived".
- **First:** wrong addresses, because sending again cannot help there. **Second:** failed. **Third:** waiting for tomorrow, "38 of 100 left today".
- **Main button:** "Send all again". When only waiting ones exist: "Send waiting emails".
- **A row:** "Rohan Desai. rohan@gmial.com. This address does not exist." Buttons Correct address, Take off the list, Open student.
- **Correct panel:** "New email. It is also their login. A new login link goes there." Button Save.
- **Confirm:** Send all again for more than 10. Take off the list: at once with Undo.
- **Allowance used up:** "Today's 100 are used. The rest go tomorrow morning." Button off. **No internet:** cannot send, "This needs internet."
- **1 item:** button "Send it again". **200:** grouped by reason, "180 wait for tomorrow".

### M7 Forms
- **Title:** "4 new answers". None: "3 forms are open".
- **A row:** "Workshop sign up. 28 answers, last one today. Open". **Main button:** New form. **Filter:** Open, Closed.
- **Empty:** "No forms yet. Make one and share its link." **1:** the same. **200:** search box, newest answer first.

### M8 One form
- **Title:** "28 people answered Workshop sign up".
- **First:** newest answers. **Second:** Share the link. **Third:** state, Open or Closed.
- **Main button:** "Email all 28". With ticks: "Email 4". Opens M3.
- **A row:** name, time, first answer, Emailed. Tap: a panel with every answer, Email, Open their page. The panel also shows other forms this person filled.
- **Filter:** Everyone, Not emailed, Emailed.
- **More menu:** change questions, stop or start answers (Undo), see it as people do, copy it, share answers as a file, delete.
- **Delete** asks: "Delete Workshop sign up? Nobody has answered it." With answers: "It has 28 answers, so it is closed and kept."
- **Empty:** "Nobody has answered yet. Share the link."

### M9 Build a form
- **Title:** "Workshop sign up, 6 questions".
- **First:** the questions as people see them. **Second:** Add a question. **Third:** name and first lines. One page, not three steps.
- **Main button:** Save and open. For an old form: Save changes.
- **Question panel:** the question, kind of answer, must answer, choices, show only if. Hold and drag to order, with Up and Down for those who cannot drag.
- **Remove a question:** at once with Undo. **People already answered:** "28 people answered. Their old answers stay."
- **Empty:** starts with name, email and phone. **Closed by accident:** "Your changes are back. Start again?"

## 3. Taps

Counted from Today with the app open. Typing and scrolling are not counted. The plan counts the own tab.

| Job | Today | Plan |
| --- | --- | --- |
| Answer the first doubt | 4 (More, Doubts, row, Send) | 3; the next one 1 |
| Message a team of 5 | 9, and he must know the names | 5 (Messages, Write, Team, name, Send). From the team itself 2 |
| Message a batch | 5 | 5, one of them the safety question |
| Remind who has not sent papers | 2 from the Today tile | 2. Must not get worse |
| Write "how did the call go" | 3 | 3, or 1 in the Today queue |
| See who opened | Cannot. Only a number, 3 | 3 |
| Fix a wrong address | 5 | 4 |
| Send failed emails again | 4 (More, Failed, Send all, yes) | 3 |
| Designed email with a test | Cannot | 7 (guess) |
| Email everybody who answered a form | 5 | 5 |

## 4. What each action changes elsewhere

| Action | What follows | Server today | Missing |
| --- | --- | --- | --- |
| Answer a doubt | Student: notice with sound, doubt says Answered. Leaves M1 and the Today queue. The count drops on phone and website | `lib/notify/doubts.ts`, `admin/doubts/[id]/reply`, `lib/doubts/waiting.ts` | Website open at the same time only changes on reload |
| Answer an email | Email goes, marked read, kept in Sent | `emails/mail-actions.ts` replyToInbound | Protection against a double send |
| Archive an email | Leaves the inbox | Website only, `setArchived` | Phone route |
| Hide a doubt | Students stop seeing it and its answers | `doubts/[id]/hide` | Closing the report by itself when hidden |
| Handle a report | Leaves the queue, the writing stays | `wall-reports/[id]/close` | Nothing |
| Send to students, batch, course, everyone | Notice, phone sound, email if chosen, Sent row | `admin/messages`, `lib/notify/send.ts` | The answer drops the number of emails that wait: `emailQueued` exists in `send.ts`, the route does not pass it on |
| Send to a team | Each member: notice, sound, email | `lib/clinic/teams.ts` messageTeam, website only | Phone route. Always emails, so the switch must be respected |
| Send to an OPD day | Everybody on that day | Nothing | Who is on that day as a group to send to |
| Remind who owes | Own day and last date in each notice. Who sent meanwhile is left out | `lib/people/nudge.ts` | Protection against a double send |
| Designed email | Cleaned, one test to himself, daily limit, waiting ones go next morning | `emails/actions.ts` sendCampaignEmail, sendTestCampaignEmail, website only | Phone routes. One number tying the emails of one send together |
| See who opened | Nothing changes for students | Notices: opened time is stored for each person. Emails: `email/webhook.ts` stores arrived, opened, clicked, came back | A route that gives names |
| Correct an address | Login, profile, waiting emails and certificate emails move, old login link stops, new one goes | `email/waiting.ts` correctAddress | Undo is not possible, say so |
| Call done, missed, cancelled | Student told when cancelled, time free again, private note stays private | `lib/calls/store.ts` | Calls in the Today queue |
| Reply to a team update | Team or one member gets it | `clinic/admin/team-updates` | Nothing |
| Form closed | Link says it is closed | `forms/[id]/change` | Nothing |
| Batch ended | Its open messages close, nobody in it gets reminders | `people/sight.ts` leaves ended batches out of sends | Closing open doubts by itself |

None of this touches attendance, cases, calendar or certificates, except certificate emails that wait in M6.

## 5. Features check

| Row in the feature map | Place |
| --- | --- |
| Inbox: doubts, concerns, email replies; reply | M1, M2 |
| Archive an email reply (missing in app) | M2 more, M1 swipe |
| New message: students, batch, everyone; also email | M3 |
| Designed email, test send, pick by filter | M4, people in M3 |
| Sent list with opened count | M1 Sent |
| Email delivery and open or click list | M5 |
| Waiting emails: send | M6 |
| Addresses that bounce: correct | M6 |
| Failed emails: send again, clear | M6, count on Today |
| Nudge students (5 kinds) | M3, Who owes something |
| Doubts: answer, draft, hide or show | M2 |
| Reported doubts: mark handled | M1 filter, M2 |
| Calls: coming, how did it go, take back, note, cancel | Today queue, M1 filter Calls, M2 |
| Calls: hours, days off, pause | settings.md, S4 |
| Enquiries: pipeline, email or WhatsApp many, invite, form messages (4 rows) | Enquiries under More, not this file. Writing to many opens M3 |
| Forms builder | M7, M9 |
| Form answers, pick, email, waiting, share link | M8, M3, M6 |
| One contact across forms | Panel in M8 and the enquiry page |
| Export form answers | M8 more |
| Where visitors stop | settings.md, S8 |
| Send a message (pen on Today) | M3 |
| Message one OPD team | M3, and a button on the team |
| Team updates: reply, remove | M1 filter Teams, M2 |
| Certificate emails held back | M6 |
| Students who need help, message all | Today and Students; Message opens M3 |
| Remind who has not sent a task | teaching.md, T12 |
| OPD reminder emails and their words | OPD rules, not this file |

No row of this area is without a place.

## 6. Extras, as questions
1. Should a doubt that three students asked be answered once for all three?
2. Should an answer be able to go under the note or medicine it is about, so others see it?
3. Should a message be written now and leave tomorrow at 9?
4. Should he be able to speak an answer and have it written down?
5. Should students be able to tap "I have read it" on important messages?

## 7. Questions for Kavya
1. **Messages as its own tab?** Yes, and More opens from your photo / Keep it in More / Replace Teaching with it
2. **You send to one student by mistake. What helps?** 10 seconds of Undo / Ask me every time / Nothing
3. **From how many people should the app ask "Really send?"** A batch or everyone / More than 10 / Always
4. **Calls students booked: where?** In Messages and the Today queue / Only Today / Their own page
5. **A private concern arrives. What may the locked phone show?** Only "A private concern" / The name too / Everything, as now
6. **Team messages also go by email today. And in future?** Only when I switch it on / Always / Never
7. **You answer a reported doubt by hiding it. Tell the writer?** Yes, one kind line / No
8. **Designed emails: how do you make them?** Build from parts on the phone / Paste a ready design / Both
9. **Someone has not opened a message after 2 days.** Show me the names / Remind them once by itself / Nothing

## Report
STATUS: done
CHANGED: this file only
CHECKED: read only, code of the app and server. Nothing was run
FOUND:
- The text of a private concern goes into the phone notice, so it can stand on a locked screen: `src/lib/notify/doubts.ts:64`
- Emails kept for tomorrow are not reported to the phone after a send: `src/app/api/app/v1/admin/messages/route.ts` returns emailed and failed only
- Sent rows on the phone cannot be opened: `apps/mobile/src/admin/screens/messages.tsx`, Sent
- Reminders and replies to emails have no protection against a double tap; messages and doubt answers have
- The daily email limit is 100 unless set otherwise: `src/lib/certificates/email-plan.ts:24`
LEFT: Enquiries, OPD reminder emails. They belong to other files
RISKS: the own tab moves More off the bar, so every other plan must use the same bar
