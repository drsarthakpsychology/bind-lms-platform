/**
 * How a time of day is written, everywhere: "7 pm", "7:30 pm", "5 to 7 pm". Never "7:00", never 24 hours.
 * The website, its notices and emails, and the app have the same file (src/lib/times.ts, a test keeps them equal).
 */
const INDIA_MS = 330 * 60_000;
const parts = (t: string): [number, number] | null => {
  const x = /^(\d{1,2}):(\d{2})/.exec(t ?? "");
  return x ? [Number(x[1]), Number(x[2])] : null;
};

/** "19:00" or "19:00:00" is "7 pm", "08:30" is "8:30 am", "12:00" is "12 pm". What is not a time stays as it is. */
export function timeWords(t: string): string {
  const p = parts(t);
  return p ? `${p[0] % 12 || 12}${p[1] ? `:${String(p[1]).padStart(2, "0")}` : ""} ${p[0] < 12 ? "am" : "pm"}` : t;
}

/** "5 to 7 pm", "11 am to 1 pm". */
export function rangeWords(from: string, to: string): string {
  const a = timeWords(from);
  const b = timeWords(to);
  return `${parts(from) && parts(to) && a.slice(-2) === b.slice(-2) ? a.slice(0, -3) : a} to ${b}`;
}

/** The hours of a batch. A long span says only when it begins: "from 8 am". */
const LONG_MIN = 5 * 60;
export function hoursWords(from: string, to: string): string {
  const a = parts(from);
  const b = parts(to);
  return a && b && b[0] * 60 + b[1] - a[0] * 60 - a[1] >= LONG_MIN ? `from ${timeWords(from)}` : rangeWords(from, to);
}

/** The clock in India at a moment: "4:15 pm". Empty when it cannot be read. */
export function momentWords(at: string | number | null | undefined): string {
  const t = typeof at === "number" ? at : Date.parse(at ?? "");
  return Number.isFinite(t) ? timeWords(new Date(t + INDIA_MS).toISOString().slice(11, 16)) : "";
}
