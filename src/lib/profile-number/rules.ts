import { normalizeMobile } from "@/lib/phone";

/**
 * The student's own number: every student has one, and the OPD team sees it
 * (Kavya, 27 Dec 2026). No database, no network: the website's layout, the
 * app's guard and the team pages all decide with these.
 *
 * A number that was given while showing it was still a choice reaches nobody
 * until its owner has seen the page that says so, once (told_at).
 */
export const NUMBER_CAN = "number";
/** The one sentence. The app has the same words (apps/mobile/src/number/words.ts). */
export const NUMBER_LINE = "Your OPD team and your team lead can see your number, so that you can reach each other.";

/** missing: there is no usable number. told: there is one, but its owner has not seen the page yet. */
export type NumberWhy = "missing" | "told";
/** `known: false`: the database step has not run or could not be read. Then no number is shown and only a missing one is asked for. */
export type NumberRead = { known: boolean; told: boolean; hidden: boolean; /** They use an app that does not have the page yet. */ older?: boolean };

export const validNumber = (n: string | null | undefined): string | null => (n ? normalizeMobile(String(n)) : null);

export function numberWhy(p: { role: string; scope?: string | null; mobile_number?: string | null }, read: NumberRead): NumberWhy | null {
  if (p.role !== "student") return null;
  if (!validNumber(p.mobile_number)) return "missing";
  // Someone who only watches lectures has no team.
  if (p.scope === "lectures_only" || !read.known || read.hidden) return null;
  return read.told ? null : "told";
}

/** What the team reads beside a name. shown: the number. waiting: not seen the page yet, or no number. older: the same, and their app is too old to show it. hidden: hidden from the team. */
export type TeamNumber = { state: "shown"; phone: string } | { state: "waiting" | "older" | "hidden" };
export function teamNumber(number: string | null | undefined, read: Omit<NumberRead, "known">): TeamNumber {
  if (read.hidden) return { state: "hidden" };
  const phone = validNumber(number);
  return read.told && phone ? { state: "shown", phone } : { state: read.older ? "older" : "waiting" };
}

/** A page that is open already and only refreshes itself is never cut off: a half-written text would go. The next opening asks. */
export function openAlready(h: { dest: string | null; referer: string | null; pathname: string; stepShown?: boolean }): boolean {
  if (h.stepShown || h.dest !== "empty" || !h.referer) return false;
  try {
    return new URL(h.referer).pathname === h.pathname;
  } catch {
    return false;
  }
}

/** Reads of work that may be on screen when the page is asked for (after /api/app/v1), beside those that are free for the photo. */
const WORK_READS = ["/courses", "/lectures", "/materials", "/study", "/prep", "/lab", "/testing", "/casebook", "/journal", "/doubts", "/play", "/practise", "/live"];
export const freeWorkRead = (path: string): boolean => WORK_READS.some((p) => path === p || path.startsWith(`${p}/`));
