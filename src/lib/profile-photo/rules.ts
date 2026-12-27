/**
 * The profile photo rules (no database, no network), used by the website's
 * layout and the app's API guard so both ask the same people.
 */

export const PHOTO_BUCKET = "profile-photos";
/** The app says it has the photo screen with this header; an old app never sends it and is never stopped. */
export const APP_CAN_HEADER = "x-app-can";
export const PHOTO_CAN = "photo";
/** Largest picture the server takes (the website and the app send far less). */
export const PHOTO_MAX_BYTES = 3 * 1024 * 1024;

export type PhotoRow = { path: string | null; version: string | null; ask_again_at: string | null; later_on: string | null; later_count?: number | null };
/** `known: false`: the table is missing or could not be read. Then nobody is asked: a broken check never locks a student out. */
export type PhotoRead = { known: boolean; row: PhotoRow | null };
export type PhotoAsk = { why: "first" | "clearer" } | null;

/** Today's date in India. */
export function indiaDay(now: number): string {
  return new Date(now + 5.5 * 3600_000).toISOString().slice(0, 10);
}

/** Students with the full course. Not admins, not former students, not people who only watch a lecture. */
export function photoApplies(p: { role: string; scope?: string | null }): boolean {
  return p.role === "student" && p.scope !== "lectures_only";
}

/** Must this person add a photo now? */
export function photoAsk(p: { role: string; scope?: string | null }, read: PhotoRead, now: number): PhotoAsk {
  if (!read.known || !photoApplies(p)) return null;
  if (read.row?.later_on === indiaDay(now)) return null;
  if (!read.row?.path) return { why: "first" };
  return read.row.ask_again_at ? { why: "clearer" } : null;
}

const under = (path: string, base: string) => path === base || path.startsWith(`${base}/`);

/** Website pages that open without a photo: marking attendance on the day. Sign out and help are on the photo step itself. */
export const FREE_PAGES = ["/attendance/scan"] as const;
export function freePage(pathname: string): boolean {
  return FREE_PAGES.some((p) => under(pathname, p));
}

/** A timed exam's page ("/prep/mock/<paper>", not its list or results): free while an attempt of theirs is open. */
export function examPage(pathname: string): boolean {
  return /^\/prep\/mock\/(?!result(?:\/|$))[^/]+$/.test(pathname);
}

/** Set by the photo step while it is on screen: a refresh behind it is not a page in use. */
export const STEP_COOKIE = "photo_step";
/** Pages where work is written, recorded or uploaded. */
const WORK_PAGES = ["/courses", "/assignments", "/clinic", "/opd", "/attendance", "/leave", "/prep", "/practice", "/practise", "/study", "/tools/psychopharm"];

/**
 * A page with work on it is already open and only refreshes itself (after a
 * save, an upload or a hand-in): never cut in. A new visit, a reload or
 * arriving from another page is not that.
 */
export function pageAlreadyOpen(h: { dest: string | null; referer: string | null; pathname: string; stepShown?: boolean }): boolean {
  if (h.stepShown || h.dest !== "empty" || !h.referer || !WORK_PAGES.some((p) => under(h.pathname, p))) return false;
  try {
    return new URL(h.referer).pathname === h.pathname;
  } catch {
    return false;
  }
}

/** App API paths (after /api/app/v1) whose reads work without a photo. */
const FREE_APP_READS = ["/auth", "/me", "/config", "/people", "/settings", "/devices", "/notifications/preferences", "/clinic/today", "/clinic/scan", "/clinic/attendance", "/prep/mock", "/submissions", "/assignments", "/test-mode"];

/**
 * May this app request go through while the photo is missing? Sending work is
 * never refused (answers, uploads and scans may have been made before), only
 * opening the rest of the app is.
 */
export function freeAppRequest(method: string, path: string): boolean {
  if (method !== "GET") return true;
  return FREE_APP_READS.some((p) => under(path, p));
}

/** Does this app have that screen? */
export function appCan(header: string | null | undefined, what: string): boolean {
  return (header ?? "").split(",").some((x) => x.trim().toLowerCase() === what);
}
export const appCanPhoto = (header: string | null | undefined): boolean => appCan(header, PHOTO_CAN);

/** Who may see a student's photo: the person, the school's admins, and classmates in the same OPD team or pair (they already see the name). */
export function maySeePhoto(viewer: { id: string; role: string }, personId: string, mates: ReadonlySet<string>): boolean {
  return viewer.id === personId || viewer.role === "admin" || viewer.role === "view_admin" || mates.has(personId);
}
