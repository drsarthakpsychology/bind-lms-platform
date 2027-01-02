import { addDays, localDate } from "@/lib/clinic/time";
import { momentWords } from "@/lib/times";

const day = (iso: string) => localDate(Date.parse(iso));
const dayWords = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

/** "Today 10:12 am", "Fri, 1 Jan, 4:10 pm". India time. */
export function whenWords(iso: string, now = Date.now()): string {
  const d = day(iso);
  const today = localDate(now);
  return d === today ? `Today ${momentWords(iso)}` : d === addDays(today, -1) ? `Yesterday ${momentWords(iso)}` : `${dayWords(d)}, ${momentWords(iso)}`;
}

/** The title above lines that follow each other. */
export function dayTitle(iso: string | null, now = Date.now()): string {
  const today = localDate(now);
  const d = iso ? day(iso) : "";
  return !d ? "Earlier" : d >= today ? "Today" : d === addDays(today, -1) ? "Yesterday" : d > addDays(today, -7) ? "This week" : "Earlier";
}
