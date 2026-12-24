import type { Metadata } from "next";
import { Download, Smartphone } from "lucide-react";
import { HomeSteps } from "@/components/permissions/add-to-home";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { buttonVariants } from "@/components/ui/button";
import { sizeText } from "@/lib/app-download/android";
import { storeUrls } from "@/lib/app-api/config";
import { readPublishedApk } from "@/lib/app-download/r2-store";
import { cn } from "@/lib/utils";

// The newest version is read from storage at most every 5 minutes.
export const revalidate = 300;

export const metadata: Metadata = {
  title: "VIBHA on your phone",
  description: "Get the VIBHA School of Psychology app on Android, or put VIBHA on your iPhone Home Screen.",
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
    <div className="flex min-h-dvh flex-col bg-background">
      <SiteHeader />
      <main className="rail w-full flex-1 py-10 sm:py-16">
        <header className="max-w-2xl">
          <p className="flex items-center gap-2 text-eyebrow text-link">
            <span aria-hidden className="size-2 rounded-full border border-foreground bg-primary" />
            The app
          </p>
          <h1 className="mt-3 text-display text-foreground">VIBHA on your phone</h1>
        </header>

        <section aria-label="Download" className="mt-8 max-w-2xl rounded-xl border-2 border-foreground bg-card p-5 hard-shadow-sm sm:p-6">
          {apk ? (
            <>
              <a href="/app/android" className={cn(buttonVariants({ size: "lg" }), "w-full sm:w-auto")}>
                <Download aria-hidden />
                Download for Android
              </a>
              <p className="mt-3 text-small text-muted-foreground">
                Version {apk.versionName} ({apk.versionCode}), {sizeText(apk.size)}
              </p>
            </>
          ) : (
            <p className="text-body font-semibold text-foreground">The Android app will be here soon.</p>
          )}
        </section>

        <div className="mt-12 max-w-2xl space-y-8">
          <section aria-labelledby="install">
            <h2 id="install" className="text-h3 text-foreground">
              Install it
            </h2>
            <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-body text-foreground">
              <li>
                Tap <strong>Download for Android</strong> on your phone.
              </li>
              <li>When your phone asks, allow installs from this browser.</li>
              <li>Open the file when it has downloaded.</li>
              <li>
                Tap <strong>Install</strong>, then <strong>Open</strong>.
              </li>
              <li>Sign in with the email you were invited with.</li>
            </ol>
            <p className="mt-3 text-small text-muted-foreground">
              Your phone may say the app is not from the Play Store. That is expected for now.
            </p>
          </section>

          <section aria-labelledby="update">
            <h2 id="update" className="text-h3 text-foreground">
              Update it
            </h2>
            <p className="mt-2 text-body text-muted-foreground">
              Download it again from this page and tap <strong>Install</strong>. Your progress stays saved.
            </p>
          </section>

          <section aria-labelledby="iphone" className="flex items-start gap-3">
            <Smartphone aria-hidden className="mt-1 size-5 shrink-0 text-foreground" />
            <div>
              <h2 id="iphone" className="text-h3 text-foreground">
                iPhone
              </h2>
              {iphone ? (
                <a href={iphone} className={cn(buttonVariants({ variant: "outline" }), "mt-3")}>
                  Get it on the App Store
                </a>
              ) : (
                <>
                  <p className="mt-2 mb-3 text-body text-muted-foreground">Everything works in Safari now. Put VIBHA on your Home Screen and it opens like an app:</p>
                  <HomeSteps phone="iphone" />
                </>
              )}
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
