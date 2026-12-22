import type { ClinicMySession } from "@/lib/app-api/contract";
import { sessionTimes } from "./tracking";

/**
 * Who may be offered Scan (owner, 23 Dec 2026): attendance for OPD is marked
 * by the admin only, so a student sees Scan only on a day with a class (or any
 * other session that is not OPD) they can still scan. No server-only imports.
 */

export const isOpdKind = (kind: string): boolean => kind === "opd_morning" || kind === "opd_evening";

type Mine = Pick<ClinicMySession, "kind" | "status" | "date" | "start" | "end"> & { my: Pick<ClinicMySession["my"], "status" | "inAt" | "outAt"> };

/**
 * One session a student can scan today: not OPD, not cancelled, not over (an
 * hour after the end), not on leave, and not already scanned out. A class whose
 * check-in the admin has not started yet counts: the scan screen says so.
 */
export function canScanSession(s: Mine, now: number): boolean {
  if (isOpdKind(s.kind) || s.status === "cancelled" || s.my.outAt || s.my.status === "on_leave") return false;
  return now <= sessionTimes(s).closesAt;
}

export const anyScannable = (sessions: readonly Mine[], now: number): boolean => sessions.some((s) => canScanSession(s, now));
