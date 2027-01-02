/**
 * Everything that waits for Kavya, as one list. Pure: no screens, no server.
 * A talk is one doubt, private concern, report, email reply, team message or call.
 */
import type { AdminCall, AdminCalls, ClinicTeamUpdate, DoubtPlace, DoubtRow } from "@/api/contract";
import type { WallReport } from "@/admin/live";
import { WRONG_TEXT } from "@/screens/doubts/place";

export type TalkKind = "concern" | "doubt" | "report" | "email" | "team" | "call";
export type EmailReply = { id: string; from: string; email: string; subject: string; body: string; at: string; studentId: string | null; /** The subject of our own email it answers. */ about: string | null };
export type Report = WallReport & { doubtId: string | null; where: string | null; /** A whole doubt, so it can be hidden from here. */ canHide: boolean };
export type Team = { id: string; name: string; half: "morning" | "evening"; members: { id: string; name: string }[] };
export type Talk = {
  /** `doubt.<id on the server>`: the address of the page too. */
  key: string;
  ref: string;
  kind: TalkKind;
  who: string;
  whoId: string | null;
  batch: string | null;
  /** The question, the subject. Never the words of a private concern. */
  title: string;
  /** The first words. Empty for a private concern. */
  line: string;
  /** Since when it waits. For a call: when it is. */
  at: string;
  /** `coming`: a call on a later day. `later`: he put it off, until `until`. */
  state: "waiting" | "coming" | "later" | "answered" | "hidden";
  until?: string;
  /** Thinks an answer in the app is wrong. */
  wrong: boolean;
  /** Wrote again after an answer. */
  again: boolean;
  place: DoubtPlace | null;
  /** Others who asked the same. Each stands in the list by itself; one answer can go to all. */
  same: { ref: string; who: string; title: string; at: string }[];
  email?: EmailReply;
  report?: Report;
  call?: AdminCall & { over: boolean };
  update?: ClinicTeamUpdate;
};

type Sources = {
  doubts: DoubtRow[];
  batchName: (id: string | null) => string | null;
  people: Map<string, { id: string | null; batch: string | null; body: string; reason: string }>;
  lastAt: (id: string) => string | null;
  emails: EmailReply[];
  reports: Report[];
  calls: AdminCalls | null;
  updates: ClinicTeamUpdate[];
  teamBatch: (teamId: string | null) => string | null;
  now: number;
};

const DAY = 86_400_000;
const flat = (t: string, n = 120) => {
  const s = t.replace(/\s+/g, " ").trim();
  return s.length > n ? `${s.slice(0, n).replace(/\s\S*$/, "")} …` : s;
};
const dayOf = (iso: string) => new Date(Date.parse(iso) + 330 * 60_000).toISOString().slice(0, 10);

export function talksFrom(s: Sources): Talk[] {
  const base = { whoId: null, batch: null, line: "", wrong: false, again: false, place: null, same: [] };
  const out: Talk[] = [];
  for (const d of s.doubts) {
    const p = s.people.get(d.id);
    const concern = d.kind === "complaint";
    const waits = d.status === "open" && d.lastReplyBy !== "faculty";
    const wrong = !!d.place?.wrong;
    // "I think this answer is wrong" says nothing by itself: the question it is about is the title.
    const title = wrong && d.title === WRONG_TEXT ? (d.place?.q?.text ?? d.place?.page ?? d.title) : d.title;
    out.push({
      ...base,
      key: `${concern ? "concern" : "doubt"}.${d.id}`,
      ref: d.id,
      kind: concern ? "concern" : "doubt",
      who: d.author,
      whoId: p?.id ?? null,
      batch: p?.batch ?? s.batchName(d.cohortId),
      title: concern ? "Private concern" : flat(title, 160),
      line: concern ? "" : flat(p?.body ?? ""),
      at: s.lastAt(d.id) ?? d.createdAt,
      state: d.status === "hidden" ? "hidden" : waits ? "waiting" : "answered",
      wrong,
      again: waits && d.lastReplyBy === "student" && p?.reason === "student-replied",
      place: d.place ?? null,
    });
  }
  for (const e of s.emails) out.push({ ...base, key: `email.${e.id}`, ref: e.id, kind: "email", who: e.from, whoId: e.studentId, title: e.subject, line: flat(e.body), at: e.at, state: "waiting", email: e });
  for (const r of s.reports) out.push({ ...base, key: `report.${r.id}`, ref: r.id, kind: "report", who: r.author ?? "A student", whoId: r.authorId, title: r.reason, line: flat(r.text), at: r.at, state: "waiting", report: r });
  const today = dayOf(new Date(s.now).toISOString());
  const call = (c: AdminCall, over: boolean, state: Talk["state"]) => out.push({ ...base, key: `call.${c.id}`, ref: c.id, kind: "call", who: c.name ?? "Student", whoId: c.userId, title: flat(c.reason, 160), line: flat(c.reason), at: c.startsAt, state, call: { ...c, over } });
  for (const c of s.calls?.toMark ?? []) call(c, true, "waiting");
  for (const c of s.calls?.upcoming ?? []) call(c, false, dayOf(c.startsAt) <= today ? "waiting" : "coming");
  for (const c of s.calls?.past.slice(0, 40) ?? []) call(c, true, "answered");
  for (const u of s.updates) {
    const last = [...u.replies].reverse().find((r) => !r.removed);
    const student = last && last.from !== "admin";
    const asks = student ? true : !last && /\?/.test(u.text);
    const at = last?.at ?? u.at;
    out.push({ ...base, key: `team.${u.id}`, ref: u.id, kind: "team", who: (student ? last.authorName : u.authorName) ?? "Team lead", batch: s.teamBatch(u.teamId), title: u.teamName, line: flat(student ? last.text : u.text), at, state: asks && s.now - Date.parse(at) < 14 * DAY ? "waiting" : "answered", update: u });
  }
  return together(out);
}

/* ------------------------------------------- three who asked the same */

const SMALL = new Set("a an the is are was be do does did can could should would will i we you it to of in on for and or with my me at if what how why when which who this that there from about not no any as so than then have has had tell same".split(" "));
export const wordsOf = (t: string): Set<string> =>
  new Set(
    t
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2 && !SMALL.has(w))
      // "patients" and "patient" are the same word here.
      .map((w) => w.replace(/(\w{3})s$/, "$1")),
  );
/** Two questions that ask the same: about the same question of the app, or nearly the same words. Careful on purpose. */
export function sameQuestion(a: Pick<Talk, "title" | "place">, b: Pick<Talk, "title" | "place">): boolean {
  if (a.place?.q && b.place?.q && a.place.q.key === b.place.q.key) return true;
  const x = wordsOf(a.title);
  const y = wordsOf(b.title);
  if (x.size < 2 || y.size < 2) return false;
  const both = [...x].filter((w) => y.has(w)).length;
  return both / (x.size + y.size - both) >= 0.6;
}
/** Tells waiting doubts that ask the same about each other. Every question stays a line of its own. Never concerns. */
function together(list: Talk[]): Talk[] {
  const doubts = list.filter((t) => t.kind === "doubt" && t.state === "waiting" && !t.again).sort((a, b) => a.at.localeCompare(b.at));
  const inside = new Set<string>();
  for (const d of doubts) {
    if (inside.has(d.key)) continue;
    const same = doubts.filter((o) => o !== d && !inside.has(o.key) && o.at >= d.at && sameQuestion(d, o));
    if (!same.length) continue;
    const group = [d, ...same];
    group.forEach((o) => inside.add(o.key));
    for (const x of group) x.same = group.filter((o) => o !== x).map((o) => ({ ref: o.ref, who: o.who, title: o.title, at: o.at }));
  }
  return list;
}

/** What he put off: until when, and what it looked like then. A new word of the student brings it back at once. */
export type Aside = Record<string, { until: string; at: string }>;
/** Puts Later on the talks. `card`: until when the same thing is put off on Today (undefined: it is not). */
export function putAside(list: Talk[], mine: Aside, card: (t: Talk) => string | null | undefined, now: number): Talk[] {
  return list.map((t) => {
    if (t.state !== "waiting") return t;
    const own = mine[t.key];
    const until = own && Date.parse(t.at) - Date.parse(own.at) < 1000 && Date.parse(own.until) > now ? own.until : card(t);
    return until === undefined ? t : { ...t, state: "later" as const, until: until ?? undefined };
  });
}

/* ------------------------------------------------------ order and words */

export type Show = "all" | "concern" | "doubt" | "wrong" | "report" | "email" | "team" | "call" | "later" | "answered";
export const SHOWS: { id: Show; title: string; words: string }[] = [
  { id: "all", title: "Everything that waits", words: "everything" },
  { id: "concern", title: "Private concerns", words: "private concerns" },
  { id: "doubt", title: "Doubts", words: "doubts" },
  { id: "wrong", title: "Answer looks wrong", words: "answers that look wrong" },
  { id: "report", title: "Reported", words: "reported posts" },
  { id: "email", title: "Emails", words: "emails" },
  { id: "team", title: "Teams", words: "team messages" },
  { id: "call", title: "Calls", words: "calls" },
  { id: "later", title: "Put off", words: "what you put off" },
  { id: "answered", title: "Already answered", words: "what is answered" },
];

/** A call that is due or was missed out comes before everything but a concern; then who waits longest. */
export function inOrder(list: Talk[]): Talk[] {
  const rank = (t: Talk) => (t.state !== "waiting" ? 3 : t.kind === "concern" ? 0 : t.kind === "call" ? 1 : 2);
  return [...list].sort((a, b) => rank(a) - rank(b) || a.at.localeCompare(b.at));
}
export function pick(list: Talk[], show: Show, batch: string | null, q: string): Talk[] {
  const find = q.trim().toLowerCase();
  const now = show === "answered";
  const out = list.filter((t) => {
    if (show === "later") return t.state === "later" && matches(t);
    if (now ? t.state !== "answered" && t.state !== "hidden" : t.state === "answered" || t.state === "hidden") return show === "team" && t.kind === "team" && matches(t);
    if ((show === "all" && t.state === "coming") || t.state === "later") return false;
    if (show === "wrong" && !t.wrong) return false;
    if (["concern", "doubt", "report", "email", "team", "call"].includes(show) && t.kind !== show) return false;
    return matches(t);
  });
  function matches(t: Talk): boolean {
    if (batch && t.batch !== batch) return false;
    // A private concern is found by its name only.
    return !find || `${t.who} ${t.kind === "concern" ? "" : `${t.title} ${t.line}`}`.toLowerCase().includes(find);
  }
  return now ? out.sort((a, b) => b.at.localeCompare(a.at)) : inOrder(out);
}
/** One line of the list: a talk, or one student with several questions. */
export type Line = { key: string; list: Talk[] };
const OF_ONE: readonly TalkKind[] = ["doubt", "concern", "email"];
/**
 * What one student asked stands together under the name, where the first of it would stand: a private concern on top,
 * then the newest first. Calls, reports and team messages stay lines of their own.
 */
export function byStudent(list: Talk[]): Line[] {
  const out: Line[] = [];
  const at = new Map<string, Line>();
  for (const t of list) {
    const who = t.whoId && OF_ONE.includes(t.kind) ? t.whoId : null;
    const has = who ? at.get(who) : undefined;
    if (has) {
      has.list.push(t);
      has.key = `of.${who}`;
      continue;
    }
    const line = { key: t.key, list: [t] };
    if (who) at.set(who, line);
    out.push(line);
  }
  for (const l of out) l.list.sort((a, b) => Number(b.kind === "concern") - Number(a.kind === "concern") || b.at.localeCompare(a.at));
  return out;
}
/** The doubts of one student that one answer can go to. Never a private concern, never an email. */
export const forOneAnswer = (list: Talk[]): Talk[] => list.filter((t) => t.kind === "doubt" && (t.state === "waiting" || t.state === "later"));

export const waiting = (list: Talk[]): Talk[] => inOrder(list.filter((t) => t.state === "waiting"));
/** How many people wait. One who asked three things is one. */
export const peopleWaiting = (list: Talk[]): number => new Set(list.map((t) => t.whoId ?? t.who)).size;

export const first = (name: string): string => name.split(" ")[0] ?? name;
export function titleWords(list: Talk[]): string {
  if (!list.length) return "Everybody is answered";
  // The number is the one on the tab: things to answer. One person with several is named.
  if (peopleWaiting(list) > 1) return `${list.length} wait for you`;
  return list.length === 1 ? `${first(list[0]!.who)} waits for you` : `${first(list[0]!.who)} asked ${list.length} things`;
}
/** The line above the list: it counts what the list shows now, and names the batch when one is chosen. */
export function listWords(rows: Talk[], show: Show, batch: string | null, q: string): string | undefined {
  const where = batch ? ` in ${batch}` : "";
  if (show === "answered" || show === "later") return rows.length ? `${rows.length} ${show === "later" ? "put off" : "answered"}${where}` : undefined;
  const due = waiting(rows);
  // An empty list says by itself what it looked for.
  if (!due.length) return q.trim() || show !== "all" ? undefined : batch ? `Nobody waits${where}` : titleWords(due);
  if (!batch) return titleWords(due);
  const one = first(due[0]!.who);
  return peopleWaiting(due) > 1 ? `${due.length} wait${where}` : due.length === 1 ? `${one} waits${where}` : `${one} asked ${due.length} things${where}`;
}
/** What waits outside the chosen batch, for the line under its list. Some of it belongs to no batch. */
export function elsewhere(list: Talk[], batch: string | null): string | null {
  const out = batch ? waiting(list).filter((t) => t.batch !== batch) : [];
  return !out.length ? null : out.some((t) => t.batch) ? "More in other batches" : "More without a batch";
}

/** "2 days", "5 hours", "20 minutes". */
export function since(iso: string, now = Date.now()): string {
  const m = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  const say = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
  if (m < 1) return "just now";
  if (m < 60) return say(m, "minute");
  if (m < 24 * 60) return say(Math.min(23, Math.round(m / 60)), "hour");
  return say(Math.max(1, Math.round(m / 1440)), "day");
}
export const ago = (iso: string, now = Date.now()): string => (since(iso, now) === "just now" ? "just now" : `${since(iso, now)} ago`);

export const KIND_WORD: Record<TalkKind, string> = { concern: "Private concern", doubt: "Doubt", report: "Reported", email: "Email", team: "Team", call: "Call" };
export const kindWord = (t: Pick<Talk, "kind" | "wrong" | "again">): string => (t.kind === "doubt" && t.wrong ? "Answer looks wrong" : t.kind === "doubt" && t.again ? "Wrote again" : KIND_WORD[t.kind]);

const KINDS = Object.keys(KIND_WORD) as TalkKind[];
/** The talk of an address. Notices and old links only know the number of the doubt or email. */
export function talkAt(list: Talk[], id: string): Talk | null {
  return list.find((t) => t.key === id || t.ref === id) ?? list.find((t) => t.report?.doubtId === id) ?? null;
}
export function refOf(id: string): { kind: TalkKind | null; ref: string } {
  const dot = id.indexOf(".");
  const kind = KINDS.find((k) => k === id.slice(0, dot)) ?? null;
  return { kind, ref: kind ? id.slice(dot + 1) : id };
}

/** "Riya, Kabir and 3 more". */
export function names(list: string[], most = 2): string {
  const f = list.map(first);
  if (f.length <= most + 1) return f.length < 2 ? (f[0] ?? "") : `${f.slice(0, -1).join(", ")} and ${f[f.length - 1]}`;
  return `${f.slice(0, most).join(", ")} and ${f.length - most} more`;
}
