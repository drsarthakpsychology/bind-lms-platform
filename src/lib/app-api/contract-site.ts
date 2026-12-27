/**
 * VIBHA app API contract: the facts of the public website, and students' own words (27 Dec 2026).
 *
 * A plain file without imports: types, and the few pure functions that both the website and the app
 * need to show a line exactly as visitors read it. The app's copy is
 * apps/mobile/src/api/contract-site.ts, word for word (contract-drift.test.ts compares them).
 */

/* ------------------------------------------------- facts of the website */

export type SiteFactKey = "batch" | "start" | "date" | "seats" | "price" | "courses" | "gstin" | "trained" | "workshops" | "whatsapp" | "phone" | "address" | "hours" | "announcement";
/** What one fact holds. Each key uses only its own fields. */
export type SiteFactValue = {
  /** batch, start, courses ("90, 180"), gstin, whatsapp, phone, address, announcement. */
  text?: string;
  /** seats, price in rupees (null: none), trained when typed, workshops. */
  n?: number | null;
  /** The small line under the price, and what a workshop was. */
  line?: string;
  /** trained: counted by itself, all students on the platform. */
  auto?: boolean;
  /** date: YYYY-MM-DD, or null for none. */
  day?: string | null;
  /** hours: "11:00" and "17:00". */
  from?: string;
  to?: string;
};
export type SiteFactState = { value: SiteFactValue; shown: boolean };
/** `by` null: nobody changed it yet, it is the first value. */
export type SiteFactPast = SiteFactState & { by: string | null; at: string | null };
/** `rev` goes back with a change, so two people never overwrite each other. */
export type SiteFact = SiteFactPast & { key: SiteFactKey; rev: number; before: SiteFactPast | null };
/** GET /admin/site-facts. `ready` false: the database step is not in, the first values stand. */
export type SiteFactsAdmin = { v: 1; /** Which pages show the facts today, in words. */ places?: string; ready: boolean; canWrite: boolean; today: string; counted: number | null; facts: SiteFact[] };
/** PUT /admin/site-facts. Answers SiteFactsAdmin. */
export type SiteFactBody = { key: SiteFactKey; rev: number; shown: boolean; value: SiteFactValue };
/** POST /admin/site-facts/undo: back to the value before. Answers SiteFactsAdmin. */
export type SiteFactUndoBody = { key: SiteFactKey; rev: number };

export const SITE_FACT_NAMES: Record<SiteFactKey, string> = {
  batch: "Name of the next batch",
  start: "When it starts, in words",
  date: "Start date",
  seats: "Seats left",
  price: "Starting price",
  courses: "Hours people can choose",
  gstin: "GST number (GSTIN)",
  trained: "Students on our platform",
  workshops: "Students at our workshops",
  whatsapp: "WhatsApp number",
  phone: "Phone number",
  address: "Address",
  hours: "When you reply",
  announcement: "One line on top",
};
export const SITE_FACT_GROUPS: { title: string; keys: SiteFactKey[] }[] = [
  { title: "The next batch", keys: ["seats", "batch", "start", "date"] },
  { title: "Fee", keys: ["price", "courses", "gstin"] },
  { title: "One line on top", keys: ["announcement"] },
  { title: "How many students", keys: ["trained", "workshops"] },
  { title: "How to reach you", keys: ["whatsapp", "phone", "address", "hours"] },
];

/** What visitors read about the fee while no price is shown. */
export const SITE_FEE_WORDS = "Your fee depends on your college, your hours and how you join.";
/** Under the price box, for him. */
export const SITE_PRICE_NOTE = "A normal price for people who join alone. Empty: visitors ask for their exact fee.";
/** Beside the number that he confirms by saving it. */
export const SITE_SEATS_NOTE = "Save it again at least every 14 days, also when it is the same. Else visitors stop seeing it.";
export const SITE_TRAINED_NOTE = "Everybody with a student account, without test accounts. It never says that they finished the internship.";
/** "90, 180" is [90, 180]. */
export const siteCourses = (text: string | undefined): number[] => (text ?? "").split(",").map((x) => Number(x.trim())).filter((n) => n > 0);

const SITE_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "2027-01-10" is "10 January 2027". */
export function siteDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return `${d} ${SITE_MONTHS[(m ?? 1) - 1]} ${y}`;
}
/** 1500 is "1,500", 125000 is "1,25,000". */
export function siteNumber(n: number): string {
  const s = String(Math.round(n));
  return s.length <= 3 ? s : `${s.slice(0, -3).replace(/\B(?=(\d{2})+$)/g, ",")},${s.slice(-3)}`;
}
/** "17:30" is "5:30 pm". */
export function siteClock(t: string): string {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

/**
 * The line visitors read for one fact, or null when they read nothing. `today` is the day in India.
 * An old start date takes the start line and the seats down: neither is true any more.
 */
export function siteLine(facts: Record<SiteFactKey, SiteFactState>, key: SiteFactKey, today: string, counted: number | null): string | null {
  const f = facts[key];
  const v = f.value;
  const text = (v.text ?? "").trim();
  const day = facts.date.shown ? (facts.date.value.day ?? null) : null;
  if (day && day < today && (key === "batch" || key === "start" || key === "date" || key === "seats")) return null;
  const batch = facts.batch.shown ? (facts.batch.value.text ?? "").trim() : "";
  if (key === "batch" || key === "start" || key === "date") {
    const who = batch || "The next batch";
    if (day) return `${who} starts on ${siteDay(day)}`;
    const words = facts.start.shown ? (facts.start.value.text ?? "").trim() : "";
    return words ? `${who} ${words}` : null;
  }
  if (key === "price" && !(f.shown && v.n)) return SITE_FEE_WORDS;
  if (!f.shown) return null;
  switch (key) {
    case "seats":
      if (typeof v.n !== "number") return null;
      if (v.n === 0) return `${batch || "The next batch"} is full`;
      return `${siteNumber(v.n)} ${v.n === 1 ? "seat" : "seats"} left${batch ? ` in ${batch}` : ""}`;
    case "price":
      return [`From Rs ${siteNumber(v.n ?? 0)}`, (v.line ?? "").trim()].filter(Boolean).join(". ");
    case "courses": {
      const list = siteCourses(v.text);
      return list.length ? `${list.map(siteNumber).join(", ")} or more hours` : null;
    }
    case "trained": {
      const n = v.auto ? counted : (v.n ?? null);
      return n ? `${siteNumber(n)} ${n === 1 ? "student" : "students"} on our platform` : null;
    }
    case "workshops":
      return v.n ? [`More than ${siteNumber(v.n)} students came to our workshops`, (v.line ?? "").trim()].filter(Boolean).join(", ") : null;
    case "gstin":
      return text ? `GSTIN ${text}` : null;
    case "whatsapp":
      return text ? `WhatsApp ${text}` : null;
    case "phone":
      return text ? `Call ${text}` : null;
    case "hours":
      return v.from && v.to ? `We reply between ${siteClock(v.from)} and ${siteClock(v.to)}` : null;
    default:
      return text || null;
  }
}

/** A value in a few words, for "Before: 55". */
export function siteValueWords(key: SiteFactKey, s: SiteFactState): string {
  const v = s.value;
  const words =
    key === "date" ? (v.day ? siteDay(v.day) : "no date")
    : key === "hours" ? `${siteClock(v.from ?? "")} to ${siteClock(v.to ?? "")}`
    : key === "trained" ? (v.auto ? "counted by itself" : siteNumber(v.n ?? 0))
    : key === "price" && !v.n ? "no price"
    : key === "courses" ? `${siteCourses(v.text).join(", ")} or more`
    : key === "seats" || key === "price" || key === "workshops" ? [key === "price" ? `Rs ${siteNumber(v.n ?? 0)}` : siteNumber(v.n ?? 0), (v.line ?? "").trim()].filter(Boolean).join(", ")
    : (v.text ?? "").trim() || "nothing";
  return s.shown ? words : `${words}, hidden`;
}

/* -------------------------------------------------- students' own words */

export type WordsQuestion = "afraid" | "can" | "tell";
export type WordsAnswers = Record<WordsQuestion, string>;
/** How the student is named beside the words. */
export type WordsName = "full" | "first" | "none";
export const WORDS_QUESTIONS: { id: WordsQuestion; text: string; short: string }[] = [
  { id: "afraid", text: "What were you afraid of before your first patient?", short: "Before my first patient" },
  { id: "can", text: "What can you do now that you could not do before?", short: "What I can do now" },
  { id: "tell", text: "Whom would you tell about VIBHA, and what would you say?", short: "What I would tell others" },
];
/** `use` holds what the website shows of each answer; null: that answer is not shown. */
export type WordsUse = Record<WordsQuestion, string | null>;
export type MyWords = { answers: WordsAnswers; name: WordsName; website: boolean; adult: boolean; sentAt: string; rev: number; /** A shorter text that waits for the student's yes, or null. */ pending: { name: string | null; use: WordsUse } | null; /** What visitors read now, or null. */ shown: { name: string | null; use: WordsUse } | null };
/** GET /me/words. `ask`: show the question now, once. `open`: this student may write. POST /me/words/asked and DELETE /me/words answer the same. */
export type MyWordsPage = { v: 1; ask: boolean; open: boolean; fullName: string | null; firstName: string | null; mine: MyWords | null };
/** POST /me/words/answer: yes or no to the shorter text. Answers MyWordsPage. */
export type MyWordsAnswerBody = { rev: number; yes: boolean };
/** PUT /me/words. `adult`: the person says "I am 18 or older". Needed when `website` is true. */
export type MyWordsBody = { answers: WordsAnswers; name: WordsName; website: boolean; adult: boolean };

/** asked: a shorter text waits for the student. refused: the student said no to it. private: not for the website, it can only be read. */
export type StudentWordsState = "new" | "asked" | "refused" | "shown" | "hidden" | "private";
export type StudentWordsItem = { id: string; rev: number; who: string; showAs: string | null; /** The person said "I am 18 or older". */ adult: boolean; answers: WordsAnswers; use: WordsUse | null; state: StudentWordsState; sentAt: string; by: string | null; at: string | null };
/** GET /admin/student-words. `asking`: the switch, off at first. */
export type StudentWordsAdmin = { v: 1; ready: boolean; canWrite: boolean; asking: boolean; askingRev: number; items: StudentWordsItem[] };
/** PUT /admin/student-words: the switch. */
export type StudentWordsAskBody = { asking: boolean; rev: number };
/** POST /admin/student-words/[id]. Answers StudentWordsAdmin. */
export type StudentWordsBody = { rev: number; use: WordsUse | null };

const tidy = (s: string): string => s.normalize("NFC").replace(/\u2026/g, "...").replace(/\s+/g, " ").trim();
/** Is every answer used, word for word? Then the student's first yes covers it. Anything less needs a new yes. */
export const wordsWhole = (answers: WordsAnswers, use: WordsUse): boolean => WORDS_QUESTIONS.every((q) => tidy(answers[q.id]) === tidy(use[q.id] ?? ""));
/** Letters, digits, the signs that belong to a letter (Hindi and Gujarati vowels), and the invisible joiners. */
const inside = /[\p{L}\p{N}\p{M}\u200c\u200d]/u;
/** Would a cut before `at` go through a word? "can't" is one word. */
function midWord(s: string, at: number): boolean {
  const is = (i: number) => i >= 0 && i < s.length && inside.test(s[i]!);
  const tick = (i: number) => s[i] === "'" || s[i] === "\u2019";
  return (is(at - 1) && (is(at) || (tick(at) && is(at + 1)))) || (tick(at - 1) && is(at - 2) && is(at));
}
/**
 * Words may only be made shorter, and every cut shows as "...". Null when that is so, else what is wrong.
 * Each piece has to stand in the student's answer, in the same order, from whole word to whole word.
 */
export function shortFault(original: string, short: string): string | null {
  const from = tidy(original);
  const pieces = tidy(short).split(/\s*\.{3,}\s*/);
  if (!pieces.some(Boolean)) return "Nothing is left of the answer.";
  let at = 0;
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i]!;
    if (!p) continue;
    let k = from.indexOf(p, at);
    while (k >= 0 && (midWord(from, k) || midWord(from, k + p.length))) k = from.indexOf(p, k + 1);
    if (k < 0) return "These are not the student's words. You can only leave words out, with ... in their place.";
    if (i === 0 && k > 0) return "Words are missing at the start. Put ... there.";
    at = k + p.length;
    if (i === pieces.length - 1 && inside.test(from.slice(at))) return "Words are missing at the end. Put ... there.";
  }
  return null;
}
