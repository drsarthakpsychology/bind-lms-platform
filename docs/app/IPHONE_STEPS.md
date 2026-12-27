# Put the VIBHA app on iPhone: your steps

Do the parts in order. No Mac needed. You need an iPhone or iPad for part 1 and part 10 (use your own for part 1).

**What it costs**

| What | Cost |
|---|---|
| Apple Developer account | 99 US dollars every year, shown in rupees when you pay |
| Building on GitHub | nothing while the repository is public (it is today) |
| Trying the app with TestFlight, being in the App Store | nothing extra |

**Can I see before I pay that the iPhone app works?** Yes. GitHub > **Actions** > **App iPhone check** > **Run workflow** > look: `next` > green button. Green tick after about 25 minutes = the iPhone app builds. It needs no Apple account. It can not be put on a real iPhone.

**One rule: never paste a key, password or file from these steps into a chat, not even to Claude.** They go only into the boxes named here. To ask Claude for help, send the red error words, not the key.

| Part | What | Time |
|---|---|---|
| 1 | Buy the Apple Developer account | 15 minutes, then wait for Apple's email |
| 2 | Make the app id | 5 minutes |
| 3 | Make the app page | 5 minutes |
| 4 | Make the signing key | 5 minutes |
| 5 | Give GitHub the keys | 10 minutes |
| 6 | Notifications | 10 minutes |
| 7 | Build it | 2 minutes, then wait about an hour |
| 8 | Links open the app | 5 minutes |
| 9 | Fill in the store page | 40 minutes |
| 10 | Try it on an iPhone | 20 minutes |
| 11 | Send it to Apple | 5 minutes |

---

## Part 1. Buy the Apple Developer account

**In India this works only inside Apple's own app, not on the website.** So take an iPhone or iPad with a passcode, Face ID or Touch ID, or a newer Mac. Use the same one from start to end.

1. On the iPhone: **Settings** > your name at the top. This must be the Apple Account that will own the app for good.
2. **Sign-In & Security** > **Two-Factor Authentication** must be on. If it is off, turn it on.
3. Same page, one step back: **Payment & Shipping**. Add a way to pay.
4. Open the **App Store**, install the app called **Apple Developer**, open it.
5. Tap **Account** (bottom) > sign in > **Agree** if it asks > **Enroll Now** > **Continue**.
6. Type your name exactly as on your ID card. No nickname, no school name.
7. Take a photo of your passport or ID card > **Continue**.
8. Pick **Individual** > **Agree**. The App Store then shows your own name as the seller. (To show the school's name, the school must be a registered company, LLP, trust or society, with a free D-U-N-S number, its own website and an email address at that website.)
9. Tap **Subscribe**. It is 99 US dollars a year and renews by itself until you stop it. If it ends, nobody can download the app any more. Phones that have it keep it.
10. Wait for the email from Apple. If none has come after 24 hours, write to Apple at **https://developer.apple.com/contact** with your Enrollment ID.
11. Open **https://appstoreconnect.apple.com** > **Business**. If an agreement is waiting, click **Review** > tick > **Agree**.

Do not start part 2 before that email.

## Part 2. Make the app id

1. Open **https://developer.apple.com/account/resources/identifiers/list**.
2. Click the blue **+** next to "Identifiers".
3. Pick **App IDs** > **Continue** > **App** > **Continue**.
4. Description: paste `Vibha Psychology`
5. Bundle ID: pick **Explicit**, paste `com.vibhapsychology.app`
6. In the list below, tick **Associated Domains**.
7. In the same list, tick **Push Notifications**.
8. Click **Continue** > **Register**.

## Part 3. Make the app page

1. Open **https://appstoreconnect.apple.com** > **Apps** > the blue **+** > **New App**.
2. Platforms: tick **iOS** only.
3. Name: `Vibha Psychology`
4. Primary language: **English (India)**. If it is not in the list, pick **English (U.K.)**.
5. Bundle ID: pick the line with **com.vibhapsychology.app**.
6. SKU: paste `vibha-psychology`
7. User access: **Full Access** > **Create**.

If it says the name is taken, stop and tell Claude: "the App Store name is taken".

## Part 4. Make the signing key (once)

This key proves the app comes from you.

1. Open **https://shell.cloud.google.com** and sign in with Google. A black box opens at the bottom.
2. Click inside the black box. Paste this line and press **Enter**:

   ```
   openssl genrsa -traditional -out ios-signing-key.pem 2048 && ls -l ios-signing-key.pem
   ```

3. Click the **three dots** (top right of the black box) > **Download** > type `ios-signing-key.pem` > **Download**.
4. Put the file in a private Google Drive folder that only you can see.

## Part 5. Give GitHub the keys

### 5a. Make the App Store Connect key

1. Open **https://appstoreconnect.apple.com** > **Users and Access** > **Integrations** (top) > **App Store Connect API** (left) > **Team Keys**.
2. If you see **Request Access**, click it and agree.
3. Click **Generate API Key** (or the blue **+**).
4. Name: `GitHub`. Access: **App Manager**. Click **Generate**.
5. Click **Download** on the new line. The file is called `AuthKey_` and 10 letters, then `.p8`. **Apple lets you download it only once.** Put it in the same private folder.
6. Keep this page open. You need two values from it: the **Issuer ID** (long, above the list) and the **Key ID** (10 letters, on the line).

### 5b. Paste four secrets into GitHub

1. Open your repository on **github.com** > **Settings** (top bar) > **Secrets and variables** (left) > **Actions** > the **Secrets** tab.
2. Click **New repository secret**. Type the name, paste the value, click **Add secret**. Do it four times:

| Name (type exactly) | Secret (what to paste) |
|---|---|
| `APPLE_API_ISSUER_ID` | the Issuer ID from the page |
| `APPLE_API_KEY_ID` | the Key ID from the page |
| `APPLE_API_KEY_P8` | open the `AuthKey_....p8` file with Notepad or TextEdit, select all, copy |
| `APPLE_SIGNING_KEY` | open `ios-signing-key.pem` with Notepad or TextEdit, select all, copy |

For the last two, copy everything, also the first line (`-----BEGIN`) and the last line (`-----END`).

## Part 6. Notifications

Skip this part if you like: the app works without it, but iPhones get no notifications.

1. Open **https://developer.apple.com/account/resources/authkeys/list** > the blue **+**.
2. Key Name: `Vibha notifications`
3. Tick **Apple Push Notifications service (APNs)** > click **Configure** next to it.
4. Environment: **Sandbox & Production**. Key Restriction: **Team Scoped (All Topics)** > **Save**.
5. **Continue** > **Register** > **Download**. This also works only once. Put the file in the private folder. Write down the **Key ID** on the page.
6. Your **Team ID** (10 letters) is on **https://developer.apple.com/account** under **Membership details**. Write it down too. It is not secret.
7. Open **https://expo.dev** > your project `vibha-psychology` > **Credentials** (left) > **iOS** > add an app with the identifier `com.vibhapsychology.app`.
8. Open it > **Push Key** > add a new one: upload the `.p8` file from step 5, paste its Key ID and your Team ID > **Save**.
9. On GitHub, same page as part 5b, click the **Variables** tab. `EAS_PROJECT_ID` must be in the list. If it is not: do steps 1 to 4 of part 3b in `apps/mobile/docs/release/OWNER_STEPS.md`.

If Expo's page looks different and you cannot find step 7 or 8, tell Claude: "I cannot find where to add the push key on expo.dev".

## Part 7. Build it

1. GitHub > **Actions** (top bar) > **App iPhone TestFlight** (left list) > **Run workflow** (right) > look: `next` is the new app, `today` is the app students have on Android > green **Run workflow** button.
2. After about 1 minute it has checked your keys. If something is missing, a red cross shows. Click it: the red line says which one and which part of this page to do again.
3. Wait for the green tick (about an hour).
4. The build shows in App Store Connect > **Apps** > **Vibha Psychology** > **TestFlight** after 10 to 60 minutes more.

If the repository is ever made private, GitHub charges Mac time at about 6 US cents a minute, so about 2 to 4 dollars for one build after the free part is used up.

## Part 8. Website links open the app

1. The finished run in part 7 shows a line: "Your Apple Team ID is ...". Copy those 10 letters.
2. Open **vercel.com** > your project > **Settings** > **Environment Variables**.
3. Key: `APPLE_TEAM_ID`. Value: the 10 letters. Tick **Production** only > **Save**.
4. **Deployments** (top) > the top one > **...** > **Redeploy** > **Redeploy**. Wait for the green "Ready".
5. Check: open **https://vibhapsychology.com/.well-known/apple-app-site-association**. You must see your 10 letters. If it says `not_set_up`, do step 4 again.

## Part 9. Fill in the store page

Everything to paste is in **`apps/mobile/docs/release/APP_STORE_LISTING.md`** (open it on GitHub).

1. **A login for Apple.** On vibhapsychology.com, as admin, add a student with an email you can open, for example your Gmail address with `+applereview` before the `@`. Open the welcome email and set a password. Write both down.
2. Vercel > **Settings** > **Environment Variables** > `APP_REVIEW_EMAILS`. If it is there, click **...** > **Edit** and add a comma and the new email at the end. If not, make it with the new email. **Save**, then **Redeploy** like part 8.
3. App Store Connect > your app > **App Information**: paste the name and subtitle, pick the category, do **Age Rating**, then **Save**.
4. Left list > **App Privacy**: paste the privacy address, click **Get Started**, tick what the file says, then **Publish**.
5. Left list > **Pricing and Availability**: price **0 (Free)**. Availability: pick **India** (and any other country your students live in).
6. Same page, **iPhone and iPad Apps on Apple Silicon Macs** and **Apple Vision Pro**: **untick both**. The lecture protection is made for phones, not for computers. Do not skip this.
7. If it asks about the **Digital Services Act**: needed only for countries in the European Union. If you did not pick any, choose that you do not sell there.
8. Left list > the version (**1.0 Prepare for Submission**), change the version number to `1.0.0`: paste the description, keywords and addresses. Upload the pictures (ask Claude first: "make the iPhone store pictures").
9. Same page, **App Review Information**: tick **Sign-in required**, paste the login from step 1, your phone number and the notes from the file.
10. Same page, **Version Release**: pick **Manually release this version** > **Save**.

## Part 10. Try it on an iPhone

1. On the iPhone, install **TestFlight** from the App Store.
2. App Store Connect > **TestFlight** > **Internal Testing** **+** > name `VIBHA team` > **Create** > **Testers** **+** > tick yourself. (To add someone else: **Users and Access** > **+** > their email, access **Customer Support**.)
3. Open the email from TestFlight on the iPhone > **View in TestFlight** > **Install**.
4. Go through this list. Write down every line that is wrong and tell Claude.

| Try | It must |
|---|---|
| Sign in, choose a PIN, close and open the app | ask for the PIN or Face ID |
| Take a screenshot on Today, signed in as a student | give an empty picture |
| Take a screenshot while a lecture plays, also as admin | give an empty picture |
| Start screen recording, then play a lecture | stop and hide the lecture |
| Mirror the iPhone to a TV or Mac, then play a lecture | stop and hide the lecture |
| Swipe up to see all open apps | show the app blurred |
| Turn the phone on its side in a lecture | show full screen |
| Open a lecture file (PDF) | show the pages |
| Record a voice answer | ask for the microphone once, then record |
| Scan an attendance code | ask for the camera once, then scan |
| Badge > **Share image** > **Save Image** | save it to Photos, not close the app |
| Send yourself a message as admin | arrive as a notification, and open the message |
| Tap a link to vibhapsychology.com/dashboard in WhatsApp or Mail | open the app |
| Turn off the internet and open the app | still show the saved pages |

## Part 11. Send it to Apple

1. App Store Connect > your app > the version page > **Build** > **+** > pick the build you tried > **Done** > **Save**.
2. Click **Add for Review** > **Submit for Review**.
3. Apple answers by email, mostly in 1 to 3 days. If they say no, copy their words to Claude with "Apple rejected the app".
4. When it says **Pending Developer Release**: click **Release This Version**.
5. Then open **App Information** and copy the **Apple ID** (a number of about 10 digits). On Vercel add `APPLE_APP_ID` with that number, like part 8, and redeploy. The page vibhapsychology.com/app and the app's update button then point to the App Store.

## Every later update

1. Ask Claude: "raise the app version to 1.0.1" (or the next number).
2. Do part 7, then part 10, then in App Store Connect click **+** next to "iOS App", type the new number, and do part 11.

## If something goes wrong

| What you see | What to do |
|---|---|
| A red line that starts with "Missing GitHub secret" | do the part it names |
| "Apple did not accept the key" | part 1 step 8 (agreement), then part 5 again with a new key |
| "the most certificates were already made" | developer.apple.com > **Certificates** > open an old **Apple Distribution** one > **Revoke**. Then part 7 again |
| "build number was already used" | press **Run workflow** again (not **Re-run**) |
| You lost `ios-signing-key.pem` | part 4 again, replace the secret `APPLE_SIGNING_KEY`, then part 7. Apps already on phones keep working |
| Someone may have seen a key | App Store Connect > **Integrations** > that key > **Revoke**. Then part 5 again |
| Anything else red | copy the red words (never a key) and the page address to Claude |

## Names used (reference)

| Where | Name | Secret? |
|---|---|---|
| GitHub secret | `APPLE_API_ISSUER_ID`, `APPLE_API_KEY_ID`, `APPLE_API_KEY_P8`, `APPLE_SIGNING_KEY` | yes |
| GitHub variable | `EAS_PROJECT_ID` (same as Android) | no |
| GitHub variable | `APP_IOS_BUILD_OFFSET` (only if Claude asks) | no |
| Vercel | `APPLE_TEAM_ID`, `APPLE_APP_ID`, `APP_REVIEW_EMAILS` | no |
