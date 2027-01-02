import type { NoticeAbout, TodayDay, TodayDecideResult, TodayDone, TodayKind, TodayLaterChoice, TodayPerson, TodayRecord } from "@/api/contract-today";
import type { NotificationDetail } from "@/api/contract";
import { mockNow, setMockClock } from "./now";
import { mockPapers } from "./opd";
import { addMoment } from "@/next/preview-moments";
// First: a session that starts here starts in Teaching too, and that one answers before this one (hook.ts goes by who came first).
import "./teaching";
import { addMock, matcher, mockFail, mockOk, type MockAsk } from "./hook";
import { at, BATCHES, opdDate, PEOPLE, personNamed, TODAY, workday, type MockPerson } from "./people";
import type { Card, CardAction, CardOf, Live, TodayData } from "@/next/api/today";

/**
 * The invented Today of Kavya. It is always 10:42 when the preview opens, and the clock goes on from there.
 * Another moment: open the address with ?today=
 *   start    a role play should have started       opd      the evening OPD is running
 *   session  the case discussion is running        evening  everything is answered, the day is over
 *   empty    a morning without anything            one      one single thing
 *   many     200 things                            broken   some parts could not be read
 */
type Moment = "day" | "start" | "opd" | "session" | "evening" | "empty" | "one" | "many" | "broken" | "nocase";
const CLOCK: Record<Moment, string> = { day: "10:42", start: "10:42", opd: "17:22", session: "11:46", evening: "20:20", empty: "09:30", one: "10:42", many: "10:42", broken: "10:42", nocase: "10:42" };
const wish = typeof window !== "undefined" && window.location?.search ? new URLSearchParams(window.location.search).get("today") : null;
let moment: Moment = wish && wish in CLOCK ? (wish as Moment) : "day";
let START = Date.parse(at(0, CLOCK[moment]));
let OPENED = Date.now();
setMockClock(START);
const now = () => new Date(mockNow());
const before = (min: number) => new Date(START - min * 60_000).toISOString();

const p = (name: string): TodayPerson => who(personNamed(name));
const who = (x: MockPerson): TodayPerson => ({ userId: x.id, name: x.name, roll: x.roll });
const EVENING = { id: BATCHES[0]!.id, name: BATCHES[0]!.name };
const MORNING = { id: BATCHES[1]!.id, name: BATCHES[1]!.name };
const batchOf = (id: string | undefined) => (PEOPLE.find((x) => x.id === id)?.batchId === MORNING.id ? MORNING : EVENING);
const opdToday = opdDate(0);

/* ----------------------------------------------------------- cards */

const DECIDE = "/admin/today/decide";
const hold = (key: CardAction["key"], body: Record<string, unknown>, more: Partial<CardAction> = {}): CardAction => ({ key, method: "POST", path: DECIDE, body, undo: "hold", ...more });
const post = (key: CardAction["key"], path: string, body: Record<string, unknown> = {}, more: Partial<CardAction> = {}): CardAction => ({ key, method: "POST", path, body, undo: "none", ...more });
const main = { main: true } as const;
const note = { asks: ["note"] } satisfies Partial<CardAction>;
type Make<K extends TodayKind> = { place: number; who?: TodayPerson | null; since?: string | null; by?: string | null; readFirst?: Card["readFirst"]; swipe?: boolean; actions: CardAction[]; about: CardOf<K>["about"] };
function card<K extends TodayKind>(kind: K, key: string, x: Make<K>): Card {
  return { key, kind, place: x.place, who: x.who ?? null, batch: x.who ? batchOf(x.who.userId) : null, since: x.since ?? null, by: x.by ?? null, later: [], readFirst: x.readFirst ?? [], swipe: x.swipe ?? false, actions: x.actions, about: x.about } as unknown as Card;
}
const free = (...n: number[]): (TodayDay & { seats: number })[] => n.map((d, i) => ({ date: opdDate(d), batch: i % 2 ? "evening" : "morning", seats: 1 + (i % 3) }));

function leave(id: string, name: string, date: string, reason: string, o: { used?: number; over?: boolean; partners?: string[]; since: number; opd?: boolean; place: number; start?: string }): Card {
  const send = { door: "request", source: "leave", id };
  return card("leave", `leave:${id}`, { place: o.place, who: p(name), since: before(o.since), by: at(diff(date), o.start ?? "17:00"), swipe: !o.over, actions: [hold("approve", { ...send, decision: "approve" }, main), hold("decline", { ...send, decision: "decline" }, note)], about: { source: "leave", what: o.opd === false ? "Case discussion at 11 am" : "Evening OPD at 5 pm", reason, date, early: false, opd: o.opd !== false, leaves: { uses: 1, used: o.used ?? 1, allowance: 3, over: o.over ?? false }, partners: o.partners ?? [] } });
}
const diff = (date: string) => Math.round((Date.parse(`${date}T00:00:00Z`) - Date.parse(`${TODAY}T00:00:00Z`)) / 86400_000);
function paper(name: string, cases: number, sent: number, days: number, o: { check?: CardOf<"paper">["about"]["check"]; offline?: boolean; reached?: [string, string] } = {}): Card {
  const x = personNamed(name);
  const id = `pa-${x.id}`;
  const send = { door: "paper", paperId: id };
  const date = workday(-days);
  return card("paper", `paper:${id}`, {
    place: 7,
    who: who(x),
    since: before(sent),
    readFirst: Array.from({ length: cases }, (_, i) => ({ path: `/clinic/admin/opd/papers/${id}${i ? `-${i + 1}` : ""}/file`, name: `Case ${x.cases + i + 1}.pdf`, caseNo: x.cases + i + 1 })),
    actions: [hold("accept", { ...send, decision: "accept", cases }, main), hold("sendBack", { ...send, decision: "send_back" }, note), post("askAgain", DECIDE, { ...send, decision: "ask_again" }, note)],
    about: { source: o.offline ? "offline" : "visit", date, batch: o.offline ? null : x.batchId === EVENING.id ? "evening" : "morning", sessionId: "opd-before", sentAt: before(sent), cases, progress: { done: x.cases, total: x.casesAsked }, check: o.check ?? null, reached: o.reached ? { reachedAt: at(diff(date), o.reached[0]), leftAt: at(diff(date), o.reached[1]) } : null },
  });
}
/** The papers of the invented OPD days (./opd.ts): the same ones as on the OPD page, and an answer here counts there. */
const fromOpdDays = (): Card[] =>
  mockPapers.waiting().map((r) => {
    const x = PEOPLE.find((q) => q.id === r.userId)!;
    const send = { door: "paper", paperId: r.paperId };
    const cases = r.caseNos.length;
    return card("paper", `paper:${r.paperId}`, {
      place: 7,
      who: who(x),
      since: r.sentAt,
      readFirst: r.caseNos.map((n, i) => ({ path: `/clinic/admin/opd/papers/${r.paperId}/file${i ? `?case=${i + 1}` : ""}`, name: `Case ${n}.pdf`, caseNo: n })),
      actions: [hold("accept", { ...send, decision: "accept", cases }, main), hold("sendBack", { ...send, decision: "send_back" }, note), post("askAgain", DECIDE, { ...send, decision: "ask_again" }, note)],
      about: { source: "visit", date: r.date, batch: r.half, sessionId: null, sentAt: r.sentAt, cases, progress: { done: x.cases, total: x.casesAsked }, check: null, reached: null },
    });
  });
const opdBack = new Map<string, () => Promise<unknown>>();
const call = (id: string, name: string, over: boolean, reason: string): Card => {
  const path = "/admin/calls/decide";
  const back = { undo: "silent", undoBody: { id, action: "undo" } } as const;
  const about = { callId: id, startsAt: over ? at(0, "10:00") : at(0, "11:00"), minutes: 15, topic: over ? ("opd" as const) : ("attendance" as const), reason, phone: `+91 ${personNamed(name).mobile}`, note: null };
  const say = post("callNote", path, { id, action: "note" }, { asks: ["text"] });
  return over
    ? card("callAfter", `call:${id}`, { place: 4, who: p(name), since: before(27), swipe: true, actions: [post("callDone", path, { id, action: "done" }, { ...main, ...back }), post("callMissed", path, { id, action: "missed" }, back), say], about })
    : card("call", `call:${id}`, { place: 4, who: p(name), by: at(0, "11:00"), actions: [post("callCancel", path, { id, action: "cancel" }, { asks: ["text"] }), say], about });
};

function sessionStart(): Card {
  return card("sessionStart", "session:ses-role", { place: 1, since: at(0, "10:30"), by: at(0, "10:30"), actions: [post("start", "/clinic/admin/sessions/ses-role/tracking", { action: "start" }, main)], about: { sessionId: "ses-role", title: "Role play", start: "10:30", end: "11:30", place: "Room 1", expected: 18 } });
}
function every(): Card[] {
  const dev = p("Dev Patel");
  const early = { who: p("Kabir Shah"), send: { door: "leaving", sessionId: "ses-yesterday", userId: p("Kabir Shah").userId } };
  const behind = ["Ishaan Kulkarni", "Om Trivedi", "Farhan Ansari"].map((n, i) => ({ ...p(n), why: `${i + 1} of 8 cases. ${i ? "Next OPD in two weeks." : "No OPD day ahead."}`, cases: { done: i + 1, total: 8 }, nextDay: i ? opdDate(12) : null, owed: i === 0, partners: [] }));
  const seat = { door: "seat", cohortId: EVENING.id, date: opdDate(2), batch: "evening" };
  const choice = (n: number, batch: TodayDay["batch"]) => ({ date: opdDate(n), batch, start: batch === "evening" ? "17:00" : "11:00", end: batch === "evening" ? "20:00" : "14:00", free: 1 });
  const lost = [["Aditi Rao", 5, "morning"], ["Kabir Shah", 5, "morning"], ["Maria Philomina D’Souza Fernandes", 7, "evening"], ["Venkata Lakshmi Narasimhan Subramanian", 0, "evening"]].map(([n, d, b], i) => ({ ...p(n as string), suggest: d ? choice(d as number, b as "morning") : null, others: d ? [choice(8, "evening"), choice(9, "morning")] : [], partners: i < 2 ? [i ? "Aditi Rao" : "Kabir Shah"] : [], why: d ? null : "No free day fits. Open a day, then come back." }));
  const remind = (userIds: string[], more: Partial<CardAction> = {}) => hold("remind", { door: "remind", sessionId: "opd-4", userIds }, more);
  const missing = ["Rohan Das", "Tara Bose", "Om Trivedi"].map((n, i) => ({ ...p(n), assignmentId: `as-${i}`, notThere: i === 2, remindedAt: null, reachedAt: i === 2 ? null : at(-4, i ? "17:40" : "16:58"), leftAt: i === 0 ? at(-4, "19:40") : null, actions: [remind([p(n).userId]), hold("moreDays", { door: "moreDays", assignmentId: `as-${i}` }, { asks: ["days"] }), hold("absent", { door: "absent", sessionId: "opd-4", userIds: [p(n).userId] }), { key: "noPatient" as const, method: "PATCH" as const, path: `/clinic/admin/opd/case-logs/as-${i}`, body: { cases: 0, present: true, reason: "No patient that day" }, undo: "none" as const }] }));
  return [
    card("concern", "concern:do-1", { place: 2, since: before(95), actions: [{ key: "read", method: "GET", path: "/doubts/do-1", undo: "none", main: true }], about: { doubtId: "do-1", again: false } }),
    card("online", "online:on-1", { place: 3, who: dev, since: before(38), by: at(0, "11:00"), swipe: true, actions: [hold("approve", { door: "request", source: "online", id: "on-1", decision: "approve" }, main), hold("decline", { door: "request", source: "online", id: "on-1", decision: "decline" }, note)], about: { what: "Case discussion", reason: "Bus strike, nothing goes from Anand today.", date: TODAY, start: "11:00" } }),
    leave("le-1", "Kabir Mehta", opdToday, "Fever since last night.", { used: 1, partners: ["Riya Shah"], since: 64, place: diff(opdToday) ? 5 : 3 }),
    call("ca-1", "Sana Qureshi", true, "I do not know which day I can still change."),
    call("ca-2", "Aditi Rao", false, "I may have to stop for a month."),
    leave("le-2", "Meera Iyer", opdDate(1), "My sister’s wedding, the whole family travels to Rajkot.", { used: 3, over: true, since: 300, place: 5 }),
    card("freeSeat", "seat:1", { place: 6, who: null, since: before(70), by: at(diff(opdDate(2)) - 1, "18:00"), swipe: true, actions: [hold("give", { ...seat, userId: behind[0]!.userId }, main), hold("give", seat, { asks: ["person"] }), post("leaveEmpty", "/admin/today/later", { key: "seat:1", choice: "leave" }, { undo: "silent", undoBody: { key: "seat:1", choice: null } })], about: { day: { date: opdDate(2), batch: "evening" }, seats: 4, free: 1, coming: [p("Meera Joshi"), p("Rohan Das"), p("Zoya Khan")], suggest: behind } }),
    paper("Isha Verma", 2, 22, 1, { reached: ["16:52", "19:58"], check: { scan: false, found: ["phone"] } }),
    paper("Ananya Rao", 1, 820, 1, { reached: ["16:55", "20:02"] }),
    paper("Maria Philomina D’Souza Fernandes", 3, 940, 1, { check: { scan: true, found: [] } }),
    paper("Venkata Lakshmi Narasimhan Subramanian", 1, 1500, 2, { offline: true }),
    ...fromOpdDays(),
    card("opdDay", "opdDay:opd-4", { place: 8, since: at(-4, "20:00"), actions: [remind(missing.map((x) => x.userId), main)], about: { sessionId: "opd-4", day: { date: workday(-4), batch: "evening" }, people: missing } }),
    card("cancelledOpd", "cancelled:opd-off", { place: 8, actions: [hold("confirm", { door: "cancelled", cohortId: MORNING.id, sessionId: "opd-off" }, { ...main, asks: ["picks"] })], about: { sessionId: "opd-off", title: "Morning OPD", day: { date: opdDate(3), batch: "morning" }, blocked: null, people: lost } as unknown as CardOf<"cancelledOpd">["about"] }),
    card("needsDay", "needsDay:b-evening:arjun", { place: 9, who: p("Arjun Nair"), swipe: true, actions: [hold("give", { door: "place", cohortId: EVENING.id, roundId: "round-1", userId: p("Arjun Nair").userId, ...free(3)[0]! }, main), hold("otherDay", { door: "place", cohortId: EVENING.id, roundId: "round-1", userId: p("Arjun Nair").userId }, { asks: ["day"] })], about: { dates: [opdDate(4)], free: free(3, 5, 8) } }),
    card("dayChange", "change:ch-1", { place: 10, who: p("Ananya Iyer"), since: before(400), by: at(diff(opdDate(5)), "17:00"), swipe: true, actions: [hold("together", { door: "request", source: "change", id: "ch-1", decision: "approve", partners: "together", day: { date: free(6)[0]!.date, batch: "morning" } }, main), hold("otherDay", { door: "request", source: "change", id: "ch-1", decision: "approve", partners: "together" }, { asks: ["day"] }), hold("decline", { door: "request", source: "change", id: "ch-1", decision: "decline" }, note)], about: { what: "Another OPD day", reason: "College exam on that day.", from: { date: opdDate(5), batch: "evening" }, toBatch: null, free: free(6, 7, 9), partners: { names: "Tara Bose", note: null } } }),
    card("doubtReport", "report:re-1", { place: 11, who: p("Farhan Ansari"), since: before(150), actions: [post("hide", "/admin/doubts/do-9/hide", { hidden: true }, { ...main, undo: "silent", undoBody: { hidden: false } }), { key: "read", method: "GET", path: "/doubts/do-9", undo: "none" }, post("leaveIt", "/admin/wall-reports/re-1/close")], about: { reportId: "re-1", doubtId: "do-9", reason: "Rude to me", about: "content", isAnswer: false, title: null, text: "Why do some people here ask things that are on the first page of the notes? Please read before you write." } }),
    card("leftEarly", "leftEarly:ses-yesterday:kabir", { place: 12, who: early.who, since: at(-1, "11:40"), swipe: true, actions: [hold("fine", { ...early.send, decision: "fine" }, main), hold("refuse", { ...early.send, decision: "absent" }, note)], about: { sessionId: "ses-yesterday", title: "Case discussion", end: "13:00", inAt: at(-1, "11:04"), leftAt: at(-1, "11:40"), reason: "Not feeling well.", over: true } }),
    card("letter", "course:co-1", { place: 13, who: p("Meera Joshi"), since: at(-2, "15:10"), by: at(diff(workday(9)), "18:00"), actions: [hold("approve", { door: "course", id: "co-1", decision: "approve" }, main), hold("decline", { door: "course", id: "co-1", decision: "decline" }, note)], about: { requestId: "co-1", type: "letter", purpose: "MSc application", addressedTo: "St. Mary’s College", neededBy: workday(9), words: "I would like to study clinical psychology because of what I saw in the OPD.", delivery: "collect", standing: { cases: { done: 5, needed: 8 }, attendance: { percent: 88, needed: 75 }, ready: false } } }),
    card("letter", "course:co-2", { place: 13, who: p("Kabir Shah"), since: at(-1, "12:00"), actions: [hold("approve", { door: "course", id: "co-2", decision: "approve" }, main), hold("decline", { door: "course", id: "co-2", decision: "decline" }, note)], about: { requestId: "co-2", type: "data", purpose: null, addressedTo: null, neededBy: null, words: null, delivery: null, standing: null } }),
    card("task", "task:ta-1", { place: 14, who: p("Zoya Khan"), since: at(-1, "21:30"), swipe: true, actions: [post("accept", "/admin/submissions/ta-1/accept", {}, main), post("redo", "/admin/submissions/ta-1/redo", {}, note), post("refuse", "/admin/submissions/ta-1/reject", {}, note)], about: { submissionId: "ta-1", task: "Listen to somebody for ten minutes", lecture: "Lecture 12, Listening", course: "Clinical Psychology Foundations", lessonId: "l12", late: true, text: "I listened to my grandmother and did not interrupt her once. After six minutes she told me something I had never heard. I noticed how often I wanted to give advice, and that the silence helped more than my questions would have.", note: null, link: null, audio: null, files: [{ path: "/admin/submissions/ta-1/files/f1", name: "My notes.pdf", format: "pdf" }], redoCount: 0, sameLecture: 6 } }),
    card("written", "written:wr-1", { place: 14, who: p("Rohan Das"), since: at(-1, "19:05"), actions: [post("mark", "/admin/written/wr-1", { sentAt: at(-1, "19:05") }, { ...main, asks: ["ticks"] }), { key: "read", method: "GET", path: "/admin/written/wr-1", undo: "none" }], about: { answerId: "wr-1", question: "Why do we greet a patient by name before the first question?", points: ["It shows respect", "It makes sure this is the right person", "It gives the patient a moment to settle", "It lets us hear how they speak"], marks: [2, 2, 1, 1], answer: "Because a name is the first thing that belongs to a person. When I say it, they know that I mean them and not the next number. I also check that I have the right file, and I hear the first words they say.", ownTicks: [0, 1, 3], photos: 0, sentAt: at(-1, "19:05") } }),
    card("emails", "emails:all", { place: 15, since: at(-1, "18:00"), actions: [post("sendAgain", "/admin/emails/failed/retry", { ids: ["em-1", "em-3"] }, main), post("correct", "/admin/emails/address", {}, { asks: ["email"] }), post("clear", "/admin/emails/failed/clear", { ids: ["em-1", "em-2", "em-3"] })], about: { count: 3, items: [{ id: "em-1", to: "riya.shah@example.com", name: "Riya Shah", userId: p("Riya Shah").userId, subject: "Your OPD days", why: "The mailbox is full", canSendAgain: true }, { id: "em-2", to: "arjun.nair@exmaple.com", name: "Arjun Nair", userId: p("Arjun Nair").userId, subject: "Your OPD days", why: "The address is wrong", canSendAgain: false }, { id: "em-3", to: "venkata.lakshmi.narasimhan.subramanian@example.com", name: "Venkata Lakshmi Narasimhan Subramanian", userId: p("Venkata Lakshmi Narasimhan Subramanian").userId, subject: "Welcome to VIBHA", why: "Their mail service was not reachable", canSendAgain: true }] } }),
    card("deletion", "deletion:rm-1", { place: 16, who: p("Tara Bose"), since: at(-4, "13:20"), actions: [post("delete", `/admin/removal/${p("Tara Bose").userId}/delete`, { requestId: "rm-1" }, { asks: ["name"] }), post("keep", "/admin/removal/requests/rm-1/decline", {}, note)], about: { requestId: "rm-1", reason: "I finished and do not need it any more.", certificates: 1, confirmWord: "Tara Bose" } }),
  ];
}
function waitingFor(m: Moment): Card[] {
  if (m === "empty" || m === "evening") return [];
  if (m === "nocase") {
    const c = paper("Isha Verma", 1, 22, 1, { reached: ["16:52", "19:58"] }) as CardOf<"paper">;
    const send = c.actions[0]!.body as Record<string, unknown>;
    return [{ ...c, actions: [hold("accept", { ...send, cases: 0 }, main), c.actions[1]!], about: { ...c.about, cases: 0, noCase: { note: "Two patients came, and the others took both." } } }, ...every().filter((x) => x.kind === "paper").slice(1, 2)];
  }
  if (m === "one") return every().filter((c) => c.kind === "leave").slice(0, 1);
  if (m === "start") return [sessionStart(), ...every()];
  if (m === "opd" || m === "session") return every().filter((c) => ["paper", "dayChange", "letter", "opdDay"].includes(c.kind));
  if (m === "many") {
    const more = PEOPLE.slice(20, 200).filter((x) => x.opd).map((x, i) => (i % 4 ? paper(x.name, 1 + (i % 2), 60 + i * 9, 1 + (i % 3)) : leave(`le-m${i}`, x.name, opdDate(3 + (i % 9)), "Family function.", { since: 90 + i * 7, place: 10 })));
    return [...every(), ...more.filter((c, i, all) => all.findIndex((y) => y.key === c.key) === i)];
  }
  return every();
}

/* ------------------------------------------------- today's OPD and sessions */

function liveNow(): Live[] {
  const t = now().toISOString();
  const stateOf = (date: string, start: string, end: string): Live["state"] => (t >= at(diff(date), end) ? "over" : t >= at(diff(date), start) ? "now" : "next");
  const crowd = PEOPLE.filter((x) => x.batchId === EVENING.id && !x.lecturesOnly).slice(0, 31);
  const base = { onlineLink: null, tracking: null, papers: null, heldUp: [] as Live["heldUp"] };
  const opdPeople = (date: string, half: "morning" | "evening") => PEOPLE.filter((x) => x.nextOpd?.date === date && x.nextOpd.half === half);
  const opd = (id: string, date: string, half: "morning" | "evening"): Live => {
    const [start, end] = half === "evening" ? ["17:00", "20:00"] : ["11:00", "14:00"];
    const state = stateOf(date, start!, end!);
    const came = ["16:52", "16:58", "17:03", "17:15"];
    const people = opdPeople(date, half).map((x, i) => {
      const inAt = state !== "next" && i !== 3 && date === TODAY ? at(0, came[i] ?? "17:05") : null;
      return { ...who(x), state: "wait" as const, inAt: null, outAt: null, late: false, reachedAt: inAt && inAt <= t ? inAt : null, leftAt: state === "over" && inAt ? at(0, `19:${40 + i * 6}`) : null };
    });
    const late = people[3];
    const reached = people.filter((x) => x.reachedAt).length;
    return { ...base, id, type: "opd", state, title: half === "evening" ? "Evening OPD" : "Morning OPD", date, start: start!, end: end!, place: "Civil Hospital, Room 4", opdBatch: half, batches: [half === "evening" ? EVENING : MORNING], counts: { expected: people.length, in: reached, out: 0, late: late ? 1 : 0, onLeave: 0, missing: people.length - reached }, people, heldUp: state === "now" && late ? [{ userId: late.userId, name: late.name, roll: late.roll, reachesAt: "17:40", reason: "Train is late", note: null, at: at(0, "16:50") }] : [], papers: state === "over" ? { waiting: 2, left: 2 } : null };
  };
  const session = (id: string, title: string, date: string, start: string, end: string, place: string, list: MockPerson[]): Live => {
    const tracked = started.get(id) ?? (stateOf(date, start, end) === "now" && moment !== "start" ? at(0, start) : null);
    const state = ended.has(id) ? "over" : stateOf(date, start, end);
    const people = list.map((x, i) => {
      const inAt = tracked && state !== "next" && i % 9 !== 7 && i < 26 ? new Date(Date.parse(tracked) + (i % 9 === 4 ? 14 : (i % 6) + 1) * 60_000).toISOString() : null;
      const gone = i === 1 && inAt && state === "now" ? before(6) : null;
      const st: Live["people"][number]["state"] = i === 30 || i === 29 ? "leave" : inAt ? (gone || state === "over" ? "out" : "in") : state === "over" ? "absent" : "wait";
      return { ...who(x), state: st, inAt, outAt: gone ?? (state === "over" && inAt ? at(0, end) : null), late: i % 9 === 4 && !!inAt, reachedAt: null, leftAt: null };
    });
    const inn = people.filter((x) => x.inAt).length;
    const tracking: Live["tracking"] = { ready: true, state: state === "over" ? "ended" : tracked ? "tracking" : "not_started", startedAt: tracked, stoppedAt: null, line: tracked ? "Started" : "Not started", onTimeUntil: null, canStart: !tracked && date === TODAY && t >= new Date(Date.parse(at(diff(date), start)) - 15 * 60_000).toISOString(), endedAt: null, canEnd: !!tracked && state === "now" };
    return { ...base, id, type: "session", state, title, date, start, end, place, opdBatch: null, batches: [EVENING], tracking, counts: { expected: people.length, in: inn, out: 0, late: people.filter((x) => x.late).length, onLeave: people.filter((x) => x.state === "leave").length, missing: people.filter((x) => x.state === "wait" || x.state === "absent").length }, people };
  };
  const all = [
    ...(moment === "start" ? [session("ses-role", "Role play", TODAY, "10:30", "11:30", "Room 1", crowd.slice(0, 18))] : []),
    ...(moment === "empty" ? [] : [session("ses-today", "Case discussion", TODAY, "11:00", "13:00", "Room 2", crowd)]),
    opd("opd-today", opdToday, "evening"),
    session("ses-next", "Role play", workday(2), "11:00", "12:30", "Room 1", crowd.slice(4, 22)),
    opd("opd-next", opdDate(3), "morning"),
  ];
  const order = { now: 0, next: 1, over: 2 };
  return all.sort((a, b) => order[a.state] - order[b.state] || a.date.localeCompare(b.date) || a.start.localeCompare(b.start));
}

/* ----------------------------------------------------------- the state */

const started = new Map<string, string>();
const ended = new Set<string>();
let waiting: Card[] = [];
/** Later of Messages, as the server keeps it. */
const talksAway = new Map<string, { until: string; at: string }>();
const away = new Map<string, string>();
type Did = { key: string; kind: TodayKind; who: TodayPerson | null; at: string; yes: boolean; card: Card; index: number; undo: string | null };
const done: Did[] = [];
let earlier = 0;
/** Everything as it is at this moment, before he has tapped anything. */
function begin(m: Moment): void {
  moment = m;
  START = Date.parse(at(0, CLOCK[m]));
  OPENED = Date.now();
  setMockClock(START);
  started.clear();
  ended.clear();
  away.clear();
  done.length = 0;
  waiting = waitingFor(m);
  earlier = m === "evening" ? 11 : 0;
  if (m === "day" || m === "start") {
    waiting.push(card("task", "task:ta-2", { place: 14, who: p("Riya Shah"), since: at(-2, "20:10"), swipe: true, actions: [post("accept", "/admin/submissions/ta-2/accept", {}, main), post("redo", "/admin/submissions/ta-2/redo", {}, note)], about: { submissionId: "ta-2", task: "Write down three open questions", lecture: "Lecture 11, Asking", course: "Clinical Psychology Foundations", lessonId: "l11", late: false, text: "What brings you here today? What was that like for you? What would help you most?", note: null, link: null, audio: null, files: [], redoCount: 0, sameLecture: 1 } }));
    away.set("task:ta-2", at(1, "11:00"));
  }
  if (moment !== "empty" && moment !== "one")
    for (const [i, c] of [paper("Kabir Mehta", 1, 1300, 2), paper("Dev Patel", 2, 1350, 2), leave("le-0", "Ishaan Kulkarni", opdDate(6), "Exam.", { since: 900, place: 10 })].entries()) done.push({ key: c.key, kind: c.kind, who: c.who, at: before(moment === "evening" ? 40 + i * 9 : 12 + i * 4), yes: i !== 2, card: c, index: 0, undo: null });
}
begin(moment);
const MOMENTS: [string, Moment][] = [["Today: a morning", "day"], ["Today: start the role play", "start"], ["Today: session running", "session"], ["Today: OPD running", "opd"], ["Today: one got no case", "nocase"], ["Today: evening, all done", "evening"], ["Today: nothing waits", "empty"], ["Today: one thing", "one"], ["Today: 150 things", "many"], ["Today: a part is missing", "broken"]];
for (const [name, m] of MOMENTS) addMoment(name, () => begin(m));

const LATER: [TodayLaterChoice, () => number | null][] = [
  ["hour", () => now().getTime() + 3600_000],
  ["evening", () => (Date.parse(at(0, "18:00")) > now().getTime() ? Date.parse(at(0, "18:00")) : null)],
  ["tomorrow", () => Date.parse(at(1, "11:00"))],
];
const laterOf = (c: Card): Card["later"] =>
  LATER.flatMap(([choice, when]) => {
    const t = when();
    return t !== null && t < (c.by ? Date.parse(c.by) : Infinity) ? [{ choice, at: new Date(t).toISOString() }] : [];
  });

function today(cohort: string | null): TodayData {
  const t = now().toISOString();
  const mine = (c: Card) => !cohort || !c.batch || c.batch.id === cohort;
  const all = waiting.filter(mine).map((c) => ({ ...c, later: laterOf(c) }) as Card);
  const put = all.filter((c) => (away.get(c.key) ?? "") > t).map((c) => ({ ...c, until: away.get(c.key)! }) as Card);
  let cards = all.filter((c) => !((away.get(c.key) ?? "") > t)).map((c) => (away.has(c.key) ? ({ ...c, back: true } as Card) : c));
  cards = cards.map((c, i) => ({ c, i })).sort((a, b) => a.c.place - b.c.place || Number(!!b.c.back) - Number(!!a.c.back) || a.i - b.i).map((x) => x.c);
  const broken = moment === "broken";
  if (broken) cards = cards.filter((c) => c.kind !== "paper" && c.kind !== "task");
  const byKind: Partial<Record<TodayKind, number>> = {};
  for (const c of cards) byKind[c.kind] = (byKind[c.kind] ?? 0) + 1;
  const due = cards.flatMap((c) => (c.by && c.by > t && c.by < at(1, "00:00") ? [c.by] : [])).sort();
  const tonight = put.filter((c) => c.until! < at(1, "00:00")).length;
  const evening = CLOCK[moment] >= "18:00";
  return {
    v: 1,
    now: t,
    today: TODAY,
    canWrite: true,
    laterReady: true,
    batches: [EVENING, MORNING],
    cohortId: cohort,
    notRead: [],
    live: liveNow().filter((l) => !cohort || l.batches.some((b) => b.id === cohort)),
    cards: cards.slice(0, 200),
    cut: Math.max(0, cards.length - 200),
    later: put,
    done: { count: done.length + earlier, items: done.slice().reverse().map((x): TodayDone => ({ key: x.key, kind: x.kind, who: x.who, at: x.at, yes: x.yes, takeBack: x.card.kind === "opdDay" ? null : { path: "/admin/today/mock-back", body: { key: x.key }, tells: true } })) },
    counts: { waiting: cards.length, byKind, dueToday: due.length ? { count: due.length, first: due[0]!, last: due[due.length - 1]! } : null, laterToday: tonight, laterTomorrow: put.length - tonight + (moment === "evening" ? 2 : 0), enquiries: moment === "empty" ? 0 : 3, colleges: moment === "empty" ? 0 : 2 },
    missing: broken ? [{ part: "paper", batch: EVENING, slow: false }, { part: "task", batch: null, slow: true }] : [],
    closed: [],
    notYet: [],
    endedHidden: {},
    lines: evening ? [{ id: "tomorrow", text: "Tomorrow 4 come to the OPD. All have read it.", to: "/admin/opd" }] : new Date(`${TODAY}T00:00:00Z`).getUTCDay() === 1 ? [{ id: "monday", text: "Last week: 14 cases accepted, 3 students were quiet.", to: "/admin/week" }] : [],
  };
}

let seq = 0;
const oneBack = new Map<string, Card>();
function remove(c: Card, yes: boolean): Did {
  const d: Did = { key: c.key, kind: c.kind, who: c.who, at: now().toISOString(), yes, card: c, index: waiting.indexOf(c), undo: null };
  waiting = waiting.filter((x) => x !== c);
  away.delete(c.key);
  done.push(d);
  if (c.key.startsWith("paper:p-")) {
    const id = c.key.slice(6);
    const r = yes ? mockPapers.accept(id) : mockPapers.sendBack(id, "Page is blurry");
    if (r?.undo) opdBack.set(c.key, r.undo);
  }
  return d;
}
function putBack(d: Did): void {
  void opdBack.get(d.key)?.();
  done.splice(done.indexOf(d), 1);
  waiting.splice(Math.max(0, d.index), 0, d.card);
}
const NO = new Set<CardAction["key"]>(["decline", "sendBack", "redo", "refuse", "callMissed", "leaveIt", "keep"]);
const same = (a: Record<string, unknown>, b: Record<string, unknown>) => Object.entries(a).every(([k, v]) => k === "day" || k === "date" || k === "batch" || JSON.stringify(b[k]) === JSON.stringify(v));

/* ---------------------------------------------------------- notices */

const NOTES: { id: string; min: number; read: boolean; title: string; body: string; web: string }[] = [
  { id: "no-1", min: 22, read: false, title: "4 papers wait", body: "Isha Verma, Ananya Rao and 2 more sent case papers.", web: "/admin/queue?kind=paper" },
  { id: "no-2", min: 38, read: false, title: "Dev Patel wants to join online", body: "Case discussion, today at 11 am. Bus strike.", web: "/admin/queue?key=online:on-1" },
  { id: "no-3", min: 64, read: false, title: "Kabir Mehta cannot come", body: "Evening OPD. Fever since last night.", web: "/admin/queue?key=leave:le-1" },
  { id: "no-4", min: 95, read: true, title: "A private concern", body: "Only you can open it.", web: "/admin/queue?key=concern:do-1" },
  { id: "no-5", min: 150, read: true, title: "A doubt was reported", body: "Reported because: rude to me.", web: "/admin/queue?key=report:re-1" },
  { id: "no-6", min: 1180, read: true, title: "Kabir Mehta sent case papers", body: "1 case, evening OPD.", web: "/admin/queue?key=paper:pa-s-2" },
  { id: "no-7", min: 1420, read: true, title: "New enquiry from Nandini Srinivasan", body: "She asks about the next batch and the fees.", web: "/admin/enquiries" },
  { id: "no-8", min: 2900, read: true, title: "3 emails did not arrive", body: "One address is wrong, one mailbox is full.", web: "/admin/queue?key=emails:all" },
  { id: "no-9", min: 7400, read: true, title: "Everybody chose their OPD days", body: "The planner can fill the schedule now.", web: "/admin/opd/check" },
];
const readAt = new Map<string, string>(NOTES.filter((n) => n.read).map((n) => [n.id, before(1)]));
const row = (n: (typeof NOTES)[number]): NotificationDetail => ({ id: n.id, type: "message", title: n.title, body: n.body, createdAt: new Date(OPENED - n.min * 60_000).toISOString(), readAt: readAt.get(n.id) ?? null, target: { screen: "unknown", web: n.web }, from: "VIBHA", content: [{ t: "p", spans: [{ text: n.body }] }], links: [] });

/* ---------------------------------------------- what was decided */

const ASKED: Partial<Record<TodayKind, string>> = { leave: "asked for OPD leave", dayChange: "asked for another OPD day", online: "asked to join online", paper: "sent case papers", letter: "asked for a letter", task: "sent a task", written: "sent a written answer", call: "booked a call", callAfter: "booked a call", deletion: "asked to delete the account", leftEarly: "left early" };
const recordFrom = (c: Card, d?: Did): TodayRecord => {
  const about = c.about as { what?: string; reason?: string | null; task?: string };
  const no = c.kind === "paper" || c.kind === "task" ? "Sent back" : "Declined";
  const word = d ? (d.yes ? "Accepted" : no) : "Waiting";
  return { key: c.key, kind: c.kind, who: c.who, title: `${c.who?.name ?? "A student"} ${ASKED[c.kind] ?? "asked for something"}`, what: about.what ?? about.task ?? null, words: about.reason ?? null, askedAt: c.since, state: d ? (d.yes ? "yes" : "no") : "waiting", word, line: d ? (d.yes ? "You accepted this." : c.kind === "paper" || c.kind === "task" ? "You sent this back." : "You declined this.") : null, at: d?.at ?? null, note: d && !d.yes ? "Please talk to me first." : null, files: c.readFirst, change: d && c.kind !== "opdDay" ? { path: "/admin/today/mock-back", body: { key: c.key }, tells: true } : null, web: null };
};
const recordOf = (key: string): TodayRecord | null => {
  const d = done.find((x) => x.key === key);
  const c = d?.card ?? waiting.find((x) => x.key === key);
  return c ? recordFrom(c, d) : null;
};
/** What a notice is about: one thing by its key, or all papers. */
const recordsOf = (n: (typeof NOTES)[number]): TodayRecord[] => {
  const key = /key=(.+)$/.exec(n.web)?.[1];
  return key ? [recordOf(key)].filter((x) => x !== null) : /kind=paper/.test(n.web) ? [...waiting.filter((c) => c.kind === "paper").map((c) => recordFrom(c)), ...done.filter((x) => x.kind === "paper").map((x) => recordFrom(x.card, x))] : [];
};
const aboutOf = (n: (typeof NOTES)[number]): { about?: NoticeAbout } => {
  const all = recordsOf(n);
  return all.length && !/concern|report|emails/.test(n.web) ? { about: { title: null, sub: null, items: all.map(({ key, kind, state, word }) => ({ key, kind, state, word })) } } : {};
};

/* ------------------------------------------------------------- answers */

addMock("today", (ask: MockAsk) => {
  if (ask.side !== "admin" && ask.side !== "viewadmin") return null;
  const is = matcher(ask);
  let m: string[] | null;
  if (is("GET", "/admin/today")) return mockOk(today(ask.query.cohort || null));
  if (is("GET", "/admin/today/record")) {
    const note = NOTES.find((n) => n.id === ask.query.notice);
    return mockOk({ v: 1, records: note ? recordsOf(note) : [recordOf(ask.query.key ?? "")].filter((x) => x !== null) });
  }
  if (is("GET", "/admin/today/done")) return mockOk({ v: 1, records: done.slice().reverse().map((x) => recordFrom(x.card, x)) });
  if (is("GET", "/notifications")) {
    const items = moment === "empty" ? [] : NOTES.map((n) => ({ ...row(n), ...aboutOf(n) })).map(({ content: _c, links: _l, from: _f, ...r }) => r);
    return mockOk({ items, nextCursor: null, unread: items.filter((n) => !n.readAt).length });
  }
  if (is("POST", "/notifications/read-all")) {
    NOTES.forEach((n) => readAt.set(n.id, readAt.get(n.id) ?? now().toISOString()));
    return mockOk({ unread: 0 });
  }
  if ((m = is("GET", "/notifications/:id"))) {
    const n = NOTES.find((x) => x.id === m![0]);
    if (!n) return null;
    readAt.set(n.id, readAt.get(n.id) ?? now().toISOString());
    return mockOk(row(n));
  }
  if ((m = is("GET", "/clinic/admin/opd/papers/:id/file")) && m[0]!.startsWith("pa-")) return mockOk({ url: `mock://papers/${m[0]}.pdf`, expiresAt: new Date(Date.now() + 300_000).toISOString() });
  if (is("GET", "/admin/students")) {
    const items = PEOPLE.map((x) => ({ id: x.id, name: x.name, email: x.email, rollNumber: x.roll, mobileNumber: x.mobile, scope: x.lecturesOnly ? "lectures_only" : "full", blocked: x.state === "paused", expiresAt: null, account: x.state === "ended" ? "ended" : "active", presence: x.quietDays === null ? "never" : x.quietDays < 1 ? "today" : x.quietDays < 7 ? "week" : "quiet", lastSeen: x.quietDays === null ? null : at(-x.quietDays, "19:00"), joinsOn: null, cohorts: BATCHES.filter((b) => b.id === x.batchId).map((b) => ({ id: b.id, name: b.name })), minutes7: 60, activeDays30: 12, lecturesDone: x.lecturesDone, lecturesAvailable: x.lecturesOpen, xp: 0, flags: [], status: x.state, progressPct: 0, lecturesOnly: x.lecturesOnly, cohort: x.batchId }));
    return mockOk({ items, nextCursor: null, total: items.length });
  }
  if (is("GET", "/admin/messages/later")) return mockOk({ v: 1, ready: true, items: [...talksAway].map(([key, v]) => ({ key, ...v })) });
  if (ask.method !== "POST" && ask.method !== "PATCH") return null;
  if (is("POST", "/admin/messages/later")) {
    const x = ask.body as { key: string; until: string | null; at: string };
    if (x.until) talksAway.set(x.key, { until: x.until, at: x.at });
    else talksAway.delete(x.key);
    return mockOk({ saved: true });
  }
  const b = ask.body;
  if (is("POST", "/admin/today/later")) {
    const was = b.choice === null ? done.find((x) => x.key === b.key) : undefined;
    if (was) putBack(was);
    const c = waiting.find((x) => x.key === b.key);
    if (!c) return mockFail(409, "conflict", "This is answered already.");
    if (b.choice === "leave") {
      remove(c, false);
      return mockOk({ key: c.key, until: null });
    }
    const when = LATER.find(([k]) => k === b.choice)?.[1]() ?? null;
    if (when) away.set(c.key, new Date(when).toISOString());
    else away.delete(c.key);
    return mockOk({ key: c.key, until: when ? new Date(when).toISOString() : null });
  }
  if (is("POST", "/admin/today/undo")) {
    const whole = oneBack.get(String(b.id));
    if (whole) {
      waiting = waiting.map((x) => (x.key === whole.key ? whole : x));
      oneBack.delete(String(b.id));
      return mockOk({ key: whole.key, message: "Taken back." });
    }
    const d = done.find((x) => x.undo === b.id);
    if (!d) return mockFail(409, "conflict", "The student was told already. Use Take back.");
    putBack(d);
    return mockOk({ key: d.key, message: "Taken back." });
  }
  if (is("POST", "/admin/today/mock-back")) {
    const d = done.find((x) => x.key === b.key);
    if (d) putBack(d);
    return mockOk({ message: "Taken back." });
  }
  if ((m = is("POST", "/clinic/admin/sessions/:id/tracking")) && m[0]!.startsWith("ses-")) {
    const id = m[0]!;
    if (b.action === "end") ended.add(id);
    else if (b.action === "reopen") ended.delete(id);
    else started.set(id, now().toISOString());
    const c = waiting.find((x) => x.key === `session:${id}`);
    if (c) waiting = waiting.filter((x) => x !== c);
    return mockOk({});
  }
  // One name of an OPD without papers.
  const day = waiting.find((c): c is CardOf<"opdDay"> => c.kind === "opdDay" && c.about.people.some((x) => x.actions.some((a) => a.path === ask.path && same(a.body ?? {}, b))));
  if (day && !(b.door === "remind" && (b.userIds as string[]).length > 1)) {
    const one = day.about.people.find((x) => x.actions.some((a) => a.path === ask.path && same(a.body ?? {}, b)))!;
    const id = `hold-${++seq}`;
    if (day.about.people.length === 1) remove(day, true).undo = id;
    else {
      waiting = waiting.map((x) => (x === day ? { ...day, about: { ...day.about, people: day.about.people.filter((y) => y !== one) } } : x));
      oneBack.set(id, day);
    }
    return mockOk<TodayDecideResult>({ key: day.key, message: "Done.", undo: { id, seconds: 10 }, newDays: [], stillOwed: [] });
  }
  // The opposite of an answer that nobody was told about.
  const back = done.find((d) => d.card.actions.some((a) => a.path === ask.path && a.undoBody && JSON.stringify(a.undoBody) === JSON.stringify(b)) && !waiting.includes(d.card));
  if (back) {
    putBack(back);
    return mockOk({ message: "Taken back." });
  }
  for (const c of waiting)
    for (const a of c.actions) {
      if (a.method === "GET" || a.path !== ask.path || !same(a.body ?? {}, b)) continue;
      if (a.key === "callNote" && c.kind !== "concern") {
        if (c.kind === "call" || c.kind === "callAfter") c.about = { ...c.about, note: String(b.text ?? "") };
        return mockOk({ message: "Saved." });
      }
      if (c.kind === "emails" && a.key === "correct") {
        const items = c.about.items.filter((x) => x.userId !== b.userId);
        waiting = waiting.map((x) => (x === c ? ({ ...c, about: { count: items.length, items } } as Card) : x));
        return mockOk({ saved: true });
      }
      const d = remove(c, !NO.has(a.key));
      if (a.path !== DECIDE) return mockOk({ message: "Done." });
      d.undo = `hold-${++seq}`;
      const newDays = c.kind === "leave" && a.key === "approve" && c.about.opd ? free(7) : c.kind === "dayChange" && a.key !== "decline" ? [(b.day as TodayDay | undefined) ?? free(6)[0]!] : [];
      return mockOk<TodayDecideResult>({ key: c.key, message: "Done.", undo: { id: d.undo, seconds: 10 }, newDays, stillOwed: [] });
    }
  return ask.path.startsWith("/admin/today") ? mockFail(409, "conflict", "This is answered already.") : null;
});
