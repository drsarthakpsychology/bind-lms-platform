/**
 * Browser-side Sentry (Next.js instrumentation-client convention).
 *
 * Under Turbopack (the Next 16 default) `sentry.client.config.ts` is no longer
 * loaded; @sentry/nextjs 10 expects the client init here instead (its webpack
 * config warns: "When using Turbopack `sentry.client.config.ts` will no longer
 * work"). Enabled only when NEXT_PUBLIC_SENTRY_DSN is set. If a webpack build
 * also injects sentry.client.config.ts, the getClient() guard avoids a second
 * init.
 */
import * as Sentry from "@sentry/nextjs";
import { navStart } from "@/lib/nav/pending";
import { installKeyboardTapHold } from "@/lib/nav/keyboard-tap-hold";
import { installTapThroughViewTransitions } from "@/lib/nav/view-transition-taps";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn && !Sentry.getClient()) {
  try {
    Sentry.init({
      dsn,
      tracesSampleRate: 0.1,
      release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
      // Ignore the noisy, expected errors (same set as sentry.client.config.ts).
      beforeSend(event) {
        const msg = event?.exception?.values?.[0]?.value ?? "";
        if (/requestFullscreen|webkitRequestFullscreen|orientation.*lock|AbortError|The operation was aborted/i.test(msg)) {
          return null;
        }
        return event;
      },
    });
  } catch {
    /* monitoring must never break the app */
  }
}

// A tap while a page animation runs must reach the button under the finger.
try {
  installTapThroughViewTransitions();
} catch {
  /* feedback only: never break the app */
}

// A tap on a button while typing must not lose its click to the bars coming back.
try {
  installKeyboardTapHold();
} catch {
  /* feedback only: never break the app */
}

/**
 * Every App Router page change: show the loading bar and mark the pressed
 * link at once (lib/nav/pending.ts), then the Sentry navigation span (no-op
 * when Sentry is not initialised). Each part is guarded so one can never
 * break the other or the page change.
 */
export function onRouterTransitionStart(url: string, navigationType: "push" | "replace" | "traverse") {
  try {
    navStart(url);
  } catch {
    /* feedback only */
  }
  try {
    Sentry.captureRouterTransitionStart(url, navigationType);
  } catch {
    /* monitoring must never break the app */
  }
}
