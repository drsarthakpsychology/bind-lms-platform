import { LEGAL, policyVersion } from "@/lib/legal-constants";
import { appUrl } from "@/lib/app-url";
import { CONTENT_SCHEMA_VERSION, type AppConfig } from "./contract";

/**
 * Every app rule that can change without a release, in one place.
 * Environment values (optional) let the owner change the two versions, the oldest
 * Android builds (APP_MIN_BUILD, APP_MIN_BUILD_PLAY) and the
 * notice from Vercel without a deploy of new code.
 */
export const APP_RULES = {
  /** Oldest app version the server still talks to (APP_MIN_VERSION overrides). */
  minSupportedVersion: "1.0.0",
  /** Newest released version (APP_LATEST_VERSION overrides). */
  latestVersion: "1.0.0",
  androidPackage: "com.vibhapsychology.app",
  pinLength: 4,
  pinMaxTries: 5,
  lockAfterBackgroundSeconds: 5 * 60,
  blockScreenCapture: true,
  refuseVideoOnRootedDevice: true,
  /** One active phone per student; a new phone signs the old one out. */
  onePhoneAtATime: true,
  /** Phone changes allowed in any DEVICE_WINDOW_DAYS. */
  deviceChangesPerMonth: 2,
  deviceWindowDays: 30,
  /** Roles the phone rules do not apply to. */
  deviceExemptRoles: ["admin", "view_admin"] as readonly string[],
  /** Seconds between lecture progress saves. */
  progressEverySeconds: 10,
  /** App video token: lecture length x factor + margin, clamped. */
  streamTtl: { factor: 1.5, marginSeconds: 600, minSeconds: 30 * 60, maxSeconds: 6 * 60 * 60 },
  /** How often the stream proxy re-checks the account and phone for a playing app. */
  streamRecheckSeconds: 60,
  /** The Welcome screen's cohort line (APP_COHORT_LINE overrides; "none" hides it). */
  cohortLine: "Cohort Two · by invitation · starts December 2026",
} as const;

/** "1.2.3" compared number by number; anything unreadable counts as 0. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}

const VERSION_RE = /^\d+(\.\d+){0,3}$/;

export function minSupportedVersion(env: Record<string, string | undefined> = process.env): string {
  const v = (env.APP_MIN_VERSION ?? "").trim();
  return VERSION_RE.test(v) ? v : APP_RULES.minSupportedVersion;
}

export function latestVersion(env: Record<string, string | undefined> = process.env): string {
  const v = (env.APP_LATEST_VERSION ?? "").trim();
  const latest = VERSION_RE.test(v) ? v : APP_RULES.latestVersion;
  const min = minSupportedVersion(env);
  return compareVersions(latest, min) < 0 ? min : latest;
}

/** True when this app version may not talk to the server any more. A missing header passes (older builds, tools). */
export function tooOld(appVersion: string | null | undefined, env: Record<string, string | undefined> = process.env): boolean {
  const v = (appVersion ?? "").trim();
  if (!v || !VERSION_RE.test(v)) return false;
  return compareVersions(v, minSupportedVersion(env)) < 0;
}

/** Google Play builds are numbered from here, website builds always below (.github/workflows/app-android-release.yml). */
export const PLAY_BUILDS_FROM = 10_000;
type Asking = { build: string | null; platform: string | null };
/** The number of an Android build that says it, else null. iPhone counts its builds separately. */
function androidBuild(req: Asking): number | null {
  const mine = (req.build ?? "").trim();
  return /^\d{1,9}$/.test(mine) && (req.platform ?? "").trim().toLowerCase() === "android" ? Number(mine) : null;
}

/**
 * True when this Android build may not talk to the server any more. Two settings on Vercel, both optional, one for each
 * way the app is given out: APP_MIN_BUILD for builds from the website (below 10000) and APP_MIN_BUILD_PLAY for builds
 * from Google Play (10000 and above). Neither touches the other kind; a number of the wrong kind is ignored. Without a
 * setting nobody is refused, and neither is a build that sends no number (304 and older).
 * Never set one above the newest build that can be had there: then there would be nothing to update to.
 */
export function buildTooOld(req: Asking, env: Record<string, string | undefined> = process.env): boolean {
  const mine = androidBuild(req);
  if (mine === null) return false;
  const play = mine >= PLAY_BUILDS_FROM;
  const set = ((play ? env.APP_MIN_BUILD_PLAY : env.APP_MIN_BUILD) ?? "").trim();
  if (!/^\d{1,9}$/.test(set) || Number(set) >= PLAY_BUILDS_FROM !== play) return false;
  return mine < Number(set);
}

/** Set APP_PLAY_LIVE=1 on Vercel the day the Play Store page is public. Until then students get the app from our own /app page. */
const playLive = (env: Record<string, string | undefined>) => (env.APP_PLAY_LIVE ?? "").trim() === "1";

/** Where an app gets its newer version. iPhone: the App Store page, null until
 * APPLE_APP_ID is set on Vercel: the number App Store Connect shows as "Apple ID" for the app.
 * A build from Google Play (`asking`) is always sent back there: a website build does not install over it. */
export function storeUrls(env: Record<string, string | undefined> = process.env, asking?: Asking): { android: string; ios: string | null } {
  const ios = (env.APPLE_APP_ID ?? "").trim().replace(/^id/i, "");
  return {
    android: playLive(env) || (asking && (androidBuild(asking) ?? 0) >= PLAY_BUILDS_FROM) ? `https://play.google.com/store/apps/details?id=${APP_RULES.androidPackage}` : `${appUrl()}/app`,
    ios: /^\d{6,12}$/.test(ios) ? `https://apps.apple.com/app/id${ios}` : null,
  };
}

/**
 * "New version ready", for the build that asks: only when a newer APK can be downloaded right now
 * (`published` is the build number on /app). A build from before 24 Dec 2026 sends no number and
 * gets null, and so does iPhone. A build from Google Play never gets a website build: Play updates it by itself.
 * Once the Play page is live, nobody is offered one.
 */
export function updateFor(req: Asking, published: number | null, env: Record<string, string | undefined> = process.env): { build: number; url: string } | null {
  const mine = androidBuild(req);
  if (mine === null || mine >= PLAY_BUILDS_FROM || playLive(env)) return null;
  return published !== null && published > mine ? { build: published, url: storeUrls(env).android } : null;
}

export function supportContacts() {
  return { whatsapp: `https://wa.me/${LEGAL.phone.replace(/[^\d]/g, "")}`, email: LEGAL.contactEmail };
}

/** The Welcome screen's cohort line, or null when switched off. */
export function cohortLine(env: Record<string, string | undefined> = process.env): string | null {
  const v = (env.APP_COHORT_LINE ?? "").trim();
  if (v.toLowerCase() === "none") return null;
  return (v || APP_RULES.cohortLine).slice(0, 120);
}

export function buildConfig(now = new Date(), env: Record<string, string | undefined> = process.env): AppConfig {
  const site = appUrl();
  const notice = (env.APP_NOTICE ?? "").trim().slice(0, 200);
  return {
    apiVersion: "v1",
    minSupportedVersion: minSupportedVersion(env),
    latestVersion: latestVersion(env),
    storeUrl: storeUrls(env),
    notice: notice || null,
    security: {
      pinLength: APP_RULES.pinLength,
      pinMaxTries: APP_RULES.pinMaxTries,
      lockAfterBackgroundSeconds: APP_RULES.lockAfterBackgroundSeconds,
      blockScreenCapture: APP_RULES.blockScreenCapture,
      refuseVideoOnRootedDevice: APP_RULES.refuseVideoOnRootedDevice,
    },
    device: { onePhoneAtATime: APP_RULES.onePhoneAtATime, changesPerMonth: APP_RULES.deviceChangesPerMonth },
    support: supportContacts(),
    legal: { termsUrl: `${site}/policies/terms`, privacyUrl: `${site}/policies/privacy`, policyVersion: policyVersion() },
    contentSchemaVersion: CONTENT_SCHEMA_VERSION,
    writesOnce: ["lab", "competency", "read-all", "online"],
    now: now.toISOString(),
    cohortLine: cohortLine(env),
  };
}
