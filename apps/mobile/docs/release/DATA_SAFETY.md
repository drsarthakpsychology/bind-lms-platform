# Google Play "Data safety" answers

Play Console > your app > **Policy and programs** (left menu) > **App content** > **Data safety** > **Start**.
Click through the pages and pick exactly what is written here.

Worked out from the app's code on 16 November 2026 and checked again on 15 December 2026 (what it sends to vibhapsychology.com: `apps/mobile/src`; the app talks to no other server for data, and has no analytics, ads or crash reporting library). If the app starts collecting something new, this page must change too. The same list is in the iPhone privacy manifest (`apps/mobile/app.config.ts`, `privacyManifests`) and in the website's Privacy Policy, section 6.10.

## Page 1: Data collection and security

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** |
| Is all of the user data collected by your app encrypted in transit? | **Yes** |
| Which of the following methods of account creation does your app support? | **Username and password** and **Other**: write `Accounts are created by the school and invited by email; students cannot sign up in the app.` |
| Do you provide a way for users to request that their data is deleted? | **Yes** (the account deletion URL is `https://vibhapsychology.com/delete-account`) |
| Delete account URL (Play asks for it here too) | `https://vibhapsychology.com/delete-account` |

## Page 2: Data types

Tick only these. Leave everything else empty (Location, Financial info, Health and fitness, Contacts, Calendar, Web browsing, App info and performance, Messages).

**App info and performance stays empty on purpose: the app sends no crash logs and no diagnostics.** Crash reporting is switched off for now (owner decision, 15 December 2026). If it is ever turned on, this page must change: tick **Crash logs** and **Diagnostics** under App info and performance.

| Group | Tick |
|---|---|
| Personal info | **Name**, **Email address**, **User IDs**, **Phone number** |
| Photos and videos | **Photos**, **Videos** |
| Audio | **Voice or sound recordings**, **Other audio files** |
| Files and docs | **Files and docs** |
| App activity | **App interactions**, **Other user-generated content** |
| Device or other IDs | **Device or other IDs** |

Why each one (do not paste; this is for you):
- Name, email, user ID: your account. Phone number: optional, only in "Request an invitation".
- Photos: the student's profile photo, which every student adds (taken with the camera or chosen in the system picker). Seen only by the student, the school's admins and the student's OPD team.
- Photos: also photos of answers a student wrote on paper, when they choose to add them (camera or system picker). Seen only by the student and the school's staff.
- Photos, videos, audio files, files and docs: also when a student picks a file to hand in an assignment (the system file picker; the app never reads the gallery).
- Voice recordings: an assignment answer recorded in the app.
- App interactions: lectures watched, progress, answers, test results.
- Other user-generated content: doubts and replies, written assignment answers, highlights and notes.
- Device or other IDs: the phone id the app makes for "one phone at a time", and the push messages token.
- Not collected, so not ticked: what the camera sees while it reads the attendance code (only the code is sent), the self-check questionnaire answers and the calm tools (they stay on the phone), fingerprint or face unlock (stays on the phone), location, contacts.

## Page 3: For each ticked type

Play asks the same questions for every ticked type. Answer them the same way for all, except "required or optional":

| Question | Answer for every type |
|---|---|
| Is this data collected, shared, or both? | **Collected** only (not shared) |
| Is this data processed ephemerally? | **No** |
| Is this data required for your app, or can users choose whether it's collected? | see the table below |
| Why is this user data collected? | **App functionality** and **Account management**. For **Device or other IDs** only, also tick **Fraud prevention, security, and compliance** (the phone id keeps an account open on one phone at a time, so a login cannot be shared). |

Do not tick Analytics, Developer communications, Advertising or marketing, or Personalization.

| Type | Required or optional |
|---|---|
| Name, Email address, User IDs, Device or other IDs, App interactions | **Required** |
| Photos | **Required** (students add a profile photo) |
| Phone number, Videos, Voice or sound recordings, Other audio files, Files and docs, Other user-generated content | **Users can choose** (optional) |

"Not shared": the school's own service providers (website hosting, database, video and push delivery) only process data for us, which Google does not count as sharing.

## How long data is kept (for you; Play does not ask for periods, but the privacy policy states them)

These match the code and the Privacy Policy, section 6.7:

- Account and learning records: while the account is open. After the course ends the account moves to alumni access and is not deleted automatically. Deleted when the student asks.
- Deletion: request in the app (Me > Settings > Ask to delete my account) or by email to admin@vibhapsychology.com. The team replies within 7 days and deletes within 30 days. Deletion is done by an admin in the website's Remove page, not by a timer.
- Kept after deletion: payment and invoice records (at least 8 years, tax law), issued certificates (so they can be checked), the roll number with no name, other students' threads with the deleted person's words removed.
- AI feature and service health logs: deleted after 30 days (weekly clean-up, so up to about 37 days). Push delivery receipts: 1 day. Reminder send logs: 60 days.
- Nightly backups: 30 daily copies and 12 monthly copies, so deleted data can stay in a backup for up to 13 months.

## Page 4: Preview

Check it says: no data shared, data encrypted in transit, you can request deletion. Click **Submit**.
