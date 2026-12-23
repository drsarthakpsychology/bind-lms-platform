# Google Play "App content" answers

Play Console > your app > **Policy and programs** (left menu) > **App content**. Each card below is one box on that page. Click **Start** (or **Manage**) on it and pick what is written here. Data safety has its own page: DATA_SAFETY.md.

## Privacy policy

Paste: `https://vibhapsychology.com/policies/privacy` > **Save**.

## App access

- Pick **All or some functionality in my app is restricted**.
- Click **Add instructions**. Fill in:
  - Name: `Student account`
  - Username: the email of the reviewer account you made (OWNER_STEPS.md, step 4.2)
  - Password: its password
  - Any other information to access your app: paste this:

```
Sign in with the email and password above. The app then asks you to choose a 4-digit PIN: choose any PIN that is not easy to guess, for example 2580. Accounts are made by the school; there is no sign-up. Lecture videos do not play on rooted phones or emulators that report root; every other screen works there.

About Clinic and Lab: the Clinic tab shows a student's clinic days. The attendance scanner needs the code shown at a real session, so it cannot be tried in review; the camera is used only for that scan, for the student's own profile photo, and for photos of answers the student wrote on paper. The Lab runs short psychology experiments on the student and shows their own results.

About the Shop: it is a small shop inside the Practise tab where students spend study points they earn by studying. Study points are not money and cannot be bought. Nothing in the app is sold for money and there are no payments.
```

## Ads

**No, my app does not contain ads.**

## Content rating

Click **Start questionnaire**.

1. Email: `admin@vibhapsychology.com`. Category: **Reference, News, or Educational**. Click **Next**.
2. Answer:

| Question (short form) | Answer |
|---|---|
| Violence, blood, gore | **No** |
| Fear, horror | **No** |
| Sexuality, nudity | **No** |
| Bad language | **No** |
| Controlled substances (drugs, alcohol, tobacco) | **Yes**, and when asked more: **References only, in an educational context** (modules teach about medicines, alcohol and addiction; nothing shows or encourages use) |
| Gambling, simulated gambling | **No** |
| Does the app let users interact or exchange content? | **Yes** (students post doubts and replies that classmates and teachers read) |
| Does the app share the user's current location with others? | **No** |
| Does the app let users buy digital goods? | **No** |
| Is the app a web browser or search engine? | **No** |
| Does the app mainly contain news or educational content? | **Yes** |

3. Click **Save**, then **Next**, then **Submit**. Expect a teen or 12+ rating because of the medicine and alcohol topics; that is fine.

## Target audience and content

- Target age groups: tick **16 to 17** and **18 and over**. Leave every younger group empty (nothing under 13, so the Families programme does not apply).
- Why both: the school enrols people aged 16 and over; under 18 needs a parent or guardian's consent (Terms, section 1.2; Privacy Policy, section 6.9; the request form in the app asks the person to confirm this).
- Could your app unintentionally appeal to children? **No**.
- If asked whether the app has an age check: accounts are made by the school for enrolled students only; there is no public sign-up.
- Keep in mind: because teenagers (16 and 17) use the app, everything in it must stay suitable for 16 and over. The study material covers medicines, alcohol and addiction for teaching only, which fits the content rating answers above; nothing may show or encourage use, and no adult or dating content, ads or payments may ever be added.
- Click **Save**.

## News apps

**No**.

## Health apps

Do not tick "My app does not have any health features". The app has screening questionnaires, calm tools (breathing, grounding, muscle relaxation, with a crisis line) and a medicines library, so answer the form like this:

- Tick **Medical Reference and Education** (the medicines library and the study modules).
- Tick **Stress Management, Relaxation, Mental Acuity** (the calm tools).
- Tick **Mental and Behavioral Health** (the screening questionnaires; answers stay on the phone and are never sent to us).
- Leave every other category empty (no diagnosis, no treatment, no tracking of anyone's health).
- If the form asks, say the app is not a medical device. The store description says so in plain words (STORE_LISTING.md).

## Government apps

**No**.

## Financial features

Tick **My app doesn't provide any financial features**.

## Advertising ID

**No** (the app does not use the advertising ID).

## Data safety

Follow DATA_SAFETY.md.

## Data deletion (if shown as its own card, or inside Data safety)

- Delete account URL: `https://vibhapsychology.com/delete-account` (opens without signing in).
- In the app: **Me** > **Settings** > **Ask to delete my account**.

## Foreground service permissions

Should not appear: the app has no background playback or recording (checked by the release build). If Play still asks, stop and tell Claude "Play asks about foreground services".

## User-generated content (if asked)

Students post doubts, replies and class wall posts. Before the first post a student agrees to the posting rules; every doubt, reply and wall post has **Report**, and admins review reports.
