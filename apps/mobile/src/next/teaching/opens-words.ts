import { momentWords } from "@/lib/times";
import { dayWords } from "@/next/kit";

/** A moment as India's clock writes it: "2027-01-02T18:00:00.000Z" for 6 in the evening there. */
export const indiaOf = (iso: string): string => new Date(Date.parse(iso) + 330 * 60_000).toISOString();
/** Its time has come and only the video is awaited. */
export const opensWhenReady = (l: { opensAt?: string; status: string }, now = Date.now()): boolean => !!l.opensAt && l.status !== "unlocked" && Date.parse(l.opensAt) <= now;
/** "Sat 2 Jan, 6 pm". */
export const opensWords = (iso: string): string => `${dayWords(indiaOf(iso).slice(0, 10), true)}, ${momentWords(iso)}`;
