/**
 * Browser-side Sentry (Next.js instrumentation-client convention).
 *
 * Under Turbopack (the Next 16 default) `sentry.client.config.ts` is no longer
 * loaded; @sentry/nextjs 10 expects the client init here instead (its webpack
 * config warns: "When using Turbopack `sentry.client.config.ts` will no longer
 * work"). Enabled only when NEXT_PUBLIC_SENTRY_DSN is set, and then loaded with
 * a dynamic import (lib/monitoring/sentry-client.ts) so no page downloads it
 * otherwise. If a webpack build also injects sentry.client.config.ts, the
 * getClient() guard avoids a second init.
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
