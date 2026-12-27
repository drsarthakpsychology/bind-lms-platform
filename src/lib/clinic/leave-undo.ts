import { trackingOf } from "./tracking";
import type { AttendanceRow, SessionRow } from "./types";

/**
 * Leave pressed by mistake: for 5 minutes the student can take it back
 * (undoLeave, ./session-leave.ts). Until then the admin is not told. After
 * that the time of the press is their leaving time, never a later one.
 * Counted by the server from the press, so a late tap has less time or none.
 */
export const LEAVE_UNDO_MS = 5 * 60_000;

type Left = Pick<AttendanceRow, "in_at" | "out_at" | "out_method">;

/** Until when a Leave press can be taken back, or null. A scan and a time set by the admin never can. */
export function leaveUndoUntil(att: Left | null | undefined, now: number): string | null {
  if (!att?.in_at || !att.out_at || att.out_method !== "tap") return null;
  const until = Date.parse(att.out_at) + LEAVE_UNDO_MS;
  return now < until ? new Date(until).toISOString() : null;
}

/** The mark as the admin sees it: a Leave that can still be taken back is not there yet. After End everybody has left. */
export function forAdmin<T extends Left>(att: T, now: number, endedAt: string | null): T {
  if (!leaveUndoUntil(att, now)) return att;
  return endedAt ? { ...att, out_at: endedAt, out_method: "manual" } : { ...att, out_at: null, out_method: null };
}

/** Everything of a batch as the admin sees it, for lists and files that count from the marks themselves. */
export function adminSees<B extends { att: AttendanceRow[]; sessionById: ReadonlyMap<string, SessionRow> }>(b: B, now: number): B {
  return { ...b, att: b.att.map((a) => (leaveUndoUntil(a, now) ? forAdmin(a, now, trackingOf(b.sessionById.get(a.session_id)!).endedAt ?? null) : a)) };
}
