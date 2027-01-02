/**
 * VIBHA app API contract: who wants to join, and the colleges (2 Jan 2027).
 *
 * A plain file without imports: types, the lists of words, and the few pure rules that the website and the app
 * must follow in the same way. The app's copy is apps/mobile/src/api/contract-crm.ts, word for word
 * (contract-drift.test.ts compares them).
 */

export type CrmWord<K extends string = string> = { id: K; label: string };
export const crmWord = <K extends string>(list: readonly CrmWord<K>[], id: string | null | undefined): string => list.find((x) => x.id === id)?.label ?? "";

/** Said wherever a new part is pressed before 2027_01_02_crm.sql is in. */
export const CRM_SQL_NEEDED = "Not switched on yet. Paste the database step \"Colleges, and where people come from\" first.";

/* ------------------------------------------------- people who want to join */

export type Step = "new" | "talked" | "visit" | "price" | "paid" | "lost";
export const STEPS: readonly CrmWord<Step>[] = [
  { id: "new", label: "New" },
  { id: "talked", label: "Talked" },
  { id: "visit", label: "Visit or trial" },
  { id: "price", label: "Price sent" },
  { id: "paid", label: "Paid" },
  { id: "lost", label: "Lost" },
];

export type LostReason = "price" | "time" | "distance" | "college" | "no_answer" | "other";
export const LOST_REASONS: readonly CrmWord<LostReason>[] = [
  { id: "price", label: "Price" },
  { id: "time", label: "Time" },
  { id: "distance", label: "Distance" },
  { id: "college", label: "College said no" },
  { id: "no_answer", label: "No answer" },
  { id: "other", label: "Other" },
];

export type CameFrom = "website" | "whatsapp" | "college" | "ambassador" | "google_ads" | "instagram" | "linkedin" | "past_student" | "event" | "other";
export const CAME_FROM: readonly CrmWord<CameFrom>[] = [
  { id: "website", label: "Website" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "college", label: "College" },
  { id: "ambassador", label: "Ambassador" },
  { id: "google_ads", label: "Google Ads" },
  { id: "instagram", label: "Instagram" },
  { id: "linkedin", label: "LinkedIn" },
  { id: "past_student", label: "Past student" },
  { id: "event", label: "Event" },
  { id: "other", label: "Other" },
];

/**
 * The step of a person. The stages of before stay as they are saved: contacted and call done are Talked, no reply
 * and not interested are Lost. Paid money or a student account is Paid, whatever stage was left behind.
 */
export function stepOf(p: { stage: string; paid: boolean; student: boolean }): Step {
  if (p.paid || p.student || p.stage === "joined") return "paid";
  if (p.stage === "not_interested" || p.stage === "no_reply") return "lost";
  if (p.stage === "fee_shared") return "price";
  if (p.stage === "visit") return "visit";
  return p.stage === "contacted" || p.stage === "call_done" ? "talked" : "new";
}
/** Why somebody was lost: what was chosen, or what the stage of before says. */
export const lostOf = (stage: string, reason: string | null | undefined): LostReason | null => LOST_REASONS.find((r) => r.id === reason)?.id ?? (stage === "no_reply" ? "no_answer" : null);

/** Where somebody came from: what an admin chose, else read from the form that brought them. */
export function cameFromOf(chosen: string | null | undefined, source: string | null | undefined): CameFrom {
  const set = CAME_FROM.find((x) => x.id === chosen);
  if (set) return set.id;
  const s = (source ?? "").trim().toLowerCase();
  const same = CAME_FROM.find((x) => x.id === s || x.label.toLowerCase() === s);
  if (same) return same.id;
  if (/insta/.test(s)) return "instagram";
  if (/linked/.test(s)) return "linkedin";
  if (/whats/.test(s)) return "whatsapp";
  if (/google ads|adwords/.test(s)) return "google_ads";
  if (/^(landing|app|call form)$|web|site/.test(s)) return "website";
  return "other";
}

/* ------------------------------------------------- the next day */

const DAY_MS = 86400000;
const dayMs = (d: string): number => Date.parse(`${d}T00:00:00Z`);
export const crmAddDays = (d: string, n: number): string => new Date(dayMs(d) + n * DAY_MS).toISOString().slice(0, 10);
/** The day in India of a moment. */
export const crmDay = (iso: string): string => new Date(Date.parse(iso) + 5.5 * 3600000).toISOString().slice(0, 10);
/** One tap each: tomorrow, then the two days to ask again. */
export const NEXT_DAYS: readonly { days: number; label: string }[] = [
  { days: 1, label: "Tomorrow" },
  { days: 2, label: "In 2 days" },
  { days: 5, label: "In 5 days" },
];
export const isDueDay = (next: string | null | undefined, today: string): boolean => Boolean(next) && next! <= today;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Today", "Tomorrow", "2 days late", "In 5 days", "14 Feb". */
export function nextWords(next: string, today: string): string {
  const n = Math.round((dayMs(next) - dayMs(today)) / DAY_MS);
  if (n === 0) return "Today";
  if (n === 1) return "Tomorrow";
  if (n < 0) return n === -1 ? "1 day late" : `${-n} days late`;
  return n <= 6 ? `In ${n} days` : `${Number(next.slice(8))} ${MONTHS[Number(next.slice(5, 7)) - 1]}`;
}
/** Late first, then today, then those without a day, then the coming days. Inside one group the older day first. */
export function byNext(a: string | null, b: string | null, today: string): number {
  const rank = (d: string | null) => (isDueDay(d, today) ? 0 : d ? 2 : 1);
  return rank(a) - rank(b) || (a ?? "").localeCompare(b ?? "");
}
/** "3 people and 2 colleges to call today". Empty when nobody waits. Never a name. */
export function dueLine(people: number, colleges: number): string {
  const parts = [people ? `${people} ${people === 1 ? "person" : "people"}` : "", colleges ? `${colleges} ${colleges === 1 ? "college" : "colleges"}` : ""].filter(Boolean);
  return parts.length ? `${parts.join(" and ")} to call today` : "";
}

/** What happened on a call. */
export type CallResult = "talked" | "no_answer";
/** POST /admin/people/:key/crm: only what is given changes. `next` null takes the day away. */
export type PersonCrmBody = { step?: Exclude<Step, "paid">; reason?: LostReason; from?: CameFrom; next?: string | null; note?: string; call?: CallResult };
/** POST /admin/people: somebody who did not fill a form. A mobile number or an email is needed. */
export type PersonAddBody = { name: string; phone?: string; email?: string; from: CameFrom; next?: string | null; note?: string };
export type PersonAdded = { key: string };

/* ------------------------------------------------- colleges */

export type CollegeKind = "private_high" | "private_middle" | "government" | "university" | "distance" | "school";
export const COLLEGE_KINDS: readonly CrmWord<CollegeKind>[] = [
  { id: "private_high", label: "Private, high fee" },
  { id: "private_middle", label: "Private, middle" },
  { id: "government", label: "Government or aided" },
  { id: "university", label: "University" },
  { id: "distance", label: "Distance learning" },
  { id: "school", label: "School" },
];

export type CollegeStage = "to_call" | "called" | "mail_sent" | "meeting" | "free_session" | "agreement" | "signed" | "resting" | "no";
export const COLLEGE_STAGES: readonly CrmWord<CollegeStage>[] = [
  { id: "to_call", label: "To call" },
  { id: "called", label: "Called" },
  { id: "mail_sent", label: "Mail sent" },
  { id: "meeting", label: "Meeting" },
  { id: "free_session", label: "Free session" },
  { id: "agreement", label: "Agreement sent" },
  { id: "signed", label: "Signed" },
  { id: "resting", label: "Resting" },
  { id: "no", label: "No" },
];
/** Resting means three months of quiet, then the college comes back by itself. */
export const REST_DAYS = 91;

export type ScoreKey = "need" | "door" | "students" | "distance" | "money";
export const SCORE_ASKS: readonly { id: ScoreKey; ask: string; answers: readonly [string, string, string] }[] = [
  { id: "need", ask: "Do their students have to do an internship?", answers: ["No", "Some", "Yes"] },
  { id: "door", ask: "Do we know someone there?", answers: ["Nobody", "A little", "Yes"] },
  { id: "students", ask: "How many study psychology?", answers: ["Few", "Some", "Many"] },
  { id: "distance", ask: "Can they reach the OPD?", answers: ["No", "Hard", "Easy"] },
  { id: "money", ask: "Can they pay the college price?", answers: ["No", "Some", "Yes"] },
];
export type CollegeScore = Record<ScoreKey, number | null>;
/** 0 to 10, or null while nothing is answered. An open question counts 0. */
export const scoreOf = (s: CollegeScore): number | null => (SCORE_ASKS.every((q) => s[q.id] === null) ? null : SCORE_ASKS.reduce((n, q) => n + (s[q.id] ?? 0), 0));

export type College = {
  id: string;
  name: string;
  city: string;
  kind: CollegeKind | null;
  stage: CollegeStage;
  score: CollegeScore;
  contact: string;
  role: string;
  phone: string;
  email: string;
  /** YYYY-MM-DD */
  next: string | null;
  /** When something last happened, ISO. */
  touched: string;
};
export type CollegeNote = { id: string; at: string; title: string; body: string | null };
export type CollegePage = { v: 1; college: College; notes: CollegeNote[]; canWrite: boolean };
/** GET /admin/colleges. `ready` false: the database step is not in yet, and the page says so. */
export type Colleges = { v: 1; ready: boolean; items: College[]; canWrite: boolean };
export type CollegeFields = { name?: string; city?: string; kind?: CollegeKind | null; contact?: string; role?: string; phone?: string; email?: string; score?: Partial<CollegeScore> };
/** POST /admin/colleges */
export type CollegeAddBody = CollegeFields & { name: string; note?: string };
/** POST /admin/colleges/:id: only what is given changes. */
export type CollegeChange = CollegeFields & { stage?: CollegeStage; next?: string | null; note?: string; call?: CallResult };
/** A college in this stage waits for nobody: no day is asked for. */
export const collegeDone = (s: CollegeStage): boolean => s === "no";
/** The day a college comes back: what he chose, three months after Resting, none after No. */
export function collegeNext(now: string | null, b: { stage?: CollegeStage; next?: string | null }, today: string): string | null {
  if (b.next !== undefined) return b.next;
  if (b.stage === "resting") return crmAddDays(today, REST_DAYS);
  return b.stage === "no" ? null : now;
}

/** One row of a pasted list: what was read, and whether it will be saved. */
export type PastedCollege = { line: number; name: string; city: string; kind: CollegeKind | null; contact: string; role: string; phone: string; email: string; note: string; skip: "no_name" | "have" | "twice" | null };
export const SKIP_WORDS: Record<"no_name" | "have" | "twice", string> = { no_name: "No name", have: "Already in the list", twice: "Twice in what you pasted" };
/** POST /admin/colleges/paste { text, save }: `save` false only shows what would happen. */
export type CollegePasteBody = { text: string; save: boolean };
export type CollegePasted = { rows: PastedCollege[]; fresh: number; saved: number; /** More rows than one go takes. */ cut: number };

/* ------------------------------------------------- numbers of a week */

export type CrmWeekLine = { key: "new" | "fast" | "talks" | "paid" | "colleges" | "dates" | "lost"; label: string; value: string; /** From where, or how it is counted. */ sub: string | null };
export type CrmWeek = { v: 1; back: number; from: string; to: string; lines: CrmWeekLine[]; /** What could not be counted just now. */ failed: string[] };
