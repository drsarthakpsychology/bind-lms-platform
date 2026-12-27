import { todayIn } from "../kit/date";

/** The day in India of a moment the server wrote. */
export const at = (iso: string): string => todayIn(Date.parse(iso));
/** "9:10 am" in India. */
export const clock = (iso: string): string => {
  const t = new Date(Date.parse(iso) + 330 * 60_000);
  const h = t.getUTCHours();
  return `${h % 12 || 12}:${String(t.getUTCMinutes()).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
};
