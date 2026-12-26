import "server-only";
import type { CancelledOpds, FreeSeats, PapersMissing } from "@/lib/app-api/contract-day";
import type { Db } from "@/lib/clinic/data";

export async function papersMissingOf(_db: Db, _cohortId: string, _canWrite: boolean, _now: number): Promise<{ ready: boolean; on: boolean; from: string; items: Map<string, PapersMissing> }> {
  return { ready: false, on: false, from: "", items: new Map() };
}
export const freeSeats = async (_db: Db, _c: string, _w: boolean, _n: number): Promise<FreeSeats | null> => null;
export const cancelledOpds = async (_db: Db, _c: string, _w: boolean, _n: number): Promise<CancelledOpds | null> => null;
export type DayUndo = { door: "day"; part: "none" };
type Did = { message: string; undo: DayUndo | null };
const soon = async (): Promise<Did> => { throw new Error("not merged yet"); };
export const giveSeat = async (..._a: unknown[]) => soon();
export const confirmDays = async (..._a: unknown[]) => soon();
export const moreDays = async (..._a: unknown[]) => soon();
export const undoDayPart = async (..._a: unknown[]): Promise<string> => "";
