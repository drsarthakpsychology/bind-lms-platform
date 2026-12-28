import "server-only";
import { BRAND } from "@/lib/brand";
import { LEGAL } from "@/lib/legal-constants";
import { FIRST, FIRST_SEATS_DAY } from "@/lib/site-facts/facts";
import { publicView, siteFacts, type SiteFacts } from "@/lib/site-facts/server";
import { studentWords, type PublicWords } from "@/lib/site-facts/student-words";

/**
 * The facts of the public front: what Kavya changes himself, in the app or on
 * the dashboard (src/lib/site-facts/server.ts). No page prints a batch, seats,
 * a number, a phone number or the address from anywhere else.
 * There is no price here on purpose: no page shows one.
 */
export type FrontFacts = Omit<SiteFacts, "price"> & {
  /** When the patient sessions begin, if it is ever kept with the other facts; until then SESSIONS. */
  sessions?: { morning: string; evening: string } | null;
};

/** Kavya, 27 December 2026: patients on weekdays from these hours, and the student chooses the days. */
export const SESSIONS = { morning: "11 am", evening: "5 pm" } as const;

/** What he will send later. Everything here vanishes from the page while it is empty. */
export type FrontMedia = {
  /** Real words, with permission. Every agreed answer of a student, each under its question: alone, an answer can say the opposite. */
  words: PublicWords[];
};
export const MEDIA: FrontMedia = { words: [] };

/** Never throws. Before the database step it gives the first values; without a database only how to reach us. */
export const readFacts = (now?: number): Promise<FrontFacts> => siteFacts(now);
/** The first values, as they stand in the code. */
export const firstFacts = (now: number): FrontFacts => publicView({ states: FIRST, counted: null, days: { seats: FIRST_SEATS_DAY, trained: null } }, now);
/** MEDIA with the students' own words. The pictures: src/components/front/photos.ts. */
export const mediaOf = (words: PublicWords[]): FrontMedia => ({ ...MEDIA, words });
export const readMedia = async (): Promise<FrontMedia> => mediaOf(await studentWords());

/** A number of seats that nobody confirmed for this many days is not shown any more, anywhere. */
export const SEATS_DAYS = 14;
/** And only when few are left: a big number beside "30 to 60 in a batch" reads as if nobody had joined. */
export const SEATS_FEW = 15;
/** One can start with so many hours (Kavya, 28 December 2026): always a choice in the fee helper, also when the saved list does not name it. */
export const LEAST_HOURS = 30;
const DAY = 86_400_000;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** What the page prints, worked out from the facts at this moment. */
export function frontView(f: FrontFacts, now: number) {
  const batch = f.start?.batch ?? null;
  const sessions = f.sessions ?? SESSIONS;
  const next = batch ?? "The next batch";
  const day = f.seats?.confirmed ? Date.parse(`${f.seats.confirmed}T00:00:00+05:30`) : NaN;
  const age = (now - day) / DAY;
  const fresh = f.seats !== null && age >= 0 && age < SEATS_DAYS;
  const n = fresh && f.seats!.n <= SEATS_FEW ? f.seats!.n : null;
  // "Full" does not grow old: only a new number opens the batch again.
  const full = f.seats?.n === 0;
  const [, m = 1, d = 1] = (f.seats?.confirmed ?? "").split("-").map(Number);
  return {
    batch,
    /** The line of the first screen, piece by piece. */
    start: full ? `${next} is full` : (f.start?.line ?? null),
    seats: n ? `${n} ${n === 1 ? "seat" : "seats"} left` : null,
    seatsLeft: n || null,
    confirmed: n ? `confirmed ${d} ${MONTHS[m - 1]}` : null,
    full,
    /** All students on the platform, never "finished the internship". */
    trained: f.trained?.n || null,
    workshops: f.workshops?.n ?? null,
    /** The hours to choose from in the fee helper. */
    hours: f.fee.hours.length ? [...new Set([LEAST_HOURS, ...f.fee.hours])].sort((a, b) => a - b) : [],
    // A page cannot do without a way to write or call: the school's own number (as in the policies) stands behind both.
    whatsapp: f.whatsapp?.href ?? `https://wa.me/${LEGAL.phone.replace(/\D/g, "")}`,
    phone: f.phone ?? { text: LEGAL.phone, href: `tel:+${LEGAL.phone.replace(/\D/g, "")}` },
    address: f.address,
    gstin: f.gstin,
    announcement: f.announcement?.trim() || null,
    sessions,
    /** The patient sessions in one line, the same everywhere. */
    when: `Weekdays, morning from ${sessions.morning} or evening from ${sessions.evening}. You choose your days.`,
    name: BRAND.name,
  };
}
export type FrontView = ReturnType<typeof frontView>;
