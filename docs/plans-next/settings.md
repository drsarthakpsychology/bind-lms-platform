# Settings and More: plan of Kavya's side

Written 26 December 2026 from the brief, the feature map (part H and what other parts send to Settings) and the code. All names and numbers in the examples are invented. "Guess" marks a guess.

**Where More lives.** If Messages gets its own tab (see messages.md), More opens from his photo, top right on Today, Students, OPD, Teaching and Messages. If not, More stays the fifth tab. The page is the same.

## 1. Screen list

| No | Screen | Its one job | Comes from | Goes to | Replaces today |
| --- | --- | --- | --- | --- | --- |
| S1 | More | Finds every place that is not a tab | Photo or tab | All below, Enquiries, Batches, Certificates, Ended | (tabs) admin/more, admin/technical |
| S2 | What students can open | Switches a part on or off for all | S1, search | Student, batch | admin/switches, admin/lab/experiments |
| S3 | Admins | Decides who can enter this side | S1 | None | admin/admins, website management |
| S4 | My hours | Says when he can be reached | S1, calls | None | The hours part of admin/calls |
| S5 | Certificate setup | Keeps signatures and kinds ready | S1, Certificates | None | Certificates menu: kinds, who signs, signature images |
| S6 | Close the app | Shuts the app for repairs, with his words | S1 | None | Does not exist today |
| S7 | See it as a student | Lets him look or try, without harm | S1, lecture | Student side, bar back | admin/test-mode, View as student |
| S8 | Storage and keys | Warns before something is full or broken | S1, notice | None | admin/system, website infra, funnel |
| S9 | This phone | Look, text, PIN, notices, devices, log out | S1 | None | /settings, admin/alerts, admin/devices |

Panels: S1 which batches I see, log out. S2 lab experiments. S3 add, change, remove. S5 one kind, one signature. S6 check. S7 clear test data. S8 make a key, change a key, remove old papers. S9 PIN, sign out a device.

**Merged on purpose.** "For the technical side" disappears as a level. Look and try are one question, "what does a student see?". Notices and devices belong to the phone in his hand. **Kept apart:** closing the app, because it touches everybody and must never sit beside a harmless switch.

## 2. Each screen

### Same on every screen here
- **Loading:** saved settings with "Updated 11:20", else shapes. After 3 seconds "Still loading." After 10 seconds "Try again".
- **Error:** "This did not load. Nothing changed. Try again."
- **No internet:** can be read. Changes do not wait here, because an old switch arriving later would surprise him: "This needs internet." Only S9 look, text and PIN work without it.
- **Switches** move at once, Undo 10 seconds, and jump back with the reason if the server says no.
- **View only admins** see S1, S2, S7 to look, S9. Other pages say "Only a Super Admin can open this."

### S1 More
- **Title:** "More". With a problem: "Storage is almost full".
- **First:** a problem line, only when there is one: app closed, test mode on, storage over 80 percent, something to switch on in the database. **Second:** People: Enquiries, Batches, Certificates, Ended. **Third:** Settings: the eight pages, then Help.
- **A row:** name, one fact. "What students can open. 11 on, 2 off". "My hours. Calls Mon to Fri, 4 to 5". "Admins. 2".
- **Main button:** none. Search in the bar finds every row and every switch by name.
- **Also here:** which batches I see (panel, Undo). Log out, last.
- **Empty, 1, 200:** the list is fixed and never grows.

### S2 What students can open
- **Title:** "11 parts on, 2 off".
- **First:** what is off, because that is what he forgets. **Second:** what is on, in groups: Learning, Practice, Me. **Third:** "For one student or one batch, open them in Students."
- **Main button:** none, the row acts. **A row:** name, one line, switch. "Psychology Lab. 8 experiments". Tap the words for the experiments panel: Show to students, Checked.
- **Off:** at once with Undo. "Psychology Lab is off. Students keep their progress."
- **Filter:** none, off ones are on top. **All on:** "Everything is open."
- **Changing the look** (two design switches in the list today) leaves this page after the switch to the new app.

### S3 Admins
- **Title:** "2 people can enter this side".
- **First:** names with what they may do: Everything, or Only look. **Second:** waiting for their first login.
- **Main button:** Add an admin. Panel: email, then Everything or Only look, then "Send the link". After it: "Link sent to neha@example.com." with Copy and Share.
- **Tap a person:** Only look, Everything, Make a student, Take away access, Send the link again.
- **Take away asks:** "Neha can no longer enter. The account stays and can be opened again."
- **Himself:** "This is you. After this you cannot change it back alone." Asked twice, as now. The last full admin cannot be removed: "Make someone else a full admin first."
- **1 person:** "Only you can enter this side." **200:** search, not expected.
- **Email exists as a student:** "Asha is a student here. Make Asha an admin?" Never silently.

### S4 My hours
- **Title:** "Calls Monday to Friday, 4 to 5".
- **First:** pause: "Take no new calls". **Second:** weekly times. **Third:** days off on a calendar.
- **Behind More:** length of a call, how early to book, how far ahead.
- **Main button:** Save. Not a list of switches, because the times belong together.
- **Line students read after writing:** "Sent. Kavya replies between 11 and 5, sometimes later." Hours can be changed here.
- **Day off with a call booked:** "Dev has a call that day at 4:15. It stays booked. Cancel it?"
- **Empty:** "No times yet. Students cannot book a call." **Mistake:** "4 to 4:10 is too short for a 15 minute call."

### S5 Certificate setup
- **Title:** "2 people sign". No picture: "Your signature picture is missing".
- **First:** who signs: name, role, picture, up to 3. **Second:** kinds of certificates and badges: on or off, what earns it. **Third:** a small preview.
- **Main button:** Save who signs. **Other:** add a signature picture, New kind, change a kind.
- **A kind row:** "Lecture finisher. Badge. 18 have it. On."
- **Remove a picture:** at once with Undo. **Used on a certificate already given:** "Given certificates do not change."
- **Empty kinds:** "No kinds yet. Make one." **200 names** belong to Certificates, not here.
- Giving, drafts and "who does not have it" stay in Certificates.

### S6 Close the app
- **Title:** "The app is open" or, in the problem colour, "The app is closed for students since 2:10".
- **First:** his message, filled in: "We are repairing the app. Your work is safe. Please come back at 4." **Second:** back at, a time if he wants. **Third:** what stays open.
- **Main button:** Close for students. Closed: Open again, no question.
- **Check panel:** "Close the app for 48 students? 6 are using it now. Papers they send wait on their phone and go later. You can still enter."
- **While closed:** a line on top of every admin page, "Closed for students. Open again".
- **Warns when it matters:** "OPD starts at 5. Close anyway?" "Scanning is open in one session."
- **Forgotten:** at the time he wrote, a notice, "Open the app again?" It never opens by itself.
- **No internet:** neither button works, and it says so.

### S7 See it as a student
- **Title:** "See it as a student".
- **Two choices:** "Look around" (what students see, nothing can be sent) and "Try it" (a hidden test student: send, mark, scan, nobody real sees it).
- **Main button:** Try it. It turns test mode on and opens the student side in one tap. A bar leads back: "Test student. Back to admin".
- **Under it:** Clear the test data, asks once: "The test student starts from nothing. Real students are not touched." Reset the test login. Delete the test account.
- **While on:** the line on every admin page, "Test mode. Messages reach only the test student". Turn off.
- **Error:** "The test student did not open. Test mode is off again."

### S8 Storage and keys
- **Title:** "Everything is fine" or "Video storage is 86 percent full".
- **First:** what needs him, each with one step. **Second:** how full: videos, papers, database, emails today "62 of 100". **Third:** keys for helpers.
- **Main button:** only with a problem, the step for it.
- **Keys:** "Neha's laptop, ends 4F2A, used 2 days ago." Make a key, Change, Stop. A new key shows once: "Copy it now. It is never shown again." Stop asks once.
- **Database:** "1 thing is not switched on: Calls." Copy the file name.
- **Old papers:** "Remove papers of batches that ended over 3 years ago. 214 files." Asks with the number, cannot come back.
- **Also:** AI helpers and use, where visitors stop on the website, as two rows to read.
- **Empty keys:** "No helper has a key." **200 uses:** last 5, then more.

### S9 This phone
- **Title:** "This phone".
- **First:** look (as the phone, light, dark), text size, less movement. **Second:** PIN and fingerprint. **Third:** notices: "On, with sound", and Play a test sound. **Then:** vibration, sounds, colours for colour blind.
- **Devices:** "You are signed in on 2 others." Sign one out, or all others, asks once.
- **Main button:** none. **Notices blocked by the phone:** "This phone blocks VIBHA notices. Open phone settings."
- **Only this phone:** "Nobody else is signed in as you."
- **Log out:** "Log out? You need your email and password to come back." Buttons Log out, Stay.

## 3. Taps

From Today with the app open. The plan counts photo or More as one tap.

| Job | Today | Plan |
| --- | --- | --- |
| Switch a part off | 3 | 3 |
| Try it as the test student | 5 (More, Technical, Test mode, switch, open) | 3 |
| Look as a student | 2 | 3. One more, the price of one place for both |
| Add an admin | Cannot | 5 (More, Admins, Add, kind, Send) |
| Take away an admin | 6 | 4 |
| Close the app | Cannot | 4 (More, Close, button, yes) |
| Open it again | Cannot | 1, from the line on any page |
| A day off for calls | 5 | 4 |
| Sign out another phone | 5 | 4 |
| Stop a key | 5 | 4 |
| Log out | 3 | 3 |

## 4. What each action changes elsewhere

| Action | What follows | Server today | Missing |
| --- | --- | --- | --- |
| Part off or on | Gone from the student app, search and links, progress kept. Reaches everyone within about 30 seconds | `admin/switches/[key]`, `lib/flags.ts` | A student already inside that page: say it kindly |
| Lab experiment hidden | Gone from the Lab, work kept | `admin/lab/experiments` | Nothing |
| Add an admin | Account, link, log entry | `admin/management/actions.ts` addAdmin, website only | Phone route. The website makes a student an admin without asking |
| Send the link again | New link, old one stops | resendAdminInvite, website only | Phone route |
| Change or take away | Rights change at once, log entry | `admin/admins/[id]/role`, already on the phone | Nothing |
| Remove an admin for good | Account deleted | removeAdmin, website only, refuses a full admin | Leave on the website. Taking away access is enough |
| Hours, days off, pause | Free call times change for students, booked calls stay | `lib/calls/store.ts` saveSetup | The line about replies takes its hours from here |
| Who signs | New certificates only | `certificates/settings`, `signatures` | Nothing |
| Kind on or off | Students can earn it or not, drafts possible or not | `certificates/types/*` | Nothing |
| Close the app | Students see his message, papers and reflections wait on their phones, reminders and automatic emails pause, scanning stops | Nothing. `api/app/v1/config` already reaches every phone and can carry it | The switch, the page for app and website, the pause of timed jobs, a way in for admins |
| Test mode | His sends reach only the test student | `lib/test-mode`, `/test-mode`, `/test-mode/reset` | Reset the test login and delete the account: website only |
| Keys | Helper can or cannot sign in to a student account | `admin/system/support-keys/*` | Nothing |
| Remove old papers | Files gone, counts stay | `opd/papers/remove-old`, server ready, no phone screen | The panel |
| Notices | His phone only | `admin/push-preferences`, 5 switches | "Falling behind" starts switched off in `lib/app-api/admin-push.ts`, against his "everything reaches me" |
| Sign out a device | That device must log in again | `admin/devices/mine/*` | Nothing |

Partner, team, calendar and case counts change only through "Close the app", and only by waiting.

## 5. Features check

| Row in the feature map | Place |
| --- | --- |
| What students can open, Undo | S2 |
| Lab experiments: show or hide, checked | S2 panel |
| Admins: change role | S3 |
| Admins: add, resend, remove (missing) | S3 |
| Devices signed in, sign out others | S9 |
| This phone: look, text, PIN, notifications | S9 |
| Admin alerts | S9, all on (question 4) |
| Help | S1 row |
| Test mode: on, open, reset | S7 |
| View as student | S7 |
| Support keys, old shared key, recent uses | S8 |
| Database updates waiting | S8, line on S1 |
| How full storage is | S8, line on S1 |
| AI providers and use (missing) | S8 |
| Where visitors stop (missing) | S8 |
| Remove old paper files (missing) | S8 |
| Delete test account, reset test password (missing) | S7 |
| Log out | S1, S9 |
| Calls: hours, days off, pause | S4 |
| Kinds of certificates and badges, rules | S5 |
| Who signs, signature images | S5. Email count: S8 and messages.md M6 |
| Which batches I see | S1 panel |
| Batch calendar file | teaching.md, T2 |
| Clear all OPD preferences | OPD rules, beside what it clears. Not here |
| Maintenance mode (never existed) | S6 |
| Enquiries, Batches, Certificates, Ended | Rows on S1, planned in their own files |
| Activity | Students and Today, not More |

No row of this area is without a place.

## 6. Extras, as questions
1. Should the app be closable for one batch only?
2. Should he get one line each Monday: storage, emails, keys, all fine?
3. Should a day off also tell students "Kavya is away today" when they write?
4. Should an admin who only looks be allowed to accept papers? The server knows this right already.
5. Should there be a list of what admins changed, with names and times?

## 7. Questions for Kavya
1. **Where should More open from?** Your photo on top / The last tab, as now / The search button
2. **The app is closed for repairs. What may students still do?** Read their next OPD and send papers later / See only your message / Read everything, send nothing
3. **An OPD or session is running and you press Close.** Warn me, I decide / Do not allow it / Close at once
4. **The five notice switches: do they still need to exist?** No, everything is on / Yes, keep them / Only one switch for all
5. **Taking away an admin.** Take away access, account stays / Delete the account / Ask me each time
6. **"Kavya replies between 11 and 5": should it follow a day off?** Yes, "back on Monday" / No, always the same line
7. **Your signature picture.** Leave the line blank until you add one / Ask for it on the first certificate
8. **Keys for helpers: who uses them?** Keep them / Nobody, hide them / I do not know, explain when I open it

## Report
STATUS: done
CHANGED: this file only
CHECKED: read only, code of the app and server. Nothing was run
FOUND:
- Taking away an admin already works on the phone, by role: `admin/admins/[id]/role`. The feature map calls it missing. Only add and resend are missing
- Adding an email that belongs to a student turns that student into an admin without asking: `src/app/(dashboard)/admin/management/actions.ts:34`
- There are 5 notice switches, not 4, and "falling behind" starts off: `src/lib/app-api/admin-push.ts`
- No way to close the app exists anywhere
LEFT: Enquiries, Batches, Certificates, OPD rules. They belong to other files
RISKS: Close the app must never lose papers waiting on a phone, and must never lock him out. Build the way in for admins first
