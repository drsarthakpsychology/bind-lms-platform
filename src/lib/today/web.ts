import type { AdminTodayData, TodayAction, TodayCard, TodayLive, TodayMissing } from "@/lib/app-api/contract-today";
import { BATCH_LABEL, clock, dayShort, instantClock } from "@/components/clinic/format";
import { giveDayHref } from "@/lib/admin/today-rows";
import { TOPICS } from "@/lib/calls/words";
import { addDays, localDate } from "@/lib/clinic/time";

/**
 * The website's words for admin Today. The queue itself is the phone app's
 * (load.ts), so both count and show the same things; here each card only
 * becomes one row: who, what, the page that holds exactly it, and the one
 * yes that needs no reading first. Pure.
 */

export type QueueRow = {
  key: string;
  title: string;
  /** What it is and when. */
  meta: string;
  href: string;
  icon: string;
  /** Needs an answer today, or its time is over. */
  urgent: "Late" | "Today" | null;
  /** The one yes, when nothing has to be read first. The student hears of it after ten seconds. */
  act: { label: string; say: string; body: Record<string, unknown> } | null;
};

type At = Pick<AdminTodayData, "now" | "today">;

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const first = (name: string | null | undefined) => (name ?? "").trim().split(/\s+/)[0] || "the student";
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
function near(date: string, today: string): string {
  return date === today ? "today" : date === addDays(today, 1) ? "tomorrow" : date === addDays(today, -1) ? "yesterday" : dayShort(date);
}
const opdOf = (d: { date: string; batch: "morning" | "evening" }, today: string) => `${BATCH_LABEL[d.batch]} OPD, ${near(d.date, today)}`;

/** Its last moment has passed, or comes today. */
export function urgentOf(c: TodayCard, d: At): QueueRow["urgent"] {
  if (!c.by) return null;
  if (Date.parse(c.by) < Date.parse(d.now)) return "Late";
  return localDate(Date.parse(c.by)) === d.today ? "Today" : null;
}

/** Late and today first, then the order of the app. Places 1 and 2 (a session nobody started, a private concern) stay on top. */
export function lateFirst(cards: readonly TodayCard[], d: At): TodayCard[] {
  const rank = (c: TodayCard) => (c.place <= 2 ? 0 : urgentOf(c, d) ? 1 : 2);
  return cards.map((c, i) => ({ c, i, r: rank(c) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.c);
}

/** The page that holds exactly this. */
export function hrefOf(c: TodayCard): string {
  const cohort = c.batch ? `?cohort=${c.batch.id}` : "";
  switch (c.kind) {
    case "sessionStart":
    case "opdDay":
    case "cancelledOpd":
    case "leftEarly":
      return `/admin/clinic/session/${c.about.sessionId}`;
    case "concern":
      return `/admin/doubts/${c.about.doubtId}`;
    case "leave":
      return `/admin/clinic/requests${cohort}#${c.about.opd ? "opd" : "leave"}`;
    case "dayChange":
      return `/admin/clinic/requests${cohort}#opd`;
    case "online":
      return `/admin/clinic/requests${cohort}#online`;
    case "call":
    case "callAfter":
      return "/admin/calls";
    case "freeSeat":
      return `/admin/clinic/opd-day?cohort=${c.batch?.id ?? ""}&date=${c.about.day.date}&batch=${c.about.day.batch}`;
    case "paper":
      if (c.about.source === "visit" && c.about.sessionId) return `/admin/clinic/session/${c.about.sessionId}`;
      return `/admin/clinic/opd-board/papers${cohort}${cohort ? "&" : "?"}paper=${c.key.slice("paper:".length)}`;
    case "needsDay":
      return giveDayHref(c.batch?.id ?? null, c.who?.userId ?? "");
    case "doubtReport":
      return c.about.doubtId ? `/admin/doubts/${c.about.doubtId}?view=reported` : "/admin/doubts?view=reported";
    case "letter":
      return "/admin/credentials/requests";
    case "task":
      return `/admin/submissions/review/${c.about.submissionId}`;
    case "written":
      return `/admin/submissions/written/${c.about.answerId}`;
    case "emails":
      return "/admin/emails?folder=failed";
    case "deletion":
      return "/admin/remove";
  }
}

const LETTER = { letter: "a letter", certificate: "a printed certificate", data: "a copy of their data" } as const;

function wordsOf(c: TodayCard, d: At): { icon: string; title: string; meta: (string | null)[] } {
  const who = c.who?.name?.trim() || "A student";
  const { today } = d;
  switch (c.kind) {
    case "sessionStart":
      return { icon: "calendar", title: `${c.about.title} is not started`, meta: [`Since ${clock(c.about.start)}`, `${plural(c.about.expected, "student")} cannot scan yet`] };
    case "concern":
      // Never a name and never the words, before it is opened.
      return { icon: "shieldCheck", title: c.about.again ? "A student wrote again, in private" : "A private concern", meta: ["Open to read it"] };
    case "leave":
      return { icon: "calendarOff", title: c.about.early ? `${who} wants to leave early` : c.about.source === "range" ? `${who} needs days off` : `${who} cannot come${c.about.date ? ` ${near(c.about.date, today)}` : ""}`, meta: [c.about.what, c.about.reason, c.about.leaves?.over ? `All ${c.about.leaves.allowance} leaves are used` : null, c.about.partners?.length ? `Travels with ${c.about.partners.join(", ")}` : null] };
    case "dayChange":
      return { icon: "calendar", title: `${who} wants another OPD day`, meta: [c.about.from ? `Cannot come ${near(c.about.from.date, today)}` : c.about.what, c.about.reason, c.about.free?.length === 0 ? "No free day found" : null, c.about.partners ? `Travels with ${c.about.partners.names}` : null] };
    case "online":
      return { icon: "play", title: `${who} wants to join online`, meta: [c.about.what, c.about.date ? cap(near(c.about.date, today)) : null, c.about.reason] };
    case "call":
      return { icon: "phone", title: `Call ${who} at ${instantClock(c.about.startsAt)}`, meta: [TOPICS[c.about.topic], c.about.reason] };
    case "callAfter":
      return { icon: "phone", title: `Did you speak to ${who}?`, meta: [`The call was ${near(localDate(Date.parse(c.about.startsAt)), today)} at ${instantClock(c.about.startsAt)}`] };
    case "freeSeat":
      return { icon: "calendar", title: "A seat is free", meta: [opdOf(c.about.day, today)] };
    case "paper":
      if (c.about.noCase) return { icon: "stethoscope", title: `${who} went, got no case`, meta: [c.about.batch ? opdOf({ date: c.about.date, batch: c.about.batch }, today) : null, c.about.noCase.note, c.about.reached?.reachedAt ? `Reached ${instantClock(c.about.reached.reachedAt)}` : "Did not tap reached"] };
      return { icon: "fileCheck", title: `${who} sent ${plural(c.about.cases, "case")}`, meta: [c.about.batch ? opdOf({ date: c.about.date, batch: c.about.batch }, today) : `Done outside the OPD, ${near(c.about.date, today)}`, c.about.check?.found.length || c.about.check?.scan ? "Look for names first" : null, c.batch?.ended ? `${c.batch.name} has ended` : null] };
    case "opdDay":
      return { icon: "stethoscope", title: `${plural(c.about.people.length, "student has", "students have")} sent no papers`, meta: [opdOf(c.about.day, today)] };
    case "cancelledOpd":
      return { icon: "calendarOff", title: `${plural(c.about.people.length, "student needs", "students need")} a new OPD day`, meta: [`${opdOf(c.about.day, today)}, is cancelled`, c.about.blocked] };
    case "needsDay":
      return { icon: "calendar", title: `${who} has no OPD day`, meta: [c.about.dates.length ? `${cap(near(c.about.dates[0]!, today))} was taken off` : "A day was taken off"] };
    case "doubtReport":
      return { icon: "doubt", title: c.about.isAnswer ? "An answer was reported" : "A doubt was reported", meta: [c.about.reason, c.about.title] };
    case "leftEarly":
      return { icon: "clock", title: `${who} left at ${instantClock(c.about.leftAt)}`, meta: [`${c.about.title}, planned until ${clock(c.about.end)}`, c.about.reason] };
    case "letter":
      return { icon: "award", title: `${who} needs ${LETTER[c.about.type]}`, meta: [c.about.neededBy ? `By ${near(c.about.neededBy, today)}` : null, c.about.purpose, c.about.addressedTo] };
    case "task":
      return { icon: "clipboardCheck", title: `${who}: ${c.about.task}`, meta: [c.about.lecture, c.about.redoCount ? "Sent again" : null, c.about.late ? "Handed in late" : null] };
    case "written":
      return { icon: "clipboardCheck", title: `${who}: ${c.about.question}`, meta: ["Written answer to mark"] };
    case "emails":
      return { icon: "mail", title: `${plural(c.about.count, "email")} did not arrive`, meta: ["Send again or correct the address"] };
    case "deletion":
      return { icon: "user", title: `${who} wants the account deleted`, meta: [c.about.reason, c.about.certificates ? `${plural(c.about.certificates, "certificate")} would stop working` : null] };
  }
}

/** What the yes is called. Null: this one is opened first (papers, tasks, calls, new days for many). */
function yesWord(c: TodayCard, a: TodayAction, today: string): { label: string; say: string } | null {
  switch (c.kind) {
    case "leave":
      return { label: c.about.leaves?.over ? "Accept anyway" : "Accept", say: "Accepted" };
    case "online":
      return { label: "Allow online", say: "Online is allowed" };
    case "dayChange": {
      // A day nobody has seen is never given with one press (the card says so: `swipe`).
      if (!c.swipe) return null;
      const day = c.about.free?.[0];
      if (!day) return { label: a.key === "together" ? "Move both" : "Accept", say: "Accepted" };
      return { label: `${a.key === "together" ? "Move both to" : "Move to"} ${near(day.date, today)}, ${day.batch}`, say: "Day changed" };
    }
    case "letter":
      return c.about.type === "letter" ? { label: "Start the letter", say: "Accepted" } : { label: c.about.type === "certificate" ? "Accept" : "Allow the download", say: "Accepted" };
    case "freeSeat":
      return { label: `Give it to ${first(c.about.suggest[0]?.name)}`, say: "Day given" };
    case "needsDay": {
      const day = c.about.free?.[0];
      return day ? { label: `Give ${near(day.date, today)}, ${day.batch}`, say: "Day given" } : null;
    }
    case "leftEarly":
      return { label: "Fine", say: "That is fine" };
    case "opdDay":
      return { label: "Ask again", say: "Asked again" };
    default:
      return null;
  }
}

export function queueRow(c: TodayCard, d: At): QueueRow {
  const w = wordsOf(c, d);
  const main = c.actions.find((a) => a.main && a.undo === "hold" && a.body && !a.asks?.length);
  const yes = main && !c.readFirst.length ? yesWord(c, main, d.today) : null;
  return { key: c.key, title: w.title, meta: w.meta.filter(Boolean).join(". "), href: hrefOf(c), icon: w.icon, urgent: urgentOf(c, d), act: yes ? { ...yes, body: main!.body! } : null };
}

export const queueRows = (d: AdminTodayData): QueueRow[] => lateFirst(d.cards, d).map((c) => queueRow(c, d));

const PART: Record<TodayMissing["part"], string> = {
  sessionStart: "Sessions to start", concern: "Private concerns", leave: "Leaves", dayChange: "Day changes", online: "Online requests", call: "Calls", callAfter: "Calls to write down", freeSeat: "Free seats", paper: "Case papers", opdDay: "OPDs to finish", cancelledOpd: "Cancelled OPDs", needsDay: "Students without an OPD day", doubtReport: "Reported doubts", leftEarly: "Early leavings", letter: "Letters and certificates", task: "Submitted work", written: "Written answers", emails: "Failed emails", deletion: "Requests to delete an account",
  live: "Today's sessions", later: "What you put off", done: "What is done today", enquiries: "New enquiries", batches: "The batches",
};
/** Parts that could not be read, each named once. Never a silent zero. */
export const missingWords = (list: readonly TodayMissing[]): string[] => [...new Set(list.map((m) => `${PART[m.part]}${m.batch ? ` of ${m.batch.name}` : ""}`))];

/** Who is there: marked for a class. For an OPD also who said they have reached, which is never attendance. */
export function liveCount(l: TodayLive): { due: number; came: number; reached: number } {
  return { due: Math.max(0, l.counts.expected - l.counts.onLeave), came: l.counts.in, reached: l.people.filter((p) => p.reachedAt).length };
}
