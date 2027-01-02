import type { ClinicOnlineRequest, ClinicOpdAwayRange, ClinicOpdCase, ClinicPaperDecision, ClinicVisitCase } from "@/api/contract";
import type { ReflectionCase } from "@/api/contract-day";
import type { ClinicSession, LeaveRequest, MyAttendance } from "@/clinic/contract";
import { dateLabel, indiaDayOf, isOpd, rangeLabel, relDay, timeLabel } from "@/clinic/logic";
import type { OpdVisitRound } from "@/clinic/safe";
import type { BadgeTone } from "@/next/kit/steps";
import type { DayMark } from "@/next/kit/date";
import type { IconName } from "@/next/kit/icon";

/** The rules and words of the student's Clinic. Plain, so they can be tested. */
export const plural = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;
export const andList = (names: readonly string[]): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
export const firstName = (name: string): string => name.trim().split(/\s+/)[0] ?? name;

/* ------------------------------------------------ attendance: sessions only, never mixed with OPD */

export type Level = "none" | "calm" | "careful" | "serious";
export type Standing = {
  level: Level;
  came: number;
  missed: number;
  onLeave: number;
  /** Sessions still to come. */
  ahead: number;
  /** How many may be missed in the whole course, and how many of those are left (below 0: too many were missed). */
  mayMiss: number;
  left: number;
};
type Row = MyAttendance["rows"][number];
const CAME: Row["state"][] = ["done", "no_out", "left_early", "in"];

/**
 * How many sessions can still be missed. Counted on discussions, classes and role plays only: an OPD day is a case,
 * not a session (round five). Approved leave is in no number. `needed` is what the certificate asks, in percent.
 */
export function standingOf(rows: readonly Row[], upcoming: readonly ClinicSession[], needed: number): Standing {
  const mine = rows.filter((r) => !isOpd(r.kind));
  const came = mine.filter((r) => CAME.includes(r.state)).length;
  const missed = mine.filter((r) => r.state === "missed").length;
  const onLeave = mine.filter((r) => r.state === "leave").length;
  const seen = new Set(rows.map((r) => r.sessionId));
  const ahead = upcoming.filter((s) => !isOpd(s.kind) && s.compulsory && s.status !== "cancelled" && !seen.has(s.id) && s.mine?.state !== "leave").length;
  const total = came + missed + ahead;
  // 0.0001: 40 sessions at 85 percent must give 6, not 5 because of how computers divide.
  const mayMiss = Math.floor((total * (100 - Math.min(100, Math.max(0, needed)))) / 100 + 0.0001);
  const left = mayMiss - missed;
  return { level: total === 0 ? "none" : left >= 2 ? "calm" : left === 1 ? "careful" : "serious", came, missed, onLeave, ahead, mayMiss, left };
}

export function standingWords(s: Standing): { title: string; sub: string } {
  if (s.level === "none") return { title: "No sessions yet", sub: "This starts with your first discussion or class." };
  const been = s.came + s.missed ? `You came to ${s.came} of ${s.came + s.missed}.` : `${plural(s.ahead, "session")} ahead.`;
  if (s.left >= 2) return { title: `You can miss ${s.left} more sessions`, sub: been };
  if (s.left === 1) return { title: "You can miss 1 more session", sub: `${been} Keep it for a day you really need.` };
  if (s.left === 0) return { title: "You can’t miss another session", sub: `${been} One more, and you do not get the certificate.` };
  return { title: s.left === -1 ? "You missed 1 session too many" : `You missed ${-s.left} sessions too many`, sub: `${been} With this you do not get the certificate. Write to Kavya today, he looks for a way with you.` };
}

/** The word and tone of one past session. */
export function sessionWord(r: Pick<Row, "state" | "late" | "online">): { word: string; tone: BadgeTone; icon?: IconName } {
  if (r.online) return { word: "Came online", tone: "good", icon: "video" };
  if (r.state === "missed") return { word: "Missed", tone: "problem", icon: "cross" };
  if (r.state === "leave") return { word: "On leave", tone: "plain", icon: "leave" };
  if (r.state === "left_early") return { word: "Left early", tone: "good" };
  if (r.state === "no_out") return { word: "Came, no Leave tap", tone: "careful" };
  if (r.state === "in") return { word: "In now", tone: "word" };
  if (r.state === "cancelled") return { word: "Cancelled", tone: "plain", icon: "cross" };
  return r.late ? { word: "Came late", tone: "careful" } : { word: "Came", tone: "good" };
}

/* ------------------------------------------------ cases */

/** back: to fix and send again. send: the day is over, papers are missing. day: planned. none: no day yet. */
export type CaseState = "accepted" | "waiting" | "back" | "send" | "day" | "none";
export type Case = { n: number; state: CaseState; date: string | null; start: string | null; end: string | null; visitId: string | null; /** Which case of that day. */ caseNo: number; sentAt: string | null; paperId: string | null; note: string | null; lastDate: string | null; reflection: ReflectionCase | null; /** Done outside our OPD, written in by Kavya. It counts already, also while its paper is still owed. */ outside?: boolean; /** The case itself, when it needs a paper (outside our OPD). */ record?: ClinicOpdCase; /** Decisions before the one that stands. */ earlier?: readonly ClinicPaperDecision[] };

/** Where the papers of a case done outside our OPD stand: what the student has to do comes before what waits. */
export function outsideState(c: Pick<ClinicOpdCase, "papers" | "completion">): "accepted" | "waiting" | "back" | "send" {
  const s = c.papers.map((p) => p.state);
  if (s.some((x) => x === "changes_requested" || x === "rejected")) return "back";
  // Checked by Kavya: accepted without a paper.
  if (c.completion !== "verified" && s.some((x) => x === "pending" || x === "overdue")) return "send";
  return s.some((x) => x === "submitted" || x === "under_review") ? "waiting" : "accepted";
}

const RANK: Record<CaseState, number> = { accepted: 0, back: 1, send: 1, waiting: 1, day: 2, none: 3 };
/** The cases as numbered blocks: accepted ones first, then what is open, then the days to come, then those without a day. */
export function casesOf(o: { total: number; done: number; offline: number; perVisit: number; visits: readonly OpdVisitRound[]; sent: readonly ClinicVisitCase[]; reflections: readonly ReflectionCase[]; today: string; /** What the server says about each case done outside our OPD. Missing: they only show as done. */ outside?: readonly ClinicOpdCase[] }): Case[] {
  const list: Omit<Case, "n">[] = [];
  const blank = { date: null, start: null, end: null, visitId: null, caseNo: 1, sentAt: null, paperId: null, note: null, lastDate: null, reflection: null };
  // Cases that count without an OPD day of ours: also one Kavya added that the plan does not name.
  const own = o.visits.filter((v) => v.status !== "absent" && v.status !== "leave").reduce((n, v) => {
    const s = o.sent.find((x) => x.assignmentId === v.id);
    return (s ? s.state === "accepted" : v.status === "logged") ? n + (s?.cases ?? v.cases ?? 1) : n;
  }, 0);
  const outside = [...(o.outside ?? [])].filter((c) => c.source !== "opd" && c.completion !== "void").sort((a, b) => (a.date < b.date ? -1 : 1));
  for (const c of outside) {
    const now = c.papers.find((p) => p.state === "changes_requested" || p.state === "rejected")?.current ?? c.papers.find((p) => p.current)?.current ?? null;
    const state = outsideState(c);
    list.push({ ...blank, state, outside: true, record: c, date: c.date, sentAt: now?.uploadedAt ?? null, paperId: now?.id ?? null, note: state === "back" ? (now?.reviewNote ?? null) : null, lastDate: c.completion === "verified" ? null : c.paperDueOn, reflection: o.reflections.find((r) => r.caseId === c.id) ?? null });
  }
  for (let i = outside.length; i < Math.max(o.offline, o.done - own); i++) list.push({ ...blank, state: "accepted", outside: true });
  for (const v of [...o.visits].sort((a, b) => (a.date < b.date ? -1 : 1))) {
    if (v.status === "absent" || v.status === "leave") continue;
    const s = o.sent.find((x) => x.assignmentId === v.id);
    const paper = s?.state ?? (v.status === "logged" ? "accepted" : v.status === "sent" ? "waiting" : v.back ? "sent_back" : "to_send");
    const state: CaseState = paper === "accepted" ? "accepted" : paper === "waiting" ? "waiting" : paper === "sent_back" ? "back" : v.date < o.today ? "send" : "day";
    const many = paper === "to_send" ? (state === "day" ? Math.max(1, o.perVisit) : 1) : Math.max(1, s?.cases ?? v.cases ?? 1);
    // Went and got no case: it waits for Kavya as a day, never as a case.
    if (state === "waiting" && s?.noCase) continue;
    // Accepted with 0 cases: the day counts, no case.
    if (state === "accepted" && (s?.cases ?? v.cases) === 0) continue;
    // Of several PDFs of one day only some may be wrong: the reason stands at those.
    const file = (c: number) => s?.files?.find((f) => (f.caseNo ?? 1) === c);
    const told = state === "back" && !!s?.files?.some((f) => f.fix === false);
    for (let c = 1; c <= many; c++)
      list.push({ ...(s?.earlier?.length ? { earlier: s.earlier } : {}), state: told && file(c)?.fix === false ? "waiting" : state, date: v.date, start: v.start, end: v.end, visitId: v.id, caseNo: c, sentAt: s?.sentAt ?? null, paperId: s?.files?.find((f) => (f.caseNo ?? 1) === c)?.paperId ?? (c === 1 ? (s?.paperId ?? null) : null), note: told ? (file(c)?.note ?? null) : (s?.note ?? v.backNote ?? null), lastDate: s?.lastDate ?? null, reflection: o.reflections.find((r) => r.assignmentId === v.id && (r.caseNo ?? 1) === c) ?? null });
  }
  // One done outside counts at once, so it keeps its place at the front whatever its paper says: Today counts the same way.
  const rank = (c: Omit<Case, "n">) => (c.outside ? 0 : RANK[c.state]);
  const sorted = list.map((c, i) => ({ c, i })).sort((a, b) => rank(a.c) - rank(b.c) || a.i - b.i).map((x) => x.c);
  const must = sorted.filter((c) => rank(c) < 2).length;
  // Days to come fill what is missing; more days than cases are only days.
  const out = sorted.slice(0, Math.max(o.total, must));
  while (out.length < o.total) out.push({ ...blank, state: "none" });
  return out.map((c, i) => ({ ...c, n: i + 1 }));
}
export const isComplete = (c: Case): boolean => c.state === "accepted" && (!c.reflection || c.reflection.state === "written");

export function paperWord(c: Case): { word: string; tone: BadgeTone; icon?: IconName } {
  switch (c.state) {
    case "accepted":
      return { word: "Accepted", tone: "good" };
    case "waiting":
      return { word: "With Kavya", tone: "word", icon: "clock" };
    case "back":
      return { word: "Send again", tone: "problem", icon: "undo" };
    case "send":
      return { word: "Papers missing", tone: "careful", icon: "paper" };
    case "day":
      return { word: "Planned", tone: "plain", icon: "calendar" };
    case "none":
      return { word: "No day yet", tone: "plain", icon: "calendar" };
  }
}
/** "Reflection due tonight", or null when nothing is asked. */
export function reflectionWord(c: Case, today: string): { word: string; tone: BadgeTone; due: boolean } | null {
  const r = c.reflection;
  if (!r || c.state === "day" || c.state === "none") return null;
  if (r.state === "written") return { word: r.written?.late ? "Reflection written late" : "Reflection written", tone: "good", due: false };
  if (r.state === "late") return { word: "Reflection is late", tone: "problem", due: true };
  // The last moment is the end of a day, written as the first moment of the next one.
  const day = r.dueAt ? indiaDayOf(new Date(Date.parse(r.dueAt) - 60_000).toISOString()) : "";
  if (r.state === "old" || !day) return { word: "Reflection to write", tone: "careful", due: true };
  return { word: day === today ? "Reflection due tonight" : `Reflection due ${relDay(day, today) === "Tomorrow" ? "tomorrow" : `by ${dateLabel(day)}`}`, tone: "careful", due: true };
}
/** The one line under the blocks, and whether something must be done. */
export function casesLine(list: readonly Case[], today: string): { text: string; careful: boolean } {
  const count = (s: CaseState) => list.filter((c) => c.state === s).length;
  const back = list.find((c) => c.state === "back");
  if (back) return { text: `Case ${back.n} came back: ${back.note ?? "please send it again"}`, careful: true };
  const send = list.find((c) => c.state === "send");
  if (send?.date) return { text: `Papers of ${dateLabel(send.date)} are missing`, careful: true };
  const write = list.find((c) => reflectionWord(c, today)?.due);
  if (write) return { text: `Case ${write.n}: ${reflectionWord(write, today)!.word.replace("Reflection", "reflection")}`, careful: true };
  if (list.length && list.every((c) => c.state === "accepted")) return { text: "All your cases are done.", careful: false };
  if (count("waiting")) return { text: `${plural(count("waiting"), "case")} with Kavya`, careful: false };
  const next = list.find((c) => c.state === "day");
  if (next?.date) return { text: `Case ${next.n} is next, ${sayDay(next.date, today)}`, careful: false };
  if (count("none")) return { text: count("none") === 1 ? "1 case has no day yet. Kavya gives you one." : `${count("none")} cases have no day yet. Kavya gives you days.`, careful: false };
  return { text: "", careful: false };
}

/* ------------------------------------------------ days */

/** "today", "tomorrow", "on Monday 28 December" inside a sentence. */
export function sayDay(date: string, today: string): string {
  const r = relDay(date, today);
  return r === "Today" || r === "Tomorrow" || r === "Yesterday" ? r.toLowerCase() : `on ${dateLabel(date, true)}`;
}
/** One thing on a day: an OPD, a discussion, a class. `state` is where I stand in it. */
export type Thing = { id: string; kind: "opd" | "online" | "session"; date: string; start: string; end: string; title: string; place: string | null; link: string | null; /** The lecture that is its recording. */ recording?: string; note: string | null; moved: boolean; off: boolean; state: "ahead" | "leave" | "came" | "missed" | "open" | "done"; late: boolean; online: boolean; inAt: string | null; outAt: string | null; visit: OpdVisitRound | null; with: string[]; /** It has ended (a day before today, or today and the clock is past its end). */ over: boolean };

export function thingOf(s: ClinicSession, visits: readonly OpdVisitRound[]): Thing {
  const opd = isOpd(s.kind);
  const visit = opd ? (visits.find((v) => v.date === s.date) ?? null) : null;
  const m = s.mine?.state;
  return {
    id: s.id,
    kind: opd ? "opd" : s.kind === "online_class" || (!s.place && !!s.link) ? "online" : "session",
    date: s.date,
    start: s.start,
    end: s.end,
    title: opd ? "OPD" : s.title.trim() || "Session",
    place: s.place,
    link: s.link,
    ...(s.recording ? { recording: s.recording } : {}),
    note: s.note,
    moved: s.status === "moved",
    off: s.status === "cancelled",
    state: m === "leave" || visit?.status === "leave" ? "leave" : (m === "missed" && s.required !== false) || visit?.status === "absent" ? "missed" : m === "in" || m === "open" ? "open" : opd && visit && ["to_log", "sent", "unmarked"].includes(visit.status) ? "done" : m === "done" || m === "no_out" || m === "left_early" ? "came" : "ahead",
    late: !!s.mine?.late,
    online: !!s.mine?.online || !!s.mine?.onlineHeld,
    inAt: s.mine?.inAt ?? null,
    outAt: s.mine?.outAt ?? null,
    visit,
    over: false,
    with: visit ? (visit.travelsWith?.length ? visit.travelsWith : (visit.teamMateNames ?? [])) : [],
  };
}
/** The same things with the clock: what has ended today is over, and an OPD that ended waits for its papers. */
export const byClock = (list: readonly Thing[], today: string, now: string): Thing[] =>
  list.map((t) => {
    const over = t.date < today || (t.date === today && !!t.end && t.end <= now);
    return { ...t, over, state: over && t.kind === "opd" && t.state === "ahead" && !t.off ? "done" : t.state };
  });
/** An OPD day that has no session of its own on the server is still a thing of that day. */
export function thingsOf(sessions: readonly ClinicSession[], visits: readonly OpdVisitRound[], from: string, to: string): Thing[] {
  const list = sessions.map((s) => thingOf(s, visits));
  for (const v of visits)
    if (v.date >= from && v.date <= to && !list.some((t) => t.kind === "opd" && t.date === v.date))
      list.push({ id: v.id, kind: "opd", date: v.date, start: v.start, end: v.end, title: "OPD", place: null, link: null, note: v.note, moved: false, off: false, state: v.status === "leave" ? "leave" : v.status === "absent" ? "missed" : v.status === "logged" ? "came" : ["to_log", "sent", "unmarked"].includes(v.status) ? "done" : "ahead", late: false, online: false, inAt: null, outAt: null, visit: v, over: false, with: v.travelsWith?.length ? v.travelsWith : (v.teamMateNames ?? []) });
  return list.filter((t) => t.date >= from && t.date <= to).sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1));
}
export const thingIcon = (t: Pick<Thing, "kind">): IconName => (t.kind === "opd" ? "clinic" : t.kind === "online" ? "video" : "people");
export function thingWord(t: Thing): { word: string; tone: BadgeTone; icon?: IconName } | null {
  if (t.off) return { word: "Cancelled", tone: "problem", icon: "cross" };
  if (t.state === "leave") return { word: "On leave", tone: "plain", icon: "leave" };
  if (t.state === "missed") return { word: t.kind === "opd" ? "Not there" : "Missed", tone: "problem", icon: "cross" };
  if (t.state === "came") return t.online ? { word: "Came online", tone: "good", icon: "video" } : t.late ? { word: "Came late", tone: "careful" } : { word: t.kind === "opd" ? "Accepted" : "Came", tone: "good" };
  if (t.state === "done") return t.visit?.status === "sent" ? { word: "Papers with Kavya", tone: "word", icon: "clock" } : t.visit?.back ? { word: "Send papers again", tone: "problem", icon: "undo" } : { word: "Papers to send", tone: "careful", icon: "paper" };
  if (t.online) return { word: "You join online", tone: "word", icon: "video" };
  return t.moved ? { word: "New time", tone: "careful" } : null;
}
export const thingWhen = (t: Pick<Thing, "start" | "end">): string => (t.start && t.end ? rangeLabel(t.start, t.end) : t.start ? timeLabel(t.start) : "");
export const thingWhere = (t: Thing): string => t.place ?? (t.kind === "online" ? "Online" : "");

/** The marks of a calendar: a filled one for OPD, an empty one for a session. */
export function marksOf(things: readonly Thing[]): Record<string, DayMark> {
  const out: Record<string, DayMark> = {};
  for (const t of things) {
    const had = out[t.date];
    const word = [had?.word, t.off ? `${t.kind === "opd" ? "OPD" : "session"} cancelled` : t.kind === "opd" ? "OPD" : "session"].filter(Boolean).join(" and ");
    out[t.date] = { word, full: (had?.full ?? false) || (t.kind === "opd" && !t.off), tone: t.off && !had ? "problem" : "word" };
  }
  return out;
}

/* ------------------------------------------------ what I asked for */

export type Ask = { id: string; from: "leave" | "online" | "away" | "change" | "weekday"; title: string; when: string; reason: string | null; state: "waiting" | "yes" | "no" | "back"; answer: string | null; at: string; canTakeBack: boolean };
const STATE = { pending: "waiting", approved: "yes", rejected: "no", declined: "no", cancelled: "back", withdrawn: "back" } as const;

const leaveTitle = (r: LeaveRequest, opdIds: ReadonlySet<string>): string => {
  if (r.kind === "early") return `Leave early${r.leaveAt ? ` at ${timeLabel(r.leaveAt)}` : ""}`;
  const opd = r.sessions.filter((s) => opdIds.has(s.id) || s.title === "OPD" || /^OPD /.test(s.title)).length;
  return opd === r.sessions.length ? "OPD leave" : opd ? "Leave and OPD leave" : "Leave";
};
export function asksOf(o: { leaves: readonly LeaveRequest[]; ranges: readonly ClinicOpdAwayRange[]; online: readonly ClinicOnlineRequest[]; change: { id: string; kind?: string; fromDate?: string | null; toBatch?: string | null; reason: string | null; status: string; decisionNote: string | null; createdAt: string } | null; opdIds?: ReadonlySet<string>; editableFrom?: string }): Ask[] {
  const list: Ask[] = [
    ...o.leaves.filter((r) => r.kind !== "missed").map((r): Ask => ({ id: r.id, from: "leave", title: leaveTitle(r, o.opdIds ?? new Set()), when: r.sessions.map((s) => `${dateLabel(s.date)}${s.title && s.title !== "OPD" ? `, ${s.title}` : ""}`).join("\n"), reason: r.reason || null, state: STATE[r.status], answer: r.adminNote, at: r.createdAt, canTakeBack: r.status === "pending" })),
    ...o.online.map((r): Ask => ({ id: r.id, from: "online", title: "Join online", when: `${dateLabel(r.session.date)}, ${r.session.title}`, reason: r.reason, state: STATE[r.status], answer: r.decisionNote, at: r.createdAt, canTakeBack: r.canWithdraw && r.status === "pending" })),
    ...o.ranges.map((r): Ask => ({ id: r.id, from: "away", title: r.byAdmin ? "No OPD, set by Kavya" : "No OPD on these days", when: r.from === r.to ? dateLabel(r.from) : `${dateLabel(r.from)} to ${dateLabel(r.to)}`, reason: r.reason, state: STATE[r.status], answer: null, at: r.createdAt, canTakeBack: !r.byAdmin && (r.status === "pending" || (r.status === "approved" && r.from >= (o.editableFrom ?? "9999"))) })),
  ];
  const c = o.change;
  if (c) list.push({ id: c.id, from: "change", title: c.kind === "batch" ? `Move to the ${c.toBatch === "morning" ? "morning" : "evening"}` : c.kind === "date" ? "Another OPD day" : "A change of my OPD", when: c.fromDate ? `Instead of ${dateLabel(c.fromDate)}` : "", reason: c.reason, state: STATE[c.status as keyof typeof STATE] ?? "waiting", answer: c.decisionNote, at: c.createdAt, canTakeBack: c.status === "pending" });
  return list.sort((a, b) => (a.at < b.at ? 1 : -1));
}
export const askWord = (a: Pick<Ask, "state">): { word: string; tone: BadgeTone; icon?: IconName } => ({ waiting: { word: "Kavya decides", tone: "word" as const, icon: "clock" as const }, yes: { word: "Yes", tone: "good" as const }, no: { word: "No", tone: "problem" as const, icon: "cross" as const }, back: { word: "Taken back", tone: "plain" as const, icon: "undo" as const } })[a.state];
