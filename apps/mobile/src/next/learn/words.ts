import { addDays, dayWords, todayIn } from "@/next/kit";

/** Small words of Learn. Times in India. */
export const minutes = (seconds: number | null | undefined): string => {
  const m = Math.max(1, Math.round((seconds ?? 0) / 60));
  const h = Math.floor(m / 60);
  return h ? `${h} h ${m % 60 ? `${m % 60} min` : ""}`.trim() : `${m} min`;
};
/** "Today", "Yesterday", or the day. */
export function ago(iso: string | null | undefined): string {
  if (!iso) return "";
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return "";
  const d = new Date(t + 5.5 * 3600_000).toISOString().slice(0, 10);
  const today = todayIn();
  return d === today ? "Today" : d === addDays(today, -1) ? "Yesterday" : dayWords(d);
}
export const answers = (n: number): string => (n === 0 ? "No answer yet" : n === 1 ? "1 answer" : `${n} answers`);
export const enc = encodeURIComponent;

/** The page behind "Ask a doubt" and behind "Write to Kavya" (`?to=kavya`): who reads it first, its words and its own draft. */
export const askFor = (to: string | undefined) =>
  to === "kavya"
    ? ({ kind: 1, title: "Write to Kavya", label: "Your message", hint: undefined, keep: "ask-kavya" } as const)
    : ({ kind: 0, title: "Ask a doubt", label: "Your question", hint: "Ask it the way you would ask a friend", keep: "ask-doubt" } as const);
