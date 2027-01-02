import type { TodayDay, TodayKind, TodayMissing } from "@/api/contract-today";
import { TOPICS } from "@/calls/words";
import { addDays, dayWords, timeWords } from "@/next/kit/date";
import type { IconName } from "@/next/kit";
import type { ActionKey, Card, CardAction, CardOf, Live, TodayData } from "@/next/api/today";

/** Every word of Kavya's Today: titles, the sentence on top, what each card says, its buttons and the ready reasons. */

/* ------------------------------------------------------------ time */

const india = (iso: string) => new Date(Date.parse(iso) + 330 * 60_000).toISOString();
export const dayOf = (iso: string): string => india(iso).slice(0, 10);
export const clockOf = (iso: string): string => india(iso).slice(11, 16);
/** "4:52 pm". */
export const short = (iso: string): string => timeWords(clockOf(iso));
/** "today", "tomorrow", "yesterday", else "on Wed 30 Dec". */
export function near(date: string, today: string, on = "on "): string {
  if (date === today) return "today";
  if (date === addDays(today, 1)) return "tomorrow";
  if (date === addDays(today, -1)) return "yesterday";
  return `${on}${dayWords(date, true, today)}`;
}
export const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
export function ago(iso: string, now: string): string {
  const min = Math.round((Date.parse(now) - Date.parse(iso)) / 60_000);
  if (min < 2) return "just now";
  if (min < 60) return `${min} minutes ago`;
  if (dayOf(iso) === dayOf(now)) return min < 100 ? "1 hour ago" : `${Math.round(min / 60)} hours ago`;
  return `${near(dayOf(iso), dayOf(now))}, ${timeWords(clockOf(iso))}`;
}
/** The title above lines that follow each other, as in every list of notices. */
export function groupOf(iso: string | null, today: string): string {
  const day = iso ? dayOf(iso) : "";
  return !day ? "Earlier" : day >= today ? "Today" : day === addDays(today, -1) ? "Yesterday" : day > addDays(today, -7) ? "This week" : "Earlier";
}
/** "Sat 2 January, morning" */
export const seatWords = (d: TodayDay, today: string): string => `${cap(near(d.date, today, ""))}, ${d.batch}`;
/** "Sat 2": the month is on the card above the button. */
export const seatShort = (d: TodayDay, today: string): string => cap(near(d.date, today, "")).replace(/^([A-Z][a-z]{2} \d+) .*/, "$1");
export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const firstName = (name: string | null | undefined): string => (name ?? "").trim().split(/\s+/)[0] || "The student";
export const nameOf = (c: Pick<Card, "who">): string => c.who?.name?.trim() || "A student";
export function names(all: string[], most = 3): string {
  const list = all.length > most ? [...all.slice(0, most - 1), `${all.length - most + 1} more`] : all;
  return list.length < 2 ? (list[0] ?? "") : `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}`;
}

/* ----------------------------------------------------------- kinds */

export const KIND: Record<TodayKind, { icon: IconName; one: string; many: string }> = {
  sessionStart: { icon: "people", one: "session to start", many: "sessions to start" },
  concern: { icon: "lock", one: "private concern", many: "private concerns" },
  leave: { icon: "leave", one: "leave", many: "leaves" },
  dayChange: { icon: "calendar", one: "day change", many: "day changes" },
  online: { icon: "video", one: "online request", many: "online requests" },
  call: { icon: "phone", one: "call", many: "calls" },
  callAfter: { icon: "phone", one: "call to write down", many: "calls to write down" },
  freeSeat: { icon: "seat", one: "free seat", many: "free seats" },
  paper: { icon: "paper", one: "paper", many: "papers" },
  opdDay: { icon: "clinic", one: "OPD to finish", many: "OPDs to finish" },
  cancelledOpd: { icon: "calendar", one: "cancelled OPD", many: "cancelled OPDs" },
  needsDay: { icon: "calendar", one: "without an OPD day", many: "without an OPD day" },
  doubtReport: { icon: "warn", one: "reported doubt", many: "reported doubts" },
  leftEarly: { icon: "door", one: "early leaving", many: "early leavings" },
  letter: { icon: "certificate", one: "letter", many: "letters" },
  task: { icon: "book", one: "task", many: "tasks" },
  written: { icon: "pen", one: "written answer", many: "written answers" },
  emails: { icon: "mail", one: "email problem", many: "email problems" },
  deletion: { icon: "trash", one: "wish to delete an account", many: "wishes to delete an account" },
};
/** The order of the plan: what must be known first stands first. */
export const KINDS = Object.keys(KIND) as TodayKind[];
/** What a student asked for. From a notice about it ("first=requests") these stand before the rest. */
const ASKED: ReadonlySet<TodayKind> = new Set<TodayKind>(["leave", "dayChange", "online"]);
export const isAsked = (c: { kind: TodayKind }): boolean => ASKED.has(c.kind);
export const askedFirst = <C extends { kind: TodayKind }>(list: readonly C[]): C[] => [...list.filter(isAsked), ...list.filter((c) => !isAsked(c))];
export const kindTitle = (k: TodayKind): string => cap(KIND[k].many);

/* ---------------------------------------------------- the top of Today */

const liveNow = (d: TodayData) => d.live.find((l) => l.state === "now");
export const inside = (l: Live): number => l.people.filter((p) => (l.type === "opd" ? p.reachedAt : p.state === "in" || p.state === "out")).length;
/** Somebody tapped "I have reached". */
export const reached = (l: Live): boolean => l.people.some((p) => p.reachedAt);
export const due = (l: Live): number => l.people.filter((p) => p.state !== "off" && p.state !== "leave").length;

/** The one line under Today. It says the same number as the tab; what is true now decides, the first that fits wins. */
export function newsOf(d: TodayData, me: string): string {
  const n = d.counts.waiting;
  const by = d.counts.dueToday;
  if (n) return `${n} ${n === 1 ? "waits" : "wait"} for you${by?.count ? `, ${by.count >= n ? "" : "some "}before ${timeWords(clockOf(by.last))}` : ""}`;
  const l = liveNow(d);
  if (l && (l.type === "session" || reached(l))) return `Nothing waits. ${inside(l)} of ${due(l)} ${l.type === "opd" ? "have reached" : "are in"}`;
  const hour = Number(clockOf(d.now).slice(0, 2));
  const { count } = d.done;
  if (count && (hour >= 16 || d.live.some((x) => x.type === "opd" && x.state === "over"))) return `Good evening, ${firstName(me)}. ${closing(count, d.counts.laterTomorrow)}`;
  const next = d.live.find((x) => x.state === "next");
  return next ? `Nothing waits for you. Next: ${next.title} ${near(next.date, d.today)} at ${timeWords(next.start)}` : "Nothing waits for you";
}
export const closing = (done: number, away: number): string => (away ? `${done} done, ${away} ${away === 1 ? "waits" : "wait"} for tomorrow` : `${done} done`);

const PART: Partial<Record<TodayMissing["part"], string>> = { live: "Today’s OPD and sessions", later: "What you put off", done: "What is done today", enquiries: "New enquiries", batches: "The batches" };
export function missingLine(m: TodayMissing): string {
  const what = PART[m.part] ?? kindTitle(m.part as TodayKind);
  return `${what}${m.batch ? ` of ${m.batch.name}` : ""} could not be read.`;
}

/* ------------------------------------------------------- what a card says */

export type Said = {
  icon: IconName;
  /** Small, above the title. */
  kind: string;
  title: string;
  /** When and where, in one line. */
  sub: string;
  /** The person's own words. */
  quote?: string | null;
  /** The facts that decide it. */
  facts: { icon: IconName; text: string; tone?: "careful" | "problem" | "good" }[];
};
const TYPE = { letter: "a letter", certificate: "a printed certificate", data: "a copy of the data" } as const;

export function said(c: Card, d: Pick<TodayData, "now" | "today">): Said {
  const { today, now } = d;
  const who = nameOf(c);
  const first = firstName(c.who?.name);
  const k = KIND[c.kind];
  const sent = c.since ? cap(ago(c.since, now)) : "";
  const base = { icon: k.icon, facts: [] as Said["facts"] };
  switch (c.kind) {
    case "sessionStart":
      return { ...base, kind: "Session", title: `${c.about.title} is not started`, sub: `Since ${timeWords(c.about.start)}${c.about.place ? `, ${c.about.place}` : ""}`, facts: [{ icon: "people", text: `${plural(c.about.expected, "student")} cannot scan before you start it` }] };
    case "concern":
      return { ...base, kind: "Private", title: c.about.again ? "A student wrote again, in private" : "A private concern from a student", sub: sent, facts: [{ icon: "lock", text: "Only the VIBHA team can read it" }] };
    case "leave": {
      const a = c.about;
      const day = a.date ? near(a.date, today) : null;
      const l = a.leaves;
      return {
        ...base,
        kind: a.opd ? "OPD leave" : "Leave",
        title: a.early ? `${who} wants to leave early${day ? ` ${day}` : ""}` : a.source === "range" ? `${who} needs days off` : `${who} cannot come${day ? ` ${day}` : ""}`,
        sub: a.what,
        quote: a.reason,
        facts: [
          ...(l ? [l.over ? { icon: "warn" as const, text: `All ${l.allowance} leaves are used. This is one more than allowed`, tone: "careful" as const } : { icon: "list" as const, text: l.uses ? `${l.used} of ${l.allowance} leaves used. This takes ${l.uses} more` : "This takes no leave" }] : []),
          ...(a.partners === null ? [{ icon: "people" as const, text: "Could not check who travels along" }] : a.partners.length ? [{ icon: "people" as const, text: `Travels with ${names(a.partners)}. After your yes the app asks: come alone, or move too?` }] : []),
        ],
      };
    }
    case "dayChange": {
      const a = c.about;
      return {
        ...base,
        kind: "Day change",
        title: `${who} wants another day`,
        sub: a.from ? `Cannot come ${near(a.from.date, today)}, ${a.from.batch}` : a.what,
        quote: a.reason,
        facts: [
          ...(a.partners ? [{ icon: "people" as const, text: `Travels with ${a.partners.names}. Both move` }] : []),
          ...(a.free === null && a.from ? [{ icon: "calendar" as const, text: "The free days could not be read" }] : a.free?.length === 0 ? [{ icon: "calendar" as const, text: "No free day found", tone: "careful" as const }] : []),
        ],
      };
    }
    case "online":
      return { ...base, kind: "Online", title: `${who} wants to join online`, sub: c.about.date ? `${c.about.what}, ${near(c.about.date, today)}${c.about.start ? ` at ${timeWords(c.about.start)}` : ""}` : c.about.what, quote: c.about.reason };
    case "call":
      return { ...base, kind: "Call", title: `Call ${first} at ${timeWords(clockOf(c.about.startsAt))}`, sub: `${TOPICS[c.about.topic] ?? "Something else"}, ${c.about.minutes} minutes`, quote: c.about.reason, facts: c.about.note ? [{ icon: "pen", text: c.about.note }] : [] };
    case "callAfter":
      return { ...base, kind: "Call", title: `Did you speak to ${first}?`, sub: `The call was ${near(dayOf(c.about.startsAt), today)} at ${timeWords(clockOf(c.about.startsAt))}`, quote: c.about.reason, facts: c.about.note ? [{ icon: "pen", text: c.about.note }] : [] };
    case "freeSeat":
      return { ...base, kind: "Free seat", title: `A seat is free ${near(c.about.day.date, today)}, ${c.about.day.batch}`, sub: c.about.coming.length ? `${names(c.about.coming.map((x) => firstName(x.name)))} ${c.about.coming.length === 1 ? "comes" : "come"} that day` : "Nobody comes that day yet", facts: [{ icon: "clock", text: "You can fill it until the evening before" }] };
    case "paper": {
      const a = c.about;
      const r = a.reached;
      if (a.noCase)
        return {
          ...base,
          icon: "clinic",
          kind: "Went, got no case",
          title: `${who} got no case`,
          sub: `${cap(a.batch ?? "")} OPD, ${dayWords(a.date, true, today)}`.trim(),
          ...(a.noCase.note ? { quote: a.noCase.note } : {}),
          facts: [
            r?.reachedAt ? { icon: "pin" as const, text: `Reached ${short(r.reachedAt)}${r.leftAt ? `, left ${short(r.leftAt)}` : ""}` } : { icon: "pin" as const, text: "Did not tap “I have reached”" },
            ...(a.progress ? [{ icon: "list" as const, text: `Has ${a.progress.done} of ${a.progress.total} cases. That stays` }] : []),
            ...(c.batch?.ended ? [{ icon: "info" as const, text: `${c.batch.name} has ended` }] : []),
            ...(a.sentAt ? [{ icon: "clock" as const, text: `Sent ${ago(a.sentAt, now)}` }] : []),
          ],
        };
      return {
        ...base,
        kind: "Case papers",
        title: `${who}, ${plural(a.cases, "case")}`,
        sub: `${a.source === "offline" ? "Case done outside the OPD" : `${cap(a.batch ?? "")} OPD`.trim()}, ${dayWords(a.date, true, today)}`,
        facts: [
          ...(r?.reachedAt ? [{ icon: "pin" as const, text: `Reached ${short(r.reachedAt)}${r.leftAt ? `, left ${short(r.leftAt)}` : ""}` }] : []),
          ...(a.progress ? [{ icon: "list" as const, text: `Has ${a.progress.done} of ${a.progress.total} cases` }] : []),
          ...(a.check?.same ? [{ icon: "paper" as const, text: a.check.same, tone: "careful" as const }] : []),
          ...(a.check?.found.length ? [{ icon: "warn" as const, text: `${cap(names(a.check.found.map((f) => FOUND[f] ?? "something")))} may be visible. Please look`, tone: "careful" as const }] : a.check?.scan ? [{ icon: "eye" as const, text: "These are photos, so nobody has checked them for names", tone: "careful" as const }] : []),
          ...(c.batch?.ended ? [{ icon: "info" as const, text: `${c.batch.name} has ended` }] : []),
          ...(a.sentAt ? [{ icon: "clock" as const, text: `Sent ${ago(a.sentAt, now)}` }] : []),
        ],
      };
    }
    case "opdDay":
      return { ...base, kind: "OPD without papers", title: `${plural(c.about.people.length, "student has", "students have")} not sent papers`, sub: `${cap(c.about.day.batch)} OPD, ${dayWords(c.about.day.date, true, today)}`, facts: [{ icon: "clock", text: "This stays here until you decide" }] };
    case "cancelledOpd":
      return { ...base, kind: "Cancelled OPD", title: `${plural(c.about.people.length, "student needs", "students need")} a new day`, sub: `${c.about.title}, ${dayWords(c.about.day.date, true, today)}, is cancelled`, facts: c.about.blocked ? [{ icon: "warn", text: c.about.blocked, tone: "careful" }] : [{ icon: "calendar", text: "The app found these days. You can change each one" }] };
    case "needsDay":
      return { ...base, kind: "No OPD day", title: `${who} has no OPD day`, sub: c.about.dates.length ? `The day ${near(c.about.dates[0]!, today)} was taken off` : "A day was taken off", facts: c.about.free === null ? [{ icon: "calendar", text: "The free days could not be read" }] : c.about.free.length ? [] : [{ icon: "calendar", text: "No free day found", tone: "careful" }] };
    case "doubtReport":
      return { ...base, kind: "Reported", title: c.about.isAnswer ? "An answer was reported" : "A doubt was reported", sub: `Written by ${who}`, quote: c.about.text, facts: [{ icon: "warn", text: `Reported because: ${c.about.reason}`, tone: "careful" }, ...(c.about.title ? [{ icon: "message" as const, text: `In “${c.about.title}”` }] : [])] };
    case "leftEarly":
      return { ...base, kind: "Left early", title: `${first} left at ${timeWords(clockOf(c.about.leftAt))}`, sub: `${c.about.title}, planned until ${timeWords(c.about.end)}`, quote: c.about.reason, facts: c.about.inAt ? [{ icon: "clock", text: `Was in since ${timeWords(clockOf(c.about.inAt))}` }] : [] };
    case "letter": {
      const a = c.about;
      const s = a.standing;
      return {
        ...base,
        kind: a.type === "letter" ? "Letter" : a.type === "certificate" ? "Printed certificate" : "Data copy",
        title: `${who} needs ${TYPE[a.type]}${a.neededBy ? ` by ${dayWords(a.neededBy, true, today)}` : ""}`,
        sub: [a.purpose, a.addressedTo].filter(Boolean).join(", ") || `Asked ${c.since ? ago(c.since, now) : "before"}`,
        quote: a.words,
        facts: [
          ...(s?.cases ? [{ icon: "list" as const, text: `${s.cases.done} of ${s.cases.needed} cases done` }] : []),
          ...(s?.attendance ? [{ icon: "people" as const, text: `Came to ${s.attendance.percent}% of the sessions, ${s.attendance.needed}% is needed`, ...(s.attendance.percent < s.attendance.needed ? { tone: "careful" as const } : {}) }] : []),
          ...(a.delivery ? [{ icon: "send" as const, text: a.delivery === "post" ? "Comes by post" : "Will be picked up" }] : []),
        ],
      };
    }
    case "task":
      return { ...base, kind: c.about.redoCount ? "Task, sent again" : "Task", title: `${who}: ${c.about.task}`, sub: c.about.lecture, quote: c.about.text, facts: [...(c.about.late ? [{ icon: "late" as const, text: "Handed in late", tone: "careful" as const }] : []), ...(c.about.note ? [{ icon: "message" as const, text: c.about.note }] : []), ...(c.about.sameLecture > 1 ? [{ icon: "book" as const, text: `${c.about.sameLecture - 1} more for the same lecture` }] : [])] };
    case "written":
      return { ...base, kind: "Written answer", title: c.about.question, sub: `${who}, ${ago(c.about.sentAt, now)}`, facts: c.about.photos ? [{ icon: "photo", text: `${plural(c.about.photos, "photo")} of the answer` }] : [] };
    case "emails":
      return { ...base, kind: "Emails", title: `${plural(c.about.count, "email")} did not arrive`, sub: `Since ${c.since ? near(dayOf(c.since), today) : "today"}` };
    case "deletion":
      return { ...base, kind: "Delete an account", title: `${who} wants the account deleted`, sub: `Asked ${c.since ? ago(c.since, now) : "before"}`, quote: c.about.reason, facts: c.about.certificates ? [{ icon: "certificate", text: `${plural(c.about.certificates, "certificate")} would stop working`, tone: "careful" }] : [] };
  }
}
const FOUND: Record<string, string> = { phone: "a phone number", email: "an email address", id: "an ID number", name: "a name" };

/** One line about a card, for lists: "Kabir Mehta" and "OPD leave, tomorrow". */
export function brief(c: Card, d: Pick<TodayData, "now" | "today">): { title: string; sub: string; icon: IconName } {
  const s = said(c, d);
  if (c.kind === "leave" || c.kind === "online" || c.kind === "dayChange") {
    const date = c.kind === "dayChange" ? c.about.from?.date : c.about.date;
    return { title: nameOf(c), sub: `${s.kind}${date ? `, ${near(date, d.today, "")}` : ""}`, icon: s.icon };
  }
  if (c.kind === "paper") return { title: nameOf(c), sub: `${c.about.noCase ? "No case" : plural(c.about.cases, "case")}, sent ${c.about.sentAt ? ago(c.about.sentAt, d.now) : "before"}`, icon: s.icon };
  return { title: s.title, sub: s.sub, icon: s.icon };
}

/** "20 minutes", "5 hours", "3 days". */
export function waited(since: string, now: string): string {
  const min = Math.max(0, Math.round((Date.parse(now) - Date.parse(since)) / 60_000));
  if (min < 60) return min < 2 ? "a moment" : `${min} minutes`;
  return min < 24 * 60 ? plural(Math.min(23, Math.round(min / 60)), "hour") : plural(Math.round(min / 1440), "day");
}
const start = (t: string | null | undefined, n = 90): string => {
  const s = (t ?? "").replace(/\s+/g, " ").trim();
  return s.length > n ? `${s.slice(0, n).replace(/\s\S*$/, "")} …` : s;
};
/** One waiting thing as a line of the list: who, what kind, the first words, how long, and whether it is urgent. */
export type Line = { icon: IconName; title: string; kind: string; words: string; waits: string | null; urgent: string | null };
export function lineOf(c: Card, d: Pick<TodayData, "now" | "today">): Line {
  const s = said(c, d);
  const late = c.since ? Date.parse(d.now) - Date.parse(c.since) >= 3 * 86_400_000 : false;
  const waits = c.since && c.kind !== "sessionStart" ? `Waits ${waited(c.since, d.now)}` : null;
  const by = c.by && c.by > d.now ? dayOf(c.by) : null;
  const urgent = c.kind === "sessionStart" ? "Now" : c.back ? "You asked for this now" : by === d.today ? `Before ${timeWords(clockOf(c.by!))}` : by === addDays(d.today, 1) ? `Before ${timeWords(clockOf(c.by!))} tomorrow` : c.kind === "concern" ? "Read this first" : late ? waits : null;
  const line = (title: string, kind: string, words: string | null | undefined): Line => ({ icon: s.icon, title, kind, words: start(words), waits: urgent === waits ? null : waits, urgent });
  switch (c.kind) {
    // Never a word of it, and no name: the list can be seen by whoever stands beside him.
    case "concern":
      return line("Private concern", c.about.again ? "A student wrote again" : "From a student", "");
    case "leave":
    case "online":
    case "dayChange": {
      const date = c.kind === "dayChange" ? c.about.from?.date : c.about.date;
      return line(nameOf(c), `${s.kind}${date ? `, ${near(date, d.today, "")}` : ""}`, c.about.reason);
    }
    case "paper":
      if (c.about.noCase) return line(nameOf(c), "Went, got no case", c.about.noCase.note ?? `${cap(c.about.batch ?? "")} OPD, ${dayWords(c.about.date, true, d.today)}`.trim());
      return line(nameOf(c), `${plural(c.about.cases, "case")} to read`, `${c.about.source === "offline" ? "Done outside the OPD" : `${cap(c.about.batch ?? "")} OPD`.trim()}, ${dayWords(c.about.date, true, d.today)}`);
    case "task":
      return line(nameOf(c), "Task", [c.about.task, c.about.text].filter(Boolean).join(": "));
    case "written":
      return line(nameOf(c), "Written answer", c.about.question);
    case "letter":
      return line(nameOf(c), s.kind, c.about.words || c.about.purpose);
    case "call":
      return line(nameOf(c), `Call at ${timeWords(clockOf(c.about.startsAt))}`, c.about.reason);
    case "callAfter":
      return line(nameOf(c), "Did you speak?", s.sub);
    case "doubtReport":
      return line(nameOf(c), c.about.isAnswer ? "Reported answer" : "Reported doubt", c.about.text);
    case "leftEarly":
      return line(nameOf(c), `Left early at ${timeWords(clockOf(c.about.leftAt))}`, c.about.reason);
    case "deletion":
      return line(nameOf(c), "Wants the account deleted", c.about.reason);
    default:
      return line(s.title, s.kind, s.sub);
  }
}

/* ------------------------------------------------------------ buttons */

/** The word on a button. `day`: the free day that is chosen on the card. */
export function buttonWord(c: Card, a: CardAction, day: TodayDay | null, today: string): string {
  switch (a.key) {
    case "start":
      return "Start session";
    case "read":
      return c.kind === "concern" ? "Read it" : c.kind === "written" ? "Read it all" : "Open it";
    case "approve":
      if (c.kind === "leave" && c.about.leaves?.over) return "Accept anyway";
      if (c.kind === "online") return "Allow online";
      if (c.kind === "letter") return c.about.type === "letter" ? "Start the letter" : c.about.type === "certificate" ? "Accept printing" : "Allow the download";
      return c.kind === "dayChange" && day ? `Move to ${seatShort(day, today)}` : "Accept";
    case "together":
      return day ? `Move both to ${seatShort(day, today)}` : "Move both";
    case "give":
      if (a.asks?.includes("person")) return "Someone else";
      return c.kind === "freeSeat" ? `Give it to ${firstName(c.about.suggest[0]?.name)}` : day ? `Give ${seatShort(day, today)}` : "Give a day";
    case "otherDay":
      return "Another day";
    case "accept":
      return c.kind === "paper" && !c.about.noCase ? `Accept ${plural(c.about.cases, "case")}` : "Accept";
    case "delete":
      return "Delete";
    case "confirm":
      return "Give these days";
    default:
      return WORD[a.key];
  }
}
const WORD: Record<Exclude<ActionKey, "start" | "read" | "approve" | "together" | "give" | "otherDay" | "accept" | "delete" | "confirm">, string> = {
  decline: "Decline",
  callDone: "Yes, done",
  callMissed: "Did not pick up",
  callNote: "Add a note",
  callCancel: "Cancel the call",
  sendBack: "Send back",
  askAgain: "Ask again",
  hide: "Hide it",
  leaveIt: "Leave it",
  redo: "Send back",
  refuse: "Not accepted",
  mark: "Send marks",
  sendAgain: "Send again",
  correct: "Correct the address",
  clear: "Clear the list",
  keep: "Keep the account",
  fine: "Fine",
  remind: "Ask again",
  moreDays: "2 more days",
  absent: "Absent",
  noPatient: "0 cases that day",
  leaveEmpty: "Leave it empty",
};

/** What the Undo bar says: the word, and who hears what. */
export function doneWords(c: Card, a: CardAction): { word: string; note: string } {
  const first = firstName(c.who?.name);
  const hears = `${first} hears it in 10 seconds`;
  switch (a.key) {
    case "approve":
      return { word: c.kind === "online" ? "Online is allowed" : "Accepted", note: hears };
    case "together":
      return { word: "Both move", note: "Both hear it in 10 seconds" };
    case "give":
    case "otherDay":
      return { word: "Day given", note: hears };
    case "decline":
      return { word: "Declined", note: hears };
    case "accept":
      return { word: "Accepted", note: c.kind === "paper" && c.about.noCase ? `Present, with 0 cases. ${hears}` : c.kind === "paper" ? `${plural(c.about.cases, "case")} count${c.about.cases === 1 ? "s" : ""}. ${hears}` : hears };
    case "sendBack":
      return { word: "Sent back", note: hears };
    case "confirm":
      return { word: "New days given", note: "They hear it in 10 seconds" };
    case "remind":
    case "askAgain":
      return { word: "Asked again", note: "The message goes in 10 seconds" };
    case "callDone":
      return { word: "Written down", note: `You spoke to ${first}` };
    case "callMissed":
      return { word: "Did not pick up", note: `${first} is told in 10 seconds` };
    case "callNote":
      return { word: "Note saved", note: "Only you can read it" };
    case "callCancel":
      return { word: "Call cancelled", note: hears };
    case "hide":
      return { word: "Hidden", note: "Students do not see it now" };
    case "leaveIt":
      return { word: "Left as it is", note: "The report is closed" };
    case "redo":
      return { word: "Sent back to redo", note: hears };
    case "refuse":
      return { word: "Not accepted", note: hears };
    case "mark":
      return { word: "Marks sent", note: hears };
    case "sendAgain":
      return { word: "Sending again", note: "The emails go in 10 seconds" };
    case "clear":
      return { word: "List cleared", note: "Nothing is sent" };
    case "correct":
      return { word: "Address saved", note: "It is also the new login" };
    case "keep":
      return { word: "The account stays", note: hears };
    case "fine":
      return { word: "That is fine", note: "Nobody is told" };
    case "moreDays":
      return { word: "2 more days", note: hears };
    case "absent":
      return { word: "Marked absent", note: hears };
    case "noPatient":
      return { word: "0 cases, present", note: hears };
    case "leaveEmpty":
      return { word: "The seat stays empty", note: "Nobody is told" };
    default:
      return { word: "Done", note: "" };
  }
}

/* ------------------------------------------------- reasons for a no */

export type Reason = { id: string; word: string; /** As a part of the sentence, after the names of the day. */ say: string };
export type Ask = { title: string; button: string; reasons: Reason[]; many: boolean; sentence: (picked: Reason[]) => string; max: number };
const r = (word: string, say: string): Reason => ({ id: word, word, say });

/** The panel behind Send back, Decline and the other nos: ready reasons, and the sentence the student will read. */
export function askOf(c: Card, a: CardAction, today: string): Ask {
  const first = firstName(c.who?.name);
  const one = (title: string, reasons: Reason[], start: string, button = buttonWord(c, a, null, today)): Ask => ({ title, button, reasons, many: false, max: 200, sentence: (p) => (p.length ? `${start}${p.map((x) => x.say).join(" ")}` : "") });
  if (a.key === "sendBack" && c.kind === "paper" && c.about.noCase) return one(`Why does it go back to ${first}?`, [r("There was a patient", "You did see a patient. Please send that case PDF."), r("Say what happened", "Please write what happened."), r("Not at the OPD", "You were not at the OPD on that day. If you were, please write to me.")], "", "Send back");
  if (a.key === "sendBack" && c.kind === "paper") {
    const day = dayWords(c.about.date, false, today);
    return {
      title: `What should ${first} fix?`,
      button: "Send back",
      many: true,
      max: 500,
      reasons: [r("Page is blurry", "a page is blurry"), r("Patient name is visible", "the patient’s name can be read"), r("Pages are missing", "some pages are missing"), r("Wrong case", "this is a different case"), r("Treatment plan is missing", "the treatment plan is missing")],
      sentence: (p) => (p.length ? `Your papers for ${day}: ${names(p.map((x) => x.say), 9)}. Please send the whole PDF again.` : ""),
    };
  }
  if (a.key === "askAgain" && c.kind === "paper") return one(`Ask ${first} for new papers?`, [r("File does not open", "The file does not open."), r("Sent for the wrong day", "These papers are for a different day.")], "", "Ask for new ones");
  if (c.kind === "leave") return one(`Why not, for ${first}?`, [r("Too late to change", "It is too late to change this day."), r("No leaves left", "You have no leaves left."), r("Needed for your cases", "You need this day to finish your cases."), r("Talk to me first", "Please talk to me first.")], c.about.date ? `Leave ${near(c.about.date, today)} is not possible. ` : "This leave is not possible. ");
  if (c.kind === "dayChange") return one(`Why not, for ${first}?`, [r("No free seat", "There is no free seat on another day."), r("Too close to the day", "It is too close to the day."), r("The partner cannot", "The person you travel with cannot move.")], "Your OPD day stays. ");
  if (c.kind === "online") return one(`Why not, for ${first}?`, [r("Come, it is practical", "Please come, we practise together this time."), r("Was online last time", "You were online last time, so please come this time.")], "Joining online is not possible. ");
  if (a.key === "callCancel") return one("Why cancel the call?", [r("Something came up", "Something came up. Please choose another time."), r("Message me instead", "Please message me instead, I will answer.")], "", "Cancel the call");
  if (c.kind === "leftEarly") return one(`Why not, for ${first}?`, [r("Too short to count", "You were there too short for it to count."), r("No good reason", "The reason is not enough."), r("Talk to me", "Please talk to me about it.")], "This session counts as missed. ", "Not accepted");
  if (c.kind === "letter") return one(`Why not, for ${first}?`, [r("Finish the cases first", "Please finish your cases first."), r("The college has its own form", "Your college needs its own form. Please send it to me.")], "I cannot do this yet. ");
  if (c.kind === "task") return one(a.key === "redo" ? `What should ${first} change?` : `Why not, for ${first}?`, [r("Too short", "Please write more."), r("Not in own words", "Please write it in your own words."), r("A part is missing", "A part of the task is missing.")], "");
  if (c.kind === "deletion") return one(`Tell ${first} why the account stays`, [r("Certificate still to come", "Your certificate is not ready yet, so your account stays until then."), r("Let us talk first", "I would like to talk to you first. Your account stays until then.")], "", "Keep the account");
  return one("Your words", [], "");
}
export type { CardOf };
