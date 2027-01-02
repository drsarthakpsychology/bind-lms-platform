/**
 * The OPD day, one thing (owner, 23 Dec 2026): which day matters now, where it
 * stands, and the ONE button for this moment. Pure and import free: Today,
 * Clinic and My OPD use it on the website, and the app has an exact copy
 * (apps/mobile/src/clinic/opd-day.ts; a test keeps the two equal).
 *
 *   before   a day to come: I can't come
 *   going    from 2 hours before until half an hour in: Running late
 *   send     then: Send cases and ask for attendance (the upload IS the request)
 *   back     the admin sent it back: Send again
 *   waiting  with the admin, nothing to do
 *   present  approved: present, and the cases count
 */
export type OpdMoment = "before" | "going" | "send" | "back" | "waiting" | "present";

export type OpdDayVisit = {
  id: string;
  date: string;
  start: string | null;
  end: string | null;
  state: "upcoming" | "today" | "due" | "done" | "absent" | "missed" | "on_leave";
  /** The day's PDF is with the admin. */
  sent?: boolean;
  /** The admin sent it back. */
  back?: boolean;
  /** What was sent is "I didn't get a case", not PDFs. */
  noCase?: boolean;
  /** Over, and the admin has not marked it: never missed. */
  notMarked?: boolean;
  /** My teammates on that day. */
  who?: readonly string[];
  /** The ones among them I travel with (the admin links them). */
  travel?: readonly string[];
};

export type OpdStep = { label: string; state: "done" | "now" | "todo" };

export type OpdDay = {
  id: string;
  date: string;
  start: string | null;
  end: string | null;
  moment: OpdMoment;
  noCase?: true;
  isToday: boolean;
  travel: string[];
  /** Everyone else who comes. */
  who: string[];
  /** Another day worth a line under this one. */
  also: { date: string; moment: OpdMoment } | null;
};

/** Minutes before the start from which "Running late" is the button. */
export const GOING_BEFORE = 120;
/** Minutes after the start when the button turns to sending the cases. */
export const SEND_AFTER = 30;
/** A past day nobody marked still asks for its cases this many days; after that it stays on My OPD only. */
const ASK_DAYS = 7;
/** How long an approved day is worth a line. */
const NEWS_DAYS = 7;

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
const daysFrom = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

/** Where one day stands. Null: nothing to show for it (leave, absent, long past without a mark). */
export function opdMoment(v: OpdDayVisit, today: string, minute: number): OpdMoment | null {
  if (v.state === "on_leave" || v.state === "absent" || v.state === "missed") return null;
  if (v.state === "done") return "present";
  if (v.back) return "back";
  if (v.sent) return "waiting";
  if (v.date > today) return "before";
  if (v.date === today) {
    if (!v.start) return "send";
    const start = minutes(v.start);
    return minute < start - GOING_BEFORE ? "before" : minute < start + SEND_AFTER ? "going" : "send";
  }
  return v.notMarked && daysFrom(v.date, today) > ASK_DAYS ? null : "send";
}

/** The day to show: today's; else a past one still to send; else the next one; else the last one with the admin. */
export function opdDay(visits: readonly OpdDayVisit[], today: string, minute: number): OpdDay | null {
  const all = visits
    .flatMap((v) => {
      const moment = opdMoment(v, today, minute);
      return moment ? [{ v, moment }] : [];
    })
    .sort((a, b) => a.v.date.localeCompare(b.v.date));
  const past = all.filter((x) => x.v.date < today).reverse();
  const next = all.find((x) => x.v.date > today);
  const last = past.find((x) => x.moment === "waiting" || (x.moment === "present" && daysFrom(x.v.date, today) <= NEWS_DAYS));
  const owed = past.find((x) => x.moment === "back") ?? past.find((x) => x.moment === "send");
  const it = all.find((x) => x.v.date === today) ?? owed ?? next ?? (last?.moment === "waiting" ? last : undefined);
  if (!it) return null;
  const also = [owed, it === next ? last : next].find((x) => x && x !== it);
  const travel = [...(it.v.travel ?? [])];
  return {
    id: it.v.id,
    date: it.v.date,
    start: it.v.start,
    end: it.v.end,
    moment: it.moment,
    ...(it.v.noCase ? { noCase: true as const } : {}),
    isToday: it.v.date === today,
    travel,
    who: (it.v.who ?? []).filter((n) => !travel.includes(n)),
    also: also ? { date: also.v.date, moment: also.moment } : null,
  };
}

/** The one button, in words. Null while there is nothing to do. */
export const OPD_BUTTON: Record<OpdMoment, string | null> = {
  before: "I can't come",
  going: "Running late",
  send: "Send cases and ask for attendance",
  back: "Send again",
  waiting: null,
  present: null,
};

/** Where a day stands, in words. */
export const OPD_STANDS: Record<OpdMoment, string> = {
  before: "Coming up",
  going: "Today",
  send: "Cases to send",
  back: "Sent back",
  waiting: "Kavya checks it",
  present: "Present",
};

/** The line about another day: what waits, or what was decided. */
export const alsoWords = (day: string, moment: OpdMoment): string => (moment === "before" || moment === "going" ? `Next OPD: ${day}` : `${day}: ${OPD_STANDS[moment]}`);

/** Went to OPD, Cases sent, Kavya checks it, Present. Nothing before the day begins. */
export function opdSteps(m: OpdMoment, noCase = false): OpdStep[] | null {
  if (m === "before" || m === "going") return null;
  const at = { send: 1, back: 1, waiting: 2, present: 4 }[m];
  return ["Went to OPD", m === "back" ? "Sent back" : noCase ? "Sent: no case" : "Cases sent", "Kavya checks it", "Present"].map((label, i) => ({ label, state: i < at ? "done" : i === at ? "now" : "todo" }));
}

const andList = (n: readonly string[]) => (n.length < 2 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);

/** "You travel with Asha." Null when the admin linked nobody for that day. */
export const travelWords = (names: readonly string[]): string | null => (names.length ? `You travel with ${andList(names)}` : null);

/** "Ravi, Mira and 2 more". */
export function whoWords(names: readonly string[], max = 3): string | null {
  if (!names.length) return null;
  const first = names.map((n) => n.trim().split(/\s+/)[0] ?? n);
  return names.length <= max ? andList(first) : `${first.slice(0, max - 1).join(", ")} and ${names.length - max + 1} more`;
}

/** "How to make a PDF", closed under Add PDF. Apps already on the phone. */
export const PDF_HOW: { title: string; phones: { name: string; steps: string[] }[] } = {
  title: "How to make a PDF",
  phones: [
    { name: "Android", steps: ["Open Google Drive.", "Tap the camera, or the plus sign and then Scan.", "Take a photo of each page.", "Tap Save. Your PDF is in Drive."] },
    { name: "iPhone", steps: ["Open the Files app and tap Browse.", "Tap the three dots at the top, then Scan Documents.", "Take a photo of each page and tap Save.", "Pick a folder. Your PDF is there."] },
  ],
};

/** Under the form once it is sent. */
export const SENT_WORDS = "The admin approves it, then you are present and the cases count.";

/** "I didn't get a case", the same words everywhere. `admin`: how it is called on the admin's side. */
export const NO_CASE_WORDS = {
  link: "I didn't get a case",
  ask: "What happened?",
  hint: "You can leave this empty.",
  lead: "You went to the OPD and saw no patient. Kavya checks it, then you are present.",
  sent: "You went and got no case",
  admin: "Went, got no case",
  back: "Take it back",
} as const;
