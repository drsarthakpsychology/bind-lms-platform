import type { AnswerValue, FormField } from "./fields";

/**
 * Travel to an OPD day or an event: who a student comes with, when they go
 * back, how many guests they bring, and "I am held up". The same questions on
 * the website and in the app (apps/mobile/src/forms/travel.ts is a copy; a test
 * keeps the two equal).
 *
 * The partner is only what the student SAYS. Who is planned together stays with
 * the admin's travel partners (clinic_opd_pairs), so the two never drift: the
 * admin list compares them and links from there.
 */

export type TravelDay = { date: string; title: string };

export type TravelItem = {
  date: string;
  /** What the student wrote. Null: comes alone, or not said. */
  partner: string | null;
  returnOn: string | null;
  returnTime: string | null;
  guests: number;
  note: string | null;
  /** Said that travel details were filled in (a held up report can come without them). */
  filled: boolean;
  held: { reason: string; newTime: string; note: string | null; at: string } | null;
};

export type MyTravel = {
  ready: boolean;
  today: string;
  days: TravelDay[];
  items: TravelItem[];
  /** Names of who the admin linked them with: the one answer to "who do I travel with". Not sent by older servers. */
  linked?: string[];
  /** The newest travel I filled in, for "Same as last time". */
  last?: TravelItem | null;
  /** On which days they really come together, by date. */
  partners?: Record<string, string[]>;
};

export type TravelBody = { date: string; partner: string | null; returnOn: string | null; returnTime: string | null; guests: number; note: string | null };
export type HeldUpBody = { date: string; reason: string; newTime: string; note: string | null };

export type TravelPerson = { userId: string; name: string | null; roll: string | null };
export type AdminTravelItem = TravelItem & {
  person: TravelPerson;
  /** Who the planner keeps them with now (the admin's travel partners). */
  linked: TravelPerson[];
  /** Students of the batch the written partner names, not linked yet. */
  match: TravelPerson[];
};
export type AdminTravel = { cohorts: { id: string; name: string }[]; cohortId: string | null; ready: boolean; canWrite: boolean; today: string; items: AdminTravelItem[] };

export const HELD_REASONS = ["Traffic", "Train or bus is late", "Not feeling well", "Work or college", "Something else"];
export const MAX_GUESTS = 10;
export const TRAVEL_NOTE = 300;

export const TRAVEL_FIELDS: FormField[] = [
  { key: "with", type: "yes_no", label: "Are you travelling with another student?", required: true },
  { key: "partner", type: "text", label: "Who are you travelling with?", required: true, help: "Their full name or roll number. Put a comma between two people.", showIf: { key: "with", is: ["Yes"] } },
  { key: "return_on", type: "date", label: "When do you go back?", required: false },
  { key: "return_time", type: "time", label: "What time do you leave?", required: false },
  { key: "guests", type: "stepper", label: "How many guests are coming with you?", required: true, help: "People who are not students here. 0 if nobody." },
  { key: "note", type: "long_text", label: "Anything we should know?", required: false },
];

/** Linked by the admin: who they travel with is not asked again. */
export const travelFields = (linked: readonly string[] | undefined): FormField[] => (linked?.length ? TRAVEL_FIELDS.filter((f) => f.key !== "with" && f.key !== "partner") : TRAVEL_FIELDS);
/** "Asha K and Ravi M". */
export const namesTogether = (names: readonly string[]): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`);
/** What the form says in place of the question. */
export const linkedLine = (linked: readonly string[]): string => `You travel with ${namesTogether(linked)}. Not right? Write it under "Anything we should know?" and the admin will change it.`;

export const HELD_FIELDS: FormField[] = [
  { key: "reason", type: "single_choice", label: "What is holding you up?", required: true, options: HELD_REASONS },
  { key: "new_time", type: "time", label: "What time will you reach?", required: true },
  { key: "note", type: "long_text", label: "Anything else?", required: false },
];

type Answers = Readonly<Record<string, AnswerValue | undefined>>;
const text = (v: AnswerValue | undefined): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);

/** What the server would refuse, said on the question itself. */
export function travelErrors(date: string, a: Answers): Record<string, string> {
  const e: Record<string, string> = {};
  const on = text(a.return_on);
  if (on && on < date) e.return_on = "This is before the day you come.";
  if (Number(a.guests ?? 0) > MAX_GUESTS) e.guests = `At most ${MAX_GUESTS} guests.`;
  if ((text(a.partner)?.length ?? 0) > 200) e.partner = "That is too long.";
  if ((text(a.note)?.length ?? 0) > TRAVEL_NOTE) e.note = `Keep it under ${TRAVEL_NOTE} letters.`;
  return e;
}

export const travelBody = (date: string, a: Answers, /** Linked: what they wrote before is kept, not wiped by a form that no longer asks. */ kept?: { partner: string | null }): TravelBody => ({
  date,
  partner: kept ? kept.partner : a.with === "Yes" ? text(a.partner) : null,
  returnOn: text(a.return_on),
  returnTime: text(a.return_time),
  guests: Number(a.guests ?? 0) || 0,
  note: text(a.note),
});

export const heldBody = (date: string, a: Answers): HeldUpBody => ({ date, reason: text(a.reason) ?? "", newTime: text(a.new_time) ?? "", note: text(a.note) });

/** Last time's answers for another day, sent in one tap: the way back keeps its distance from the day, a note is about its own day and stays behind. */
export function sameAsLast(last: TravelItem, date: string, linked: readonly string[] = []): TravelBody {
  const away = last.returnOn ? Math.round((Date.parse(last.returnOn) - Date.parse(last.date)) / 86_400_000) : null;
  return {
    date,
    partner: linked.length ? null : last.partner,
    returnOn: away === null ? null : new Date(Date.parse(date) + Math.max(0, away) * 86_400_000).toISOString().slice(0, 10),
    returnTime: last.returnTime,
    guests: last.guests,
    note: null,
  };
}

/** Saved details back into the form. */
export function travelAnswers(i: TravelItem | undefined): Record<string, AnswerValue> {
  if (!i?.filled) return { guests: "0" };
  const out: Record<string, AnswerValue> = { with: i.partner ? "Yes" : "No", guests: String(i.guests) };
  if (i.partner) out.partner = i.partner;
  if (i.returnOn) out.return_on = i.returnOn;
  if (i.returnTime) out.return_time = i.returnTime;
  if (i.note) out.note = i.note;
  return out;
}

const plain = (s: string | null) => (s ?? "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/**
 * The students a written partner names: a roll number, a full name, or a first
 * name only one student has. Anything unclear is left for the admin to read.
 */
export function matchPartners(written: string | null, people: readonly TravelPerson[], self: string): TravelPerson[] {
  if (!written) return [];
  const others = people.filter((p) => p.userId !== self);
  const found = new Map<string, TravelPerson>();
  for (const raw of written.split(/,|&|\band\b|\n/i)) {
    const w = plain(raw);
    if (!w) continue;
    const exact = others.filter((p) => (p.roll && plain(p.roll) === w) || plain(p.name) === w);
    const hits = exact.length ? exact : others.filter((p) => plain(p.name).split(" ")[0] === w);
    if (hits.length === 1) found.set(hits[0]!.userId, hits[0]!);
  }
  return [...found.values()];
}
