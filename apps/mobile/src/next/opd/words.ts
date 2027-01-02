import { hoursWords, momentWords, rangeWords, timeWords } from "@/lib/times";
import type { DayState, DayView, Half, OpdPerson, Seats, Session, Slot, Visit } from "@/next/api/opd";
import type { BadgeTone, DayMark, IconName } from "@/next/kit";

/** The words and the thinking of the OPD screens, without anything drawn. */
export const HALF: Record<Half, string> = { morning: "Morning", evening: "Evening" };
export const first = (name: string): string => name.trim().split(/\s+/)[0] ?? name;
export const list = (names: string[]): string => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
export const count = (n: number, one: string, many = `${one}s`): string => `${n} ${n === 1 ? one : many}`;

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const at = (d: string) => new Date(`${d}T00:00:00Z`);
export const weekday = (d: string): string => DAYS[at(d).getUTCDay()] ?? "";
export const weekdayNo = (d: string): number => at(d).getUTCDay();
/** "Tue 12 Jan". */
export const short = (d: string): string => `${weekday(d).slice(0, 3)} ${at(d).getUTCDate()} ${MONTHS[at(d).getUTCMonth()]}`;
export const plus = (d: string, n: number): string => new Date(at(d).getTime() + n * 86_400_000).toISOString().slice(0, 10);
export const apart = (a: string, b: string): number => Math.round((at(b).getTime() - at(a).getTime()) / 86_400_000);
export const slotWords = (s: Slot): string => `${short(s.date)}, ${s.half}`;
/** India's clock, "10:52 am". */
export const clock = (iso: string): string => momentWords(iso);
export const dayOf = (iso: string): string => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10);
/** "17:40" as "5:40 pm", "17:00" as "5 pm". */
export const hour = timeWords;
export const span = (s: { start: string; end: string }): string => rangeWords(s.start, s.end);
/** The hours of a batch: "11 am to 2 pm", a long one "from 8 am". */
export const batchSpan = (s: { start: string; end: string }): string => hoursWords(s.start, s.end);
/** "Today", "Yesterday", "Tomorrow", else "Thursday"; further away "Thu 7 Jan". */
export function near(d: string, today: string): string {
  const n = apart(today, d);
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : n > 0 && n < 7 ? weekday(d) : short(d);
}
export const caseWords = (nos: number[]): string => (nos.length ? `Case ${list(nos.map(String))}` : "");
/** "Sent 20 minutes ago", as "20 minutes ago". */
export function ago(iso: string, now: number): string {
  const m = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  return m < 2 ? "just now" : m < 60 ? `${m} minutes ago` : m < 24 * 60 ? `${count(Math.round(m / 60), "hour")} ago` : m < 48 * 60 ? "yesterday" : short(dayOf(iso));
}

/** `next`: after an answer the next waiting paper comes by itself. */
export const paperHref = (id: string | null, name: string, next = false): string => `/admin/paper/${encodeURIComponent(id ?? "")}?name=${encodeURIComponent(name)}${next ? "&next=1" : ""}`;

/* --------------------------------------------------- where a day stands */

export type Moment = "coming" | "today" | "running" | "over";
const startMs = (s: Session) => new Date(`${s.date}T${s.start}:00+05:30`).getTime();
const endMs = (s: Session) => new Date(`${s.date}T${s.end}:00+05:30`).getTime();
export function momentOf(s: Session, now: number, today: string): Moment {
  return now >= endMs(s) ? "over" : now >= startMs(s) ? "running" : s.date === today ? "today" : "coming";
}
export const comes = (v: Visit): boolean => v.mark !== "leave" && v.mark !== "absent";
export const coming = (s: Session): Visit[] => s.visits.filter(comes);
/** Free places he is told about: never a place in the past, and only until the evening before. */
export const freeSeats = (s: Session, today: string, now: number): number => (s.cancelled || s.date <= today || (apart(today, s.date) === 1 && clockHour(now) >= 20) ? 0 : Math.max(0, s.seats - coming(s).length));
const clockHour = (now: number) => new Date(now + 330 * 60_000).getUTCHours();
/** Nobody has said yet who came. */
export const needsMark = (s: Session, m: Moment): boolean => m === "over" && !s.cancelled && !s.marked && s.visits.some((v) => v.mark === "open");
export const toRead = (s: Session): Visit[] => s.visits.filter((v) => v.papers === "waiting" && comes(v));
export const missing = (s: Session): Visit[] => s.visits.filter((v) => (v.papers === "none" || v.papers === "sent_back") && comes(v));

/** The one thing to do on a day. It is the blue card, or there is none. */
export type Job =
  | { kind: "running"; s: Session; here: number; of: number; late: Visit[]; away: Visit[] }
  | { kind: "today"; s: Session; of: number; late: Visit[] }
  | { kind: "mark"; s: Session }
  | { kind: "read"; s: Session; papers: Visit[] }
  | { kind: "newDay"; s: Session }
  | { kind: "want"; s: Session }
  | { kind: "seat"; s: Session; free: number }
  | null;
export function jobOf(d: DayView, now: number, today: string): Job {
  const all = d.sessions.map((s) => ({ s, m: momentOf(s, now, today) }));
  const run = all.find((x) => x.m === "running" && !x.s.cancelled && x.s.visits.length);
  if (run) {
    const list0 = coming(run.s);
    return { kind: "running", s: run.s, here: list0.filter((v) => v.reached).length, of: list0.length, late: list0.filter((v) => v.late && !v.reached), away: list0.filter((v) => !v.reached && !v.late) };
  }
  const mark = all.find((x) => needsMark(x.s, x.m));
  if (mark) return { kind: "mark", s: mark.s };
  const next = all.find((x) => x.m === "today" && !x.s.cancelled && x.s.visits.length);
  if (next) return { kind: "today", s: next.s, of: coming(next.s).length, late: coming(next.s).filter((v) => v.late) };
  const lost = all.find((x) => x.s.told?.needDay.length);
  if (lost) return { kind: "newDay", s: lost.s };
  const read = all.find((x) => toRead(x.s).length);
  if (read) return { kind: "read", s: read.s, papers: all.flatMap((x) => toRead(x.s)) };
  const want = all.find((x) => x.s.want.length && freeSeats(x.s, today, now));
  if (want) return { kind: "want", s: want.s };
  const free = all.find((x) => freeSeats(x.s, today, now));
  return free ? { kind: "seat", s: free.s, free: freeSeats(free.s, today, now) } : null;
}
/** The title says how the chosen day stands. */
export function titleOf(d: DayView, now: number, today: string): { title: string; line: string } {
  const day = d.date === today ? "Today" : weekday(d.date);
  if (!d.sessions.length) return { title: d.date === today ? "No OPD today" : `No OPD on ${day}`, line: d.date === today ? "" : short(d.date) };
  const on = d.sessions.filter((s) => !s.cancelled);
  if (!on.length) return { title: `${day} is cancelled`, line: d.sessions[0]?.note ?? "" };
  const job = jobOf(d, now, today);
  const n = on.reduce((k, s) => k + coming(s).length, 0);
  if (job?.kind === "running") return { title: `OPD now: ${job.here} of ${job.of}`, line: job.here === job.of ? "Everybody has reached" : job.late.length || job.away.length ? lateLine(job.late, job.away) : "" };
  if (job?.kind === "today") return { title: `OPD at ${hour(job.s.start)}: ${job.of} come`, line: job.late.length ? lateLine(job.late, []) : "Nobody is late" };
  if (job?.kind === "mark") return { title: d.date === today ? "Who came?" : `Who came ${near(d.date, today) === "Yesterday" ? "yesterday" : weekday(d.date)}?`, line: `${count(job.s.visits.length, "student")} planned, ${job.s.half}` };
  if (job?.kind === "read") return { title: `${count(job.papers.length, "paper")} to read`, line: stillMissing(on) };
  const over = on.every((s) => momentOf(s, now, today) === "over");
  if (over) {
    const came = on.flatMap((s) => coming(s));
    const cases = came.filter((v) => v.papers === "accepted").reduce((k, v) => k + (v.cases ?? 0), 0);
    const miss = on.flatMap((s) => missing(s)).length;
    return { title: miss ? `${count(miss, "paper")} missing` : `${day} is done`, line: `${came.length} came, ${count(cases, "case")} accepted` };
  }
  const free = on.reduce((k, s) => k + freeSeats(s, today, now), 0);
  const lost = d.sessions.flatMap((s) => s.told?.needDay ?? []);
  return { title: `${day}: ${n} come`, line: lost.length ? `${list(lost.map((x) => first(x.name)))} still ${lost.length === 1 ? "needs" : "need"} a new day` : free ? `${count(free, "seat is", "seats are")} free` : "Every seat is taken" };
}
const lateLine = (late: Visit[], away: Visit[]): string => [late.length ? late.map((v) => `${first(v.name)} is late, reaching ${hour(v.late!.time)}`).join(". ") : "", away.length ? `${list(away.map((v) => first(v.name)))} ${away.length === 1 ? "has" : "have"} not reached` : ""].filter(Boolean).join(". ");
const stillMissing = (on: Session[]): string => {
  const m = on.flatMap(missing);
  return m.length ? `${m.length} still missing` : "Nothing is missing";
};

/** May he say now that this student has reached? Not before the server can keep who marked it (`reachedOff`). */
export const canReach = (s: Pick<Session, "date" | "cancelled" | "reachedOff">, v: Pick<Visit, "reached" | "mark">, today: string): boolean => s.date === today && !s.cancelled && !s.reachedOff && !v.reached && v.mark !== "leave" && v.mark !== "absent";

/**
 * One line and one word for a student's row. The word is where the student stands, the same as on the website
 * (src/lib/clinic/opd-stand.ts): Coming, Reached, Came, Did not come, On leave, Moved, Cancelled. Papers and times are the line.
 */
export type Said = { line: string; state: string; tone: BadgeTone; icon?: IconName };
export function visitWords(v: Visit, m: Moment, marked: boolean, cancelled = false): Said {
  const who = [caseWords(v.caseNos), v.with.length ? `with ${list(v.with.map(first))}` : ""].filter(Boolean).join(", ") || "OPD";
  if (cancelled) return { line: caseWords(v.caseNos) || "OPD", state: "Cancelled", tone: "plain", icon: "cross" };
  if (v.mark === "leave") return { line: "Leave accepted", state: "On leave", tone: "plain", icon: "leave" };
  if (v.mark === "absent") return { line: who, state: "Did not come", tone: "problem" };
  const mark = v.reached && v.reachedByAdmin ? "marked by an admin" : "";
  const at = v.reached ? `Reached ${clock(v.reached)}${mark ? `, ${mark}` : ""}${v.left ? `, left ${clock(v.left.at)}` : ""}` : "";
  if (m === "over") {
    const line = (...more: (string | false)[]) => [caseWords(v.caseNos), ...more, at || (v.notThere ? "Says: I did not go" : "")].filter(Boolean).join(", ") || who;
    const came = (words: string, tone: BadgeTone = "good", icon?: IconName): Said => ({ line: line(words), state: "Came", tone, icon });
    if (v.noCase && v.papers === "waiting") return came("got no case, waits for you", "word", "eye");
    if (v.noCase && v.papers === "sent_back") return came(v.backNote ? `no case, sent back: ${v.backNote}` : "no case, sent back", "careful", "undo");
    if (v.papers === "zero") return came("saw no patient");
    if (v.papers === "waiting") return came("papers to read", "word", "eye");
    if (v.papers === "sent_back") return came(v.backNote ? `papers sent back: ${v.backNote}` : "papers sent back", "careful", "undo");
    if (v.papers === "accepted") return v.reflection === "missing" ? came("papers accepted, reflection missing", "careful", "pen") : came("papers accepted");
    if (!marked && v.mark === "open") return v.reached ? { line: [caseWords(v.caseNos), v.left ? `left ${clock(v.left.at)}` : "", mark, "not marked"].filter(Boolean).join(", "), state: `Reached ${clock(v.reached)}`, tone: "plain", icon: "help" } : { line: line(), state: "Not marked", tone: "plain", icon: "help" };
    return came("papers missing", "careful", "paper");
  }
  if (v.reached) return { line: [v.left ? `Left ${clock(v.left.at)}` : who, mark].filter(Boolean).join(", "), state: `Reached ${clock(v.reached)}`, tone: v.left ? "plain" : "good", icon: v.left ? "leave" : undefined };
  if (v.late) return { line: [`Late, comes at ${hour(v.late.time)}`, v.late.reason, v.with.length ? `with ${list(v.with.map(first))}` : ""].filter(Boolean).join(", "), state: "Coming", tone: "careful", icon: "late" };
  return { line: m === "running" ? `Not here yet. ${who}` : who, state: "Coming", tone: m === "running" ? "careful" : "plain", icon: m === "running" ? "clock" : "check" };
}
/** Who was planned for the day and is not on it any more. */
export const goneWords = (to: NonNullable<Session["gone"]>[number]["to"]): Said => (to ? { line: `To ${short(to.date)}${to.half ? `, ${to.half}` : ""}`, state: "Moved", tone: "plain", icon: "next" } : { line: "Not on this day any more", state: "Cancelled", tone: "plain", icon: "cross" });
/** Small true extras under a name. */
export const extras = (v: Visit, m: Moment): string[] => [v.first && m !== "over" ? "First OPD" : "", v.extra ? "Extra visit" : "", v.guests && m !== "over" ? count(v.guests, "guest") : "", v.goingBack && m !== "over" ? `Going back: ${v.goingBack}` : "", v.oftenLate && m !== "over" ? "Often late" : ""].filter(Boolean);

export function marksOf(days: DayState[], holidays: Record<string, string>): Record<string, DayMark> {
  const out: Record<string, DayMark> = {};
  for (const [d, name] of Object.entries(holidays)) out[d] = { word: name, full: false, tone: "problem" };
  for (const d of days) {
    const word = d.cancelled ? "cancelled" : `${d.come} come${d.free ? `, ${d.free} free` : ""}${d.todo ? ", something to do" : ""}`;
    out[d.date] = { word: holidays[d.date] ? `${holidays[d.date]}, ${word}` : word, full: d.cancelled || d.todo || !d.free, tone: d.cancelled ? "problem" : d.todo ? "careful" : "word" };
  }
  return out;
}

/* ------------------------------------------------------- who fits where */

export type Fit = { p: OpdPerson; why: string; /** This day takes the place of that one; null is an extra visit. */ instead: string | null };
const by = (a: OpdPerson, b: OpdPerson) => Number(b.behind) - Number(a.behind) || a.days.length - b.days.length || a.done - b.done || a.name.localeCompare(b.name);
/** Who can take a place, the one who needs it most first, and why the others can not. */
export function whoFits(to: Slot, all: Seats, today: string): { can: Fit[]; cannot: { p: OpdPerson; why: string }[] } {
  const can: Fit[] = [];
  const cannot: { p: OpdPerson; why: string }[] = [];
  const near0 = plus(today, 14);
  for (const p of [...all.people].sort((a, b) => Number(suits(b, to)) - Number(suits(a, to)) || by(a, b))) {
    const no = whyNot(p, to);
    if (no) {
      cannot.push({ p, why: no });
      continue;
    }
    const soon = p.days.some((d) => d.date <= near0);
    const why = [`${p.done} of ${p.need} cases`, p.days.length ? `next OPD ${short(p.days[0]!.date)}` : "no day planned", !suits(p, to) ? `asked for the ${p.asked}` : soon ? "" : p.days.length ? "nothing in the next two weeks" : ""].filter(Boolean).join(", ");
    can.push({ p, why, instead: p.behind ? null : (p.movable[0] ?? null) });
  }
  return { can, cannot };
}
const suits = (p: OpdPerson, to: Slot) => !p.asked || p.asked === "either" || p.asked === to.half;
export function whyNot(p: OpdPerson, to: Slot): string | null {
  if (!p.onList) return "Not doing OPD";
  if (p.done >= p.need) return "All cases are done";
  if (p.days.some((d) => d.date === to.date)) return "Comes that day already";
  if (p.away.includes(to.date)) return "Away that day";
  if (p.joinsOn && p.joinsOn > to.date) return `Joins ${short(p.joinsOn)}`;
  return null;
}
/** Can this person come on this day, and in which half? Else the reason in words. */
export function dayFor(ids: string[], date: string, all: Seats, today: string, from: string | null): { half: Half; free: number; bends: string | null } | { why: string } {
  if (date === from) return { why: "This is the day now" };
  if (date < today) return { why: "This day is over" };
  if (date === today) return { why: "Too late for today" };
  const there = all.sessions.filter((s) => s.date === date);
  if (!there.length) return { why: "No OPD" };
  const people = ids.map((id) => all.people.find((p) => p.id === id)).filter((p): p is OpdPerson => !!p);
  for (const p of people) {
    if (p.days.some((d) => d.date === date)) return { why: `${first(p.name)} comes that day already` };
    if (p.away.includes(date)) return { why: `${first(p.name)} is away that day` };
    if (p.joinsOn && p.joinsOn > date) return { why: `${first(p.name)} joins later` };
  }
  const room = there.map((s) => ({ half: s.half, free: s.seats - s.people.length })).filter((s) => s.free >= Math.max(1, ids.length));
  if (!room.length) return { why: there.some((s) => s.seats > s.people.length) ? "Only 1 seat is free" : "Full" };
  const asked = people.find((p) => p.asked && p.asked !== "either")?.asked ?? null;
  const best = room.find((r) => r.half === asked) ?? room[0]!;
  return { ...best, bends: asked && asked !== best.half && people[0] ? `${first(people[0].name)} asked for the ${asked}. This is the ${best.half}.` : null };
}
/** The next free day for each, one after another, so two never get the same last seat. */
export function newDays(ids: string[], all: Seats, today: string, not: string): Record<string, Slot | null> {
  const taken = new Map<string, number>();
  const out: Record<string, Slot | null> = {};
  for (const id of ids) {
    const p = all.people.find((x) => x.id === id);
    const s = all.sessions.find((x) => x.date > today && x.date !== not && x.seats - x.people.length - (taken.get(`${x.date}${x.half}`) ?? 0) > 0 && (!p || (suits(p, x) && !p.away.includes(x.date) && !p.days.some((d) => d.date === x.date))));
    if (s) taken.set(`${s.date}${s.half}`, (taken.get(`${s.date}${s.half}`) ?? 0) + 1);
    out[id] = s ? { date: s.date, half: s.half } : null;
  }
  return out;
}
