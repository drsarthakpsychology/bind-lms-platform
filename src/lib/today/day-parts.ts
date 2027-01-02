import "server-only";
import type { CancelledOpds, FreeSeats, FreeSeatUndo, PapersMissing } from "@/lib/app-api/contract-day";
import type { TodayDecideBody } from "@/lib/app-api/contract-today";
import type { Db } from "@/lib/clinic/data";
import { daySettings } from "@/lib/clinic/day-settings";
import { confirmCancelled, giveFreeSeat, listCancelled, listFreeSeats, undoCancelled, undoFreeSeat } from "@/lib/clinic/free-seats";
import { decidePapersMissing, papersMissing } from "@/lib/clinic/papers-missing";

/** Free seats, cancelled OPDs and missing papers on admin Today: the readers and doors of their own pages, nothing worked out again. */

/** `on`: the papers switch of the batch. From `from` on, an OPD without papers is his only from the card day (`items`, by assignment). */
export async function papersMissingOf(db: Db, cohortId: string, canWrite: boolean, now: number): Promise<{ on: boolean; from: string; items: Map<string, PapersMissing> }> {
  const s = await daySettings(db, cohortId);
  if (!s.papersAuto || !s.papersFrom) return { on: false, from: "", items: new Map() };
  const l = await papersMissing(db, cohortId, canWrite, now);
  return { on: true, from: s.papersFrom, items: new Map(l.items.map((x) => [x.assignmentId, x])) };
}

/** As far ahead as a free seat gets a card. */
const SEAT_DAYS = 14;
export const freeSeats = (db: Db, cohortId: string, canWrite: boolean, now: number): Promise<FreeSeats> => listFreeSeats(db, cohortId, canWrite, SEAT_DAYS, now);
export const cancelledOpds = (db: Db, cohortId: string, canWrite: boolean, now: number): Promise<CancelledOpds> => listCancelled(db, cohortId, canWrite, now);

export type DayUndo = { door: "day" } & ({ part: "seat"; cohortId: string; undo: FreeSeatUndo[] } | { part: "cancelled"; cohortId: string; undoId: string } | { part: "moreDays"; assignmentId: string });
type Did = { message: string; undo: DayUndo };
type Door<K extends TodayDecideBody["door"]> = Extract<TodayDecideBody, { door: K }>;

export async function giveSeat(db: Db, b: Door<"seat">, actor: string, now: number): Promise<Did> {
  const r = await giveFreeSeat(db, { cohortId: b.cohortId, date: b.date, batch: b.batch, userIds: [b.userId, ...(b.others ?? [])], ...(b.instead || b.swaps ? { instead: { ...(b.instead ? { [b.userId]: b.instead } : {}), ...b.swaps } } : {}) }, actor, now);
  return { message: r.message, undo: { door: "day", part: "seat", cohortId: b.cohortId, undo: r.undo } };
}

export async function confirmDays(db: Db, b: Door<"cancelled">, actor: string, now: number): Promise<Did> {
  const r = await confirmCancelled(db, { cohortId: b.cohortId, sessionId: b.sessionId, picks: b.picks }, actor, now);
  return { message: r.message, undo: { door: "day", part: "cancelled", cohortId: b.cohortId, undoId: r.undoId } };
}

export async function moreDays(db: Db, b: Door<"moreDays">, actor: string, now: number): Promise<Did> {
  const r = await decidePapersMissing(db, { assignmentId: b.assignmentId, action: "more_days", days: b.days }, actor, now);
  return { message: r.message, undo: { door: "day", part: "moreDays", assignmentId: b.assignmentId } };
}

export async function undoDayPart(db: Db, u: DayUndo, actor: string, now: number): Promise<string> {
  if (u.part === "cancelled") return (await undoCancelled(db, { cohortId: u.cohortId, undoId: u.undoId }, actor, now)).message;
  if (u.part === "moreDays") return (await decidePapersMissing(db, { assignmentId: u.assignmentId, action: "undo" }, actor, now)).message;
  await undoFreeSeat(db, { cohortId: u.cohortId, undo: u.undo }, actor, now);
  return "Taken back. The seat is free again.";
}
