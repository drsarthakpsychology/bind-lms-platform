import { rangeWords, timeWords } from "@/lib/times";
import type { AssignmentRow, ClinicDayTap, ClinicMyVisitCases, ClinicOpdDayAnswer, ClinicOpdDayLife, ClinicVisitCase } from "@/api/contract";
import type { MyReflections, OpenSessionQuestion, ReflectionCase } from "@/api/contract-day";
import type { ClinicSession, ClinicToday, ClinicWeek, LeaveRequest, OpdPage } from "@/clinic/contract";
import { addDays, daysBetween, isOpdKind, istParts, minutesOf, scanOpen, sessionTitle } from "@/clinic/logic";
import type { OpdVisitRound } from "@/clinic/safe";
import { casesOf } from "@/next/clinic/logic";
import type { IconName } from "@/next/kit";
import type { Local } from "./local";
import type { Now } from "./now";
import type { Pack } from "./send";

/**
 * What the student's day looks like now, worked out from the server's own answers. Plain functions: Today, the OPD
 * day and a session page draw the same things from here, so they can never say different things.
 */

/* --------------------------------------------------------------- words */

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const weekday = (date: string): string => DAYS[new Date(`${date}T00:00:00Z`).getUTCDay()] ?? "";
/** "28 Dec" */
export const dayMonth = (date: string): string => `${Number(date.slice(8))} ${MONTHS[Number(date.slice(5, 7)) - 1] ?? ""}`;
/** "Monday 28 Dec" */
export const dayLine = (date: string): string => `${weekday(date)} ${dayMonth(date)}`;
/** "11 am", "5:30 pm". */
export const clock = timeWords;
export const span = rangeWords;
export const clockAt = (iso: string): string => clock(istParts(Date.parse(iso)).time);
export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;
export const nameList = (n: readonly string[]): string => (n.length < 2 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`);
export const first = (name: string): string => name.trim().split(/\s+/)[0] ?? name;
const cap = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);
/** "11:00" less 45 minutes is "10:15". */
export const back = (t: string, minutes: number): string => {
  const x = (minutesOf(t) - minutes + 1440) % 1440;
  return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
};
/** Days from today: 0 today, 1 tomorrow, -1 yesterday. */
const ahead = (date: string, today: string): number => -daysBetween(date, today);
/** "Today", "Tomorrow", else "Monday 28 Dec". */
export const relWord = (date: string, today: string): string => ({ "0": "Today", "1": "Tomorrow", "-1": "Yesterday" })[String(ahead(date, today))] ?? dayLine(date);
/** "today", "tomorrow", "on Monday", "on 28 Dec" when it is a week away. */
export function onWord(date: string, today: string): string {
  const n = ahead(date, today);
  return n === 0 ? "today" : n === 1 ? "tomorrow" : `on ${n > 1 && n < 7 ? weekday(date) : dayMonth(date)}`;
}
/** The last day to write, for a moment that is midnight after it. */
export const dueDay = (dueAt: string): string => istParts(Date.parse(dueAt) - 60_000).date;
export function dueWord(dueAt: string, today: string): string {
  const d = dueDay(dueAt);
  const n = ahead(d, today);
  return n === 0 ? "tonight" : n === 1 ? "tomorrow" : n > 1 && n < 7 ? weekday(d) : dayMonth(d);
}

/* --------------------------------------------------------------- cases */

/**
 * How many cases come before each OPD day's first one, by its id. Made from the list of the Clinic pages, so a case
 * has the same number on Today, in the papers, in the reflection and under My cases.
 */
export function caseStarts(opd: OpdPage | undefined, sent: readonly ClinicVisitCase[], today: string): Map<string, number> {
  const out = new Map<string, number>();
  if (!opd) return out;
  for (const c of casesOf({ total: opd.total, done: opd.done, offline: opd.plan?.cases.offline ?? 0, perVisit: opd.casesPerVisit, visits: opd.visits, sent, reflections: [], today })) if (c.visitId && !out.has(c.visitId)) out.set(c.visitId, c.n - 1);
  return out;
}
/** The same for a day that is not in that list: by the days before it. */
export function casesBefore(visits: readonly ClinicVisitCase[], id: string, done: number): number {
  const all = [...visits].sort((a, b) => a.date.localeCompare(b.date));
  const accepted = all.filter((v) => v.state === "accepted").reduce((n, v) => n + (v.cases ?? 0), 0);
  // Cases that count without an OPD day (done outside, given by Kavya) come first.
  let n = Math.max(0, done - accepted);
  for (const v of all) {
    if (v.assignmentId === id) break;
    n += v.cases ?? 0;
  }
  return n;
}
export const caseWords = (from: number, count: number): string => (count < 2 ? `Case ${from + 1}` : `Cases ${from + 1} ${count === 2 ? "and" : "to"} ${from + count}`);
/** The first PDF of a day that has to change: its place in the day, and the reason. The whole day when none is named. */
export function firstWrong(v: Pick<ClinicVisitCase, "files" | "note"> | null | undefined): { no: number; note: string | null } {
  const f = v?.files?.some((x) => x.fix === false) ? v.files.find((x) => x.fix) : undefined;
  return { no: f?.caseNo ?? 1, note: f?.note ?? v?.note ?? null };
}
/** What the blocks on Today show. */
export function casesNow(opd: OpdPage, visits: readonly ClinicVisitCase[], today: string): { done: number; total: number; sent: number[]; next: number | null; line: string } {
  const starts = caseStarts(opd, visits, today);
  const from = (v: ClinicVisitCase) => starts.get(v.assignmentId) ?? casesBefore(visits, v.assignmentId, opd.done);
  const sent = visits.filter((v) => v.state === "waiting").flatMap((v) => Array.from({ length: v.cases ?? 0 }, (_, i) => from(v) + i + 1)).sort((a, b) => a - b);
  const returned = visits.find((v) => v.state === "sent_back");
  const next = Array.from({ length: Math.max(0, opd.total - opd.done) }, (_, i) => opd.done + i + 1).find((n) => !sent.includes(n)) ?? null;
  const inRow = sent.length > 0 && sent[sent.length - 1]! - sent[0]! === sent.length - 1;
  const line = returned?.noCase ? "Your OPD day came back" : returned ? `Case ${from(returned) + firstWrong(returned).no} came back` : sent.length ? `${inRow ? caseWords(sent[0]! - 1, sent.length) : `Cases ${nameList(sent.map(String))}`} ${sent.length > 1 ? "are" : "is"} with Kavya` : next ? `Case ${next} is next` : "All cases are done";
  return { done: opd.done, total: opd.total, sent, next, line };
}
/** Tasks that can still be sent: the ones that came back first, then soonest first. */
export function dueTasks(rows: readonly AssignmentRow[], now: number): (AssignmentRow & { late: boolean; /** Kavya sent it back: it is not simply due. */ back: boolean })[] {
  const open = (r: AssignmentRow) => !r.closed && (r.state ? r.state === "not_done" || r.state === "redo" : r.status === "not_started");
  return rows.filter(open).map((r) => ({ ...r, late: r.state !== "redo" && !!r.dueAt && Date.parse(r.dueAt) < now, back: r.state === "redo" })).sort((a, b) => Number(b.back) - Number(a.back) || (a.dueAt ?? "9999").localeCompare(b.dueAt ?? "9999"));
}

/* -------------------------------------------------------------- things */

/**
 * Where an OPD day stands.
 *   ready    pack                          left?    evening, they never said when they left
 *   way      on the way                    papers   choose the PDFs and send
 *   there    reached                       going    the phone is sending, or waits for internet
 *   back     sent back                     write    sent, a reflection is still to write
 *   done     nothing left                  notgone  said: I did not go
 */
export type OpdStep = "cancelled" | "leave" | "ready" | "way" | "there" | "left?" | "papers" | "going" | "back" | "write" | "done" | "notgone";
export type OpdThing = {
  kind: "opd";
  key: string;
  id: string;
  date: string;
  start: string;
  end: string;
  place: string | null;
  sessionId: string | null;
  step: OpdStep;
  life: ClinicOpdDayLife | null;
  /** The server knows reached, left and late. */
  taps: boolean;
  leave: LeaveRequest | null;
  partners: string[];
  sent: ClinicVisitCase | null;
  pack: Pack | null;
  /** How many cases of the whole course come before this day's first. */
  from: number;
  /** Reflections of this day still to write. */
  write: ReflectionCase[];
};
export type Phase = "before" | "wait" | "open" | "in" | "left" | "missed" | "over" | "leave" | "cancelled" | "held";
export type SessionThing = { kind: "session"; key: string; s: ClinicSession; date: string; start: string; end: string; online: boolean; phase: Phase; asked: LeaveRequest | null; question: boolean };
export type Thing = OpdThing | SessionThing;

export type DayInput = {
  now: Now;
  today?: ClinicToday;
  weeks: readonly (ClinicWeek | undefined)[];
  opd?: OpdPage;
  visits?: ClinicMyVisitCases;
  life?: ClinicOpdDayAnswer;
  leaves: readonly LeaveRequest[];
  reflections?: MyReflections;
  question?: OpenSessionQuestion;
  local: Local;
  packs: Readonly<Record<string, Pack>>;
  /** What to pack, in the words of the list. */
  bring: readonly string[];
};

const leaveOf = (leaves: readonly LeaveRequest[], sessionId: string | null): LeaveRequest | null =>
  leaves.filter((l) => l.kind === "leave" && l.status !== "cancelled" && !!sessionId && l.sessions.some((s) => s.id === sessionId)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;

type StepOf = { date: string; start: string; end: string; cancelled: boolean; leave: LeaveRequest | null; visit: OpdVisitRound | null; sent: ClinicVisitCase | null; pack: Pack | null; life: ClinicOpdDayLife | null; taps: boolean; write: number; packed: boolean; onWay: boolean };
export function opdStep(x: StepOf, now: Now): OpdStep {
  if (x.cancelled) return "cancelled";
  if (x.leave?.status === "approved" || x.visit?.status === "leave") return "leave";
  if (x.pack && (x.pack.state === "wait" || x.pack.state === "sending")) return "going";
  const state = x.sent?.state;
  // The server said no to what this phone sent: Kavya does not have it, so it is never shown as sent.
  if (x.pack?.state === "stopped" && state !== "accepted") return state === "sent_back" ? "back" : "papers";
  if (state === "waiting" || state === "accepted" || x.visit?.status === "logged") return x.write ? "write" : "done";
  if (state === "sent_back" || x.visit?.back) return "back";
  if (x.date > now.today) return "ready";
  if (x.life?.notThere) return "notgone";
  if (x.date < now.today || x.life?.left) return "papers";
  // Reached was only said after the end: nothing more to ask, the papers are next.
  if (x.life?.reached && minutesOf(istParts(Date.parse(x.life.reached.at)).time) >= minutesOf(x.end)) return "papers";
  if (x.life?.question && !x.life.question.answer) return "left?";
  if (x.life?.reached) return "there";
  // They never tapped and it is over: the papers matter more than the taps.
  if (now.minute >= minutesOf(x.end)) return "papers";
  // A server without the taps: half an hour in, sending is what is left to do.
  if (!x.taps && now.minute >= minutesOf(x.start) + 30) return "papers";
  // "I have reached" is there the whole day of the OPD, packed or not.
  if (x.taps && x.life) return "way";
  return x.onWay || x.packed || now.minute >= minutesOf(x.start) - 30 ? "way" : "ready";
}

/**
 * "Send papers" opens for today's OPD as soon as it has begun, also when they never said that they reached or left.
 * The server takes the papers the whole day.
 */
export const sendsNow = (t: OpdThing, now: Now): boolean =>
  t.date === now.today && (t.step === "way" || t.step === "there" || t.step === "left?") && t.sent?.state === "to_send" && t.sent.canSend && now.minute >= minutesOf(t.start);

/** They had to come (the same rule as the website, src/lib/clinic/missed.ts): never an optional class or one before their first day. */
const owed = (s: Pick<ClinicSession, "required" | "mine">): boolean => s.required ?? !!s.mine;

export function sessionPhase(s: ClinicSession, now: Now): Phase {
  if (s.status === "cancelled") return "cancelled";
  const m = s.mine;
  if (m?.state === "leave") return "leave";
  if (m?.outAt || m?.state === "no_out" || m?.state === "done" || m?.state === "left_early") return m.online ? "held" : "left";
  if (m?.inAt) return "in";
  if (m?.onlineHeld) return "held";
  if (scanOpen(s)) return "open";
  if (s.date < now.today || (s.date === now.today && (now.minute >= minutesOf(s.end) || !!s.checkIn))) return owed(s) ? "missed" : "over";
  return s.date === now.today && now.minute >= minutesOf(s.start) ? "wait" : "before";
}

/** Everything of the student from an unfinished OPD of the last days on, in the order of time. */
export function things(i: DayInput): Thing[] {
  const { now } = i;
  const all = new Map<string, ClinicSession>();
  // Today's own answer is the freshest, so it comes last and wins.
  for (const s of [...i.weeks.flatMap((w) => w?.days.flatMap((d) => d.sessions) ?? []), ...(i.today?.sessions ?? [])]) all.set(s.id, s);
  const list = [...all.values()];
  const sents = i.visits?.visits ?? [];
  const done = i.opd?.done ?? 0;
  const starts = caseStarts(i.opd, sents, now.today);
  const out: Thing[] = [];

  const opdSessions = new Map(list.filter((s) => isOpdKind(s.kind)).map((s) => [`${s.date}|${s.batch ?? ""}`, s]));
  const rows = ((i.opd?.visits ?? []) as OpdVisitRound[]).map((v) => ({ v, s: opdSessions.get(`${v.date}|${v.batch}`) ?? null }));
  // A cancelled OPD is no longer in the plan, but the student must hear of it.
  const planned = new Set(rows.map((r) => r.s?.id));
  const gone = [...opdSessions.values()].filter((s) => s.status === "cancelled" && !planned.has(s.id) && s.date >= now.today).map((s) => ({ v: null, s }));
  for (const { v, s } of [...rows, ...gone]) {
    if (v?.status === "absent") continue;
    const date = v?.date ?? s!.date;
    const id = v?.id ?? s!.id;
    const sent = sents.find((x) => x.assignmentId === id) ?? null;
    const life = date === now.today && i.life?.day?.date === date ? i.life.day : null;
    const taps = !!i.life?.ready;
    const pack = i.packs[id] ?? null;
    const write = i.reflections?.ready ? i.reflections.cases.filter((r) => r.assignmentId === id && (r.state === "todo" || r.state === "late")) : [];
    const sessionId = s?.id ?? life?.sessionId ?? null;
    const leave = leaveOf(i.leaves, sessionId);
    const start = v?.start || s?.start || life?.start || "09:00";
    const end = v?.end || s?.end || life?.end || "12:00";
    // Nothing on his list: nothing to pack, so the day itself begins with the way.
    const packed = i.bring.every((b) => i.local.packed[date]?.includes(b));
    const step = opdStep({ date, start, end, cancelled: s?.status === "cancelled" || !!life?.cancelled, leave, visit: v, sent, pack, life, taps, write: write.length, packed, onWay: !!i.local.onWay[date] }, now);
    // Past days: only while something is still to send. An old one that nobody marked is left to the cases page.
    if (date < now.today && !((step === "papers" && (!!pack || daysBetween(date, now.today) <= 7)) || step === "back" || step === "going")) continue;
    out.push({ kind: "opd", key: `opd-${id}`, id, date, start, end, place: s?.place ?? null, sessionId, step, life, taps, leave, partners: life?.partners.length ? life.partners.map((p) => p.name) : v?.travelsWith?.length ? v.travelsWith : (v?.teamMateNames ?? []), sent, pack, from: starts.get(id) ?? casesBefore(sents, id, done), write });
  }
  for (const s of list) {
    if (isOpdKind(s.kind) || s.date < now.today || (!s.mine && !s.compulsory && !scanOpen(s))) continue;
    const phase = sessionPhase(s, now);
    if (phase === "cancelled" && s.date !== now.today) continue;
    out.push(sessionThing(s, phase, i.leaves, i.question));
  }
  return out.sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));
}
export const sessionThing = (s: ClinicSession, phase: Phase, leaves: readonly LeaveRequest[], question?: OpenSessionQuestion): SessionThing => ({ kind: "session", key: `s-${s.id}`, s, date: s.date, start: s.start, end: s.end, online: s.kind === "online_class" || (!s.place && !!s.link), phase, asked: leaveOf(leaves, s.id), question: question?.open?.sessionId === s.id });

/** Leave was pressed, maybe by mistake: for 5 minutes it can be undone, and so long it stays in front. */
export const leftNow = (t: Thing, now: Now): boolean => t.kind === "session" && t.phase === "left" && canUndo({ undoUntil: t.s.mine?.leaveUndoUntil ?? null }, now);

/** Nothing more to do with it. */
export function isDone(t: Thing): boolean {
  if (t.kind === "opd") return t.step === "done" || t.step === "leave" || t.step === "notgone";
  return t.phase === "missed" || t.phase === "over" || t.phase === "leave" || t.phase === "held" || t.phase === "cancelled" || (t.phase === "left" && !t.question);
}
/** It runs now: always in front. */
export function isLive(t: Thing, now: Now): boolean {
  if (t.kind === "session") return t.date === now.today && (t.phase === "open" || t.phase === "in" || leftNow(t, now));
  return t.date === now.today && (t.step === "there" || t.step === "left?" || t.step === "going");
}
/**
 * The cards of Today, three at most: what runs now, then today's next, then papers owed from an earlier day, then
 * the coming days. One that was finished today slides behind.
 */
export function deck(list: readonly Thing[], now: Now): Thing[] {
  const rank = (t: Thing) => (isLive(t, now) ? 0 : isDone(t) ? 4 : t.date === now.today ? 1 : t.date < now.today ? 2 : 3);
  const all = list.map((t, i) => ({ t, i, r: rank(t) })).sort((a, b) => a.r - b.r || a.i - b.i);
  const past = all.filter((x) => x.r === 4 && x.t.date === now.today).slice(0, 1);
  const open = all.filter((x) => x.r < 4).slice(0, 3 - past.length);
  return [...open, ...past].map((x) => x.t);
}

/* ---------------------------------------------------------- one face */

/** What the one button of a card does. */
export type Do = { to: string } | { run: "reached" | "left" | "readCancel" | "next" | "whenLeft" | "leave" | "join" };
export type FaceFact = { icon: IconName; text: string; undo?: "reached" | "left" | "late" | "leave" | "write" | "session" | "reach"; tone?: "problem" };
export type Face = { kind: string; icon: IconName; lead: string; big: string; facts: FaceFact[]; button: { word: string; icon?: IconName; do: Do }; tone?: "off"; to: string };

const NEXT: Face["button"] = { word: "See what is next", icon: "next", do: { run: "next" } };
export const canUndo = (t: { undoUntil: string | null } | null | undefined, now: Now): boolean => !!t?.undoUntil && Date.parse(t.undoUntil) > now.ms;
/** Who sees a tap, with Undo for 30 minutes; after that they write to Kavya. */
export function seen(t: ClinicDayTap, what: "reached" | "left", now: Now, words: string): FaceFact {
  if (!t.arrivedAt) return { icon: "offline", text: "Not sent yet. It goes when you are online", undo: what };
  return canUndo(t, now) ? { icon: "eye", text: words, undo: what } : { icon: "message", text: "Wrong? Tell Kavya", undo: "write" };
}
/**
 * The OPD is over, or the papers are sent, and they never said that they reached: it can still be said until the day
 * ends. The big button stays with what is next.
 */
export const reachFact = (t: OpdThing, now: Now): FaceFact | null =>
  t.taps && t.life && !t.life.reached && t.date === now.today && !["cancelled", "leave", "ready", "way"].includes(t.step) ? { icon: "pin", text: "You did not say that you reached", undo: "reach" } : null;
export const opdHref = (t: Pick<OpdThing, "date">): string => `/clinic/opd?day=${t.date}`;
export const noCaseHref = (id: string): string => `/clinic/no-case?day=${encodeURIComponent(id)}`;
export const papersHref = (id: string): string => `/clinic/papers?day=${encodeURIComponent(id)}`;
export const reflectionHref = (caseId: string): string => `/clinic/reflection/${encodeURIComponent(caseId)}`;
export const sessionHref = (id: string): string => `/clinic/session/${encodeURIComponent(id)}`;
/** `thing`: the session it is about, so a day with two things does not ask which one. */
export const cantComeHref = (date: string, thing?: string | null): string => `/clinic/cant-come?day=${date}${thing ? `&thing=${encodeURIComponent(thing)}` : ""}`;
const keepFacts = (...f: (FaceFact | null | undefined | false)[]): FaceFact[] => f.filter((x): x is FaceFact => !!x).slice(0, 3);
const askedFact = (l: LeaveRequest | null): FaceFact | null => (l?.status === "pending" ? { icon: "leave", text: "Leave asked, no answer yet", undo: "leave" } : l?.status === "rejected" ? { icon: "cross", text: "Kavya said no to leave" } : null);
const whenLine = (t: Thing, now: Now): string => (ahead(t.date, now.today) === 0 || ahead(t.date, now.today) === 1 ? `${relWord(t.date, now.today)} until ${clock(t.end)}` : dayLine(t.date));

export function opdFace(t: OpdThing, now: Now, o: { way: number; packed: boolean; list: boolean; read: string | null; canRead: boolean }): Face {
  const base = { kind: "OPD", icon: "clinic" as IconName, to: opdHref(t) };
  const place: FaceFact | null = t.place ? { icon: "door", text: t.place } : null;
  const who: FaceFact | null = t.partners.length ? { icon: "people", text: `With ${nameList(t.partners.slice(0, 2).map(first))}` } : null;
  const n = t.sent?.cases ?? t.pack?.files.length ?? 1;
  const mine = caseWords(t.from, n);
  const verb = n > 1 ? "are" : "is";
  const withKavya: FaceFact = t.sent?.state === "accepted" ? { icon: "check", text: `${mine} ${verb} accepted` } : { icon: "send", text: `${mine} ${verb} sent, Kavya reads ${n > 1 ? "them" : "it"}` };
  const page: Do = { to: opdHref(t) };
  if (t.sent?.noCase && !t.pack && (t.step === "back" || t.step === "done")) return noCaseFace(t, now, base);
  switch (t.step) {
    case "cancelled":
      return { ...base, tone: "off", lead: `${relWord(t.date, now.today)}, ${clock(t.start)}`, big: "Cancelled", facts: keepFacts({ icon: "leave", text: "You do not need to come" }, { icon: "calendar", text: "You will be told your new day" }, !!o.read && { icon: "eye", text: "Kavya sees that you read it" }), button: o.canRead && !o.read ? { word: "I have read it", icon: "check", do: { run: "readCancel" } } : NEXT };
    case "leave":
      return { ...base, lead: dayLine(t.date), big: "Leave", facts: keepFacts({ icon: "check", text: "Kavya said yes" }, { icon: "leave", text: "You do not need to come" }), button: NEXT };
    case "ready":
      return { ...base, lead: whenLine(t, now), big: clock(t.start), facts: keepFacts(place, askedFact(t.leave) ?? who), button: !o.list ? { word: "See your OPD day", icon: "clinic", do: page } : o.packed ? { word: "All packed", icon: "check", do: page } : { word: "Get ready", icon: "bag", do: page } };
    case "way":
      return { ...base, lead: whenLine(t, now), big: clock(t.start), facts: keepFacts(now.minute < minutesOf(t.start) && { icon: "clock", text: `Leave by ${clock(back(t.start, o.way))}` }, place, askedFact(t.leave) ?? (t.life?.late ? { icon: "late", text: `You said ${clock(t.life.late.newTime)}`, undo: canUndo(t.life.late, now) ? "late" : undefined } : !o.packed && o.list && now.minute < minutesOf(t.start) ? { icon: "bag", text: "Look at what to bring" } : null)), button: t.taps ? { word: "I have reached", icon: "pin", do: { run: "reached" } } : { word: "See your OPD day", icon: "clinic", do: page } };
    case "there": {
      const at = t.life!.reached!;
      return { ...base, lead: "You reached at", big: clockAt(at.at), facts: keepFacts({ icon: "door", text: t.place ? `${t.place}, until ${clock(t.end)}` : `Until ${clock(t.end)}` }, seen(at, "reached", now, t.partners[0] ? `Kavya and ${first(t.partners[0])} see it` : "Kavya sees it")), button: { word: "I have left", icon: "leave", do: { run: "left" } } };
    }
    case "left?":
      return { ...base, lead: "One question", big: "Left?", facts: keepFacts(reachFact(t, now), { icon: "clinic", text: t.life?.reached ? `You reached at ${clockAt(t.life.reached.at)}` : `Your OPD was at ${clock(t.start)}` }, { icon: "eye", text: "Kavya sees the answer" }), button: { word: "Choose the time", icon: "clock", do: { run: "whenLeft" } } };
    case "papers": {
      const days = daysBetween(t.date, now.today);
      if (t.pack?.state === "stopped") return { ...base, lead: "Your papers did not go", big: "Not sent", facts: keepFacts({ icon: "cross", text: "Something is wrong with a PDF. Look at it", tone: "problem" }, { icon: "lock", text: "Your PDF is kept on this phone" }), button: { word: "See the papers", icon: "paper", do: { to: papersHref(t.id) } } };
      return { ...base, lead: days > 0 ? `Your OPD was ${days === 1 ? "yesterday" : `${days} days ago`}` : "Now send your papers", big: `Case ${t.from + 1}`, facts: keepFacts(!!t.life?.left && { icon: "leave", text: `You left at ${clockAt(t.life.left.at)}`, undo: canUndo(t.life.left, now) ? "left" : undefined }, reachFact(t, now) ?? (!!t.life?.reached && !t.life.left && { icon: "pin", text: `You reached at ${clockAt(t.life.reached.at)}`, undo: canUndo(t.life.reached, now) ? "reached" : undefined }), days > 1 && { icon: "late", text: "Your papers are missing" }, { icon: "paper", text: "One PDF for each case" }, { icon: "check", text: "Counts when Kavya accepts" }), button: { word: "Send papers", icon: "send", do: { to: papersHref(t.id) } } };
    }
    case "going":
      return { ...base, lead: t.pack?.state === "sending" ? "Sending" : "Waiting to send", big: n > 1 ? `${n} cases` : mine, facts: keepFacts(t.pack?.state === "sending" ? { icon: "send", text: "It goes on if you leave this page" } : { icon: "clock", text: "Not sent yet. It goes by itself" }, { icon: "lock", text: "Your PDF is kept on this phone" }, reachFact(t, now)), button: { word: "See the papers", icon: "paper", do: { to: papersHref(t.id) } } };
    case "back":
      return { ...base, lead: "Kavya sent it back", big: `Case ${t.from + firstWrong(t.sent).no}`, facts: keepFacts({ icon: "paper", text: firstWrong(t.sent).note || "Look at the papers again" }, reachFact(t, now)), button: { word: "Send a new PDF", icon: "send", do: { to: papersHref(t.id) } } };
    case "write": {
      const r = t.write[0]!;
      const late = r.state === "late" || !r.dueAt;
      return { ...base, lead: late ? "Your reflection is" : "Reflection due", big: late ? "Late" : cap(dueWord(r.dueAt!, now.today)), facts: keepFacts(withKavya, { icon: "pen", text: t.write.length > 1 ? `${t.write.length} reflections to write` : "Three short answers" }, reachFact(t, now)), button: { word: "Write reflection", icon: "pen", do: { to: reflectionHref(r.caseId) } } };
    }
    case "notgone":
      return { ...base, lead: dayLine(t.date), big: "Not there", facts: keepFacts({ icon: "eye", text: "Kavya sees that you did not go" }, reachFact(t, now)), button: { word: "Change the answer", icon: "undo", do: { run: "whenLeft" } } };
    case "done":
      return { ...base, lead: dayLine(t.date), big: "Done", facts: keepFacts(withKavya, t.sent?.state === "waiting" && { icon: "check", text: "Nothing more to do" }, reachFact(t, now)), button: NEXT };
  }
}

/** "I didn't get a case": what stands about it, in words. */
export const noCaseFact = (t: Pick<OpdThing, "sent">): { icon: IconName; text: string } => (t.sent?.state === "accepted" ? { icon: "check", text: "You went and got no case. You are present" } : { icon: "send", text: "Sent: no case. Kavya checks it" });
function noCaseFace(t: OpdThing, now: Now, base: Pick<Face, "kind" | "icon" | "to">): Face {
  if (t.step === "back") return { ...base, lead: "Kavya sent it back", big: "Sent back", facts: keepFacts({ icon: "message", text: t.sent?.note || "Look at it again" }, reachFact(t, now)), button: { word: "Look at it", icon: "next", do: { to: papersHref(t.id) } } };
  return { ...base, lead: dayLine(t.date), big: t.sent?.state === "accepted" ? "Present" : "No case", facts: keepFacts(noCaseFact(t), reachFact(t, now)), button: NEXT };
}

export function sessionFace(t: SessionThing, now: Now): Face {
  const { s } = t;
  const base = { kind: t.online ? "Online session" : "Session", icon: (t.online ? "play" : "people") as IconName, to: sessionHref(s.id) };
  const topic: FaceFact = { icon: "book", text: sessionTitle(s) };
  const place: FaceFact | null = t.online ? { icon: "play", text: "Online, from your phone" } : s.place ? { icon: "door", text: s.place } : null;
  const details: Face["button"] = { word: "See details", icon: "list", do: { to: base.to } };
  switch (t.phase) {
    case "cancelled":
      return { ...base, tone: "off", lead: `${relWord(t.date, now.today)}, ${clock(t.start)}`, big: "Cancelled", facts: keepFacts(topic, { icon: "leave", text: s.note || "You do not need to come" }), button: NEXT };
    case "leave":
      return { ...base, lead: whenLine(t, now), big: "Leave", facts: keepFacts(topic, { icon: "check", text: "Kavya said yes" }), button: NEXT };
    case "held":
      return { ...base, lead: whenLine(t, now), big: "Online", facts: keepFacts(topic, { icon: "check", text: "You are counted as online" }), button: details };
    case "in":
      return { ...base, lead: "You are in since", big: clockAt(s.mine!.inAt!), facts: keepFacts(topic, { icon: "clock", text: s.checkIn || `Until ${clock(t.end)}` }), button: { word: "I am leaving", icon: "leave", do: { run: "leave" } } };
    case "left": {
      const { inAt, outAt } = s.mine ?? { inAt: null, outAt: null };
      const back = leftNow(t, now) ? s.mine?.leaveUndoUntil : null;
      if (back) return { ...base, lead: "You left at", big: clockAt(outAt!), facts: keepFacts({ icon: "undo", text: `By mistake? You can undo it until ${clockAt(back)}`, undo: "session" }, !!inAt && { icon: "people", text: `You came at ${clockAt(inAt)}` }, t.question && { icon: "help", text: "One question is waiting" }), button: t.question ? { word: "One question", icon: "help", do: { to: base.to } } : details };
      return { ...base, lead: outAt ? "You left at" : "You came at", big: outAt ? clockAt(outAt) : inAt ? clockAt(inAt) : clock(t.start), facts: keepFacts(outAt && inAt ? { icon: "people", text: `You came at ${clockAt(inAt)}` } : topic, t.question ? { icon: "help", text: "One question is waiting" } : { icon: "eye", text: "Kavya sees it" }), button: t.question ? { word: "One question", icon: "help", do: { to: base.to } } : NEXT };
    }
    case "missed":
      return { ...base, lead: t.start === "00:00" ? dayLine(t.date) : `It was at ${clock(t.start)}`, big: "Missed", facts: keepFacts(topic), button: NEXT };
    case "over":
      return { ...base, lead: "It was at", big: clock(t.start), facts: keepFacts(topic, { icon: "check", text: "You did not have to come" }), button: NEXT };
    case "open":
      return { ...base, lead: "Kavya has started", big: clock(t.start), facts: keepFacts(topic, place), button: t.online ? { word: "Join", icon: "play", do: { run: "join" } } : { word: "Scan code", icon: "camera", do: { to: "/clinic/scan" } } };
    default:
      return { ...base, lead: t.phase === "wait" ? "Kavya has not started yet" : whenLine(t, now), big: clock(t.start), facts: keepFacts(topic, askedFact(t.asked) ?? place, s.status === "moved" && { icon: "late", text: "The time has changed" }), button: details };
  }
}

/**
 * The one line of news under "Today". Empty when the card in front says the same: it only adds that there is more
 * than one thing, or that nothing is left.
 */
export function todayNews(front: Thing | null, all: readonly Thing[], now: Now): string {
  if (!front || leftNow(front, now)) return "";
  const today = all.filter((t) => t.date === now.today);
  if (today.some((t) => !isDone(t)) || front.date < now.today) {
    const place = placeWord(front, all, now);
    return place === "Today" ? "" : place;
  }
  return today.length ? "Nothing more today" : "Nothing today";
}
/** The newest session they missed, for a week: a wrong mark or a recording is easy to overlook. */
export function latestMiss(rows: readonly { sessionId: string; date: string; title: string; kind: ClinicSession["kind"]; state: string; start?: string; required?: boolean }[], list: readonly Thing[], now: Now): { id: string; title: string; date: string } | null {
  const all = [
    ...rows.filter((r) => r.state === "missed" && r.required !== false && !isOpdKind(r.kind)).map((r) => ({ id: r.sessionId, title: r.title, date: r.date, start: r.start ?? "" })),
    ...list.filter((t): t is SessionThing => t.kind === "session" && t.phase === "missed").map((t) => ({ id: t.s.id, title: sessionTitle(t.s), date: t.date, start: t.start })),
  ].filter((x) => x.date <= now.today && daysBetween(x.date, now.today) <= 7);
  const last = all.sort((a, b) => (b.date + b.start).localeCompare(a.date + a.start))[0];
  return last ? { id: last.id, title: last.title, date: last.date } : null;
}
/** The small line above the cards. */
export function placeWord(t: Thing, list: readonly Thing[], now: Now): string {
  if (t.date < now.today) return "Still open";
  if (t.date !== now.today) return ahead(t.date, now.today) === 1 ? "Tomorrow" : `Next, ${weekday(t.date)}`;
  if (isDone(t)) return "Done";
  const open = list.filter((x) => x.date === now.today && !isDone(x));
  return open.length > 1 ? `${open.indexOf(t) + 1} of ${open.length} today` : "Today";
}
/** Nothing is asked of them today, nothing is owed, and tomorrow is not an OPD to pack for. */
export const isFree = (list: readonly Thing[], now: Now): boolean => !list.some((t) => t.date <= now.today || (t.kind === "opd" && t.date === addDays(now.today, 1)));
/** The OPD day a page was opened for (a date or its id), else the one that matters now. */
export const opdOf = (list: readonly Thing[], day?: string): OpdThing | null => {
  const o = list.filter((t): t is OpdThing => t.kind === "opd");
  return (day ? o.find((t) => t.date === day || t.id === day) : undefined) ?? o.find((t) => t.step !== "done") ?? o[0] ?? null;
};
