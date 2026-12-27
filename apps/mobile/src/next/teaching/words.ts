import { rangeWords } from "@/lib/times";
import type { AdminSession, OneOffDraft, RosterRow, SessionKind } from "@/clinic/contract";
import { clockOf, istInstant, istParts } from "@/clinic/logic";
import type { Leaving, SessionPage } from "@/next/api/teaching";
import { addDays, dayWords, mondayOf, timeWords, todayIn } from "@/next/kit/date";

/** Words and small rules of teaching. No screen here. */

export const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const firstName = (name: string) => name.trim().split(/\s+/)[0] ?? name;
/** "Asha, Rohan and Zoya", or "Asha, Rohan and 5 more". */
export function namesOf(names: string[], max = 3): string {
  const n = names.map(firstName);
  if (n.length > max + 1) return `${n.slice(0, max).join(", ")} and ${n.length - max} more`;
  return n.length < 2 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}`;
}

/** The start of a long question, for a list. The whole of it stands on its own page. */
export function startOf(t: string, max = 58): string {
  const x = t.trim();
  if (x.length <= max) return x;
  const one = /^(.{12,58}?[.?!])\s/.exec(x)?.[1];
  return one ?? `${x.slice(0, max).replace(/\s+\S*$/, "")} …`;
}
/** Who should be in the room: leave is not counted. */
export const expected = (s: Pick<AdminSession, "counts">) => Math.max(0, s.counts.expected - s.counts.leave);

/* --------------------------------------------------- what kind it is --------------------------------------------------- */

export const WHATS = ["Discussion", "Class", "Role play"] as const;
export type What = (typeof WHATS)[number];
/**
 * The server has no Discussion or Role play of its own, so the name carries it: "Role play: The first interview".
 * Students and old sessions see the same words, and nothing on the server has to change.
 */
export function whatOf(s: Pick<AdminSession, "title" | "kind">): { what: What; topic: string } {
  const m = /^(discussion|case discussion|class|role ?play)(?:\s*[:,-]\s*(.*))?$/i.exec(s.title.trim());
  if (m) return { what: /role/i.test(m[1]!) ? "Role play" : /class/i.test(m[1]!) ? "Class" : "Discussion", topic: (m[2] ?? "").trim() };
  return { what: s.kind === "other" ? "Discussion" : "Class", topic: s.title.trim() };
}
export const titleFor = (what: What, topic: string): string => (what === "Class" ? topic.trim() || "Class" : topic.trim() ? `${what}: ${topic.trim()}` : what);
/** The word a newer server keeps beside the name. */
export const sortOf = (what: What) => (what === "Role play" ? "role_play" : what === "Class" ? "class" : "discussion") as "discussion" | "class" | "role_play";
export const kindFor = (what: What, online: boolean): SessionKind => (online ? "online_class" : what === "Class" ? "class" : "other");
export const isOnline = (s: Pick<AdminSession, "kind" | "link" | "place">) => s.kind === "online_class" || (!!s.link && !s.place);

/* ------------------------------------------------------- when ------------------------------------------------------- */

export function whenWords(date: string, today = todayIn()): string {
  if (date === today) return "today";
  if (date === addDays(today, 1)) return "tomorrow";
  if (date === addDays(today, -1)) return "yesterday";
  return dayWords(date, true, today);
}
export const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** "11 am to 1 pm" */
export const spanWords = (s: Pick<AdminSession, "start" | "end">) => rangeWords(s.start, s.end);
export const placeWords = (s: AdminSession) => (isOnline(s) ? "Online" : s.place || "No room yet");
export const sessionName = (s: AdminSession) => `${whatOf(s).what} ${whenWords(s.date)} at ${timeWords(s.start)}`;
/** Time of a moment in India, "11:04 am". */
export const clock = (iso: string | null | undefined) => clockOf(iso);
export const momentOf = (date: string, time: string) => new Date(istInstant(date, time)).toISOString();
export const timeOf = (iso: string) => istParts(Date.parse(iso)).time;
export function agoWords(iso: string | null, now = Date.now()): string {
  const h = iso ? (now - Date.parse(iso)) / 3600_000 : NaN;
  if (!Number.isFinite(h)) return "";
  return h < 1 ? "just now" : h < 24 ? plural(Math.floor(h), "hour") : plural(Math.floor(h / 24), "day");
}
export function inThisWeek(d: string, today = todayIn()): boolean {
  const m = mondayOf(today);
  return d >= m && d <= addDays(m, 6);
}

/* ------------------------------------------------------ a session ------------------------------------------------------ */

export type Phase = "before" | "open" | "paused" | "ended" | "cancelled";
/** Where a session stands. Only Kavya ends one, so an open one stays open until he does, also after its time. */
export function phaseOf(d: SessionPage, today = todayIn()): Phase {
  const t = d.tracking;
  if (d.session.status === "cancelled") return "cancelled";
  if (d.session.date < today) return "ended";
  if (d.session.date > today) return "before";
  if (!t || !t.ready) return d.open && d.roster.some((r) => r.inAt) ? "open" : "before";
  return t.state === "tracking" ? "open" : t.state === "stopped" ? "paused" : t.state === "ended" || t.state === "closed" ? "ended" : "before";
}
export const came = (r: RosterRow) => !!r.inAt || !!r.online;
export const awayFor = (r: RosterRow) => r.state === "leave";
export type Group = "left" | "missing" | "in" | "out" | "late" | "leave" | "online" | "typed";
/** Came in by typing the code of the class, not by scanning it. */
export const typedCode = (r: RosterRow) => !!r.inAt && !r.online && r.how === "typed";
export function groupsOf(r: RosterRow, l?: Leaving): Group[] {
  const out: Group[] = [];
  if (r.state === "leave") return ["leave"];
  if (r.online || r.onlineHeld) out.push("online");
  if (l?.early) out.push("left");
  if (r.inAt && !r.outAt) out.push("in");
  if (r.inAt && r.outAt && !l?.early) out.push("out");
  if (r.late && !r.onTime) out.push("late");
  if (!r.inAt && !r.online && !r.onlineHeld) out.push("missing");
  if (typedCode(r)) out.push("typed");
  return out;
}
/** The line under a name. */
export function rowWords(r: RosterRow, over: boolean, l?: Leaving): string {
  if (r.state === "leave") return "On leave";
  if (l?.decision === "absent") return `Left at ${clock(l.at)}, counts as missed`;
  if (r.online) return "Was there online";
  if (r.onlineHeld) return "Online today";
  if (!r.inAt) return over ? "Did not come" : "Not in yet";
  const start = `In at ${clock(r.inAt)}${r.late && !r.onTime ? ", late" : ""}${r.how === "scanned" ? ", scanned" : r.how === "typed" ? ", typed the code" : ""}`;
  if (l?.early) return `${start}. Left at ${clock(l.at)}${l.reason ? `, ${l.reason.toLowerCase()}` : ""}`;
  return r.outAt && !over ? `${start}. Left at ${clock(r.outAt)}` : start;
}

/** Said quietly under the name: ". Pressed Leave at 5:10 pm, came back at 5:13 pm", each time of this session. */
export const backWords = (r: RosterRow): string => (r.backs ?? []).map((b) => `. Pressed Leave at ${clock(b.left)}, came back at ${clock(b.back)}`).join("");

/* ------------------------------------------------------- the form ------------------------------------------------------- */

export type Draft = { what: What; topic: string; date: string; start: string; end: string; online: boolean; place: string; link: string; weekly: boolean; until: string | null; cohortIds: string[]; counts: boolean; note: string; tell: boolean };
export function draftFrom(s: AdminSession | null, cohort: string | null, today = todayIn()): Draft {
  if (!s) return { what: "Discussion", topic: "", date: addDays(today, 1), start: "11:00", end: "13:00", online: false, place: "", link: "", weekly: false, until: null, cohortIds: cohort ? [cohort] : [], counts: true, note: "", tell: true };
  const { what, topic } = whatOf(s);
  return { what, topic, date: s.date, start: s.start, end: s.end, online: isOnline(s), place: s.place ?? "", link: s.link ?? "", weekly: false, until: null, cohortIds: s.cohortIds, counts: s.compulsory, note: s.note ?? "", tell: true };
}
/** The first thing that is not right, and at which field. */
export function draftProblem(d: Draft): { at: "end" | "link" | "until" | "cohortIds" | "date"; words: string } | null {
  if (d.end <= d.start) return { at: "end", words: "The end is before the start." };
  if (d.online && !/^https?:\/\/\S+\.\S+/.test(d.link.trim())) return { at: "link", words: "An online session needs a link." };
  if (d.weekly && !d.until) return { at: "until", words: "Until which day should it repeat?" };
  if (d.weekly && d.until && d.until < d.date) return { at: "until", words: "The last day is before the first." };
  if (!d.cohortIds.length) return { at: "cohortIds", words: "Choose at least one batch." };
  return null;
}
export const bodyOf = (d: Draft): OneOffDraft => ({ cohortIds: d.cohortIds, date: d.date, start: d.start, end: d.end, kind: kindFor(d.what, d.online), title: titleFor(d.what, d.topic), place: d.online ? null : d.place.trim() || null, link: d.online ? d.link.trim() : null, compulsory: d.counts, note: d.note.trim() || null, ...(d.weekly && d.until ? { repeatUntil: d.until } : {}) });
