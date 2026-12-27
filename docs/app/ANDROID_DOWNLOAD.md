# Android app download on the website

Until the app is on the Play Store, students download it from
**vibhapsychology.com/app**. The file is kept in our Cloudflare storage.

## How it works

1. **GitHub builds it.** Actions > **App Android build** > Run workflow, with
   `api_mode` set to **live**, from the branch **main**. Only this (a run by hand, live) publishes
   anything. Builds started by a push use sample data and publish nothing.
2. **GitHub publishes it.** The `publish` job makes a release named
   `android-<run number>` with two files: the APK and `android-latest.json`
   (version, version code, run number, size, sha256 fingerprint, build time).
   Only this job may write to the repository. Before that it checks that the file is signed with the
   same key as the app students have (`LIVE_CERT_SHA256` in the workflow); otherwise it stops.
3. **The website copies it.** Every 10 minutes (workflow **App download sync**),
   and once straight after publishing, the website runs the `apk-sync` task
   (`/api/internal/cron?task=apk-sync`). It looks at GitHub's public list of
   releases, takes the newest `android-*` one, and if our storage does not
   have it yet it downloads the APK, checks its size and sha256 against
   `android-latest.json`, and saves it to the existing R2 bucket as
   `app/android/vibha-<version code>.apk`, then writes
   `app/android/latest.json`. Nothing else in the bucket is read or changed:
   lecture videos are never touched. Repeated or overlapping runs are safe.
4. **Students download it.** `/app` shows the button, version and size.
   The button goes to `/app/android`, which sends the phone a 5 minute link
   that saves as `vibha-psychology.apk`. No sign-in needed. One address can
   download 60 times in 10 minutes. With nothing published, `/app` says
   "The Android app will be here soon".

Links to `/app`: the sign-in page ("On Android? Get the app") and Settings
("Get the Android app"). Lesson and task screens are unchanged.

Code: `src/lib/app-download/` (copy logic and storage), `src/app/app/`
(page and download link), `.github/workflows/app-android.yml` (publish job),
`.github/workflows/app-apk-sync.yml` (the 10 minute check).

## Publish a new version

1. GitHub > Actions > **App Android build** > **Run workflow**. Leave the branch on **main**: from another branch
   the app is built, but the last step goes red and /app stays as it is.
2. Set `api_mode` to **live**. Press **Run workflow**.
3. Wait for it to finish (about 20 to 30 minutes). Within about 10 minutes
   after that, `/app` shows the new version.

Students update by downloading again from `/app` and tapping Install.

To raise the version name (1.0.0 to 1.0.1), change `VERSION` in
`apps/mobile/app.config.ts` first. The version code goes up by itself (it is
the run number).

## Remove a version

- **Go back to the one before:** on GitHub open Releases, delete the bad
  `android-<number>` release (and its tag). Within 10 minutes the website
  serves the newest release that is left.
- **Take the download off completely:** delete every `android-*` release on
  GitHub, then in Cloudflare > R2 > the video bucket, delete
  `app/android/latest.json`. `/app` then says the app will be here soon.
- Old APK files stay in `app/android/` until deleted by hand in Cloudflare.
  Deleting them is safe once they are not the current one.

## When the Play Store listing is live

- Change `/app` (`src/app/app/page.tsx`) to a Play Store button, and make
  `/app/android` (`src/app/app/android/route.ts`) redirect to the Play Store
  listing, so old links keep working.
- Stop publishing: run **App Android build** without `api_mode = live`, and
  turn off the **App download sync** workflow (Actions > the workflow > the
  three dots > Disable workflow).
- Important for students who installed from the website: Android only lets
  the Play Store version replace it if it is signed with the **same key**
  and has a **higher version code**. The website build is signed with the
  upload key when the `ANDROID_KEYSTORE_*` secrets are set, otherwise with
  the test key. If it was the test key, or Play signs with its own app
  signing key, those students must uninstall the website app once and
  install from the Play Store (their progress is on their account, so
  nothing is lost). The version code on Play is always higher by itself:
  Play builds start at 10001, website builds stay below 10000.

## If it does not update

- Actions > **App download sync**: a red run shows the reason (for example a
  sha256 mismatch: the file is then not published).
- A note "GitHub said 403 (busy)" is GitHub's limit for calls without a key;
  the next run tries again.
- The website needs these, already set in Vercel for video: `CLOUDFLARE_ACCOUNT_ID`,
  `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`. GitHub needs
  `APP_URL` and `CRON_SECRET` (already used by the other scheduled jobs).

## "New version ready" in the app

From the first build after 304, the app tells the server its build number. When a newer one is on
/app, Today and Me show one quiet line, "New version ready", which opens /app. Build 304 and older
show nothing new, but their "Update the app" button now opens /app too.

Four values on Vercel (Settings, Environment Variables), all optional. After changing one, press Redeploy:

- `APP_MIN_BUILD` = the number of a website build, for example `394`. Every older build from the website then
  shows only "Update the app". For a build that loses work or leaks something. First publish the good build and
  see it on /app, then set this to that number, never higher. Empty: nobody is stopped. It never touches the app
  from Google Play, and a number of 10000 or more is ignored here.
- `APP_MIN_BUILD_PLAY` = the same for the app from Google Play, for example `10005`. Set it only when that build
  can be downloaded on Google Play. It never touches the app from the website.
- `APP_PLAY_LIVE` = `1` on the day the Play Store page is public. The button then opens Google Play
  and the quiet line stops, because Play updates the app by itself.
- `APPLE_APP_ID` = the iPhone app's number in App Store Connect ("Apple ID"), once there is one. See IPHONE_STEPS.md.
