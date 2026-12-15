# Google Play listing: Vibha Psychology

Copy each box into Play Console exactly as written. Where to paste is in OWNER_STEPS.md.

## App details

| Play Console field | Paste this |
|---|---|
| App name (max 30) | `Vibha Psychology` |
| Default language | English (India), en-IN |
| App or game | App |
| Free or paid | Free |
| Category | Education |
| Tags (pick up to 5) | Education, Learning, Courses |
| Contact email | `admin@vibhapsychology.com` |
| Contact phone | `+91 78770 49920` |
| Website | `https://vibhapsychology.com` |
| Privacy policy URL | `https://vibhapsychology.com/policies/privacy` |
| Account deletion URL | `https://vibhapsychology.com/delete-account` |

## Short description (max 80 characters)

```
Lectures, study modules, practice and clinic days for VIBHA psychology students.
```

## Full description (max 4000 characters)

```
Psychology you can practise.

Vibha Psychology is the app of VIBHA School of Psychology, a practical training programme in clinical psychology in Ahmedabad. Theory gives you the language; practice teaches you how to use it.

The app is for our enrolled students, aged 16 and over. Sign in with the account the school gave you. If you are not a student yet, you can request an invitation from the app.

WHAT YOU CAN DO

Lectures
Watch every recorded lecture. Choose the picture quality yourself (Auto, 1080p, 720p, 480p or 240p) to suit your connection, and pick up where you left off. Read the lecture materials and hand in assignments as text, files or a voice recording.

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
- A 4-digit PIN each time you open the app.
- Your account is open on one phone at a time.
- Screenshots and screen recording are blocked, to protect the course material.
- Dark mode and larger text follow your phone's settings.

No ads. No payments in the app.

IMPORTANT

Vibha Psychology is a study app. It is not a medical device and does not diagnose, treat, cure, or prevent any medical condition. The self-check questionnaires and calm tools are for learning and reflection only. If you are worried about your own health or feelings, please talk to a doctor or psychologist.

Questions? Write to admin@vibhapsychology.com or call +91 78770 49920.
```

## Graphics (files are in `store-assets/` and `phone-screenshots/`)

| Play Console box | File |
|---|---|
| App icon (512 x 512) | `store-assets/play-icon-512.png` |
| Feature graphic (1024 x 500) | `store-assets/feature-graphic-1024x500.png` |
| Phone screenshots (2 to 8) | every file in `phone-screenshots/`, in number order (1080 x 1920) |

Remake them with `python3 apps/mobile/scripts/make-assets.py && node apps/mobile/scripts/make-assets.mjs` (icon and feature graphic). The screenshots come from the app's web build with sample data; they show sample names, not real students (`node apps/mobile/scripts/store-screenshots.mjs`).

## Release notes for the first release (max 500)

```
The first version of the Vibha Psychology app: lectures with a quality choice, study modules, smart practice, clinic days and OPD, the psychology lab, doubts, the medicine library, progress and certificates.
```
