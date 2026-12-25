import type { CallStatus, CallTopic, MyCall } from "@/lib/app-api/contract";
import type { FormField } from "@/lib/forms/fields";

/** Words of Get help, for students and the admin. The app has the same file (a test keeps them equal). */
export const TOPICS: Record<CallTopic, string> = {
  study: "My studies",
  opd: "OPD or clinic",
  attendance: "Attendance or leave",
  app: "Website or app",
  personal: "Something personal",
  other: "Something else",
};
export const TOPIC_KEYS = Object.keys(TOPICS) as CallTopic[];
export const STATUS_WORD: Record<CallStatus, string> = { booked: "Booked", over: "Over", done: "Done", missed: "Missed", cancelled: "Cancelled" };
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const HELP_WORDS = {
  title: "Get help",
  book: "Book a call",
  bookMeta: "Pick a free time",
  problem: "Report a problem",
  problemMeta: "Write it, we answer here",
  noDays: "No free time right now. Write to us instead, or look again tomorrow.",
  closed: "Calls are not open right now. Write to us instead.",
  one: "You can have one call booked at a time.",
  taken: "Someone just took that time. Pick another one.",
  private: "Only you and the VIBHA team see this.",
} as const;

const DAY = 86_400_000;
const india = (iso: string) => new Date(Date.parse(iso) + 330 * 60_000);
/** "16:15" to "4:15 pm". */
export function clockWords(t: string): string {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}
export const timeOf = (iso: string): string => clockWords(india(iso).toISOString().slice(11, 16));
export const dateOf = (iso: string): string => india(iso).toISOString().slice(0, 10);
/** "Today", "Tomorrow", "Sat 26 Dec". */
export function dayWords(date: string, today: string): string {
  const diff = Math.round((Date.parse(date) - Date.parse(today)) / DAY);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  const d = new Date(`${date}T00:00:00Z`);
  const part = (o: Intl.DateTimeFormatOptions) => d.toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
  return `${part({ weekday: "short" })} ${d.getUTCDate()} ${part({ month: "short" })}`;
}
/** "Tomorrow, 4:15 pm". */
export const whenWords = (iso: string, today: string): string => `${dayWords(dateOf(iso), today)}, ${timeOf(iso)}`;
export const pastLine = (c: Pick<MyCall, "status" | "cancelledBy" | "cancelReason">): string =>
  c.status === "cancelled" ? `${c.cancelledBy === "admin" ? "Cancelled by VIBHA" : "You cancelled"}${c.cancelReason ? `: ${c.cancelReason}` : ""}` : c.status === "missed" ? "We called, you did not pick up" : c.status === "done" ? "Done" : "Over";

export const REASON_MIN = 10;
export const CALL_FIELDS: FormField[] = [
  { key: "startsAt", type: "long_text", label: "When?", required: true },
  { key: "topic", type: "single_choice", label: "What is it about?", required: true, options: TOPIC_KEYS },
  { key: "reason", type: "long_text", label: "What do you want to talk about?", required: true, help: "Two or three lines are enough." },
  { key: "phone", type: "phone", label: "Which number should we call?", required: true },
];
export const PROBLEM_FIELDS: FormField[] = [
  { key: "topic", type: "single_choice", label: "What is the problem about?", required: true, options: TOPIC_KEYS },
  { key: "body", type: "long_text", label: "What happened?", required: true, help: "Say where it happened and what you saw." },
];
export const reasonProblem = (v: unknown): string | null => (typeof v === "string" && v.trim().length < REASON_MIN ? "Write a little more, so we can help you well." : null);
/** The title a problem gets in Doubts and concerns. */
export const problemTitle = (t: CallTopic): string => `Problem: ${TOPICS[t]}`;
