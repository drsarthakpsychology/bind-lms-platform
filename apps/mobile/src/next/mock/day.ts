import type * as C from "@/api/contract";
import type * as D from "@/api/contract-day";
import * as fx from "@/api/mock/fixtures";
import { addDays, istInstant, istParts, minutesOf, todayIST } from "@/clinic/logic";
import { setShift, shiftOf } from "@/next/day/shift";
import { addFrontMock, askNext, matcher, mockFail, mockOk, type MockAsk } from "./hook";
import { addMoment } from "@/next/preview-moments";
import { clinicWorld } from "./my-clinic";
import { ME, personById } from "./people";

/**
 * The student's day with invented people, in every state a screen has (mock builds only).
 *
 * Without a scene it stands on the student's one clinic world (./my-clinic.ts, shared with the Clinic pages) and adds
 * what that one does not know: reached, left, late, the evening question, scanning, leaving, what to bring, the
 * reflections in the server's own shape and the question after a session. With a scene (`?scene=opd` in the address
 * of the web preview) it is one whole day of its own at its own hour, for the same Riya with 3 of 8 cases: the days of
 * the model in /home/claude/final. Every tap changes it, so each scene can be walked to its end.
 */
type File = { paperId: string; name: string | null; caseNo: number };
type Visit = { id: string; date: string; start: string; end: string; state: "to_send" | "waiting" | "sent_back" | "accepted"; leave: "asked" | "yes" | "no" | null; cancelled: boolean; cases: number; files: File[]; up: File[]; note: string | null; sentAt: string | null; /** They sent "I didn't get a case", with what happened. */ empty?: { note: string | null } | null };
type Sess = { id: string; date: string; start: string; end: string; kind: "class" | "online_class"; title: string; place: string | null; link: string | null; open: boolean; ended: boolean; inAt: string | null; outAt: string | null; reason: string | null; leave: "pending" | "approved" | null; note: string | null; recording?: string };
type Tap = { at: string; got: string };
type Life = { reached: Tap | null; left: (Tap & { later: boolean }) | null; notThere: boolean; late: { minutes: 10 | 20 | 30; newTime: string; at: string; got: string } | null };
/** Where Riya sits in a class of the shared world: that file does not know scanning and leaving. */
type Seat = { inAt: string | null; outAt: string | null; reason: string | null };
type World = { seats: Record<string, Seat>; scene: string | null; visits: Visit[]; sessions: Sess[]; partner: { late?: string; reached?: string }; first: boolean; pref: boolean; ask: boolean; life: Record<string, Life>; read: Record<string, string>; wrote: Record<string, { answers: D.ReflectionAnswers; at: string }>; answered: Record<string, string | null> };

export const SCENES = {
  tomorrow: "OPD tomorrow",
  opd: "OPD today",
  late: "Running late",
  reached: "At the OPD",
  evening: "Forgot to say I have left",
  papers: "Papers to send",
  waiting: "Papers sent",
  nocase: "Sent: no case",
  nocaseback: "No case, sent back",
  back: "Papers sent back",
  accepted: "Papers accepted",
  missing: "Papers missing for two days",
  overdue: "Reflection is late",
  both: "Class and OPD on one day",
  session: "Class today",
  open: "Class is open",
  inside: "In the class",
  ended: "Class is over, one question",
  online: "Online class is open",
  missed: "Missed the class",
  recorded: "Missed the class, with its recording",
  free: "Free day",
  cancelled: "OPD cancelled",
  leave: "Leave approved",
  asked: "Leave asked",
  refused: "Leave not approved",
  first: "First OPD",
  empty: "No days yet",
  starts: "Joined late, waits for the first day",
  over: "Batch has ended",
} as const;
export type Scene = keyof typeof SCENES;

const now = () => Date.now() + shiftOf();
const iso = (ms = now()) => new Date(ms).toISOString();
const today = () => todayIST(now());
const at = (date: string, time: string) => iso(istInstant(date, time));
const refuse = (status: number, code: string, message: string, reason: string) => {
  const r = mockFail(status, code, message);
  (r.json as { error: Record<string, unknown> }).error.details = { reason };
  return r;
};
const plus = (t: string, m: number) => {
  const x = Math.max(0, Math.min(1439, minutesOf(t) + m));
  return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
};
const label = (t: string) => {
  const [h = 0, m = 0] = t.split(":").map(Number);
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
};
const half = (start: string): C.ClinicBatch => (start < "12:00" ? "morning" : "evening");

const fresh = (): World => ({ seats: {}, scene: null, visits: [], sessions: [], partner: {}, first: false, pref: false, ask: false, life: {}, read: {}, wrote: {}, answered: {} });
let w = fresh();
const visit = (date: string, start = "11:00", end = "13:00", p: Partial<Visit> = {}): Visit => ({ id: `v-${date}`, date, start, end, state: "to_send", leave: null, cancelled: false, cases: 0, files: [], up: [], note: null, sentAt: null, ...p });
const sent = (date: string, n: number, state: Visit["state"], p: Partial<Visit> = {}): Visit => visit(date, "11:00", "13:00", { state, cases: n, files: Array.from({ length: n }, (_, i) => ({ paperId: `p-${date}-${i + 1}`, name: `Case ${i + 1}.pdf`, caseNo: i + 1 })), sentAt: at(date, "13:40"), ...p });
const sess = (id: string, date: string, start: string, end: string, title: string, p: Partial<Sess> = {}): Sess => ({ id, date, start, end, kind: "class", title, place: "Room 2, ground floor", link: null, open: false, ended: false, inAt: null, outAt: null, reason: null, leave: null, note: null, ...p });
const OLD = { surprised: "She asked how my day was before I could begin.", differently: "I would ask about sleep much earlier.", hard: "The silence after the hard question." };

/** One day of the model. `hour` is the time it is in that scene; the date stays the real one. */
function build(scene: Scene): { world: World; hour: string } {
  const t = today();
  const d = (n: number) => addDays(t, n);
  const x = fresh();
  x.scene = scene;
  let old = [sent(d(-20), 1, "accepted"), sent(d(-13), 1, "accepted"), sent(d(-2), 1, "accepted")];
  const opd = (p: Partial<Visit> = {}) => visit(t, "11:00", "13:00", p);
  const online = (n: number, p: Partial<Sess> = {}) => sess("s-online", d(n), "17:00", "18:00", "Anxiety disorders", { kind: "online_class", place: null, link: "https://meet.google.com/vib-hapsy-chl", ...p });
  const cls = (n: number, p: Partial<Sess> = {}) => sess("s-class", d(n), "11:00", "12:30", "Mental state examination", p);
  const one = (time: string): Tap => ({ at: at(t, time), got: at(t, time) });
  const none: Life = { reached: null, left: null, notThere: false, late: null };
  const reach: Life = { ...none, reached: one("10:52") };
  const went: Life = { ...reach, left: { ...one("13:06"), later: false } };
  const set = (hour: string, visits: Visit[], sessions: Sess[], life?: Life) => {
    x.visits = [...old, ...visits];
    x.sessions = sessions;
    if (life) x.life[t] = life;
    for (const v of old.slice(0, 2)) x.wrote[`${v.id}:1`] = { answers: OLD, at: at(addDays(v.date, 1), "20:10") };
    return { world: x, hour };
  };
  const later = visit(d(4), "17:00", "19:00");
  switch (scene) {
    case "tomorrow":
      return set("18:10", [visit(d(1))], [online(2), cls(6)]);
    case "opd":
      return set("09:40", [opd()], [online(1), cls(5)]);
    case "late":
      x.partner = { late: "11:10" };
      return set("10:35", [opd()], [online(1)], { ...none, late: { minutes: 20, newTime: "11:20", ...one("10:33") } });
    case "reached":
      x.partner = { reached: at(t, "10:44") };
      return set("11:05", [opd()], [online(1)], reach);
    case "evening":
      return set("20:40", [opd()], [online(1)], reach);
    case "papers":
      return set("13:20", [opd()], [online(1), cls(5)], went);
    case "waiting":
      return set("14:10", [sent(t, 2, "waiting")], [online(1)], went);
    case "nocase":
      return set("14:10", [visit(t, "11:00", "13:00", { state: "waiting", sentAt: at(t, "13:40"), empty: { note: "Two patients came, the others took both" } })], [online(1)], went);
    case "nocaseback":
      return set("17:30", [visit(t, "11:00", "13:00", { state: "sent_back", note: "You did see a patient. Please send that case PDF.", sentAt: at(t, "13:40"), empty: { note: null } })], [online(1)], went);
    case "back":
      return set("17:30", [sent(t, 1, "sent_back", { note: "Page 3 is blurry, and the patient’s name is visible on page 1" })], [online(1)], went);
    case "accepted":
      return set("17:30", [sent(t, 1, "accepted")], [online(1), cls(5)], went);
    case "missing":
      old = old.slice(0, 2);
      return set("10:00", [visit(d(-2))], [online(1), cls(4)]);
    case "overdue":
      old = [old[0]!, old[1]!, sent(d(-5), 1, "accepted")];
      return set("10:00", [later], [cls(1)]);
    case "both":
      return set("10:20", [visit(t, "17:00", "19:00")], [cls(0), online(3)]);
    case "session":
      return set("10:20", [later], [cls(0, { note: "Bring one question about a patient you met" }), online(3)]);
    case "open":
      return set("11:03", [later], [cls(0, { open: true }), online(3)]);
    case "inside":
      return set("11:40", [later], [cls(0, { open: true, inAt: at(t, "11:04") }), online(3)]);
    case "ended":
      return set("12:41", [later], [cls(0, { ended: true, inAt: at(t, "11:04"), outAt: at(t, "12:32") }), online(3)]);
    case "online":
      return set("17:02", [later], [online(0, { open: true }), cls(3)]);
    case "missed":
      return set("12:41", [later], [cls(0, { ended: true }), online(3)]);
    case "recorded":
      return set("12:41", [later], [cls(0, { ended: true, recording: "l5" }), online(3)]);
    case "free":
      x.pref = true;
      x.ask = true;
      return set("10:00", [later], [cls(2), online(6)]);
    case "cancelled":
      return set("09:00", [opd({ cancelled: true })], [online(1), cls(5)]);
    case "leave":
      return set("09:00", [opd({ leave: "yes" })], [online(1), cls(5)]);
    case "asked":
      return set("09:40", [opd({ leave: "asked" })], [online(1), cls(5)]);
    case "refused":
      return set("09:40", [opd({ leave: "no", note: "Kabir would be alone. Please come, or call me" })], [online(1), cls(5)]);
    case "first":
      old = [];
      x.first = true;
      return set("18:10", [visit(d(1))], [cls(3)]);
    default:
      old = [];
      return set("10:00", [], []);
  }
}

export const dayMock = {
  /** null: back to the shared clinic world at the real hour. */
  set(scene: Scene | null) {
    setShift(0);
    w = fresh();
    if (!scene) return;
    const b = build(scene);
    w = b.world;
    setShift(istInstant(todayIST(Date.now()), b.hour) - Date.now());
  },
  world: () => w,
};

/* ------------------------------------------------------------- the world */

const partner = personById(ME.partnerId ?? "");
const PARTNER = partner?.name ?? "Kabir Mehta";
/** Asks the shared clinic world, past this file. */
let past = false;
function shared<T>(path: string, query: Record<string, string> = {}): T | null {
  past = true;
  try {
    return ((askNext({ method: "GET", path, body: {}, query, side: "student" })?.json as { data?: T } | undefined)?.data ?? null) as T | null;
  } finally {
    past = false;
  }
}
/** The OPD of a day: the scene's own, or the one of the shared world. */
function opdOn(date = today()): Visit | null {
  if (w.scene) return w.visits.find((v) => v.date === date) ?? null;
  const v = shared<C.ClinicMyOpd>("/clinic/opd")?.visits.find((q) => q.date === date);
  return v ? visit(v.date, v.start ?? "17:00", v.end ?? "19:00", { id: v.assignmentId, cancelled: !!clinicWorld().opd.find((o) => o.id === v.assignmentId)?.off }) : null;
}
/** Leave pressed by mistake: 5 minutes. */
const undoOf = (outAt: string | null) => (outAt && now() < Date.parse(outAt) + 5 * 60_000 ? { leaveUndoUntil: iso(Date.parse(outAt) + 5 * 60_000) } : {});
/** Puts scans and leaving into the sessions of the shared world. */
const seated = <S extends C.ClinicMySession>(x: S): S => {
  const seat = w.seats[x.id];
  return seat ? { ...x, my: { ...x.my, status: seat.outAt ? "present" : "in", inAt: seat.inAt, outAt: seat.outAt, mark: "present", ...undoOf(seat.outAt) } } : x;
};
const UNDO = 30 * 60_000;
const lifeOf = (date: string): Life => (w.life[date] ??= { reached: null, left: null, notThere: false, late: null });
const until = (got: string) => (Date.parse(got) + UNDO > now() ? iso(Date.parse(got) + UNDO) : null);
const tapOut = (t: Tap): C.ClinicDayTap => ({ at: t.at, arrivedAt: t.got, undoUntil: until(t.got) });

function lifeOut(date = today()): C.ClinicOpdDayAnswer {
  const v = opdOn(date);
  if (!v) return { v: 1, ready: true, today: today(), day: null };
  const l = lifeOf(date);
  const minute = minutesOf(istParts(now()).time);
  const ask = date === today() && !v.cancelled && v.leave !== "yes" && minute >= Math.max(1230, minutesOf(v.end) + 30) && (!l.left || l.left.later);
  const times = [-60, -30, 0, 15].map((m) => plus(v.end, m)).filter((t) => istInstant(date, t) <= now() && (!l.reached || istInstant(date, t) > Date.parse(l.reached.at)));
  return {
    v: 1,
    ready: true,
    today: today(),
    day: {
      date,
      batch: half(v.start),
      start: v.start,
      end: v.end,
      sessionId: `opd-${date}`,
      cancelled: v.cancelled,
      reached: l.reached ? tapOut(l.reached) : null,
      left: l.left ? { ...tapOut(l.left), later: l.left.later } : null,
      notThere: l.notThere,
      late: l.late && !l.reached ? { minutes: l.late.minutes, newTime: l.late.newTime, at: l.late.at, undoUntil: until(l.late.got) } : null,
      question: ask ? { key: "left_when", text: "When did you leave?", until: at(addDays(date, 1), "00:00"), choices: times.map((t) => ({ time: t, label: label(t) })), canSayNotThere: !l.reached, answer: l.left ? { leftAt: istParts(Date.parse(l.left.at)).time, notThere: false } : l.notThere ? { leftAt: null, notThere: true } : null } : null,
      partners: [{ name: PARTNER, reachedAt: w.partner.reached ?? null, late: w.partner.late ? { newTime: w.partner.late, at: iso(now() - 300_000) } : null, phone: partner?.mobile ?? null }],
    },
  };
}

const DAYS = 2;
/** Every case whose PDF is sent: `todo` until the end of the second day after the OPD, then `late`. */
function reflections(): D.MyReflections {
  const all: { id: string; date: string; start: string; cases: number; accepted: boolean }[] = w.scene
    ? w.visits.filter((v) => v.state === "waiting" || v.state === "accepted").map((v) => ({ id: v.id, date: v.date, start: v.start, cases: v.cases, accepted: v.state === "accepted" }))
    : (shared<C.ClinicMyVisitCases>("/clinic/opd/visits")?.visits ?? []).filter((v) => (v.state === "waiting" || v.state === "accepted") && v.cases).map((v) => ({ id: v.assignmentId, date: v.date, start: v.start ?? "11:00", cases: v.cases ?? 0, accepted: v.state === "accepted" }));
  const cases = all.flatMap((v) =>
    Array.from({ length: v.cases }, (_, i): D.ReflectionCase => {
      const caseId = `${v.id}:${i + 1}`;
      const due = istInstant(addDays(v.date, DAYS + 1), "00:00");
      const said = w.scene ? null : clinicWorld().written.find((x) => x.assignmentId === v.id && x.caseNo === i + 1);
      const mine = w.wrote[caseId] ?? (said?.text ? { answers: { ...OLD, surprised: said.text }, at: said.at ?? iso(due - 3_600_000) } : undefined);
      const late = mine ? Date.parse(mine.at) > due : now() > due;
      return { caseId, assignmentId: v.id, date: v.date, batch: half(v.start), caseNo: i + 1, accepted: v.accepted, state: mine ? "written" : late ? "late" : "todo", dueAt: iso(due), canEdit: !mine || now() < due, written: mine ? { answers: mine.answers, at: mine.at, changedAt: null, late } : null };
    }),
  );
  const accepted = cases.filter((c) => c.accepted);
  const complete = accepted.filter((c) => c.written).length;
  return { v: 1, ready: true, cohortId: "c2", days: DAYS, maxLength: 600, questions: [{ key: "surprised", text: "What surprised you about this patient?" }, { key: "differently", text: "What would you ask differently next time?" }, { key: "hard", text: "What did you find hard?" }], counts: { accepted: accepted.length, complete, missing: accepted.length - complete }, cases: cases.sort((a, b) => Number(!!a.written) - Number(!!b.written) || b.date.localeCompare(a.date)) };
}

const BRING = ["Notebook and two pens", "Your ID card", "Printed case format"];
/** A drawn picture of the way, because an invented building has no photo. The web layer encodes the address itself. */
const picture = (n: number, body: string) => ({ id: `step-${n}`, url: `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400"><rect width="640" height="400" fill="#dfe4f7"/><rect y="290" width="640" height="110" fill="#c3cbe8"/>${body}</svg>` });
const STEPS: D.OpdStep[] = [
  { id: "s1", text: "Enter by the main gate and turn left at the guard.", photo: picture(1, '<rect x="90" y="90" width="40" height="210" fill="#5a6388"/><rect x="510" y="90" width="40" height="210" fill="#5a6388"/><rect x="90" y="70" width="460" height="46" fill="#1f35e0"/><path d="M360 340 L220 340 M250 318 L220 340 L250 362" stroke="#10131f" stroke-width="12" fill="none"/>') },
  { id: "s2", text: "Walk past the pharmacy to the glass doors.", photo: picture(2, '<rect x="40" y="110" width="210" height="190" fill="#fff"/><path d="M145 150 v70 M110 185 h70" stroke="#1f7044" stroke-width="22"/><rect x="360" y="80" width="110" height="220" fill="#9fb0ef"/><rect x="478" y="80" width="110" height="220" fill="#9fb0ef"/>') },
  { id: "s3", text: "Take the stairs beside the lift to the first floor.", photo: picture(3, '<path d="M60 300 h90 v-44 h90 v-44 h90 v-44 h90 v-44 h90 V300 Z" fill="#fff"/><rect x="530" y="90" width="80" height="210" fill="#5a6388"/>') },
  { id: "s4", text: "Room 4 is the second door on the right. Knock once and wait.", photo: picture(4, '<rect x="230" y="50" width="180" height="250" fill="#1f35e0"/><circle cx="385" cy="185" r="9" fill="#c9f04d"/><rect x="285" y="90" width="70" height="60" fill="#fff"/><text x="320" y="137" font-family="sans-serif" font-size="46" font-weight="800" text-anchor="middle" fill="#10131f">4</text>') },
];
const FIRST = "Come 10 minutes early and say your name at the desk.\nSit where the doctor asks you to. You speak when you are asked.\nWrite the age and the story. Never the name, the phone or the address.\nAsk your questions between two patients, never in front of one.\nSend one PDF for each patient on the same day.";

/* ------------------------------------------------- the pages of a scene */

const sessOut = (s: Sess) => ({ id: s.id, date: s.date, start: s.start, end: s.end, kind: s.kind, title: s.title, place: s.place, onlineLink: s.link, ...(s.recording ? { recordingLessonId: s.recording } : {}), compulsory: true, status: "scheduled", movedFrom: null, note: s.note, cohortIds: ["c2"], origin: "timetable", slotId: null, required: true, open: s.open, ...(s.ended ? { checkIn: { state: "ended", at: iso(), line: "This class has ended." } } : {}), my: { status: s.leave === "approved" ? "on_leave" : s.inAt ? (s.outAt ? "present" : s.ended ? "no_scan_out" : "in") : s.ended ? "absent" : "upcoming", inAt: s.inAt, outAt: s.outAt, late: false, minutes: null, leaveId: null, earlyLeaveAt: null, mark: s.inAt ? "present" : s.ended ? "absent" : null, ...undoOf(s.outAt) } });
const opdOut = (v: Visit) => ({ id: `opd-${v.date}`, date: v.date, start: v.start, end: v.end, kind: v.start < "12:00" ? "opd_morning" : "opd_evening", title: "OPD", place: "Room 4, first floor", onlineLink: null, compulsory: false, status: v.cancelled ? "cancelled" : "scheduled", movedFrom: null, note: null, cohortIds: ["c2"], assigned: true, required: true, open: false, my: { status: v.leave === "yes" ? "on_leave" : "upcoming", inAt: null, outAt: null, late: false, minutes: null, leaveId: null, earlyLeaveAt: null, mark: null } });
const byTime = (a: { date: string; start: string }, b: { date: string; start: string }) => (a.date + a.start).localeCompare(b.date + b.start);
const daySessions = (date: string) => [...w.visits.filter((v) => v.date === date).map(opdOut), ...w.sessions.filter((s) => s.date === date).map(sessOut)].sort(byTime);
const visitOut = (v: Visit) => ({
  assignmentId: v.id, date: v.date, batch: half(v.start), start: v.start, end: v.end, sessionId: `opd-${v.date}`, teamName: "Team Pons", teamMateNames: [PARTNER], travelsWith: [PARTNER],
  state: v.state === "accepted" ? "done" : v.leave === "yes" ? "on_leave" : v.date > today() ? "upcoming" : v.date === today() ? "today" : "due",
  log: v.state === "accepted" ? { cases: v.cases, absent: false, note: null } : null,
  ...(v.state === "waiting" ? { sent: true } : {}), ...(v.state === "sent_back" ? { back: true, backNote: v.note } : {}),
});
const caseOut = (v: Visit): C.ClinicVisitCase => ({ assignmentId: v.id, date: v.date, batch: half(v.start), start: v.start, end: v.end, state: v.state, cases: v.empty ? 0 : v.cases || null, ...(v.empty ? { noCase: v.empty } : {}), ...(v.state === "to_send" || v.state === "sent_back" ? { canNoCase: true as const } : {}), paperId: v.files[0]?.paperId ?? null, fileName: v.files[0]?.name ?? null, files: v.files, sentAt: v.sentAt, note: v.state === "sent_back" ? v.note : null, canSend: v.state !== "accepted", lastDate: addDays(v.date, 2) });
const leaveOut = (id: string, s: { id: string; date: string; start: string; title: string }, state: string, note: string | null) => ({ id, userId: "u-student", cohortId: "c2", kind: "leave", sessions: [{ id: s.id, date: s.date, start: s.start, title: s.title }], leaveAt: null, reason: "Family", status: state, overLimit: false, cost: 1, decidedAt: null, decisionNote: note, createdAt: iso(now() - 3_600_000) });
const leavesOut = () => [
  ...w.visits.filter((v) => v.leave).map((v) => leaveOut(`lv-${v.id}`, opdOut(v), v.leave === "asked" ? "pending" : v.leave === "yes" ? "approved" : "rejected", v.leave === "no" ? v.note : null)),
  ...w.sessions.filter((s) => s.leave).map((s) => leaveOut(`lv-${s.id}`, sessOut(s), s.leave!, null)),
];

/** One class: the scene's own, or one of the shared world with Riya's seat in it. */
function classOf(id: string): Sess | null {
  if (w.scene) return w.sessions.find((s) => s.id === id) ?? null;
  const x = clinicWorld().sessions.find((s) => s.id === id);
  return x ? sess(x.id, x.date, x.start, x.end, x.title, { place: x.place, link: x.link, inAt: w.seats[id]?.inAt ?? null, outAt: w.seats[id]?.outAt ?? null }) : null;
}
/** Every class of today, open or not. */
const classesToday = (): Sess[] => (w.scene ? w.sessions : clinicWorld().sessions.map((x) => classOf(x.id)).filter((x): x is Sess => !!x)).filter((s) => s.date === today());
const REASONS = ["Not feeling well", "Travel", "Family", "College or work", "Other"];
const freeFrom = (s: Sess) => istInstant(s.date, s.end) - 15 * 60_000;
function questionOf(s: Sess): D.MySessionQuestion {
  const had = s.id in w.answered;
  const open = !!s.inAt && (!!s.outAt || s.ended) && now() < istInstant(addDays(s.date, 1), "12:00");
  return { v: 1, ready: true, sessionId: s.id, title: s.title, question: open ? "What is the difference between mood and affect?" : null, until: open ? at(addDays(s.date, 1), "12:00") : null, canAnswer: open, answer: w.answered[s.id] ?? null, skipped: had && w.answered[s.id] === null };
}

/** Answers what belongs to this file, else null and the common mock answers. */
function answer(ask: MockAsk) {
  if (past || (ask.side !== "student" && ask.side !== "teststudent")) return null;
  const { body: b, query: q } = ask;
  const is = matcher(ask);
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  let m: string[] | null;

  if (is("GET", "/me") && (w.scene === "starts" || w.scene === "over")) return mockOk({ ...fx.student, ...(w.scene === "starts" ? { startsOn: addDays(today(), 9) } : { batchEnded: true }) });

  /* What the common mock does not know, in every world. */
  if (is("GET", "/clinic/opd/day")) return mockOk(lifeOut());
  if (is("GET", "/clinic/opd/day/read")) return mockOk({ ready: true, at: w.read[q.date ?? ""] ?? null });
  if (is("POST", "/clinic/opd/day/read")) {
    w.read[text(b.date)] = iso();
    return mockOk({ ready: true, at: iso() });
  }
  if (is("POST", "/clinic/opd/day")) {
    const v = opdOn(text(b.date));
    if (!v) return mockFail(409, "conflict", "You have no OPD on this day. Reload and look again.");
    const l = lifeOf(v.date);
    const tapped = text(b.tappedAt) || iso();
    if (b.action === "reached") l.reached ??= { at: tapped, got: iso() };
    else if (b.action === "left") {
      if (!l.reached) return mockFail(409, "conflict", "Tap I have reached first.");
      l.left = { at: tapped, got: iso(), later: false };
    } else if (b.action === "late") {
      const n = b.minutes as 10 | 20 | 30;
      l.late = { minutes: n, newTime: istParts(Math.max(istInstant(v.date, v.start), now()) + n * 60_000).time, at: tapped, got: iso() };
    } else {
      const what = b.what as "reached" | "left" | "late";
      const had = l[what];
      if (had && !until(had.got)) return refuse(409, "conflict", "You can take this back for 30 minutes. Write to the admin to change it now.", "too_late");
      l[what] = null;
      if (what === "reached") l.left = null;
    }
    return mockOk(lifeOut(v.date));
  }
  if (is("POST", "/clinic/opd/day/left-when")) {
    const l = lifeOf(text(b.date));
    if (b.notThere === true) l.notThere = true;
    else l.left = { at: at(text(b.date), text(b.leftAt)), got: iso(), later: true };
    return mockOk(lifeOut(text(b.date)));
  }
  if (is("GET", "/clinic/opd/info")) {
    const also = w.scene === "opd" ? ["White coat"] : [];
    return mockOk<D.MyOpdInfo>({ v: 1, ready: true, slot: null, bring: [...BRING, ...also], onlyThisDay: also, steps: STEPS, first: { text: FIRST, show: w.first } });
  }
  if (is("POST", "/clinic/opd/info/first-seen")) {
    w.first = false;
    return mockOk<D.FirstSeen>({ seen: true });
  }
  if (is("GET", "/clinic/reflections")) return mockOk(reflections());
  if (is("PUT", "/clinic/reflections")) {
    const id = text(b.caseId);
    const a = (b.answers ?? {}) as Partial<D.ReflectionAnswers>;
    if (!reflections().cases.some((c) => c.caseId === id)) return mockFail(404, "not_found", "That case was not found.");
    if (!a.surprised?.trim() || !a.differently?.trim() || !a.hard?.trim()) return mockFail(400, "bad_request", "Answer all three.");
    w.wrote[id] = { answers: a as D.ReflectionAnswers, at: text(b.writtenAt) || iso() };
    // The Clinic pages read the same words.
    const [aid = "", no = "1"] = [id.slice(0, id.lastIndexOf(":")), id.slice(id.lastIndexOf(":") + 1)];
    if (!w.scene) {
      const list = clinicWorld().written;
      const had = list.find((x) => x.assignmentId === aid && x.caseNo === Number(no));
      const words = { text: [a.surprised, a.differently, a.hard].join(" "), at: w.wrote[id]!.at };
      if (had) Object.assign(had, words);
      else list.push({ assignmentId: aid, caseNo: Number(no), question: "", ...words });
    }
    const all = reflections();
    return mockOk<D.ReflectionSaved>({ case: all.cases.find((c) => c.caseId === id)!, counts: all.counts });
  }
  if (is("GET", "/clinic/opd/partner-asks") && w.scene) {
    const v = w.visits.find((x) => x.date > today());
    return mockOk<D.PartnerAsks>({ v: 1, ready: true, asks: w.ask && v ? [{ id: "ask-1", slot: { date: v.date, batch: half(v.start) }, partner: PARTNER, partnerDay: { date: addDays(v.date, 5), batch: "evening" }, text: `${PARTNER.split(" ")[0]} does not come. Come alone, or move too?`, canMove: true, until: at(v.date, v.start) }] : [] });
  }
  if (is("GET", "/clinic/question")) {
    const s = classesToday().find((x) => questionOf(x).question && !(x.id in w.answered));
    const o = s ? questionOf(s) : null;
    return mockOk<D.OpenSessionQuestion>({ v: 1, open: o?.question ? { sessionId: o.sessionId, title: o.title, question: o.question, until: o.until! } : null });
  }
  if ((m = is("GET", "/clinic/sessions/:id/question") ?? is("POST", "/clinic/sessions/:id/question"))) {
    const s = classOf(m[0]!);
    if (!s) return mockFail(404, "not_found", "That class was not found.");
    if (ask.method === "POST") w.answered[s.id] = b.skip === true ? null : text(b.answer);
    return mockOk(questionOf(s));
  }
  if ((m = is("GET", "/clinic/sessions/:id/leave"))) {
    const s = classOf(m[0]!);
    if (!s) return mockFail(404, "not_found", "That class was not found.");
    return mockOk<C.ClinicLeaveInfo>({ v: 1, ready: true, sessionId: s.id, inAt: s.inAt, outAt: s.outAt, canLeave: !!s.inAt && !s.outAt, freeFrom: iso(freeFrom(s)), reasonNeeded: now() < freeFrom(s), reasons: REASONS });
  }
  if ((m = is("POST", "/clinic/sessions/:id/leave/undo"))) {
    const s = classOf(m[0]!);
    if (!s?.outAt || !undoOf(s.outAt).leaveUndoUntil) return refuse(409, "conflict", "The 5 minutes are over.", "too_late");
    Object.assign(s, { outAt: null, reason: null });
    if (!w.scene) w.seats[s.id] = { inAt: s.inAt, outAt: null, reason: null };
    return mockOk<C.ClinicLeaveUndoResult>({ sessionId: s.id, inAt: s.inAt!, outAt: null, message: "You are in again." });
  }
  if ((m = is("POST", "/clinic/sessions/:id/leave"))) {
    const s = classOf(m[0]!);
    if (!s?.inAt) return refuse(409, "conflict", "You are not marked IN for this class, so there is nothing to leave.", "not_in");
    const early = now() < freeFrom(s);
    const reason = text(b.reason) || null;
    if (early && !reason) return refuse(400, "bad_request", "Choose why you are leaving early.", "reason_needed");
    const out = text(b.tappedAt) || iso();
    Object.assign(s, { outAt: out, reason });
    if (!w.scene) w.seats[s.id] = { inAt: s.inAt, outAt: out, reason };
    return mockOk<C.ClinicLeaveSessionResult>({ sessionId: s.id, title: s.title, at: out, already: false, early, reason, minutes: Math.round((Date.parse(out) - Date.parse(s.inAt)) / 60_000), message: `You left at ${label(istParts(Date.parse(out)).time)}.${early ? " The admin sees your reason." : ""}` });
  }
  if (is("POST", "/clinic/scan/identify")) {
    const s = w.scene ? w.sessions.find((y) => y.open) : classesToday().find((y) => y.kind === "class");
    if (text(b.code) === "AAAAAA") return refuse(400, "bad_request", "That code has changed. Type the one on the screen now.", "code_expired");
    if (!s) return refuse(409, "conflict", "No class is open now.", "not_open_yet");
    const yes = { allowed: true, reason: null };
    return mockOk({ ticket: `t1.${s.id}`, ticketExpiresAt: iso(now() + 120_000), now: iso(), session: { id: s.id, title: s.title, kind: s.kind, date: s.date, start: s.start, end: s.end, place: s.place }, inAt: s.inAt, outAt: s.outAt, state: s.outAt ? "out" : s.inAt ? "in" : "none", in: s.inAt ? { allowed: false, reason: "You are in already." } : yes, out: s.inAt && !s.outAt ? yes : { allowed: false, reason: "Come in first." } });
  }
  if (is("POST", "/clinic/scan/confirm")) {
    const s = classOf(text(b.ticket).slice(3));
    if (!s) return refuse(400, "bad_request", "That took too long. Scan the code again.", "ticket_expired");
    if (b.direction === "out") s.outAt = iso();
    else s.inAt ??= iso();
    if (!w.scene) w.seats[s.id] = { inAt: s.inAt, outAt: s.outAt, reason: null };
    return mockOk({ sessionId: s.id, title: s.title, direction: b.direction, at: b.direction === "out" ? s.outAt : s.inAt, already: false, message: "", late: false, minutes: null });
  }
  if (!w.scene) {
    // The shared world answers, with Riya's scans put in.
    if (is("GET", "/clinic/today")) {
      const d = shared<C.ClinicToday>("/clinic/today");
      return d ? mockOk({ ...d, sessions: d.sessions.map(seated) }) : null;
    }
    if (is("GET", "/clinic/week")) {
      const d = shared<C.ClinicWeek>("/clinic/week", q);
      return d ? mockOk({ ...d, days: d.days.map((x) => ({ ...x, sessions: x.sessions.map(seated) })) }) : null;
    }
    return null;
  }

  /* The clinic of a scene. */
  if (is("GET", "/clinic/today")) {
    const v = opdOn();
    const on = v && !v.cancelled && v.leave !== "yes" ? v : null;
    return mockOk({ v: 1, date: today(), cohortId: "c2", note: null, sessions: daySessions(today()), opd: on ? { batch: half(on.start), start: on.start, end: on.end, sessionId: `opd-${on.date}`, assignmentId: on.id } : null, leavesLeft: 2, logsDue: 0, prefDue: w.pref ? { closesAt: at(addDays(today(), 2), "21:00"), filled: false } : null });
  }
  if (is("GET", "/clinic/week")) {
    const from = q.start || today();
    return mockOk({ v: 1, from, to: addDays(from, 6), cohortId: "c2", days: Array.from({ length: 7 }, (_, i) => addDays(from, i)).map((date) => ({ date, note: null, sessions: daySessions(date) })) });
  }
  if (is("GET", "/clinic/opd")) {
    const done = w.visits.filter((v) => v.state === "accepted").reduce((n, v) => n + v.cases, 0);
    return mockOk({ v: 1, cohortId: "c2", batch: w.visits.length ? "morning" : null, canChooseBatch: false, casesPerVisit: 1, quota: { base: 8, extras: [], total: 8, done, pending: 8 - done }, visits: w.visits.filter((v) => !v.cancelled).map(visitOut) });
  }
  if (is("GET", "/clinic/opd/visits")) return mockOk<C.ClinicMyVisitCases>({ v: 1, ready: true, cohortId: "c2", maxBytes: 15 * 1024 * 1024, visits: w.visits.filter((v) => v.date <= today() && v.leave !== "yes" && !v.cancelled).map(caseOut).reverse() });
  if ((m = is("POST", "/clinic/opd/visits/:id/upload"))) {
    const v = w.visits.find((y) => y.id === m![0]);
    if (!v) return mockFail(404, "not_found", "That OPD day was not found. Reload the page.");
    const f: File = { paperId: `vp-${text(b.clientId)}`, name: text(b.name) || null, caseNo: Number(b.caseNo ?? 1) };
    v.up = [...v.up.filter((x) => x.caseNo !== f.caseNo), f];
    return mockOk({ paperId: f.paperId, uploadUrl: `mock://papers/${f.paperId}`, method: "PUT", headers: { "Content-Type": "application/pdf" }, expiresAt: iso(now() + 600_000), maxBytes: 15 * 1024 * 1024 });
  }
  if ((m = is("POST", "/clinic/opd/visits/:id/send"))) {
    const v = w.visits.find((y) => y.id === m![0]);
    if (!v) return mockFail(404, "not_found", "That OPD day was not found. Reload the page.");
    const ids = (Array.isArray(b.paperIds) ? b.paperIds : []).map(String);
    const all = [...v.files, ...v.up];
    if (!ids.length || !ids.every((id) => all.some((f) => f.paperId === id))) return mockFail(404, "not_found", "That upload was not found. Pick the PDF again.");
    if (b.detailsRemoved !== true) return mockFail(400, "bad_request", "Remove the patient's details from the PDF.");
    Object.assign(v, { files: ids.map((id, i) => ({ ...all.find((f) => f.paperId === id)!, caseNo: i + 1 })), up: [], state: "waiting", cases: ids.length, note: null, sentAt: iso(), empty: null });
    return mockOk(caseOut(v));
  }
  for (const method of ["POST", "DELETE"] as const)
    if ((m = is(method, "/clinic/opd/visits/:id/no-case"))) {
      const v = w.visits.find((y) => y.id === m![0]);
      if (!v) return mockFail(404, "not_found", "That OPD day was not found. Reload the page.");
      Object.assign(v, method === "POST" ? { state: "waiting", cases: 0, files: [], note: null, sentAt: iso(), empty: { note: text(b.note) || null } } : { state: "to_send", sentAt: null, empty: null });
      return mockOk(caseOut(v));
    }
  if (is("GET", "/clinic/attendance")) {
    // The full day of the pictures on the website has nobody who stayed away.
    const missed = (w.scene === "both" ? 0 : 1) + w.sessions.filter((s) => s.ended && !s.inAt).length;
    const counted = 9 + missed + w.sessions.filter((s) => s.outAt).length;
    // Rows of the classes so far, because the number of misses is counted from classes only, never from OPD days.
    const rows = Array.from({ length: counted }, (_, i) => sessOut(sess(`s-past-${i}`, addDays(today(), -3 - i * 3), "11:00", "12:30", "Case discussion", { ended: true, ...(i < missed ? {} : { inAt: iso(), outAt: iso() }) })));
    return mockOk({ v: 1, cohortId: "c2", needed: 80, summary: { required: counted, attended: counted - missed, late: 1, onLeave: 1, absent: missed, noScanOut: 0, percent: Math.round(((counted - missed) / counted) * 100), minutes: 1240, counted, countedPresent: counted - missed, present: counted - missed - 1, leftEarly: 0 }, sessions: rows });
  }
  if (is("GET", "/clinic/leave")) {
    const coming = [...w.visits.filter((v) => !v.cancelled && v.leave !== "yes").map(opdOut), ...w.sessions.map(sessOut)].filter((s) => s.date >= today()).sort(byTime);
    const later = Array.from({ length: 5 }, (_, i) => sessOut(sess(`s-later-${i}`, addDays(today(), 9 + i * 7), "11:00", "12:30", "Case discussion")));
    return mockOk({ v: 1, cohortId: "c2", balance: { allowance: 3, used: 1, pending: 0, left: 2 }, requests: leavesOut(), upcoming: [...coming, ...later] });
  }
  if (is("POST", "/clinic/leave")) {
    const id = String((b.sessionIds as string[] | undefined)?.[0] ?? "");
    const v = w.visits.find((y) => `opd-${y.date}` === id);
    const s = w.sessions.find((y) => y.id === id);
    if (v) v.leave = "asked";
    if (s) s.leave = "pending";
    return v ? mockOk(leaveOut(`lv-${v.id}`, opdOut(v), "pending", null)) : s ? mockOk(leaveOut(`lv-${s.id}`, sessOut(s), "pending", null)) : mockFail(400, "bad_request", "One of those sessions is not yours or is over.");
  }
  if ((m = is("DELETE", "/clinic/leave/:id"))) {
    const id = m[0]!.replace(/^lv-/, "");
    for (const v of w.visits) if (v.id === id) v.leave = null;
    for (const s of w.sessions) if (s.id === id) s.leave = null;
    return mockOk({ cancelled: true });
  }
  return null;
}
addFrontMock(answer);
// Kavya's preview: every day under More in its bar.
for (const [scene, name] of Object.entries(SCENES) as [Scene, string][]) addMoment(name, () => dayMock.set(scene));
addMoment("The real hour", () => dayMock.set(null));

/** The web preview: `?scene=opd` in the address, or `window.vibhaDay.set("opd")` before the pages are opened. */
if (typeof window !== "undefined" && typeof document !== "undefined") {
  const pick = new URLSearchParams(window.location?.search ?? "").get("scene");
  if (pick && pick in SCENES) dayMock.set(pick as Scene);
  Object.assign(window, { vibhaScenes: SCENES, vibhaDay: dayMock });
}
