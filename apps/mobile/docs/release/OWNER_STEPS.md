# Put Vibha Psychology on Google Play (and later the iPhone App Store)

Do the parts in order. Each step says exactly what to click and what to paste.
Where it says **Claude**, start a new message to Claude with the words shown.
The other files in this folder hold the answers you paste:

- `STORE_LISTING.md`: the store page texts and pictures.
- `APP_CONTENT.md`: the answers for every card on Play's "App content" page.
- `docs/play/DATA_SAFETY_ANSWERS.md`: the answers for the "Data safety" form and the permission questions.

Before you start, this work must be on GitHub in `main` (ask Claude: "merge the Play store branch and push"). The buttons in GitHub "Actions" only appear for workflows that are on `main`.

---

## Part 0. Check two things first (5 minutes)

1. Send a test email to **admin@vibhapsychology.com** from your phone and check it arrives. This address is now shown everywhere as the help, privacy and complaints email (website policies, the app's Help screen, the Play store page). Google also writes to it.
2. Open **https://vibhapsychology.com/policies/privacy** and **https://vibhapsychology.com/delete-account** in a private (incognito) window. Both must open without signing in. If either asks you to sign in, stop and tell Claude "the privacy page asks for sign in".

## Part 1. Make the upload key (10 minutes, once in the app's life)

The upload key is a file that proves an app update really comes from you. **If you lose it you must ask Google to reset it**, so keep a copy safe.

1. Open **https://shell.cloud.google.com** in Chrome and sign in with the Google account you will use for Play Console. A black box (a terminal) opens at the bottom. If it asks to "Authorize", click **Authorize**.
2. Think of a strong password (at least 12 letters and numbers, no spaces). Write it down in your password manager now. You need it in Part 2 and every time Google asks.
3. Click inside the black box. Paste this whole line and press **Enter**:

   ```
   keytool -genkeypair -v -keystore upload-key.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000 -storetype PKCS12 -dname "CN=Vibha Psychology, O=VIBHA School of Psychology, L=Ahmedabad, ST=Gujarat, C=IN"
   ```

4. It says `Enter keystore password:`. Type your password (nothing shows while you type, that is normal), press **Enter**. Type it again, press **Enter**.
5. Paste this line and press **Enter**:

   ```
   base64 -w0 upload-key.jks > upload-key-base64.txt && ls -l upload-key*
   ```

   You should see two files: `upload-key.jks` and `upload-key-base64.txt`.
6. Download both: click the **three dots** (top right of the black box) > **Download** > type `upload-key.jks` > **Download**. Do it again for `upload-key-base64.txt`.
7. Put `upload-key.jks` and your password somewhere safe (a Google Drive folder only you can see, plus your password manager).

## Part 2. Give the key to GitHub (5 minutes)

1. Open your repository on **github.com**.
2. Click **Settings** (top bar) > **Secrets and variables** (left menu) > **Actions** > the **Secrets** tab > **New repository secret**.
3. Add these four secrets, one at a time. For each: type the **Name**, paste the **Secret**, click **Add secret**.

| Name (type exactly) | Secret (what to paste) |
|---|---|
| `ANDROID_KEYSTORE_BASE64` | open `upload-key-base64.txt` (Notepad or TextEdit), select all, copy, paste. One long line. |
| `ANDROID_KEYSTORE_PASSWORD` | your password from Part 1 |
| `ANDROID_KEY_ALIAS` | `upload` |
| `ANDROID_KEY_PASSWORD` | the same password again |

4. Check: the Secrets tab now lists all four names. (GitHub never shows the values again; that is normal.)

## Part 3. Push notifications (20 minutes)

Without this the app works, but nobody gets notifications.

### 3a. Firebase (Google's push service)

1. Open **https://console.firebase.google.com** > **Create a project** (or **Add project**).
2. Name: `Vibha Psychology` > **Continue**. Turn **off** Google Analytics > **Create project** > **Continue**.
3. On the project page click the **Android** icon (a green robot) to add an Android app.
4. Android package name: `com.vibhapsychology.app` (exactly). App nickname: `Vibha Psychology`. Leave the SHA-1 box empty. Click **Register app**.
5. Click **Download google-services.json**. Then click **Next**, **Next**, **Continue to console** (skip the rest; Claude has done that part).
6. Turn the file into one line of text: open **https://shell.cloud.google.com** again, click the **three dots** > **Upload** > choose `google-services.json`. Then paste this line and press **Enter**:

   ```
   base64 -w0 google-services.json > google-services-base64.txt
   ```

   Three dots > **Download** > `google-services-base64.txt`.
7. GitHub > **Settings** > **Secrets and variables** > **Actions** > **Secrets** > **New repository secret**:
   Name `GOOGLE_SERVICES_JSON`, Secret: open `google-services-base64.txt`, select all, copy, paste > **Add secret**.

### 3b. Expo (sends the messages to phones)

1. Make a free account at **https://expo.dev/signup**.
2. Click **Create a project**. Name: `vibha-psychology` > **Create**.
3. On the project page copy the **ID** (looks like `1a2b3c4d-....`).
4. GitHub > **Settings** > **Secrets and variables** > **Actions** > the **Variables** tab > **New repository variable**:
   Name `EAS_PROJECT_ID`, Value: the ID you copied > **Add variable**.
5. Back in Firebase: the **gear** next to "Project Overview" > **Project settings** > **Service accounts** tab > **Generate new private key** > **Generate key**. A `.json` file downloads. Keep it private.
6. In expo.dev, your project > **Credentials** (left menu) > **Add an Android app** (or the `+`) > Application identifier `com.vibhapsychology.app` > **Save**. Open it > **FCM V1 service account key** > **Add a service account key** > upload the `.json` file from step 5 > **Save**.

## Part 4. Google Play

### 4.1 Make your Play developer account (once; Google's checks can take a few days)

1. Open **https://play.google.com/console** and sign in with the same Google account as Part 1.
2. Pick the account type. Google decides the rules from this choice:
   - **Organisation**: needs a D-U-N-S number for the business and a website. The business name and address are shown publicly on the store page. No closed test is needed.
   - **Personal**: shows your own legal name on the store page. Before the app can go public you must run a closed test with at least 12 testers for 14 days in a row (step 4.8).
   VIBHA School of Psychology is listed as a sole proprietorship. If you cannot get a D-U-N-S number quickly, choose **Personal** and start asking 12 students for their Gmail addresses now.
3. Pay the one-time 25 US dollar fee and finish every identity check Google asks for (photo ID, phone, address). For the address use: `VIBHA School of Psychology, M2, Mahakant Complex, Ellisbridge, Paldi, Ahmedabad, Gujarat 380007, India`. Contact email: `admin@vibhapsychology.com`.
4. Wait for the email from Google saying the account is ready.

### 4.2 A login for Google's reviewers (5 minutes)

Google checks the app before it goes live and needs a student login.

1. On vibhapsychology.com, as admin, add a new student with the email `drsarthakpsychology+playreview@gmail.com` (Gmail delivers it to your normal inbox).
2. Open the welcome email it gets and set a password. Write the email and password down for step 4.6.
3. Reviewers use several phones, so switch off the phone-change limit for this one login:
   1. Go to vercel.com > your project > **Settings** (top bar) > **Environment Variables** (left list).
   2. **Key**: `APP_REVIEW_EMAILS`. **Value**: `drsarthakpsychology+playreview@gmail.com`. Tick **Production** only. Press **Save**.
   3. Top bar **Deployments** > the top one > **...** (three dots) > **Redeploy** > **Redeploy**. Wait for the green "Ready".
   4. When the app is live you can delete the variable (same page, **...** > **Remove**) and redeploy.

### 4.3 Build the file for Play (40 minutes, mostly waiting)

1. GitHub > **Actions** (top bar) > **App Android release** (left list) > **Run workflow** (right) > keep `live` > green **Run workflow** button.
2. Wait for the green tick (about 30 to 40 minutes). A red cross: tell Claude "the release build failed" and paste the page link.
3. Click the finished run > scroll down to **Artifacts** > click **vibha-psychology-release-** (and a number). A `.zip` file downloads.
4. Open the `.zip`. Inside are two files:
   - `vibha-psychology-NUMBER-live.aab`: **the file for Google Play.** Keep it on your computer.
   - `vibha-psychology-NUMBER-live.apk`: the same app to try on your own phone first (send it to yourself on WhatsApp, tap it, allow, install). Check you can sign in and play a lecture.

### 4.4 Create the app (2 minutes)

1. **https://play.google.com/console** > **Create app**.
2. App name: `Vibha Psychology`. Default language: **English (India), en-IN**. App or game: **App**. Free or paid: **Free**.
3. Tick both declarations > **Create app**.

### 4.5 Fill in the store page (20 minutes)

1. Left menu **Grow users** > **Store presence** > **Main store listing**.
2. Copy from `STORE_LISTING.md`: **App name**, **Short description**, **Full description**. Paste each into its box.
3. **App icon**: upload `store-assets/play-icon-512.png`.
4. **Feature graphic**: upload `store-assets/feature-graphic-1024x500.png`.
5. **Phone screenshots**: upload every file in `phone-screenshots/`, in number order (01 first).
6. Click **Save**.
7. Left menu **Grow users** > **Store presence** > **Store settings**: Category **Education**. Email `admin@vibhapsychology.com`, phone `+91 78770 49920`, website `https://vibhapsychology.com`. Click **Save**.

### 4.6 Answer the "App content" cards (30 minutes)

Left menu **Policy and programs** > **App content**. Each card is one box on that page. Open `APP_CONTENT.md` and do the cards in this order. For each: click **Start** (or **Manage**), pick what the file says, click **Save**.

1. **Privacy policy**: paste `https://vibhapsychology.com/policies/privacy`.
2. **App access**: the reviewer login from step 4.2 and the note in `APP_CONTENT.md`.
3. **Ads**: No.
4. **Content rating**: the questionnaire answers in `APP_CONTENT.md`, then **Submit**.
5. **Target audience and content**: tick **16 to 17** and **18 and over** (nothing younger).
6. **News apps**: No.
7. **Health apps**: the three categories in `APP_CONTENT.md`.
8. **Government apps**: No.
9. **Financial features**: none.
10. **Advertising ID**: No.
11. **Data safety**: follow `docs/play/DATA_SAFETY_ANSWERS.md` line by line.
12. **Data deletion** (if it shows as its own card): paste `https://vibhapsychology.com/delete-account`.

When every card shows a green tick, this part is done.

### 4.7 First upload: internal test (15 minutes)

1. Left menu **Test and release** > **Testing** > **Internal testing** > **Testers** tab > **Create email list** > name `Team` > add your own Gmail > **Save changes**.
2. Click **Create new release**. If asked about **Play App Signing**, keep **Use Google-generated key** > **Continue**. (Google keeps the final signing key; your upload key from Part 1 only proves uploads are yours.)
3. Drag the `.aab` file from step 4.3 into **App bundles**. Wait for it to finish.
4. **Release notes**: copy from `STORE_LISTING.md`. Click **Next** > **Save and publish**.
5. Back on **Testers**, click **Copy link**. Open the link on your phone, tap **Accept**, then install from Play and check it works.
   Uninstall the test file (`.apk`) first if you installed it in step 4.3: Play cannot install over it.

### 4.8 Personal account only: the closed test (14 days)

Skip this if you have an organisation account.

1. Left menu **Test and release** > **Testing** > **Closed testing** > **Create track** (or open **Closed testing - Alpha**).
2. **Testers** tab > **Create email list** > name `Students` > add at least 12 Gmail addresses > **Save changes**.
3. **Create new release** > **Add from library** > pick the same bundle > **Next** > **Save and publish**.
4. Send the testers the **Copy link** from the Testers tab. Each must tap it, tap **Accept** and install the app.
5. They must stay joined for 14 days in a row. Do not remove anyone.
6. After 14 days: left menu **Dashboard** > **Apply for production** > answer Google's short questions about the test > **Submit**. Wait for the approval email.

### 4.9 Send it for review (10 minutes, then Google takes 1 to 7 days)

1. Left menu **Test and release** > **Production** > **Countries / regions** tab > **Add countries / regions** > tick **India** > **Add**.
2. **Releases** tab > **Create new release** > **Add from library** > choose the same bundle > **Next**.
3. Release notes: copy from `STORE_LISTING.md` > **Next** > **Save**.
4. Left menu **Publishing overview** > **Send changes for review** > **Send**.
5. Wait for Google's email. If Google rejects the app, forward the email text to Claude with "Play rejected the app".

### 4.10 After Play accepts it (Claude)

1. Play Console > **Test and release** > **App integrity** > **App signing** > copy the **SHA-256 certificate fingerprint** under "App signing key certificate".
2. Say to Claude: **"add the app links file to the website"** and paste the fingerprint. This makes links in the welcome email open the app.
3. Tell every student who installed the test file (`.apk`) to uninstall it, then install from Google Play.

### Every later update

1. Ask Claude: "raise the app version to 1.0.1" (or the next number).
2. GitHub > **Actions** > **App Android release** > **Run workflow**. The build number goes up by itself.
3. Play Console > **Production** > **Create new release** > drag the new `.aab` > **Next** > **Save** > **Publishing overview** > **Send changes for review**.

---

## Part 5. Tell students the policies changed (5 minutes)

The Privacy Policy and Terms changed on 15 December 2026 (new contact email, the business address, the Grievance Officer's title, and how long data is kept). The policy promises an email when changes matter.

1. On vibhapsychology.com as admin, send all enrolled students one email:

   ```
   We have updated our Privacy Policy and Terms. What changed: our contact email is now admin@vibhapsychology.com, our business address and Grievance Officer are listed in full, and the Privacy Policy now lists exactly how long we keep each kind of data. Read them at vibhapsychology.com/policies. Questions? Reply to admin@vibhapsychology.com.
   ```

## Part 6. Lecture qualities for videos you upload on the website (10 minutes, once)

When you add or replace a lecture video on the website, it first plays as the file you uploaded. A job called **Lecture qualities** then makes the same four picture qualities as every other lecture (1080p, 720p, 480p, 240p), so students on slow internet can still watch. It runs by itself every 3 hours once these secrets exist.

1. GitHub > **Settings** > **Secrets and variables** > **Actions** > **Secrets**. Check that `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` are already there (the nightly backup uses them).
2. Add three more with **New repository secret**. Copy each value from vercel.com > your project > **Settings** > **Environment Variables** (click the eye icon to see a value). If Vercel will not show `SUPABASE_SERVICE_ROLE_KEY` (it says Sensitive), get it from supabase.com > your project > **Project Settings** > **API Keys** > the **service_role** key > **Reveal**, and paste that instead:

| Name (type exactly) | Copy the Vercel value named |
|---|---|
| `R2_BUCKET_NAME` | `R2_BUCKET_NAME` |
| `NEXT_PUBLIC_SUPABASE_URL` | `NEXT_PUBLIC_SUPABASE_URL` |
| `SUPABASE_SERVICE_ROLE_KEY` | `SUPABASE_SERVICE_ROLE_KEY` |

3. Try it: GitHub > **Actions** > **Lecture qualities** > **Run workflow** > **Run workflow**. A green tick means it worked (it says "Nothing waiting" when every lecture already has all four qualities).
4. A red cross that says "AccessDenied": the R2 keys from the backup cannot read the video bucket. Make a new key in Cloudflare (R2 > **Manage API tokens** > **Create API token** > **Object Read & Write** > pick the video bucket and the backup bucket > **Create**) and put its two values into `R2_ACCESS_KEY_ID` and `R2_SECRET_ACCESS_KEY` (click the secret > **Update**).

---

## Part 7. iPhone (later)

The code is ready for iPhone (same app, bundle id `com.vibhapsychology.app`). To check it still builds at any time: GitHub > Actions > **App iPhone check** > **Run workflow** (green tick = it compiles; this cannot go on a real iPhone).

What you need before TestFlight:

1. **Apple Developer Program**, USD 99 a year, at **https://developer.apple.com/programs/enroll** with the Apple ID you want to own the app.
   - Apple accepts **organisation** accounts only for legal entities (a company, LLP, trust or society) with a D-U-N-S number in that entity's name. The policies list VIBHA School of Psychology as a sole proprietorship: Apple asks sole proprietors to enrol as an **individual**, and the App Store then shows your personal name as the seller. If you want "VIBHA School of Psychology" shown, the business must be registered as an entity first.
   - Approval takes 1 to 14 days.
2. When approved, tell Claude **"set up iPhone TestFlight"**. Claude will then ask you for:
   - An **App Store Connect API key**: App Store Connect > **Users and Access** > **Integrations** > **App Store Connect API** > **Generate API Key** (Access: **App Manager**). You give Claude the **Issuer ID**, the **Key ID**, and you add the downloaded `.p8` file as a GitHub secret (Claude tells you the exact name).
   - For iPhone push: an **APNs key** (Apple Developer > **Certificates, IDs & Profiles** > **Keys** > `+` > tick **Apple Push Notifications service**). You upload it in expo.dev > your project > **Credentials** > iOS.
3. The App Store needs its own screenshots (6.9-inch iPhone) and the same privacy answers; Claude makes them from this folder.

---

## What each GitHub setting is for (reference)

| Where | Name | What |
|---|---|---|
| Secret | `ANDROID_KEYSTORE_BASE64` | upload key file, as one line of text |
| Secret | `ANDROID_KEYSTORE_PASSWORD` | upload key password |
| Secret | `ANDROID_KEY_ALIAS` | `upload` |
| Secret | `ANDROID_KEY_PASSWORD` | upload key password (same) |
| Secret | `GOOGLE_SERVICES_JSON` | Firebase file, as one line of text (push) |
| Secret | `R2_BUCKET_NAME`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | lecture qualities job (Part 6) |
| Variable | `EAS_PROJECT_ID` | Expo project ID (push) |
| Variable | `APP_API_MODE` | `live` or `mock`, only for the test builds ("App Android build") |
| Variable | `APP_API_URL` | only if the server address ever changes |
| Variable | `APP_BUILD_OFFSET` | only if Play says "Version code has already been used": set it to `100` |

On Vercel (not GitHub): `APP_REVIEW_EMAILS`, the store reviewer logins that may change phones without a limit (step 4.2). Leave it out to give nobody that.

The build buttons in GitHub Actions:

| Button | Makes | When |
|---|---|---|
| **App Android build** | a test `.apk` (also runs by itself on every app change) | testing on your phone |
| **App Android release** | the signed `.aab` for Google Play and a matching `.apk` | each Play release |
| **App iPhone check** | an iPhone Simulator build | to prove the iPhone app still compiles |
| **Lecture qualities** | the four picture qualities for lectures uploaded on the website (runs every 3 hours) | after uploading a lecture, if you do not want to wait |
