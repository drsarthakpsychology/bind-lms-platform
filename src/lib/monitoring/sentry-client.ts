/**
 * Browser error reporting, loaded only when it is switched on.
 *
 * Sentry's browser code is large. It used to be imported on every page even
 * when no NEXT_PUBLIC_SENTRY_DSN is set (then it does nothing). Now nothing is
 * downloaded without a DSN, and with one it loads right after the page starts,
 * off the path to the first screen. The error screens and the page-change hook
 * go through here, so they never import it themselves.
 */
import { scrubReport } from "./scrub";

type SentryModule = typeof import("@sentry/nextjs");

const NOISE = /requestFullscreen|webkitRequestFullscreen|orientation.*lock|AbortError|The operation was aborted/i;

let loading: Promise<SentryModule | null> | null = null;
let ready: SentryModule | null = null;

/** The DSN, read where the bundler inlines it. Empty means reporting is off. */
export function sentryDsn(): string | undefined {
  return process.env.NEXT_PUBLIC_SENTRY_DSN || undefined;
}

/** Load and start Sentry once (no-op without a DSN). Safe to call many times; never throws. */
export function loadSentry(dsn: string | undefined = sentryDsn()): Promise<SentryModule | null> {
  if (!dsn) return Promise.resolve(null);
  if (!loading) {
    loading = import("@sentry/nextjs")
      .then((Sentry) => {
        try {
          if (!Sentry.getClient()) {
            Sentry.init({
              dsn,
              tracesSampleRate: 0.1,
              release: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA,
              // Ignore the noisy, expected errors (fullscreen, orientation and aborted media requests the app already handles).
              beforeSendTransaction: (event) => scrubReport(event),
              beforeSend(event) {
                const msg = event?.exception?.values?.[0]?.value ?? "";
                return NOISE.test(msg) ? null : scrubReport(event);
              },
            });
          }
          ready = Sentry;
          return Sentry;
        } catch {
          return null;
        }
      })
      .catch(() => null);
  }
  return loading;
}

/** Sentry if it has already loaded, for work that must stay synchronous (the page-change hook). */
export function loadedSentry(): SentryModule | null {
  return ready;
}

/** Report an error from an error screen. Waits for Sentry if it is still loading; no-op without a DSN. */
export function reportError(error: unknown): void {
  void loadSentry().then((Sentry) => {
    try {
      Sentry?.captureException(error);
    } catch {
      /* monitoring must never break the app */
    }
  });
}
