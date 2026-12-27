import { momentWords } from "@/lib/times";
import { todayIn } from "../kit/date";

/** The day in India of a moment the server wrote. */
export const at = (iso: string): string => todayIn(Date.parse(iso));
/** "9:10 am" in India. */
export const clock = (iso: string): string => momentWords(iso);
