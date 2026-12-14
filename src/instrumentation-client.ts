/**
 * Browser-side Sentry (Next.js instrumentation-client convention).
 *
 * @sentry/nextjs 10 starts the browser side from this file (Turbopack never
 * loads a sentry.client.config file). There is deliberately no
 * sentry.client.config.ts: with a DSN set, withSentryConfig on a webpack build
 * adds that file to every page's first script, which would pull all of Sentry
 * in up front. Enabled only when NEXT_PUBLIC_SENTRY_DSN is set, and then loaded
 * with a dynamic import (lib/monitoring/sentry-client.ts) after the page
 * starts, so no page downloads it otherwise.
 */
import { navStart } from "@/lib/nav/pending";
import { installKeyboardTapHold } from "@/lib/nav/keyboard-tap-hold";
import { installTapThroughViewTransitions } from "@/lib/nav/view-transition-taps";
import { loadSentry, loadedSentry } from "@/lib/monitoring/sentry-client";

// Error reporting loads on its own, after the page starts, and only with a DSN.
void loadSentry();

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
    loadedSentry()?.captureRouterTransitionStart(url, navigationType);
  } catch {
    /* monitoring must never break the app */
  }
}
