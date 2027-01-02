import type { Metadata } from "next";
import { Head, Part, Steps } from "@/components/front/parts";
import { PlainPage, siteView } from "@/components/front/plain-page";
import { sizeText } from "@/lib/app-download/android";
import { storeUrls } from "@/lib/app-api/config";
import { readPublishedApk } from "@/lib/app-download/r2-store";

// The newest version is read from storage at most every 5 minutes.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "Get the VIBHA app on Android",
  description: "Download the VIBHA School of Psychology app for Android phones.",
  robots: { index: false, follow: false },
  alternates: { canonical: "/app" },
};

/**
 * /app: the Android app, until it is on the Play Store. No sign-in needed.
 * The button goes to /app/android, which hands out a short-lived link.
 */
export default async function AppPage() {
  const apk = await readPublishedApk();
  // Set once the iPhone app is live (APPLE_APP_ID on Vercel).
  const iphone = storeUrls().ios;
  return (
    <PlainPage v={await siteView()} path="/app">
      <Head path="/app" word="The app" title="Get the VIBHA app on Android" />
      <Part title="Download">
        {apk ? (
          <>
            <a href="/app/android" className="btn btn-blue f-go">Download for Android</a>
            <p className="soft">Version {apk.versionName} ({apk.versionCode}), {sizeText(apk.size)}</p>
          </>
        ) : (
          <p className="f-big">The Android app will be here soon.</p>
        )}
      </Part>
      <Part title="Install it">
        <Steps items={[
          { title: "Tap Download for Android on your phone." },
          { title: "When your phone asks, allow installs from this browser." },
          { title: "Open the file when it has downloaded." },
          { title: "Tap Install, then Open." },
          { title: "Log in with the email you were invited with." },
        ]} />
        <p className="soft">Your phone may say the app is not from the Play Store. That is expected for now.</p>
      </Part>
      <Part title="Update it">
        <p>Download it again from this page and tap Install. Your progress stays saved.</p>
      </Part>
      <Part title="iPhone">
        {iphone ? (
          <a href={iphone} className="btn btn-line f-go">Get it on the App Store</a>
        ) : (
          <>
            <p>Coming soon on the App Store. Until then, log in here in your browser.</p>
            <a href="/login" className="btn btn-line f-go">Log in</a>
          </>
        )}
      </Part>
    </PlainPage>
  );
}
