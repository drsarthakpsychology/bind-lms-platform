import type { Me } from "@/api/contract";
import type { Notice, Phase } from "@/auth/session";
import { groupFor, homeHref } from "./targets";

/** Screens a visitor may see without signing in. */
export const PUBLIC = new Set(["(visitor)", "setup", "verify", "forgot-password"]);
/** Screens only admins open. */
export const ADMIN_ONLY = new Set(["(admin)", "student", "compose"]);

/**
 * Where the root guard sends this account from the screen it is on (the
 * first part of the address), or null to stay. Keeps visitors out of the app
 * and every account inside its own tabs.
 */
export function guardTarget(s: { phase: Phase; top: string | undefined; me: Me | null; notice: Notice; viewingAsStudent: boolean }): string | null {
  const { phase, top, me, notice } = s;
  if (top === undefined || phase === "loading") return null;
  if (phase === "visitor") {
    if (PUBLIC.has(top)) return null;
    // Signed out for a reason (forgot PIN, five wrong PINs, account ended): straight to Sign in,
    // where that reason is written. ("Opened on another device" has its own screen.)
    return notice && notice !== "device_replaced" ? "/sign-in" : "/welcome";
  }
  if (top === "(visitor)") return phase === "ready" ? homeHref(me) : null;
  const group = groupFor(me);
  const viewing = s.viewingAsStudent && group === "(admin)";
  const tabGroup = top === "(student)" || top === "(lecture)" || top === "(admin)";
  if (tabGroup && top !== group && !(viewing && top === "(student)")) return homeHref(me);
  if (ADMIN_ONLY.has(top) && group !== "(admin)") return homeHref(me);
  return null;
}

/**
 * A link opened while signed out (a notification, an email, a shared lecture) used to be
 * forgotten: sign-in always landed on Home. It is kept here, in memory, and opened once the
 * account is ready. Only when the phone was already signed out (a fresh start or the welcome
 * screens): a sign-out from inside the app never hands the last person's screen to the next.
 */
const LINK_KEEP_MS = 30 * 60_000;
let pendingLink: { href: string; at: number } | null = null;

/**
 * The whole link of the screen now open: its path and its query (`?tab=2`), without the
 * route's own path parts (`[lessonId]`), which are already in the path.
 */
export function linkOf(path: string, params: Record<string, string | string[] | undefined>, segments: readonly string[]): string {
  const inPath = new Set(segments.map((s) => /^\[(?:\.\.\.)?([^\]]+)\]$/.exec(s)?.[1]).filter((x): x is string => !!x));
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (inPath.has(k) || v === undefined) continue;
    for (const one of Array.isArray(v) ? v : [v]) q.append(k, one);
  }
  const qs = q.toString();
  return qs ? `${path}?${qs}` : path;
}

/** Screens that are not a real place: the "not found" page and unmatched links. */
function isNowhere(segments: readonly string[] | undefined, top: string | undefined): boolean {
  const parts = segments ?? (top ? [top] : []);
  return parts.some((s) => s.startsWith("+") || s.startsWith("[..."));
}

export function rememberLink(s: { prev: Phase | null; phase: Phase; top: string | undefined; path: string; segments?: readonly string[]; now?: number }): void {
  if (s.phase !== "visitor" || (s.prev !== null && s.prev !== "loading" && s.prev !== "visitor")) return;
  if (s.top === undefined || PUBLIC.has(s.top) || isNowhere(s.segments, s.top)) return;
  if (!s.path || s.path === "/" || !s.path.startsWith("/")) return;
  pendingLink = { href: s.path, at: s.now ?? Date.now() };
}

/** The remembered link, once (null when none, or kept too long). */
export function takeLink(now = Date.now()): string | null {
  const l = pendingLink;
  pendingLink = null;
  return l && now - l.at < LINK_KEEP_MS ? l.href : null;
}

/** Signed out from inside the app, or tests: nothing is waiting. */
export function forgetLink(): void {
  pendingLink = null;
}
