# App Store page: Vibha Psychology (iPhone)

Copy each box into App Store Connect exactly as written. Where to click is in `docs/app/IPHONE_STEPS.md`, part 9.
The privacy answers are the same as Google Play's (`docs/play/DATA_SAFETY_ANSWERS.md`), in Apple's words.

## Texts

| Box | Paste this |
|---|---|
| Name (max 30) | `Vibha Psychology` |
| Subtitle (max 30) | `Learn and practise psychology` |
| Primary category | Education |
| Secondary category | leave empty |
| Support URL | `https://vibhapsychology.com/policies/grievance` (it shows the email and phone Apple looks for) |
| Marketing URL | `https://vibhapsychology.com` |
| Privacy Policy URL | `https://vibhapsychology.com/policies/privacy` |
| Copyright | `2026 VIBHA School of Psychology` |
| Keywords (max 100) | `clinical,mental health,study,lectures,quiz,case,OPD,students,course,exam,MCQ,notes,lab` |

### Promotional text (max 170)

```
Lectures, study modules, practice and clinic days for students of VIBHA School of Psychology, Ahmedabad.
```

### Description (max 4000)

```
Psychology you can practise.

Vibha Psychology is the app of VIBHA School of Psychology, a practical training programme in clinical psychology in Ahmedabad. Theory gives you the language; practice teaches you how to use it.

The app is for our enrolled students, aged 16 and over. Sign in with the account the school gave you. If you are not a student yet, you can request an invitation from the app.

WHAT YOU CAN DO

Lectures
Watch every recorded lecture. Choose the picture quality yourself to suit your connection, and pick up where you left off. Read the lecture materials and hand in assignments as text, files or a voice recording.

Study modules
Read each module in order, with hand-drawn diagrams and pieces you can tap and move. Check yourself at every checkpoint and finish with the module test.

Smart practice
Short practice sets that bring back what you got wrong and what you are about to forget, so revision goes where you need it.

Clinic days and OPD
Scan the code at your session to mark attendance, see your schedule, ask for leave, see your OPD team and log your cases after each visit.

Psychology lab
Run classic psychology experiments on yourself, such as memory span and attention tasks, and see your own results.

Doubts
Ask a question about anything you studied. Your teachers and classmates answer. You can report a post that breaks the class rules.

Practise
Short games and patient cases to keep what you learnt fresh.

Library
Look up common psychiatric medicines: what each group is for and the side effects to watch for.

Progress and certificates
See how far you have come, and keep your certificates in one place.

Notifications
Messages from the school, answers to your doubts and news about your certificates. You choose which ones you get.

MADE FOR STUDYING

- One account, the same as on vibhapsychology.com.
- A 4-digit PIN or Face ID each time you open the app.
- Your account is open on one phone at a time.
- Screenshots and screen recording are blocked, to protect the course material.
- Dark mode and larger text follow your phone's settings.

No ads. No payments in the app.

IMPORTANT

Vibha Psychology is a study app. It is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. The self-check questionnaires and calm tools are for learning and reflection only. Please talk to a doctor or psychologist before making any decision about your health or medicines.

Questions? Write to admin@vibhapsychology.com or call +91 78770 49920.
```

### What to Test (TestFlight)

```
Sign in, play a lecture, open a lecture file, record a voice answer, scan a code, and check that a notification arrives.
```

### What's New (from the second version on)

```
Small fixes and a smoother app.
```

## Pictures needed (all upright, PNG or JPEG, no see-through parts)

Apple shows the first three in search, so they come first. The same eight screens in two sizes:

| Order | Screen | File name |
|---|---|---|
| 1 | Today | `03-home.png` |
| 2 | A lecture | `04-lecture.png` |
| 3 | The study reader | `05-reader.png` |
| 4 | Practise | `06-practise.png` |
| 5 | Doubts | `07-doubts.png` |
| 6 | Progress | `08-progress.png` |
| 7 | Welcome | `01-welcome.png` |
| 8 | Sign in | `02-sign-in.png` |

| Set | Exact size | Where it goes |
|---|---|---|
| `iphone-screenshots/large/` | 1320 x 2868 | the large iPhone (6.9 inch) box |
| `iphone-screenshots/medium/` | 1206 x 2622 | the medium iPhone (6.3 inch) box |

- No iPad pictures: the app is for iPhone only.
- The app icon comes from the build. Nothing to upload.
- The pictures in `phone-screenshots/` are for Google Play. Their size is wrong for Apple.
- **Not made yet.** Claude makes both sets from the newest look with sample names, never real students. How: `node apps/mobile/scripts/store-screenshots.mjs <folder> <address> iphone-large`, then again with `iphone-medium`.

## App Privacy (App Store Connect > your app > App Privacy)

Do you or your third-party partners collect data from this app? **Yes**. Tick only these:

| Group | Tick |
|---|---|
| Contact Info | Name, Email Address, Phone Number |
| User Content | Emails or Text Messages, Photos or Videos, Audio Data, Other User Content |
| Identifiers | User ID, Device ID |
| Usage Data | Product Interaction |

Leave everything else empty: Health and Fitness, Financial Info, Location, Sensitive Info, Contacts, Browsing History, Search History, Purchases, Diagnostics, Other Data.

For every ticked line, the same three answers:

1. What is it used for? > tick only **App Functionality**
2. Is it linked to the user's identity? > **Yes**
3. Is it used for tracking? > **No**

## Age rating

| Question | Answer |
|---|---|
| Parental controls | No |
| Age assurance (age check) | No |
| Unrestricted web access | No |
| User-generated content | Yes |
| Messaging and chat | Yes |
| Advertising | No |
| Medical or treatment information | Frequent |
| Health or wellness topics | Yes |
| Alcohol, tobacco or drug use or references | Infrequent |
| Everything else (bad language, horror, violence, weapons, sex, nudity, gambling, contests, loot boxes) | None or No |

If it offers to set a higher age: pick **16+**. The school takes students from 16.

If it asks "Is this a regulated medical device?": **No**.

## For Apple's reviewer (App Review Information)

Tick **Sign-in required**. User name and password: the reviewer login from `docs/app/IPHONE_STEPS.md`, part 9. Notes:

```
This is the student app of VIBHA School of Psychology, a small private school in Ahmedabad, India.

Sign in with the login above. The app then asks for a 4-digit PIN: choose any PIN that is not easy to guess, for example 2580. The school makes each student account; there is no sign-up in the app. Anyone can request an invitation from the first screen.

Nothing is sold in the app and there are no payments. Study points are earned by studying and cannot be bought.

Screenshots and screen recording are blocked on purpose to protect the lectures. Please turn off screen recording or mirroring while a lecture plays, because the lecture hides itself when either is on. We can send a video of the app if you need one.

The camera scans the attendance code shown at a real session, so that scan cannot be tried in review. The camera also takes the profile photo and photos of handwritten answers.

Doubts are questions students ask teachers and classmates. Every doubt and answer has a Report button for the post or the person. Staff can hide a post and close an account. Contact: admin@vibhapsychology.com.

The self-check questionnaires and the medicine library are for learning only. The app does not diagnose or treat anyone.

To ask for the account to be deleted: Me > Settings > Ask to delete my account.
```
