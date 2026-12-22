/**
 * Who may be offered Scan (owner, 23 Dec 2026): attendance for OPD is marked
 * by the admin only. Scan is hidden only when we KNOW every session today is
 * OPD (or there is none); when unsure it shows, so a class is never blocked:
 * an optional class, a class of a second cohort, or a student on leave who
 * comes anyway. The scan itself is checked on the server. No server-only imports.
 */

export const isOpdKind = (kind: string): boolean => kind === "opd_morning" || kind === "opd_evening";

/** Any session here that is not OPD and not cancelled. */
export const anyScannable = (sessions: readonly { kind: string; status: string }[]): boolean => sessions.some((s) => !isOpdKind(s.kind) && s.status !== "cancelled");

/** What a page does with today's answer: `scan` from the server (all their cohorts); no answer means show. */
export const offerScan = (today: { scan?: boolean } | null | undefined): boolean => today?.scan !== false;
