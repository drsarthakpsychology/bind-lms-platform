import "server-only";
/** The start page of Long answers and Short answers, and "open one question": one function for the website and the app. */
import { pickRound } from "@/lib/history/order";
import { loadHistory, requestRng } from "@/lib/history/server";
import { minutesFor, pickerSubjects, writtenCards, writtenItem, writtenPool, type PickFilter, type PickerSubject, type WrittenCard } from "./written-items";
import { listWritten } from "./written-server";
import { historyItem, type Mark, type WrittenKind } from "./written";

export type MineRow = WrittenCard & { tries: number; at: number; first: Mark | null; last: Mark | null; writing: boolean };
export type WrittenHome = { kind: WrittenKind; subjects: PickerSubject[]; /** Weak ones whose time has come. */ due: WrittenCard[]; mine: MineRow[]; /** Three to start with, for a student who has not written one yet. */ starters: WrittenCard[] };

export async function writtenHome(userId: string, kind: WrittenKind, now = Date.now()): Promise<WrittenHome> {
  const [all, book] = await Promise.all([listWritten(userId), loadHistory(userId, "long")]);
  const mine = all.flatMap((s): MineRow[] => {
    const c = s.kind === kind ? writtenCards([s])[0] : undefined;
    return c ? [{ ...c, tries: s.tries, at: s.at, first: s.first, last: s.last, writing: s.writing }] : [];
  });
  const due = [...book.map.values()]
    .filter((r) => r.item.startsWith("short:") === (kind === "short") && r.due !== null && r.due <= now && r.ok === false)
    .sort((a, b) => (a.due ?? 0) - (b.due ?? 0))
    .slice(0, 5)
    .map((r) => ({ kind, item: r.item.replace(/^short:/, "") }));
  const pool = mine.length ? [] : writtenPool(kind);
  const starters = pickRound(pool, (x) => historyItem(kind, x.id), book.map, now, requestRng(userId), 3).map((x) => ({ kind, item: x.id }));
  return { kind, subjects: pickerSubjects(kind), due: writtenCards(due), mine: mine.slice(0, 100), starters: writtenCards(starters) };
}

/** One question to open now: never tried first, then weak ones, then the oldest. Null when nothing fits the choice. */
export async function openOne(userId: string, kind: WrittenKind, f: PickFilter & { not?: string }): Promise<string | null> {
  const pool = writtenPool(kind, f).filter((x) => x.id !== f.not);
  if (!pool.length) return f.not && writtenItem(kind, f.not) ? f.not : null;
  const book = await loadHistory(userId, "long");
  return pickRound(pool, (x) => historyItem(kind, x.id), book.map, Date.now(), requestRng(userId), 1)[0]?.id ?? null;
}

export { minutesFor };
