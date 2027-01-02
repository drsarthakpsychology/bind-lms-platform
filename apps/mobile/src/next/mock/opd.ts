/* The invented clinic of the preview (EXPO_PUBLIC_API_MODE=mock only). It keeps itself true: a move, a cancel or an
   accepted leave changes the day, the free seats, the teams' days and the counts, and Undo puts back exactly that. */
import type * as W from "@/api/contract";
import { ApiFailure } from "@/api/errors";
import { cohortStore } from "@/clinic/api";
import type { Ask, AskKind, AutoMessage, Before, CaseRow, DayState, Done, Half, OpdPerson, OpdPort, OpdRules, Papers, PaperFilter, Plan, Round, Session, Slot, Team, TeamNews, Visit } from "@/next/api/opd";
import { addMoment } from "@/next/preview-moments";
import { mockNow } from "./now";
import { addMock, matcher, mockOk } from "./hook";
import { at, BATCHES, day, inBatch, opdDate, personById, type MockPerson, TODAY } from "./people";

type Row = Record<string, unknown>;
type V = { id: string; userId: string; date: string; half: Half; nos: number[]; mark: Visit["mark"]; reachAt: string | null; leftAt: string | null; leftLater?: boolean; late: { time: string; reason: string | null; from: string } | null; notThere: boolean; papers: Papers; sentAt: string | null; back: string | null; reflection: Visit["reflection"]; text: string | null; guests: number; goingBack: string | null; note: string | null; extra: boolean; reminded: number; moreDays: number; isLate: boolean; outside?: boolean };
type S = { id: string; date: string; half: Half; batch: string; start: string; end: string; seats: number; cancelled: boolean; note: string | null; bring: string | null; marked: boolean; read: number; toldOf: number; needDay: string[]; want: string[] };
type P = { id: string; team: string | null; asked: Half | "either"; weekdays: number[]; away: string[]; onList: boolean; done: number; answered: boolean; locked: boolean; reminded: boolean };
type TeamRow = { id: string; name: string; half: Half; batch: string; lead: string | null };

const tables = { visits: new Map<string, V>(), sessions: new Map<string, S>(), people: new Map<string, P>(), teams: new Map<string, TeamRow>(), asks: new Map<string, Ask & { lost?: string[]; from?: string }>(), news: new Map<string, TeamNews & { teamId: string; unread: boolean }>(), one: new Map<string, Row>() };
type Tables = typeof tables;

const HOURS: Record<Half, { start: string; end: string }> = { morning: { start: "11:00", end: "14:00" }, evening: { start: "17:00", end: "20:00" } };
const BATCH_OF: Record<Half, string> = { morning: "b-morning", evening: "b-evening" };
const HALVES: Half[] = ["morning", "evening"];
const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const weekday = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
const nowTime = () => new Date(mockNow() + 5.5 * 3_600_000).toISOString().slice(11, 16);
const moment = (d: string, t: string) => new Date(`${d}T${t}:00+05:30`).toISOString();
const key = (d: string, h: Half) => `${d}|${h}`;
const sess = (d: string, h: Half) => tables.sessions.get(key(d, h));
const visitsOf = (s: Slot) => [...tables.visits.values()].filter((v) => v.date === s.date && v.half === s.half && !v.outside);
const nowIso = () => new Date(mockNow()).toISOString();
const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const say = (d: string) => `${DAY[weekday(d)]} ${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`;
const first = (id: string) => personById(id)?.first ?? "The student";
const names = (ids: string[]) => (ids.length < 3 ? ids.map(first).join(" and ") : `${ids.slice(0, -1).map(first).join(", ")} and ${first(ids[ids.length - 1]!)}`);
const are = (n: number) => (n === 1 ? "is" : "are");

/* -------------------------------------------------- change, and back */

function tx(told: string, fn: () => void): Done {
  const was = new Map<string, Map<string, string>>();
  for (const [n, t] of Object.entries(tables)) was.set(n, new Map([...t].map(([k, v]) => [k, JSON.stringify(v)])));
  fn();
  const back: (() => void)[] = [];
  for (const [n, t] of Object.entries(tables) as [keyof Tables, Map<string, unknown>][]) {
    const old = was.get(n)!;
    for (const k of new Set([...old.keys(), ...t.keys()])) {
      const before = old.get(k);
      const now = t.has(k) ? JSON.stringify(t.get(k)) : undefined;
      if (before !== now) back.push(() => void (before === undefined ? t.delete(k) : t.set(k, JSON.parse(before))));
    }
  }
  return { told, undo: () => wait(() => back.forEach((f) => f())) };
}
/** The server needs a moment too: without it a working button could never be seen. */
const wait = <T>(fn: () => T, ms = 260): Promise<T> => new Promise((ok, no) => setTimeout(() => { try { ok(fn()); } catch (e) { no(e); } }, ms));
const fail = (words: string) => new ApiFailure("conflict", words, 409);
const copy = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;

/* --------------------------------------------------------- the clinic */

const REFLECTIONS = [
  "I was surprised how calm he sounded while he spoke about not sleeping for a week. I had expected fear. Next time I will ask about sleep first.",
  "She answered every question with a joke. I found it hard to know when to stop smiling and ask again.",
  "The family spoke for the patient the whole time. I would ask to sit alone with the patient for five minutes.",
  "I forgot to ask about medicines he takes for sugar. The doctor asked, and it changed everything.",
  "It was hard to write the mental state in my own words without copying the sheet.",
];
const blank = (id: string, userId: string, s: Slot, nos: number[]): V => ({ id, userId, date: s.date, half: s.half, nos, mark: "open", reachAt: null, leftAt: null, late: null, notThere: false, papers: "none", sentAt: null, back: null, reflection: "none", text: null, guests: 0, goingBack: null, note: null, extra: false, reminded: 0, moreDays: 0, isLate: false });
let seq = 0;
const nid = (p: string) => `${p}-${++seq}`;

function build() {
  const LAST = BATCHES.find((b) => b.id === "b-evening")!.ends;
  for (const h of HALVES) {
    const batch = BATCH_OF[h];
    const all = inBatch(batch);
    const base = all.findIndex((p) => p.opd);
    all.forEach((p, i) => {
      tables.people.set(p.id, { id: p.id, team: p.team ? `${batch}-${p.team.slice(-1)}` : null, asked: i % 17 === 6 ? "either" : h, weekdays: i % 5 === 2 ? [1, 3, 5] : i % 5 === 4 ? [2, 4, 6] : [1, 2, 3, 4, 5, 6], away: i % 13 === 8 ? [opdDate(3), opdDate(4), opdDate(5)] : [], onList: p.opd && p.state === "active", done: p.cases, answered: i % 7 !== 3 && i % 11 !== 6, locked: true, reminded: i % 2 === 1 });
      if (p.team) {
        const id = `${batch}-${p.team.slice(-1)}`;
        if (!tables.teams.has(id)) tables.teams.set(id, { id, name: p.team, half: h, batch, lead: id === "b-evening-F" ? null : p.id });
      }
    });
    for (let k = -14; opdDate(k) <= LAST; k++) {
      const date = opdDate(k);
      const s: S = { id: `opd-${date}-${h}`, date, half: h, batch, ...HOURS[h], seats: 4, cancelled: false, note: null, bring: null, marked: k < 0 && !(k === -2 && h === "morning"), read: 0, toldOf: 0, needDay: [], want: [] };
      tables.sessions.set(key(date, h), s);
      const g = ((k % 19) + 19) % 19;
      const group = all.filter((p, i) => Math.floor((Math.floor((i - base) / 2) % 38) / 2) === g && p.opd && p.state === "active" && p.nextOpd);
      group.forEach((p, i) => {
        const round = Math.floor(k / 19); // 0: their next one, 1: the one after, -1: the last one
        const n = p.cases + 1 + round * 2;
        const nos = [n, n + 1].filter((x) => x >= 1 && x <= p.casesAsked);
        if (!nos.length) return;
        const v = blank(`v-${date}-${p.id}`, p.id, s, nos);
        if (k < 0) past(v, k, i, h);
        else if (k === 0) today(v, i, h);
        else {
          if (i === 2 && k % 4 === 1) v.guests = 1;
          if (i === 1 && k % 5 === 2) v.goingBack = "2 pm train";
          if (i === 0 && k % 6 === 3) v.note = "I come from Anand by the 8 am bus.";
        }
        tables.visits.set(v.id, v);
      });
    }
  }
  const off = sess(opdDate(2), "morning");
  if (off) {
    const v = visitsOf(off);
    Object.assign(off, { cancelled: true, note: "The doctor is away", read: Math.max(0, v.length - 1), toldOf: v.length, needDay: v.slice(-1).map((x) => x.userId) });
    // The others already have their new day; one still needs it.
    v.forEach((x) => tables.visits.delete(x.id));
    v.slice(0, -1).forEach((x, i) => place(x.userId, openSlots("morning")[2 + i]!, false));
  }
  asks();
  round();
  news();
  tables.one.set("before", { bring: ["Case sheet", "Pen and paper", "College ID", "White coat"], steps: [], showSteps: false, first: "Your first OPD is mostly watching.\n\nSit beside the doctor, greet the patient, and write down their words, not yours. Ask if you may see their old papers. When you do not know something, write it down and ask after the patient has left.\n\nNobody expects you to know everything on day one." } satisfies Before);
  tables.one.set("rules", rules());
}
function past(v: V, k: number, i: number, h: Half) {
  const inAt = h === "morning" ? ["10:52", "10:41", "11:08", "10:58"] : ["16:52", "16:55", "17:06", "16:44"];
  const outAt = h === "morning" ? ["13:35", "14:02", "14:05", "13:58"] : ["19:50", "20:04", "20:01", "19:42"];
  Object.assign(v, { mark: "came", reachAt: inAt[i % 4], leftAt: outAt[(i + k * -1) % 4], papers: "accepted", sentAt: moment(v.date, h === "morning" ? "18:12" : "21:20"), reflection: "done", text: REFLECTIONS[(i + k * -1) % REFLECTIONS.length] });
  const none = { papers: "none" as Papers, sentAt: null, reflection: "none" as const, text: null };
  const sent = { papers: "waiting" as Papers, reflection: "none" as const, text: null };
  if (k === -1 && h === "morning") Object.assign(v, [sent, { ...sent, reflection: "done", text: REFLECTIONS[1] }, none, { ...none, papers: "sent_back", back: "A patient name is visible" }][i % 4]);
  if (k === -1 && h === "evening") Object.assign(v, [sent, { reflection: "none", text: null }, { ...none, papers: "sent_back", back: "A patient name is visible" }, {}][i % 4]);
  if (k === -2 && h === "morning") Object.assign(v, { ...none, mark: "open", ...(i === 1 ? { reachAt: null, leftAt: null } : {}) });
  if (k === -2 && h === "evening") Object.assign(v, [{}, { ...none, reminded: 1 }, { ...none, mark: "absent", reachAt: null, leftAt: null }, sent][i % 4]);
  if (k === -3 && i === 2) Object.assign(v, { reflection: "missing", text: null });
  if (k === -4 && i === 1) Object.assign(v, { ...none, reminded: 1 });
  if (k === -4 && i === 3) Object.assign(v, { ...none, mark: "leave", reachAt: null, leftAt: null });
  if (k === -5 && i === 0) Object.assign(v, { papers: "zero", nos: [], reflection: "none", text: null });
  if (k === -6 && i === 2) Object.assign(v, { isLate: true });
  if (k === -7 && i === 1) Object.assign(v, { ...none, reminded: 2 });
}
function today(v: V, i: number, h: Half) {
  const m = h === "morning";
  Object.assign(v, [{ reachAt: m ? "10:52" : "16:52", leftAt: m ? "13:35" : "19:50" }, { reachAt: m ? "10:41" : "16:55", leftAt: m ? "14:03" : "20:02" }, { late: { time: m ? "11:40" : "17:40", reason: "Traffic on the highway", from: m ? "09:20" : "15:30" }, reachAt: m ? "11:38" : "17:36" }, { guests: 1 }][i % 4]);
}
function openSlots(h: Half): Slot[] {
  return [...tables.sessions.values()].filter((s) => s.half === h && s.date > TODAY && !s.cancelled && visitsOf(s).length < s.seats).sort((a, b) => a.date.localeCompare(b.date));
}
function place(userId: string, to: Slot, extra: boolean, from?: V) {
  const p = tables.people.get(userId)!;
  const last = Math.max(p.done, 0, ...[...tables.visits.values()].filter((v) => v.userId === userId && v.date < to.date).flatMap((v) => v.nos));
  const v = from ? { ...from, date: to.date, half: to.half } : blank(nid("v"), userId, to, [last + 1, last + 2].filter((x) => x <= 8));
  v.extra = extra;
  tables.visits.set(v.id, v);
  for (const s of tables.sessions.values()) if (s.needDay.includes(userId)) tables.sessions.set(key(s.date, s.half), { ...s, needDay: s.needDay.filter((x) => x !== userId) });
}
const nextDays = (id: string) => [...tables.visits.values()].filter((v) => v.userId === id && v.date >= TODAY && !v.outside && v.mark !== "leave").sort((a, b) => a.date.localeCompare(b.date));
/** Everybody of a batch who should have a day and has none. */
const noDay = () => [...tables.people.values()].filter((p) => p.onList && p.done < 8 && inPick(BATCH_OF[p.asked === "morning" ? "morning" : "evening"]) && !nextDays(p.id).length && personById(p.id)?.login === "in");

function asks() {
  const p = (name: string) => [...tables.people.values()].map((x) => personById(x.id)!).find((x) => x.name === name)!;
  const next = (id: string) => nextDays(id)[0] ?? null;
  const add = (id: string, name: string, kind: AskKind, o: Partial<Ask> & { from?: string }) => {
    const who = p(name);
    const n = next(who.id);
    const partner = who.partnerId && ["opdLeave", "day"].includes(kind) ? personById(who.partnerId) : null;
    tables.asks.set(id, { id, userId: who.id, name: who.name, kind, date: n?.date ?? null, what: "", reason: null, uses: null, then: null, partner: partner ? { userId: partner.id, name: partner.name } : null, team: who.team, status: "waiting", answer: null, at: at(0, "09:10"), ...o });
  };
  const slot = (name: string) => {
    const n = next(p(name).id);
    return n ? `${say(n.date)}, ${n.half}` : "";
  };
  const to = (h: Half, i: number) => {
    const s = openSlots(h)[i];
    return s ? `${say(s.date)}, ${s.half}` : "";
  };
  add("a-1", "Rohan Das", "opdLeave", { what: `cannot come ${slot("Rohan Das")}`, reason: "Exam at college.", uses: { n: 1, left: 2, over: false }, then: `moves Rohan to ${to("evening", 1)}`, at: at(-1, "21:14") });
  add("a-2", "Isha Verma", "day", { what: `asks for another day than ${slot("Isha Verma")}`, reason: "My cousin’s wedding is that evening.", then: `moves Isha to ${to("evening", 2)}`, at: at(-1, "18:02") });
  add("a-3", "Ananya Iyer", "half", { what: "asks for the morning, not the evening", reason: "I started a job, from 2 to 9 pm.", then: "moves Ananya to a morning team, 3 days change", at: at(-2, "11:40") });
  add("a-4", "Venkata Lakshmi Narasimhan Subramanian", "away", { what: `is away ${say(opdDate(6))} to ${say(opdDate(9))}`, reason: "Going home to Coimbatore.", then: null, at: at(-1, "10:05") });
  add("a-5", "Aditi Rao", "leave", { what: `cannot come to the case discussion, ${say(opdDate(1))}`, date: opdDate(1), reason: "Not feeling well since last night.", uses: { n: 1, left: 0, over: true }, at: at(0, "08:20") });
  add("a-6", "Farhan Ansari", "online", { what: `asks to join the class online, ${say(opdDate(2))}`, date: opdDate(2), reason: "I am in Surat until Tuesday.", at: at(-1, "13:30") });
  add("a-7", "Tara Bose", "early", { what: `wants to leave the role play at 6 pm, ${say(opdDate(1))}`, date: opdDate(1), reason: "Last bus to Gandhinagar.", at: at(-1, "16:45") });
  add("a-8", "Kabir Shah", "opdLeave", { what: `cannot come ${say(opdDate(-3))}, evening`, date: opdDate(-3), reason: "Fever.", uses: { n: 1, left: 1, over: false }, status: "yes", answer: null, partner: null, at: at(-5, "20:00") });
  add("a-9", "Sana Qureshi", "day", { what: `asked for another day than ${say(opdDate(-1))}`, date: opdDate(-1), reason: "A friend’s birthday.", status: "no", answer: "Too late to change", partner: null, at: at(-3, "19:00") });
}

/* -------------------------------------------------- round and teams */

const inPick = (batch: string) => !cohortStore.get().id || cohortStore.get().id === batch;
type R = { id: string; status: W.ClinicRoundAdminStatus; closesAt: string; start: string; end: string; leads: string[]; publishedAt: string | null; undoUntil: string | null; seats: { morning: number; evening: number }; weekdays: number[]; changes: W.ClinicSeatChange[]; ids: string[]; added: string[] };
const getR = () => tables.one.get("round") as unknown as R;
const setR = (p: Partial<R>) => tables.one.set("round", { ...getR(), ...p } as unknown as Row);
function round() {
  const start = addDays(BATCHES[0]!.ends, 1);
  tables.one.set("round", { id: "r-2", status: "collecting", closesAt: at(3, "21:00"), start, end: addDays(start, 55), leads: [...tables.teams.values()].flatMap((t) => (t.lead ? [t.lead] : [])), publishedAt: at(-45), undoUntil: null, seats: { morning: 4, evening: 4 }, weekdays: [1, 2, 3, 4, 5, 6], changes: [], ids: [...tables.people.values()].filter((p) => p.onList).map((p) => p.id), added: [] } satisfies R as unknown as Row);
}
const roundPeople = () => getR().ids.map((id) => ({ p: tables.people.get(id)!, m: personById(id)! })).filter((x) => x.p && inPick(x.m.batchId));
function readRound(): Round {
  const r = getR();
  const list = roundPeople();
  const people = list.map(({ p, m }): W.ClinicRoundPerson => ({ userId: m.id, name: m.name, roll: m.roll, answered: p.answered, timePref: p.answered ? p.asked : null, weekdays: p.answered ? p.weekdays : [], away: p.away.length, awayDates: p.away, submittedAt: p.answered ? at(-1) : null, filledByAdmin: false, lead: r.leads.includes(m.id), source: p.answered ? "form" : "none", inSchedule: true, taking: true, locked: p.locked, email: m.email }));
  const n = (t: string | null) => people.filter((p) => p.timePref === t).length;
  return {
    v: 1, ready: true, cohortId: cohortStore.get().id, canWrite: true, mode: "round", times: HOURS,
    round: { id: r.id, status: r.status, closesAt: r.closesAt, startDate: r.start, endDate: r.end, maxUnavailable: 6, leadIds: r.leads, edits: 0, madeAt: null, publishedAt: r.publishedAt, open: r.status === "collecting" },
    answered: { count: people.filter((p) => p.answered).length, total: people.length }, counts: { morning: n("morning"), evening: n("evening"), either: n("either"), none: n(null) }, people,
    leads: { suggested: { morning: 5, evening: 5, total: 10 }, needed: 10, picked: { morning: 0, evening: 0, either: 0 } },
    defaults: { startDate: r.start, endDate: r.end, weekdays: r.weekdays, seatsPerSession: r.seats.evening, caseTarget: 8, casesPerVisit: 2, seatChanges: r.changes }, liveTeams: tables.teams.size,
    history: [{ id: "r-1", startDate: day(-45), endDate: BATCHES[0]!.ends, publishedAt: at(-45) }, { id: "r-0", startDate: day(-106), endDate: day(-46), publishedAt: at(-110) }], undoUntil: r.undoUntil,
  };
}
type Draft = { visits: { userId: string; date: string; half: Half }[]; team: Record<string, string>; leads: Record<string, string | null>; edits: number };
const draft = () => tables.one.get("draft") as unknown as Draft | undefined;
function makeDraft(shuffle: boolean) {
  const r = getR();
  const dates: string[] = [];
  for (let d = r.start; d <= r.end; d = addDays(d, 1)) if (r.weekdays.includes(weekday(d))) dates.push(d);
  const list = roundPeople();
  const visits: Draft["visits"] = [];
  const team: Record<string, string> = {};
  for (const h of HALVES) {
    const mine = list.filter(({ p, m }) => (m.batchId === "b-morning" ? "morning" : "evening") === h);
    mine.forEach(({ p }) => (team[p.id] = p.team ?? [...tables.teams.values()].find((t) => t.half === h)!.id));
    const order = shuffle ? [...mine].sort((a, b) => ((a.m.roll.charCodeAt(6) * 7 + a.m.roll.charCodeAt(7)) % 11) - ((b.m.roll.charCodeAt(6) * 7 + b.m.roll.charCodeAt(7)) % 11)) : mine;
    let at0 = 0;
    for (let round0 = 0; round0 < 2; round0++)
      order.forEach(({ p }, i) => {
        if (round0 === 1 && i === 21) return; // One gets a visit too few, so there is something to fix.
        for (let t = 0; t < dates.length; t++) {
          const d = dates[(Math.floor(at0) + t) % dates.length]!;
          const seats = seatsOn(d, h);
          if (visits.filter((v) => v.date === d && v.half === h).length < seats && !visits.some((v) => v.userId === p.id && v.date === d)) {
            visits.push({ userId: p.id, date: d, half: h });
            break;
          }
        }
        at0 += 1 / Math.max(1, r.seats[h]);
      });
  }
  const leads = Object.fromEntries([...tables.teams.values()].map((t) => [t.id, r.leads.find((l) => team[l] === t.id) ?? null]));
  tables.one.set("draft", { visits, team, leads, edits: 0 } satisfies Draft as unknown as Row);
}
const seatsOn = (d: string, h: Half) => {
  const r = getR();
  const c = [...r.changes].reverse().find((x) => d >= x.from && d <= x.to);
  return c?.[h] ?? r.seats[h];
};
function readPlan(): Plan {
  const r = getR();
  const d = draft();
  const empty: Plan = { v: 1, roundId: r.id, status: r.status, made: false, seed: null, edits: 0, visitsEach: 2, teams: [], days: [], stats: null, room: null, problems: [], stale: [], noSession: [] };
  if (!d) return empty;
  const has = (id: string) => d.visits.filter((v) => v.userId === id);
  const list = roundPeople().filter(({ p }) => d.team[p.id]);
  const teams = [...tables.teams.values()].filter((t) => inPick(t.batch)).map((t) => ({ key: t.id, teamId: null, name: t.name, batch: t.half, leadId: d.leads[t.id] ?? null, leadName: d.leads[t.id] ? (personById(d.leads[t.id]!)?.name ?? null) : null, members: list.filter(({ p }) => d.team[p.id] === t.id).map(({ p, m }) => ({ userId: p.id, name: m.name, lead: d.leads[t.id] === p.id, locked: false, gotTime: p.answered ? p.asked === "either" || p.asked === t.half : null, onTickedDay: 2, visits: has(p.id).length, reasons: [] as W.ClinicPlanReason[] })), days: [...new Set(d.visits.filter((v) => d.team[v.userId] === t.id && v.half === t.half).map((v) => v.date))].sort() })).filter((t) => t.members.length);
  const keys = new Set(d.visits.filter((v) => list.some((x) => x.p.id === v.userId)).map((v) => key(v.date, v.half)));
  const days = [...keys].sort().map((k) => {
    const [date, half] = k.split("|") as [string, Half];
    const who = d.visits.filter((v) => v.date === date && v.half === half);
    return { date, weekday: weekday(date), batch: half, seats: seatsOn(date, half), used: who.length, teams: [...new Set(who.map((v) => d.team[v.userId]!))], guests: [] as string[], people: who.map((v) => v.userId) };
  });
  const problems: Plan["problems"] = [];
  for (const { p, m } of list) if (has(p.id).length < 2) problems.push({ code: "short", hard: true, userId: p.id, text: `${m.name} has only ${has(p.id).length} of 2 visits.` });
  for (const t of teams) if (!t.leadId) problems.push({ code: "no_lead", hard: true, text: `${t.name}, ${t.batch}, has no lead.` });
  const away = d.visits.filter((v) => tables.people.get(v.userId)?.away.includes(v.date));
  for (const v of away) problems.push({ code: "away", userId: v.userId, date: v.date, text: `${first(v.userId)} is away on ${say(v.date)}.` });
  const no = list.filter(({ p }) => !p.answered).length;
  if (no) problems.push({ code: "no_answer", text: `${no} students did not answer. They got places where there was room.` });
  return { ...empty, made: true, seed: 1, edits: d.edits, teams, days, problems, stats: null };
}

function news() {
  const add = (teamId: string, text: string, when: string, unread: boolean, replies: TeamNews["replies"] = []) => {
    const lead = tables.teams.get(teamId)?.lead;
    const id = nid("n");
    tables.news.set(id, { id, teamId, unread, author: lead ? (personById(lead)?.name ?? "The lead") : "The lead", text, at: when, removed: false, replies });
  };
  add("b-evening-A", "We meet at the main gate at 4:45 and walk up together. Bring your ID, the guard asked for it last time.", at(-1, "18:30"), true, [{ id: "nr-1", author: "Kabir Mehta", mine: false, text: "I will be there at 4:50, my bus is slow.", at: at(-1, "19:02"), removed: false }]);
  add("b-evening-A", "Please write your case number on the first page.", at(-6, "12:10"), false);
  add("b-evening-B", "Two of us can share a cab from Gandhinagar. Tell me by tonight.", at(-2, "15:40"), true);
  add("b-morning-C", "The lift is not working, use the stairs behind the pharmacy.", at(-3, "08:55"), false);
}
function rules(): OpdRules {
  const m = (id: string, title: string, when: string, on: boolean, time: string | null, words: string, email = false, o: Partial<AutoMessage> = {}): AutoMessage => ({ id, title, when, on, time, words, email, sample: { "{name}": "Riya", "{time}": "5 pm", "{day}": say(opdDate(3)) }, ...o });
  return {
    seats: 4, cases: 8, casesPerVisit: 2, times: copy(HOURS), remindAfterDays: 2, queueAfterDays: 4, reflectionDays: 2, outsideDays: 14, paperMb: 15, mmcq: false, changeUntil: at(3, "21:00"), opdHours: 3,
    startBy: [{ key: "1m", title: "1 month", date: null }, { key: "2m", title: "2 months", date: null }, { key: "3m", title: "3 months", date: day(-40) }, { key: "other", title: "Another length", date: null }],
    switches: { reflections: true, papersAuto: true, askPartner: true, certificateWaits: true, papersFirst: true },
    auto: [
      m("today", "OPD today", "In the morning", true, "07:00", "{name}, your OPD is today at {time}. Open the app to get ready."),
      m("papers", "Send your papers", "In the evening after an OPD", true, "20:30", "{name}, send the papers of today’s cases while you still remember them."),
      m("left", "When did you leave?", "30 minutes after the end, if they forgot", true, null, "When did you leave the OPD today?"),
      m("missing", "Papers missing", "On day 2", true, "10:00", "{name}, the papers of your last OPD are missing. Without them the day does not count.", true),
      m("changed", "Your OPD day changed", "At once", true, null, "{name}, your next OPD is on {day} at {time}.", true),
      m("weekly", "Your next OPD days", "Every 7 days", true, "18:00", "Hello {name},\n\nyour next OPD is on {day} at {time}. Everything else is in the app.", true, { subject: "Your next OPD days", who: "active", everyDays: 7 }),
      m("answer", "Last day to choose your days", "On the last day", true, "10:00", "{name}, today is the last day to say when you can come to OPD."),
    ],
  };
}
build();

/* ------------------------------------------------------------ reading */

const pic = () => null;
const numbers = (id: string) => ({ done: tables.people.get(id)?.done ?? 0, need: personById(id)?.casesAsked || 8 });
function readVisit(v: V, all: V[]): Visit {
  const m = personById(v.userId)!;
  const live = v.date === TODAY;
  const seen = (t: string | null) => !!t && (v.date < TODAY || (live && nowTime() >= t));
  const reached = seen(v.reachAt) ? moment(v.date, v.reachAt!) : null;
  const left = seen(v.leftAt) && reached ? { at: moment(v.date, v.leftAt!), later: !!v.leftLater } : null;
  return {
    id: v.id, userId: v.userId, name: m.name, photo: pic(), phone: m.mobile, caseNos: v.nos, cases: v.papers === "none" ? null : v.nos.length, mark: v.mark, reached, left,
    late: v.late && !reached && (live ? nowTime() >= v.late.from : false) ? { time: v.late.time, reason: v.late.reason } : null, notThere: v.notThere, papers: v.papers, paperId: v.papers === "none" ? null : `p-${v.id}`, sentAt: v.sentAt, backNote: v.back,
    reflection: v.reflection === "none" && v.papers === "accepted" ? "missing" : v.reflection, reflectionText: v.text, with: all.filter((o) => o.userId === m.partnerId && o.half === v.half).map((o) => personById(o.userId)!.name), guests: v.guests, goingBack: v.goingBack, note: v.note,
    first: v.nos[0] === 1, extra: v.extra, oftenLate: v.userId === "s-3" || v.userId === "s-79",
  };
}
function readSession(s: S): Session {
  const all = visitsOf(s);
  return { id: s.id, date: s.date, half: s.half, batch: BATCHES.find((b) => b.id === s.batch)!.name, start: s.start, end: s.end, seats: s.seats, cancelled: s.cancelled, note: s.note, bring: s.bring, marked: s.marked, visits: all.map((v) => readVisit(v, all)).sort((a, b) => a.name.localeCompare(b.name)), told: s.cancelled ? { read: s.read, of: s.toldOf, needDay: s.needDay.map((id) => ({ userId: id, name: personById(id)!.name })) } : null, want: s.want.map((id) => ({ userId: id, name: personById(id)!.name })) };
}
const over = (s: S) => s.date < TODAY || (s.date === TODAY && nowTime() >= s.end);
function readMonth(from: string, to: string): DayState[] {
  const out = new Map<string, DayState>();
  for (const s of tables.sessions.values()) {
    if (s.date < from || s.date > to || !inPick(s.batch)) continue;
    const v = visitsOf(s);
    const d = out.get(s.date) ?? { date: s.date, sessions: 0, come: 0, free: 0, cancelled: true, todo: false };
    d.sessions++;
    if (!s.cancelled) {
      d.cancelled = false;
      d.come += v.filter((x) => x.mark !== "leave" && x.mark !== "absent").length;
      if (s.date > TODAY) d.free += Math.max(0, s.seats - v.length);
    }
    d.todo ||= s.needDay.length > 0 || (over(s) && !s.cancelled && (!s.marked || v.some((x) => x.papers === "waiting")));
    out.set(s.date, d);
  }
  return [...out.values()];
}
function readPerson(p: P): OpdPerson {
  const m = personById(p.id)!;
  const days = nextDays(p.id);
  const need = m.casesAsked || 8;
  return { id: p.id, name: m.name, photo: pic(), phone: m.mobile, roll: m.roll, done: p.done, need, days: days.map((d) => ({ date: d.date, half: d.half })), movable: days.filter((d) => d.date > TODAY).map((d) => d.date), away: p.away, asked: p.asked, partners: m.partnerId ? [m.partnerId] : [], behind: p.done + days.length * 2 < need, joinsOn: null, onList: p.onList, weekdays: p.weekdays };
}
const filterOf = (v: V): PaperFilter | null => (v.mark === "absent" || v.mark === "leave" ? null : v.papers === "waiting" ? "read" : v.papers === "sent_back" ? "back" : v.papers === "none" ? "missing" : v.papers === "zero" ? null : v.reflection === "done" ? (v.isLate ? "late" : "accepted") : "reflection");
const daysSince = (d: string) => Math.round((Date.parse(TODAY) - Date.parse(d)) / 86_400_000);
function readPapers(): CaseRow[] {
  return [...tables.visits.values()].flatMap((v) => {
    const s = sess(v.date, v.half);
    const state = filterOf(v);
    if (!state || (s && (!over(s) || !s.marked || !inPick(s.batch)))) return [];
    const m = personById(v.userId)!;
    return [{ id: v.id, paperId: v.papers === "none" ? null : `p-${v.id}`, userId: v.userId, name: m.name, photo: pic(), phone: m.mobile, date: v.date, half: v.half, caseNos: v.nos, cases: v.nos.length, state, sentAt: v.sentAt, late: v.isLate, daysLate: Math.max(0, daysSince(v.date) - 2 - v.moreDays), reminded: v.reminded, backNote: v.back, reflectionText: v.text, reflection: v.reflection === "none" && v.papers === "accepted" ? "missing" : v.reflection } satisfies CaseRow];
  });
}
const firstFree = (userId: string): Slot | null => {
  const p = tables.people.get(userId)!;
  const s = openSlots(p.asked === "morning" ? "morning" : "evening").find((x) => !p.away.includes(x.date) && !nextDays(userId).some((d) => d.date === x.date));
  return s ? { date: s.date, half: s.half } : null;
};
const teamPerson = (p: P, lead: string | null) => {
  const m = personById(p.id)!;
  return { id: p.id, name: m.name, photo: pic(), phone: m.mobile, ...numbers(p.id), lead: lead === p.id, partners: m.partnerId ? [m.partnerId] : [] };
};
function readTeams() {
  const list = [...tables.people.values()].filter((p) => p.onList);
  const teams = [...tables.teams.values()].filter((t) => inPick(t.batch)).map((t): Team => {
    const members = list.filter((p) => p.team === t.id);
    return { id: t.id, name: t.name, half: t.half, batch: BATCHES.find((b) => b.id === t.batch)!.name, leadId: t.lead, members: members.map((p) => teamPerson(p, t.lead)).sort((a, b) => Number(b.lead) - Number(a.lead) || a.name.localeCompare(b.name)), days: [...new Set(members.flatMap((p) => nextDays(p.id).map((d) => d.date)))].sort(), unread: [...tables.news.values()].filter((n) => n.teamId === t.id && n.unread && !n.removed).length, chatLink: null };
  });
  return { teams, without: list.filter((p) => !p.team && inPick(personById(p.id)!.batchId)).map((p) => teamPerson(p, null)), canWrite: true };
}
const pairOf = (m: MockPerson | undefined) => m?.partnerId ?? null;
const paperVisit = (paperId: string) => tables.visits.get(paperId.replace(/^p-/, ""));
/** For the page that reads the papers: accept or send back changes the clinic here too. */
export const mockPapers = {
  waiting: () => readPapers().filter((r) => r.state === "read"),
  accept: (paperId: string) => {
    const v = paperVisit(paperId);
    return v ? tx("Accepted", () => { tables.visits.set(v.id, { ...v, papers: "accepted", mark: "came" }); const p = tables.people.get(v.userId)!; tables.people.set(p.id, { ...p, done: Math.min(8, p.done + v.nos.length) }); }) : null;
  },
  sendBack: (paperId: string, why: string) => {
    const v = paperVisit(paperId);
    return v ? tx("Sent back", () => void tables.visits.set(v.id, { ...v, papers: "sent_back", back: why })) : null;
  },
};
const patchV = (id: string, p: Partial<V>) => void tables.visits.set(id, { ...tables.visits.get(id)!, ...p });
const patchS = (s: S, p: Partial<S>) => void tables.sessions.set(key(s.date, s.half), { ...sess(s.date, s.half)!, ...p });
const byId = (id: string) => [...tables.sessions.values()].find((s) => s.id === id)!;
const told = (ids: string[]) => `${names(ids)} ${are(ids.length)} told`;
const visitOn = (userId: string, date: string) => [...tables.visits.values()].find((v) => v.userId === userId && v.date === date);

export const mockOpd: OpdPort = {
  can: { allBatches: true, reflections: true, readCancel: true, bring: true, before: true, moreTime: true, askExtra: true, autoMessages: true, paperDays: true, opdHours: true, resend: true, askDetails: true, makeTeam: true, addToPlan: true, openDay: true, oneDaySeats: true },
  overview: () =>
    wait(() => {
      const r = getR();
      const rp = readRound();
      const t = readTeams();
      return {
        batches: BATCHES.filter((b) => b.state === "running").map((b) => ({ id: b.id, name: b.name })), batchId: cohortStore.get().id, canWrite: true, ended: false,
        requests: [...tables.asks.values()].filter((a) => a.status === "waiting").length + noDay().length, papers: readPapers().filter((p) => p.state === "read").length,
        schedule: { state: r.status === "collecting" ? "asking" : r.status === "closed" ? "closed" : r.status === "draft" ? "draft" : r.status === "published" ? "published" : "none", until: r.status === "published" ? r.end : BATCHES[0]!.ends, answered: rp.answered.count, of: rp.answered.total, undoUntil: r.undoUntil },
        teams: t.teams.length, teamsWithoutLead: t.teams.filter((x) => !x.leadId).length, stepsReady: (tables.one.get("before") as Before).steps.length > 0,
        holidays: { [`${TODAY.slice(0, 4)}-12-25`]: "Christmas", [`${+TODAY.slice(0, 4) + 1}-01-14`]: "Uttarayan", [`${+TODAY.slice(0, 4) + 1}-01-26`]: "Republic Day", [`${TODAY.slice(0, 4)}-01-26`]: "Republic Day", [`${TODAY.slice(0, 4)}-08-15`]: "Independence Day" },
      };
    }),
  month: (from, to) => wait(() => readMonth(from, to)),
  day: (date) => wait(() => ({ date, canWrite: true, sessions: HALVES.flatMap((h) => { const s = sess(date, h); return s && inPick(s.batch) ? [readSession(s)] : []; }) })),
  seats: () => wait(() => ({ until: getR().end, sessions: [...tables.sessions.values()].filter((s) => s.date >= TODAY && !s.cancelled && inPick(s.batch)).sort((a, b) => a.date.localeCompare(b.date)).map((s) => ({ id: s.id, date: s.date, half: s.half, seats: s.seats, people: visitsOf(s).map((v) => ({ userId: v.userId, name: personById(v.userId)!.name })) })), people: [...tables.people.values()].filter((p) => personById(p.id)!.login === "in" && p.onList && inPick(personById(p.id)!.batchId)).map(readPerson) })),
  papers: () => wait(() => ({ rows: readPapers(), canWrite: true })),
  asks: () =>
    wait(() => {
      const list = [...tables.asks.values()].filter((a) => inPick(personById(a.userId)!.batchId));
      const soon = (a: Ask) => (a.date && a.date <= addDays(TODAY, 1) ? 0 : 1);
      return { needDay: noDay().map((p) => ({ userId: p.id, name: personById(p.id)!.name, lost: [...tables.sessions.values()].filter((s) => s.needDay.includes(p.id)).map((s) => s.date), suggest: firstFree(p.id) })), waiting: list.filter((a) => a.status === "waiting").sort((a, b) => soon(a) - soon(b) || a.at.localeCompare(b.at)), answered: list.filter((a) => a.status !== "waiting").sort((a, b) => b.at.localeCompare(a.at)) };
    }),
  round: () => wait(readRound),
  plan: () => wait(readPlan),
  teams: () => wait(readTeams),
  news: (teamId) =>
    wait(() => {
      const list = [...tables.news.values()].filter((n) => n.teamId === teamId).sort((a, b) => b.at.localeCompare(a.at));
      list.forEach((n) => tables.news.set(n.id, { ...n, unread: false }));
      return copy(list);
    }),
  before: () => wait(() => copy(tables.one.get("before") as Before)),
  phone: (id) => wait(() => personById(id)?.mobile ?? null),
  rules: () => wait(() => copy(tables.one.get("rules") as unknown as OpdRules)),

  give: (ids, to, instead) =>
    wait(() => {
      const s = sess(to.date, to.half);
      const come = s ? visitsOf(s).filter((v) => !ids.includes(v.userId)).length : 0;
      if (!s || s.cancelled) throw fail("There is no OPD then any more.");
      if (come + ids.length > Math.max(s.seats, come + 1)) throw fail(`Only ${Math.max(0, s.seats - come)} seats are free there now.`);
      return tx(`${told(ids)}`, () => ids.forEach((id) => { const from = instead?.[id] ? visitOn(id, instead[id]!) : undefined; place(id, to, !from && nextDays(id).length > 0, from); patchS(s, { want: s.want.filter((x) => x !== id) }); }));
    }),
  takeOff: (userId, date) => wait(() => tx(`${first(userId)} is told`, () => { const v = visitOn(userId, date); if (v) tables.visits.delete(v.id); })),
  markDay: (id, absent) => wait(() => { const s = byId(id); return tx(absent.length ? `${names(absent)} ${are(absent.length)} told` : "Papers can come now", () => { visitsOf(s).forEach((v) => v.mark !== "leave" && patchV(v.id, { mark: absent.includes(v.userId) ? "absent" : "came" })); patchS(s, { marked: true }); }); }),
  markOne: (_s, visitId, as, takeCases) => wait(() => { const v = tables.visits.get(visitId)!; return tx(as === "absent" ? `${first(v.userId)} is told` : `${first(v.userId)} came`, () => { patchV(visitId, { mark: as, ...(as === "absent" && takeCases ? { papers: "none", reflection: "none", text: null } : {}) }); if (as === "absent" && takeCases) { const p = tables.people.get(v.userId)!; tables.people.set(p.id, { ...p, done: Math.max(0, p.done - v.nos.length) }); } }); }),
  zeroCases: (visitId) => wait(() => tx("Present, 0 cases", () => patchV(visitId, { mark: "came", papers: "zero", nos: [] }))),
  markReached: (userId, date) => wait(() => { const v = visitOn(userId, date)!; return tx("Marked as reached", () => patchV(v.id, { reachAt: new Date(mockNow()).toISOString() })); }),
  undoTap: (userId, date, what) => wait(() => { const v = visitOn(userId, date)!; return tx("Taken back", () => patchV(v.id, what === "reached" ? { reachAt: null, leftAt: null } : what === "left" ? { leftAt: null } : { late: null })); }),
  cancel: (session, reason, newDays) => wait(() => { const s = byId(session.id); const v = visitsOf(s); return tx(`${v.length} ${are(v.length)} told, with a sound`, () => { patchS(s, { cancelled: true, note: reason || null, read: 0, toldOf: v.length, needDay: v.filter((x) => !newDays[x.userId]).map((x) => x.userId) }); v.forEach((x) => { tables.visits.delete(x.id); const to = newDays[x.userId]; if (to) place(x.userId, to, false, x); }); }); }),
  putBack: (session) => wait(() => tx("The OPD is on again", () => patchS(byId(session.id), { cancelled: false, note: null, needDay: [] }))),
  setTime: (id, start, end) => wait(() => { const s = byId(id); return tx(told(visitsOf(s).map((v) => v.userId)), () => patchS(s, { start, end })); }),
  setSeats: (slot, seats) => wait(() => tx(`${seats} seats`, () => patchS(sess(slot.date, slot.half)!, { seats }))),
  setBring: (id, words) => wait(() => { const s = byId(id); return tx(words ? told(visitsOf(s).map((v) => v.userId)) : "Taken off", () => patchS(s, { bring: words || null })); }),
  openDay: (date, half, seats, ask) => wait(() => tx(ask.length ? `${ask.length} ${are(ask.length)} asked` : "The day is open", () => { tables.sessions.set(key(date, half), { id: `opd-${date}-${half}`, date, half, batch: BATCH_OF[half], ...HOURS[half], seats, cancelled: false, note: null, bring: null, marked: false, read: 0, toldOf: 0, needDay: [], want: ask.slice(0, 2) }); })),
  message: (ids, _w, email) => wait(() => ({ told: `Sent to ${ids.length}${email ? ", also by email" : ""}` })),
  share: (id) => wait(() => { const s = byId(id); return { filename: `opd-${s.date}-${s.half}.csv`, csv: ["Name,Cases,Reached,Left", ...visitsOf(s).map((v) => `"${personById(v.userId)!.name}",${v.nos.join(" and ")},${v.reachAt ?? ""},${v.leftAt ?? ""}`)].join("\n") }; }),

  remindPapers: (rows) => wait(() => { rows.forEach((r) => patchV(r.id, { reminded: r.reminded + 1 })); return { told: rows.length === 1 ? `${first(rows[0]!.userId)} is reminded` : `${rows.length} are reminded` }; }),
  takeBackPaper: (row) => wait(() => { patchV(row.id, { papers: "waiting", back: null }); return { told: "The papers wait again" }; }),
  moreTime: (row, days) => wait(() => tx(`${first(row.userId)} has ${days} more days`, () => patchV(row.id, { moreDays: (tables.visits.get(row.id)?.moreDays ?? 0) + days }))),
  addOutside: (userId, count, note, seen) => wait(() => tx(`${count} ${count === 1 ? "case" : "cases"} added for ${first(userId)}`, () => { const p = tables.people.get(userId)!; const v = { ...blank(nid("v"), userId, { date: TODAY, half: "morning" }, Array.from({ length: count }, (_, i) => p.done + 1 + i)), outside: true, mark: "came" as const, papers: seen ? ("accepted" as const) : ("none" as const), note }; tables.visits.set(v.id, v); if (seen) tables.people.set(userId, { ...p, done: Math.min(8, p.done + count) }); })),

  answer: (ask, yes, o) =>
    wait(() => tx(yes ? (o.both && ask.partner ? `${first(ask.userId)} and ${first(ask.partner.userId)} are told` : ask.partner ? `${first(ask.userId)} is told. ${first(ask.partner.userId)} is asked: come alone, or move too` : `${first(ask.userId)} is told`) : `${first(ask.userId)} is told why`, () => {
      tables.asks.set(ask.id, { ...ask, status: yes ? "yes" : "no", answer: o.note ?? null, at: nowIso() });
      if (!yes || !["opdLeave", "day"].includes(ask.kind) || !ask.date) return;
      const to = firstFree(ask.userId);
      const v = visitOn(ask.userId, ask.date);
      if (v && to) place(ask.userId, to, false, v);
      const w = o.both && ask.partner ? visitOn(ask.partner.userId, ask.date) : null;
      if (w && to) place(w.userId, to, false, w);
    })),
  reopen: (ask) => wait(() => tx(`${first(ask.userId)} waits again`, () => void tables.asks.set(ask.id, { ...ask, status: "waiting", answer: null }))),
  setAway: (userId, from, to) => wait(() => tx(`${first(userId)} is away until ${say(to)}`, () => { const p = tables.people.get(userId)!; const list: string[] = []; for (let d = from; d <= to; d = addDays(d, 1)) list.push(d); tables.people.set(userId, { ...p, away: [...new Set([...p.away, ...list])] }); nextDays(userId).filter((v) => list.includes(v.date)).forEach((v) => tables.visits.delete(v.id)); })),

  openRound: (b) => wait(() => tx(b.fromLast ? "Their last answers are used" : `${b.people?.length ?? getR().ids.length} are asked`, () => { setR({ id: nid("r"), status: b.fromLast ? "closed" : "collecting", start: b.from, end: b.to, weekdays: b.weekdays, seats: b.seats, changes: b.changes, closesAt: moment(b.closesOn, b.closesAt), undoUntil: null, ...(b.people ? { ids: b.people } : {}) }); tables.one.delete("draft"); if (!b.fromLast) for (const p of tables.people.values()) tables.people.set(p.id, { ...p, answered: false, reminded: false }); else for (const p of tables.people.values()) tables.people.set(p.id, { ...p, answered: true }); }), 700),
  closeRound: () => wait(() => tx("Closed. Nobody can answer now", () => setR({ status: "closed", closesAt: nowIso() }))),
  moreTimeToAnswer: (_r, on, time) => wait(() => tx(`Open until ${say(on)}`, () => setR({ status: "collecting", closesAt: moment(on, time) }))),
  stopRound: () => wait(() => tx("Stopped asking", () => { setR({ status: "published", start: day(-45), end: BATCHES[0]!.ends }); tables.one.delete("draft"); })),
  remindRound: () => wait(() => { const w = roundPeople().filter((x) => !x.p.answered); w.forEach(({ p }) => tables.people.set(p.id, { ...p, reminded: true })); return { told: `${w.length} are reminded` }; }),
  setLeads: (_r, ids) => wait(() => tx(`${ids.length} leads`, () => setR({ leads: ids }))),
  answerFor: (_r, userId, pref) => wait(() => tx(`Saved for ${first(userId)}`, () => { const p = tables.people.get(userId)!; tables.people.set(userId, { ...p, answered: true, asked: pref.time, weekdays: pref.weekdays, away: pref.away }); })),
  letChange: (_r, userId) => wait(() => tx(`${first(userId)} can change it once more`, () => { const p = tables.people.get(userId)!; tables.people.set(userId, { ...p, locked: false }); })),
  offList: (_r, userId) => wait(() => tx(`${first(userId)} is off this list`, () => setR({ ids: getR().ids.filter((x) => x !== userId) }))),
  addToList: (_r, emails) => wait(() => { const found = [...tables.people.keys()].filter((id) => emails.some((e) => e.toLowerCase() === personById(id)!.email)); return tx(`${found.length} added${found.length < emails.length ? `, ${emails.length - found.length} not found` : ""}`, () => setR({ ids: [...new Set([...getR().ids, ...found])] })); }),
  fill: (_r, o) => wait(() => { if (!getR().leads.length) throw fail("Choose the leads first."); if (o.seats || o.changes) setR({ ...(o.seats ? { seats: o.seats } : {}), ...(o.changes ? { changes: o.changes } : {}) }); makeDraft(!!o.again); setR({ status: "draft" }); return readPlan(); }, 1800),
  editPlan: (_r, e) =>
    wait(() => {
      const d = copy(draft()!);
      d.edits++;
      if (e.do === "visit") d.visits = d.visits.map((v) => (v.userId === e.userId && v.date === e.from ? { ...v, date: e.to.date, half: e.to.half } : v));
      if (e.do === "add") d.visits.push({ userId: e.userId, date: e.to.date, half: e.to.half });
      if (e.do === "team") d.team[e.userId] = e.teamKey;
      if (e.do === "lead") d.leads[e.teamKey] = e.userId;
      if (e.do === "out") { d.visits = d.visits.filter((v) => v.userId !== e.userId); delete d.team[e.userId]; }
      tables.one.set("draft", d as unknown as Row);
      return readPlan();
    }),
  dropPlan: () => wait(() => tx("Start again", () => { tables.one.delete("draft"); setR({ status: "closed" }); })),
  publish: (_r, tell) =>
    wait(() => {
      const until = new Date(mockNow() + 5 * 60_000).toISOString();
      const d = draft()!;
      const r = getR();
      const done = tx(tell ? "Published. Students are told in 5 minutes" : "Published. Nobody is told", () => {
        for (const v of d.visits) {
          if (!sess(v.date, v.half)) tables.sessions.set(key(v.date, v.half), { id: `opd-${v.date}-${v.half}`, date: v.date, half: v.half, batch: BATCH_OF[v.half], ...HOURS[v.half], seats: seatsOn(v.date, v.half), cancelled: false, note: null, bring: null, marked: false, read: 0, toldOf: 0, needDay: [], want: [] });
          place(v.userId, v, false);
        }
        for (const t of tables.teams.values()) tables.teams.set(t.id, { ...t, lead: d.leads[t.id] ?? t.lead });
        setR({ status: "published", publishedAt: nowIso(), undoUntil: until });
        tables.one.delete("draft");
      });
      lastPublish = { undo: done.undo!, id: r.id };
      return { ...done, undoUntil: until };
    }, 900),
  undoPublish: async () => { await lastPublish?.undo(); lastPublish = null; return { told: "Taken back. Nobody was told" }; },
  giveAgain: () => wait(() => ({ told: "Nothing had to change" }), 900),
  resend: () => wait(() => ({ told: `${roundPeople().length} get their days again` })),

  moveTeam: (userId, teamId) => wait(() => { const mate = pairOf(personById(userId)); const ids = [userId, ...(mate && tables.people.get(mate)?.team === tables.people.get(userId)?.team ? [mate] : [])]; return tx(`${told(ids)}. ${ids.length === 1 ? "The days change" : "Their days change"}`, () => ids.forEach((id) => { const p = tables.people.get(id)!; for (const t of tables.teams.values()) if (t.lead === id) tables.teams.set(t.id, { ...t, lead: null }); tables.people.set(id, { ...p, team: teamId }); })); }),
  setLead: (teamId, userId) => wait(() => tx(`${first(userId)} leads now`, () => void tables.teams.set(teamId, { ...tables.teams.get(teamId)!, lead: userId }))),
  swapLeads: (a, b) => wait(() => tx("Both teams are told", () => { const x = tables.teams.get(a)!; const y = tables.teams.get(b)!; tables.teams.set(a, { ...x, lead: y.lead }); tables.teams.set(b, { ...y, lead: x.lead }); for (const [id, team] of [[x.lead, b], [y.lead, a]] as const) if (id) tables.people.set(id, { ...tables.people.get(id)!, team }); })),
  outOfTeam: (teamId, userId) => wait(() => tx(`${first(userId)} is in no team now`, () => { tables.people.set(userId, { ...tables.people.get(userId)!, team: null }); const t = tables.teams.get(teamId)!; if (t.lead === userId) tables.teams.set(teamId, { ...t, lead: null }); })),
  renameTeam: (teamId, name) => wait(() => tx(`Now called ${name}`, () => void tables.teams.set(teamId, { ...tables.teams.get(teamId)!, name }))),
  makeTeam: (half, name) => wait(() => tx(`${name} is made`, () => { const id = nid("t"); tables.teams.set(id, { id, name, half, batch: BATCH_OF[half], lead: null }); })),
  deleteTeam: (teamId) => wait(() => { tables.teams.delete(teamId); return { told: "The team is deleted" }; }),
  replyNews: (id, text) => wait(() => { const n = tables.news.get(id)!; tables.news.set(id, { ...n, replies: [...n.replies, { id: nid("nr"), author: "Kavya", mine: true, text, at: nowIso(), removed: false }] }); return { told: "The team is told" }; }),
  removeNews: (id) => wait(() => tx("Students do not see it now", () => void tables.news.set(id, { ...tables.news.get(id)!, removed: true }))),

  saveBefore: (p) => wait(() => tx("Saved", () => void tables.one.set("before", { ...tables.one.get("before"), ...copy(p) })), 120),
  saveRules: (p) => wait(() => tx("Saved", () => void tables.one.set("rules", { ...tables.one.get("rules"), ...copy(p) }))),
  saveAuto: (m, test) => wait(() => { const r = tables.one.get("rules") as unknown as OpdRules; const d = tx("Saved", () => void tables.one.set("rules", { ...r, auto: r.auto.map((x) => (x.id === m.id ? copy(m) : x)) } as unknown as Row)); return test ? { told: "The test is on its way to you" } : d; }),
  clearAnswers: (typed) => wait(() => { const b = BATCHES.filter((x) => inPick(x.id) && x.state === "running"); if (!b.some((x) => x.name.toLowerCase() === typed.trim().toLowerCase())) throw fail(`Type the name exactly: ${b[0]!.name}`); return tx("All answers are cleared", () => { for (const p of tables.people.values()) tables.people.set(p.id, { ...p, answered: false }); }); }),
};
let lastPublish: { undo: () => Promise<unknown>; id: string } | null = null;

/** The file of a paper from an OPD day of this clinic: the page that reads papers asks for it. */
addMock("opd", (ask) => {
  const m = matcher(ask)("GET", "/clinic/admin/opd/papers/:id/file");
  return m && paperVisit(m[0]!) ? mockOk({ url: `mock://papers/${m[0]}.pdf`, expiresAt: new Date(Date.now() + 300_000).toISOString() }) : null;
});

addMoment("Schedule: filled, to check", () => {
  makeDraft(false);
  setR({ status: "draft" });
});
addMoment("Schedule: published", () => {
  tables.one.delete("draft");
  setR({ status: "published", start: day(-45), end: BATCHES[0]!.ends, undoUntil: null });
});
