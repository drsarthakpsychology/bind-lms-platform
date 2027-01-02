import type * as W from "@/api/contract";
import type { PartnerAnswerResult, PartnerAsks } from "@/api/contract-day";
import { addDays, dateLabel, minutesOf, mondayOf } from "@/clinic/logic";
import { addMock, matcher, mockFail as fail, mockOk as ok, type MockAsk } from "./hook";
import { at, BATCHES, inBatch, ME, personById, TODAY, workday } from "./people";

/**
 * The student's whole clinic, invented: Riya Shah, her sessions, OPD days, cases, papers, leave, team and partner.
 * One state for every address under /clinic that a student asks, so an action on one page changes all the others.
 * Shared: student Today, the OPD day and the Clinic pages all read it. Change it with `clinicWorld`, never by a copy.
 *
 * For pictures (web preview): `vibhaClinic("serious")` in the browser sets another moment. SCENES lists them.
 */
type Kind = W.ClinicKind;
type Sess = { id: string; date: string; start: string; end: string; kind: Kind; title: string; place: string | null; link: string | null; note: string | null; off?: boolean; movedFrom?: string | null };
type Mark = "came" | "late" | "missed" | "leave" | "online" | "left";
type Paper = { state: W.ClinicVisitCaseState; sentAt: string | null; note: string | null; files: W.ClinicCaseFile[]; cases: number };
type Opd = { id: string; date: string; paper: Paper; absent?: boolean; off?: boolean; onLeave?: boolean };
type Written = { assignmentId: string; caseNo: number; question: string; text: string | null; at: string | null };
type World = {
  sessions: Sess[];
  marks: Record<string, Mark>;
  opd: Opd[];
  written: Written[];
  leaves: W.ClinicLeaveRequest[];
  online: W.ClinicOnlineRequest[];
  ranges: W.ClinicOpdAwayRange[];
  away: string[];
  shift: W.ClinicOpdShift | null;
  round: "none" | "open" | "closed" | "published";
  pref: W.ClinicMyRound["pref"];
  change: W.ClinicChangeRequest | null;
  travel: Record<string, { partner: string | null; returnOn: string | null; returnTime: string | null; guests: number; note: string | null }>;
  updates: W.ClinicTeamUpdate[];
  share: boolean | null;
  lead: boolean;
  team: boolean;
  ask: { id: string; name: string; date: string; start: string; why: string | null; until: string | null; answer: "alone" | "move" | null } | null;
  extras: W.ClinicMyOpdExtras["opportunities"];
  mustFill: boolean;
  /** Cases done outside our OPD that need a paper. */
  outside: W.ClinicOpdCase[];
  seq: number;
  sent: Map<string, string>;
};

const COHORT = "c2";
const HOURS = { start: "17:00", end: "19:00" };
const MORNING = { start: "11:00", end: "13:00" };
const PLACE = "Room 4, first floor";
const QUOTA = 8;
const LEAVES = 3;
/** What a certificate needs, in percent. With these sessions Riya can miss as many as her row in people.ts says. */
const NEEDED = 80;
const partner = personById(ME.partnerId ?? "") ?? inBatch(ME.batchId)[1]!;
const TOPICS = ["Taking a history", "Depression", "Mental state exam", "Bipolar disorder", "Panic disorder", "Psychosis", "Generalised anxiety", "Asking about risk", "Obsessive compulsive disorder", "Sleep problems", "Social anxiety", "Substance use", "Personality difficulties", "Somatic symptoms", "Children and teenagers", "Dementia and delirium", "Post traumatic stress", "Talking with families", "Medicines in daily practice", "Eating disorders", "Attention difficulties", "Writing a case summary", "Grief", "Women’s mental health", "First aid for a crisis", "Working in a team", "Looking back", "Last discussion"];
const QUESTIONS = ["What surprised you about this patient?", "What would you ask differently next time?", "What did you find hard?"];

function seedSessions(): Sess[] {
  const first = addDays(mondayOf(TODAY), -42);
  const out: Sess[] = [];
  for (let w = 0; w < 14; w++) {
    const tue = addDays(first, w * 7 + 1);
    const sat = addDays(first, w * 7 + 5);
    const online = w % 3 === 2;
    out.push({ id: `ses-${tue}`, date: tue, start: "17:00", end: "18:00", kind: online ? "online_class" : "class", title: `Case discussion: ${TOPICS[w * 2]}`, place: online ? null : "Room 2, ground floor", link: online ? "https://meet.google.com/abc-defg-hij" : null, note: null });
    out.push({ id: `ses-${sat}`, date: sat, start: "11:00", end: "12:30", kind: "class", title: w % 4 === 3 ? `Role play: ${TOPICS[w * 2 + 1]}` : `Class: ${TOPICS[w * 2 + 1]}`, place: "Room 2, ground floor", link: null, note: null });
  }
  const next = out.filter((s) => s.date > TODAY);
  if (next[2]) Object.assign(next[2], { movedFrom: `${next[2].date} 16:00`, note: "Starts later this once, because of a visit." });
  if (next[5]) Object.assign(next[5], { off: true, note: "No class: public holiday." });
  return out;
}
const paper = (state: W.ClinicVisitCaseState, n: number, sentAt: string | null, note: string | null = null, cases = 1): Paper => ({ state, sentAt, note, cases, files: state === "to_send" ? [] : Array.from({ length: cases }, (_, i) => ({ paperId: `pp-${n}-${i}`, name: `Case ${n + i}.pdf`, caseNo: i + 1 })) });

function outsideCase(id: string, days: number, state: W.ClinicOpdPaperState, note: string | null): W.ClinicOpdCase {
  const sent: W.ClinicOpdPaper | null = state === "pending" ? null : { id: `${id}-p`, kind: "case", version: 1, status: state === "overdue" ? "submitted" : state, bytes: 1_200_000, name: "Case.pdf", uploadedAt: at(days + 2, "18:00"), late: false, reviewedAt: note ? at(days + 3, "12:00") : null, reviewNote: note };
  return { id, source: "offline", completion: "completed", date: addDays(TODAY, days), label: null, assignmentId: null, paperDueOn: addDays(TODAY, days + 14), papers: [{ kind: "case", state, current: sent }], history: sent ? [sent] : [] };
}

function seed(scene: Scene = "usual"): World {
  const sessions = seedSessions();
  const over = sessions.filter((s) => s.date < TODAY && !s.off);
  const marks: Record<string, Mark> = Object.fromEntries(over.map((s) => [s.id, "came" as Mark]));
  const missed = scene === "lost" ? 6 : scene === "serious" ? 5 : scene === "careful" ? 4 : scene === "first" ? 0 : Math.max(0, 5 - Math.max(1, ME.canMiss));
  const spread = [2, 5, 7, 8, 9, 10];
  for (let i = 0; i < missed; i++) if (over[spread[i]!]) marks[over[spread[i]!]!.id] = "missed";
  if (scene !== "first") {
    if (over[1]) marks[over[1].id] = "late";
    if (over[4]) marks[over[4].id] = "online";
    if (over[6]) marks[over[6].id] = "leave";
  } else for (const s of over) delete marks[s.id];
  const nextDate = ME.nextOpd?.date ?? workday(1);
  const past = [-20, -13, -2].map((n) => workday(n));
  const opd: Opd[] = [
    { id: "asg-1", date: past[0]!, paper: paper("accepted", 1, at(-20, "20:10")) },
    { id: "asg-2", date: past[1]!, paper: paper("accepted", 2, at(-13, "21:05")) },
    { id: "asg-3", date: past[2]!, paper: scene === "back" ? paper("sent_back", 3, at(-1, "20:40"), "Page 2 is blurry") : scene === "waiting" ? paper("waiting", 3, at(-1, "20:40")) : scene === "missing" ? paper("to_send", 3, null) : paper("accepted", 3, at(-1, "20:40")) },
    ...[0, 7, 14, 21, 28].map((n, i) => ({ id: `asg-${4 + i}`, date: n ? workdayFrom(nextDate, n) : nextDate, paper: paper("to_send", 4 + i, null) })),
  ];
  const mates = inBatch(ME.batchId).filter((p) => p.team === ME.team && p.id !== ME.id);
  const lead = mates.find((m) => m.id !== partner.id) ?? partner;
  const w: World = {
    sessions: scene === "first" || scene === "empty" ? sessions.filter((s) => s.date >= TODAY) : sessions,
    marks,
    opd: scene === "first" || scene === "choose" ? opd.slice(3).map((o, i) => ({ ...o, id: `asg-${i + 1}` })) : opd,
    written: [
      { assignmentId: "asg-1", caseNo: 1, question: QUESTIONS[0]!, text: "She laughed while telling me about a very hard year. I had expected tears, and I nearly missed how low she was. Next time I will listen to the words before the face.", at: at(-19, "20:30") },
      { assignmentId: "asg-2", caseNo: 1, question: QUESTIONS[1]!, text: "I asked about sleep too late. I would ask it right after the main complaint. It would have shown me the pattern much earlier.", at: at(-11, "22:15") },
      { assignmentId: "asg-3", caseNo: 1, question: QUESTIONS[2]!, text: null, at: null },
    ],
    leaves: [
      { id: "lv-2", userId: ME.id, cohortId: COHORT, kind: "leave", sessions: next(sessions, 3), leaveAt: null, reason: "Exam or college. University exam in the morning", status: "pending", overLimit: false, cost: 1, decidedAt: null, decisionNote: null, createdAt: at(-1, "19:20") },
      ...(over[6] ? [{ id: "lv-1", userId: ME.id, cohortId: COHORT, kind: "leave" as const, sessions: [{ id: over[6].id, date: over[6].date, start: over[6].start, title: over[6].title }], leaveAt: null, reason: "Not well", status: "approved" as const, overLimit: false, cost: 1, decidedAt: at(-24, "12:00"), decisionNote: "Get well soon.", createdAt: at(-25, "09:10") }] : []),
    ],
    online: [],
    ranges: [],
    away: [workdayFrom(nextDate, 9)],
    shift: "evening",
    round: "none",
    pref: null,
    change: null,
    travel: { [past[2]!]: { partner: null, returnOn: past[2]!, returnTime: "19:30", guests: 0, note: null } },
    updates: [
      { id: "up-2", teamId: "tm-1", teamName: ME.team ?? "Team A", authorName: lead.name, text: "Please be at the gate by 4:45 this week. The lift is being repaired, so we all take the stairs together.", at: at(-1, "18:05"), edited: false, canEdit: false, canDelete: false, removed: false, replies: [{ id: "rp-1", authorName: ME.name, from: "member", memberId: null, memberName: null, mine: true, text: "Thank you, Kabir and I come together.", at: at(-1, "18:40"), removed: false }, { id: "rp-2", authorName: lead.name, from: "lead", memberId: null, memberName: null, mine: false, text: "Perfect.", at: at(-1, "18:52"), removed: false }] },
      { id: "up-1", teamId: "tm-1", teamName: ME.team ?? "Team A", authorName: lead.name, text: "Welcome everybody. Write here if you need anything for the OPD days.", at: at(-22, "10:00"), edited: true, canEdit: false, canDelete: false, removed: false, replies: [] },
    ],
    share: true,
    lead: false,
    team: true,
    ask: null,
    extras: [{ id: "ex-1", title: "Extra OPD on two evenings", note: "Good for you if you want more practice. It counts as a case.", status: "open", myInterest: null, slots: [{ date: workdayFrom(nextDate, 3), batch: "evening", capacity: 2, used: 0 }, { date: workdayFrom(nextDate, 10), batch: "evening", capacity: 2, used: 1 }], myDays: [] }],
    mustFill: false,
    outside: scene === "outside" ? [outsideCase("out-1", -12, "changes_requested", "Page 2 is missing"), outsideCase("out-2", -6, "pending", null)] : [],
    seq: 10,
    sent: new Map(),
  };
  if (scene === "partner") w.ask = { id: "pq-1", name: partner.name, date: w.opd.find((o) => o.date > TODAY)?.date ?? nextDate, start: HOURS.start, why: "Not well", until: at(1, "20:00"), answer: null };
  if (scene === "choose" || scene === "closed") Object.assign(w, { opd: w.opd.filter((o) => o.date < TODAY), away: [], shift: null, round: scene === "choose" ? "open" : "closed", mustFill: scene === "choose", ask: null, extras: [], team: false, ...(scene === "closed" ? { shift: "both", pref: { timePref: "either", weekdays: [1, 3, 5], unavailable: [], submittedAt: at(-1), updatedAt: at(-1) } } : {}) });
  if (scene === "first") Object.assign(w, { written: [], leaves: [], updates: [], share: null, travel: {}, extras: [] });
  if (scene === "empty") Object.assign(w, { sessions: [], marks: {}, opd: [], written: [], leaves: [], updates: [], team: false, travel: {}, ask: null, extras: [], shift: null, away: [] });
  if (scene === "lead") Object.assign(w, { lead: true, updates: w.updates.map((u) => ({ ...u, authorName: ME.name, canEdit: true, canDelete: true, replies: u.replies.length ? mates.slice(0, 2).map((m, i) => ({ id: `rl-${i}`, authorName: m.name, from: "member" as const, memberId: m.id, memberName: m.name, mine: false, text: i ? "Can I come ten minutes later?" : "Understood, thank you.", at: at(-1, `18:4${i}`), removed: false })) : [] })) });
  if (scene === "done") w.opd = w.opd.map((o, i) => ({ ...o, date: workday(-60 + i * 7), paper: paper("accepted", i + 1, at(-55 + i * 7)) }));
  return w;
}
const next = (list: Sess[], n: number) => list.filter((s) => s.date > TODAY && !s.off).slice(n, n + 1).map((s) => ({ id: s.id, date: s.date, start: s.start, title: s.title }));
function workdayFrom(date: string, n: number): string {
  const d = addDays(date, n);
  return new Date(`${d}T00:00:00Z`).getUTCDay() === 0 ? addDays(d, 1) : d;
}

export const SCENES = ["usual", "careful", "serious", "lost", "first", "empty", "missing", "waiting", "back", "partner", "choose", "closed", "lead", "done", "outside"] as const;
export type Scene = (typeof SCENES)[number];
let world: World | null = null;
export const clinicWorld = (): World => (world ??= seed());
export function setClinicScene(scene: Scene): void {
  world = seed(scene);
  // Only pictures and the preview call this: what is on the screen is asked again.
  void import("@/api/queries").then((m) => m.queryClient.resetQueries());
}
if (typeof window !== "undefined") (globalThis as { vibhaClinic?: (s: Scene) => void }).vibhaClinic = setClinicScene;

/* ------------------------------------------------ the server's answers */
const opdSessionId = (date: string) => `opd-${date}`;
const evening = () => ME.nextOpd?.half !== "morning";
const hours = () => (evening() ? HOURS : MORNING);
const half = (): W.ClinicBatch => (evening() ? "evening" : "morning");
const nowHm = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(11, 16);
const iso = (date: string, hm: string) => new Date(`${date}T${hm}:00+05:30`).toISOString();
const plus = (hm: string, m: number) => {
  const t = minutesOf(hm) + m;
  return `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
};
const leaveOf = (w: World, id: string) => w.leaves.find((l) => l.kind === "leave" && l.status === "approved" && l.sessions.some((s) => s.id === id));

function wire(w: World, s: Sess): W.ClinicMySession {
  const m = w.marks[s.id];
  const leave = leaveOf(w, s.id);
  const isOver = s.date < TODAY;
  const status: W.ClinicMyStatus = s.off ? "cancelled" : leave || m === "leave" ? "on_leave" : m === "missed" ? "absent" : m === "late" ? "late" : m ? "present" : isOver ? "absent" : "upcoming";
  const came = m === "came" || m === "late" || m === "left";
  const held = w.online.some((o) => o.session.id === s.id && o.status === "approved");
  return {
    id: s.id, cohortIds: [COHORT], date: s.date, start: s.start, end: s.end, kind: s.kind, title: s.title, place: s.place, onlineLink: s.link, compulsory: true, status: s.off ? "cancelled" : "scheduled", origin: "timetable", note: s.note, movedFrom: s.movedFrom ?? null, batch: null, required: true, assigned: false,
    open: s.date === TODAY && !s.off && nowHm() >= plus(s.start, -30) && nowHm() <= plus(s.end, 60),
    my: { status, inAt: came ? iso(s.date, plus(s.start, m === "late" ? 17 : -4)) : null, outAt: came ? iso(s.date, s.end) : null, late: m === "late", minutes: came ? minutesOf(s.end) - minutesOf(s.start) : null, leaveId: leave?.id ?? null, earlyLeaveAt: null, mark: status === "on_leave" ? "on_leave" : m === "late" ? "late" : m === "missed" || status === "absent" ? "absent" : m ? "present" : null, ...(m === "online" ? { online: true } : {}), ...(held ? { onlineHeld: true } : {}) },
  };
}
function opdWire(w: World, o: Opd): W.ClinicMySession {
  const id = opdSessionId(o.date);
  const leave = o.onLeave || !!leaveOf(w, id);
  const over = o.date < TODAY;
  const status: W.ClinicMyStatus = o.off ? "cancelled" : leave ? "on_leave" : o.absent ? "absent" : o.paper.state === "accepted" ? "present" : "upcoming";
  return {
    id, cohortIds: [COHORT], date: o.date, ...hours(), kind: evening() ? "opd_evening" : "opd_morning", title: "OPD", place: PLACE, onlineLink: null, compulsory: false, status: o.off ? "cancelled" : "scheduled", origin: "timetable", note: null, movedFrom: null, batch: half(), required: true, assigned: true, open: false,
    my: { status, inAt: null, outAt: null, late: false, minutes: null, leaveId: null, earlyLeaveAt: null, mark: status === "present" ? "present" : status === "absent" ? "absent" : null, ...(over && o.paper.state === "to_send" ? { notMarked: true } : {}), ...(o.paper.state === "waiting" ? { casesSent: true } : {}) },
  };
}
const all = (w: World) => [...w.sessions.map((s) => wire(w, s)), ...w.opd.map((o) => opdWire(w, o))].sort((a, b) => (a.date + a.start < b.date + b.start ? -1 : 1));
const doneCases = (w: World) => w.opd.filter((o) => o.paper.state === "accepted").reduce((n, o) => n + o.paper.cases, 0) + w.outside.length;

function visit(w: World, o: Opd): W.ClinicVisit & { teamName: string; teamMateNames: string[]; travelsWith: string[] } {
  const over = o.date < TODAY;
  const leave = o.onLeave || !!leaveOf(w, opdSessionId(o.date));
  const state: W.ClinicVisit["state"] = leave ? "on_leave" : o.absent ? "absent" : o.paper.state === "accepted" ? "done" : o.date === TODAY ? "today" : over ? "due" : "upcoming";
  const away = w.ask?.date === o.date;
  return {
    assignmentId: o.id, date: o.date, batch: half(), ...hours(), sessionId: opdSessionId(o.date), state,
    log: o.paper.state === "accepted" ? { cases: o.paper.cases, absent: false, note: null } : null,
    ...(o.paper.state === "waiting" ? { sent: true as const } : {}), ...(o.paper.state === "sent_back" ? { back: true as const, backNote: o.paper.note ?? "" } : {}), ...(over && o.paper.state === "to_send" ? { notMarked: true as const } : {}),
    teamName: ME.team ?? "Team A", teamMateNames: [partner.name], travelsWith: away ? [] : [partner.name],
  };
}
const visitCase = (o: Opd): W.ClinicVisitCase => ({ assignmentId: o.id, date: o.date, batch: half(), ...hours(), state: o.paper.state, cases: o.paper.state === "to_send" ? null : o.paper.cases, paperId: o.paper.files[0]?.paperId ?? null, fileName: o.paper.files[0]?.name ?? null, sentAt: o.paper.sentAt, note: o.paper.note, canSend: o.date <= TODAY && o.paper.state !== "accepted" && !o.absent, lastDate: addDays(o.date, 4), files: o.paper.files });

function openDates(): string[] {
  const out: string[] = [];
  for (let d = addDays(TODAY, 1); d <= addDays(TODAY, 49); d = addDays(d, 1)) if ([1, 2, 3, 4, 5, 6].includes(new Date(`${d}T00:00:00Z`).getUTCDay())) out.push(d);
  return out;
}
function plan(w: World): W.ClinicMyOpdPlan {
  const done = doneCases(w);
  return {
    status: w.opd.some((o) => o.date >= TODAY) ? "scheduled" : done >= QUOTA ? "finished" : "waiting", tentative: true, duration: { key: "3m", weeks: null, label: "3 months" }, startDate: BATCHES[0]!.starts, endDate: BATCHES[0]!.ends, shift: w.shift,
    upcoming: w.opd.filter((o) => o.date >= TODAY && !o.off).map((o) => ({ assignmentId: o.id, date: o.date, batch: half(), ...hours(), pinned: false, teamMates: 1, teamMateNames: [partner.name] })),
    cases: { done, offline: w.outside.length, required: QUOTA, remaining: QUOTA - done, extra: 0 }, papers: { due: w.opd.filter((o) => o.date < TODAY && o.paper.state === "to_send").length, overdue: 0, changes: w.opd.filter((o) => o.paper.state === "sent_back").length },
    updates: [{ id: "u1", at: at(-3, "15:10"), text: "Your OPD on Friday moved to Saturday. Kabir comes with you." }],
    availability: { shift: w.shift, durationKey: "3m", durationWeeks: null, away: w.away, blocked: [], canEdit: true, canEditDetails: true, editableFrom: addDays(TODAY, 2), openDates: openDates().filter((d) => d >= addDays(TODAY, 2)), ranges: w.ranges, maxRangeDays: 31, datesSet: true },
    schedule: w.opd.map((o) => ({ date: o.date, batch: half(), done: o.paper.state === "accepted" })),
  };
}
const opdPage = (w: World) => ({ v: 1, cohortId: COHORT, batch: half(), canChooseBatch: false, casesPerVisit: 1, quota: { base: QUOTA, extras: [], total: QUOTA, done: doneCases(w), pending: 0 }, visits: w.opd.map((o) => visit(w, o)), plan: plan(w) });
function balance(w: World): W.ClinicLeaveBalance {
  const used = w.leaves.filter((l) => l.status === "approved").reduce((n, l) => n + l.cost, 0);
  const pending = w.leaves.filter((l) => l.status === "pending").reduce((n, l) => n + l.cost, 0);
  return { allowance: LEAVES, used, pending, left: Math.max(0, LEAVES - used) };
}
const upcoming = (w: World) => all(w).filter((s) => s.date >= TODAY && s.status !== "cancelled");
function attendance(w: World): W.ClinicMyAttendance & { attendanceMin: number } {
  const list = w.sessions.filter((s) => w.marks[s.id] || s.date < TODAY).map((s) => wire(w, s));
  const n = (f: (s: W.ClinicMySession) => boolean) => list.filter(f).length;
  const onLeave = n((s) => s.my.status === "on_leave");
  const absent = n((s) => s.my.status === "absent");
  const counted = list.length - onLeave;
  const came = counted - absent;
  const late = n((s) => s.my.late);
  return { v: 1, cohortId: COHORT, attendanceMin: NEEDED, summary: { required: list.length, attended: came, late, onLeave, absent, noScanOut: 0, percent: counted ? Math.round((100 * came) / counted) : null, minutes: list.reduce((m, s) => m + (s.my.minutes ?? 0), 0), counted, countedPresent: came, present: came - late, leftEarly: 0, online: n((s) => !!s.my.online) }, sessions: [...list, ...w.opd.filter((o) => o.date < TODAY).map((o) => opdWire(w, o))] };
}
function round(w: World): W.ClinicMyRound {
  const times = { morning: MORNING, evening: HOURS };
  return {
    v: 1, ready: true, cohortId: COHORT, invited: true, locked: false,
    round: w.round === "none" ? null : { id: "rd-1", status: w.round, closesAt: at(3, "20:00"), startDate: addDays(TODAY, 7), endDate: addDays(TODAY, 49), weekdays: [1, 2, 3, 4, 5, 6], openDates: openDates().filter((d) => d >= addDays(TODAY, 7)), maxUnavailable: 8, minWeekdays: 2, times },
    pref: w.pref, canEdit: w.round === "open",
    schedule: null, change: w.change, canAskChange: !w.change || w.change.status !== "pending",
  };
}
function team(w: World): W.ClinicTeamPage {
  const mates = inBatch(ME.batchId).filter((p) => p.team === ME.team);
  const lead = w.lead ? ME.id : (mates.find((m) => m.id !== partner.id && m.id !== ME.id) ?? partner).id;
  return {
    v: 1, ready: true, updatesReady: true, cohortId: COHORT, team: w.team ? { id: "tm-1", name: ME.team ?? "Team A", batch: half(), time: `Evening, 5 to 7 pm` } : null,
    members: w.team ? mates.map((m, i) => ({ userId: m.id, name: m.name, lead: m.id === lead, me: m.id === ME.id, phone: m.id === ME.id || i % 4 === 3 ? null : m.mobile, ...(m.id !== ME.id && i % 4 === 3 ? { number: i % 8 === 3 ? ("waiting" as const) : ("hidden" as const) } : {}) })).sort((a, b) => Number(b.lead) - Number(a.lead)) : [],
    share: w.share, hasNumber: true, canPost: w.lead, updates: w.team ? w.updates : [],
  };
}
function travel(w: World) {
  const items = Object.entries(w.travel).map(([date, t]) => ({ date, ...t, filled: true, held: null }));
  const last = items.sort((a, b) => (a.date < b.date ? 1 : -1))[0];
  const days = w.opd.filter((o) => o.date >= TODAY && !o.off);
  return { ready: true, today: TODAY, days: days.map((o) => ({ date: o.date, title: evening() ? "OPD, 5 to 7 pm" : "OPD, 11 am to 1 pm" })), items, linked: days.length ? [partner.name] : [], ...(last ? { last } : {}), partners: Object.fromEntries(days.filter((o) => w.ask?.date !== o.date).map((o) => [o.date, [partner.name]])) };
}
const onlineChoices = (w: World): W.ClinicOnlineChoice[] => w.sessions.filter((s) => s.kind === "class" && !s.off && s.date >= addDays(TODAY, -2) && !w.online.some((o) => o.session.id === s.id && o.status !== "withdrawn")).map((s) => ({ id: s.id, date: s.date, start: s.start, end: s.end, title: s.title, kind: s.kind, askUntil: iso(addDays(s.date, 2), s.end), past: s.date < TODAY }));
function answer(ask: MockAsk) {
  if (ask.side !== "student" || !ask.path.startsWith("/clinic")) return null;
  const w = clinicWorld();
  const is = matcher(ask);
  const b = ask.body;
  const text = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const once = (make: () => string): string => {
    const k = text(b.clientId);
    const had = k ? w.sent.get(k) : undefined;
    if (had) return had;
    const id = make();
    if (k) w.sent.set(k, id);
    return id;
  };
  const nowIso = () => new Date().toISOString();
  let m: string[] | null;

  /* reading */
  if (is("GET", "/clinic/today")) {
    const mine = all(w).filter((s) => s.date === TODAY);
    const o = w.opd.find((x) => x.date === TODAY && !x.off);
    const n = w.opd.find((x) => x.date >= TODAY && !x.off);
    return ok({ v: 1, date: TODAY, cohortId: COHORT, note: null, sessions: mine, opd: o ? { batch: half(), ...hours(), sessionId: opdSessionId(o.date), assignmentId: o.id } : null, leavesLeft: balance(w).left, logsDue: w.opd.filter((x) => x.date < TODAY && x.paper.state === "to_send").length, scan: mine.some((s) => s.kind === "class"), opdPlan: { status: "scheduled", next: n ? { date: n.date, batch: half(), ...hours() } : null, casesDone: doneCases(w), casesRequired: QUOTA, papersDue: 0 }, prefDue: w.round === "open" ? { closesAt: at(3, "20:00"), filled: !!w.pref } : null });
  }
  if (is("GET", "/clinic/week")) {
    const from = mondayOf(ask.query.start ?? TODAY);
    const list = all(w);
    return ok({ v: 1, from, to: addDays(from, 6), cohortId: COHORT, days: Array.from({ length: 7 }, (_, i) => ({ date: addDays(from, i), note: addDays(from, i) === workday(4) ? "Please bring your printed case format." : null, sessions: list.filter((s) => s.date === addDays(from, i)) })) });
  }
  if (is("GET", "/clinic/opd")) return ok(opdPage(w));
  if (is("GET", "/clinic/opd/visits")) return ok({ v: 1, ready: true, cohortId: COHORT, maxBytes: 15 * 1024 * 1024, visits: w.opd.filter((o) => !o.off).map(visitCase) });
  if (is("GET", "/clinic/attendance")) return ok(attendance(w));
  if (is("GET", "/clinic/leave")) return ok({ v: 1, cohortId: COHORT, balance: balance(w), requests: [...w.leaves].sort((x, y) => (x.createdAt < y.createdAt ? 1 : -1)), upcoming: upcoming(w), daysOff: { ranges: w.ranges, editableFrom: addDays(TODAY, 2), today: TODAY, maxDays: 31, reasonMax: 300 } });
  if (is("GET", "/clinic/online")) return ok({ v: 1, ready: true, cohortId: COHORT, choices: onlineChoices(w), requests: w.online });
  if (is("GET", "/clinic/opd/round")) return ok(round(w));
  if (is("GET", "/clinic/opd/prefs-check")) return ok({ mustFill: w.mustFill, cohortId: COHORT, missing: w.mustFill ? ["shift"] : [] });
  if (is("GET", "/clinic/opd/team")) {
    const t = team(w);
    const l = t.members.find((x) => x.lead);
    return ok({ v: 1, ready: true, cohortId: COHORT, batch: half(), times: { morning: MORNING, evening: HOURS }, team: t.team ? { id: t.team.id, name: t.team.name, batch: half(), lead: l ? { userId: l.userId, name: l.name } : null, members: t.members.map((x) => ({ userId: x.userId, name: x.name, lead: x.lead })) } : null, request: null, canRequest: true, mode: "round" });
  }
  if (is("GET", "/clinic/travel")) return ok(travel(w));
  if (is("GET", "/clinic/team")) return ok(team(w));
  if (is("GET", "/clinic/opd/extras")) return ok({ v: 1, ready: true, cohortId: COHORT, opportunities: w.extras });
  if (is("GET", "/clinic/opd/partner-asks")) {
    const a = w.ask;
    return ok<PartnerAsks>({ v: 1, ready: true, asks: a && !a.answer ? [{ id: a.id, slot: { date: a.date, batch: half() }, partner: a.name, partnerDay: { date: workdayFrom(a.date, 4), batch: half() }, text: `${a.name.split(" ")[0]} does not come. Come alone, or move too?`, canMove: true, until: iso(a.date, a.start) }] : [] });
  }

  /* asking */
  if (is("POST", "/clinic/leave")) {
    const ids = Array.isArray(b.sessionIds) ? (b.sessionIds as string[]) : [];
    const picked = upcoming(w).filter((s) => ids.includes(s.id));
    if (!picked.length || picked.length !== ids.length) return fail(400, "bad_request", "One of those days is not yours or is over.");
    const id = once(() => {
      const n = `lv-${w.seq++}`;
      w.leaves.push({ id: n, userId: ME.id, cohortId: COHORT, kind: "leave", sessions: picked.map((s) => ({ id: s.id, date: s.date, start: s.start, title: s.title })), leaveAt: null, reason: text(b.reason), status: "pending", overLimit: balance(w).left < picked.length, cost: picked.length, decidedAt: null, decisionNote: null, createdAt: nowIso() });
      return n;
    });
    return ok(w.leaves.find((l) => l.id === id));
  }
  if (is("POST", "/clinic/leave/early")) {
    const s = upcoming(w).find((x) => x.id === b.sessionId);
    if (!s) return fail(400, "bad_request", "That session is not yours or is over.");
    const id = once(() => {
      const n = `lv-${w.seq++}`;
      w.leaves.push({ id: n, userId: ME.id, cohortId: COHORT, kind: "early", sessions: [{ id: s.id, date: s.date, start: s.start, title: s.title }], leaveAt: text(b.leaveAt), reason: text(b.reason), status: "pending", overLimit: false, cost: 0, decidedAt: null, decisionNote: null, createdAt: nowIso() });
      return n;
    });
    return ok(w.leaves.find((l) => l.id === id));
  }
  if ((m = is("DELETE", "/clinic/leave/:id"))) {
    const l = w.leaves.find((x) => x.id === m![0]);
    if (!l || l.status !== "pending") return fail(409, "conflict", "Kavya has answered this already.");
    l.status = "cancelled";
    return ok({ cancelled: true });
  }
  if (is("POST", "/clinic/online")) {
    const ids = Array.isArray(b.sessionIds) ? (b.sessionIds as string[]) : [];
    once(() => {
      for (const s of w.sessions.filter((x) => ids.includes(x.id))) w.online.unshift({ id: `on-${w.seq++}`, userId: ME.id, cohortId: COHORT, session: { id: s.id, date: s.date, start: s.start, end: s.end, title: s.title, kind: s.kind }, reason: text(b.reason) || null, status: "pending", decidedAt: null, decisionNote: null, createdAt: nowIso(), canWithdraw: true });
      return "sent";
    });
    return ok({ requests: w.online });
  }
  if ((m = is("DELETE", "/clinic/online/:id"))) {
    const o = w.online.find((x) => x.id === m![0]);
    if (o) Object.assign(o, { status: "withdrawn", canWithdraw: false });
    return ok({ requests: w.online });
  }
  if (is("POST", "/clinic/opd/away-ranges")) {
    const from = text(b.from);
    const to = text(b.to);
    const days = Math.round((Date.parse(to) - Date.parse(from)) / 86400_000) + 1;
    const g: W.ClinicOpdAwayRange = { id: `rg-${w.seq++}`, from, to, days, status: b.ask || days > 31 ? "pending" : "approved", reason: text(b.reason) || null, byAdmin: false, createdAt: nowIso() };
    w.ranges.unshift(g);
    return ok({ range: g, plan: plan(w) });
  }
  if ((m = is("DELETE", "/clinic/opd/away-ranges/:id"))) {
    const g = w.ranges.find((x) => x.id === m![0]);
    w.ranges = w.ranges.filter((x) => x !== g);
    return ok({ range: g ?? null, plan: plan(w) });
  }
  if (is("PUT", "/clinic/opd/availability")) {
    if (b.shift) w.shift = b.shift as W.ClinicOpdShift;
    if (Array.isArray(b.away)) w.away = b.away as string[];
    w.mustFill = false;
    return ok(opdPage(w));
  }
  if (is("PUT", "/clinic/opd/round/pref")) {
    w.pref = { timePref: b.timePref as W.ClinicTimePref, weekdays: b.weekdays as number[], unavailable: b.unavailable as string[], submittedAt: nowIso(), updatedAt: nowIso() };
    return ok(round(w));
  }
  if (is("POST", "/clinic/opd/change-request")) {
    w.change = { id: `ch-${w.seq++}`, weekday: 0, reason: text(b.reason), status: "pending", decisionNote: null, createdAt: nowIso(), decidedAt: null, kind: b.kind as W.ClinicChangeKind, fromDate: text(b.fromDate) || null, toBatch: (b.toBatch as W.ClinicBatch) ?? null };
    return ok(round(w));
  }
  if (is("DELETE", "/clinic/opd/change-request/:id")) {
    if (w.change) w.change = { ...w.change, status: "withdrawn" };
    return ok(round(w));
  }
  if (is("PUT", "/clinic/opd/extras/:id/interest")) {
    const x = w.extras[0];
    if (x) x.myInterest = b.interested ? "interested" : "withdrawn";
    return ok({ v: 1, ready: true, cohortId: COHORT, opportunities: w.extras });
  }
  if (is("POST", "/clinic/opd/partner-asks/:id")) {
    const a = w.ask;
    if (!a || a.answer) return fail(409, "conflict", "This is answered already.");
    a.answer = b.answer === "move" ? "move" : "alone";
    const to = workdayFrom(a.date, 4);
    // Moving goes to the partner's own new day, so they come together again.
    if (a.answer === "move") {
      for (const o of w.opd) if (o.date === a.date) o.date = to;
      w.ask = null;
    }
    return ok<PartnerAnswerResult>({ answer: b.answer === "move" ? "move" : "alone", result: b.answer === "move" ? "moved" : "stays", day: { date: b.answer === "move" ? to : a.date, batch: half() }, message: b.answer === "move" ? `Your OPD is on ${dateLabel(to, true)} now.` : "Your day stays as it is." });
  }

  /* papers */
  if ((m = is("POST", "/clinic/opd/visits/:id/upload"))) {
    const o = w.opd.find((x) => x.id === m![0]);
    if (!o) return fail(404, "not_found", "That OPD day was not found.");
    const paperId = `vp-${text(b.clientId)}`;
    const caseNo = Number(b.caseNo ?? 1);
    if (o.paper.state !== "to_send" && caseNo === 1) o.paper = { ...o.paper, files: [] };
    o.paper = { ...o.paper, files: [...o.paper.files.filter((f) => f.caseNo !== caseNo), { paperId, name: text(b.name) || null, caseNo }] };
    return ok({ paperId, uploadUrl: `mock://papers/${paperId}`, method: "PUT", headers: { "Content-Type": "application/pdf" }, expiresAt: new Date(Date.now() + 600_000).toISOString(), maxBytes: 15 * 1024 * 1024 });
  }
  if ((m = is("POST", "/clinic/opd/visits/:id/send"))) {
    const o = w.opd.find((x) => x.id === m![0]);
    if (!o) return fail(404, "not_found", "That OPD day was not found.");
    const cases = Math.max(1, Number(b.cases ?? 1));
    o.paper = { ...o.paper, state: "waiting", cases, sentAt: nowIso(), note: null };
    for (let c = 1; c <= cases; c++) if (!w.written.some((r) => r.assignmentId === o.id && r.caseNo === c)) w.written.push({ assignmentId: o.id, caseNo: c, question: QUESTIONS[(w.written.length + c) % 3]!, text: null, at: null });
    return ok(visitCase(o));
  }
  if (is("GET", "/clinic/opd/cases")) return ok<W.ClinicMyOpdCases>({ v: 1, cohortId: COHORT, maxBytes: 15 * 1024 * 1024, kinds: ["case"], cases: w.outside });
  if ((m = is("POST", "/clinic/opd/cases/:id/papers/upload"))) return ok({ paperId: `${m[0]}|${text(b.clientId)}`, uploadUrl: `mock://papers/${m[0]}`, method: "PUT", headers: { "Content-Type": "application/pdf" }, expiresAt: new Date(Date.now() + 600_000).toISOString(), maxBytes: 15 * 1024 * 1024 });
  if ((m = is("POST", "/clinic/opd/papers/:id/done"))) {
    const c = w.outside.find((x) => decodeURIComponent(m![0]!).startsWith(`${x.id}|`));
    if (!c) return fail(404, "not_found", "That paper was not found.");
    const sent: W.ClinicOpdPaper = { id: decodeURIComponent(m[0]!), kind: "case", version: c.history.length + 1, status: "submitted", bytes: 1_840_000, name: "Case papers.pdf", uploadedAt: nowIso(), late: false, reviewedAt: null, reviewNote: null };
    Object.assign(c, { papers: [{ kind: "case", state: "submitted", current: sent }], history: [sent, ...c.history] });
    return ok({ paper: sent, case: c });
  }
  if (is("GET", "/clinic/opd/papers/:id/file")) return ok({ url: "https://example.com/case.pdf", expiresAt: new Date(Date.now() + 300_000).toISOString() });

  /* travel and team */
  if (is("POST", "/clinic/travel")) {
    w.travel[text(b.date)] = { partner: text(b.partner) || null, returnOn: text(b.returnOn) || null, returnTime: text(b.returnTime) || null, guests: Number(b.guests ?? 0), note: text(b.note) || null };
    return ok(travel(w));
  }
  if (is("POST", "/clinic/team/updates")) {
    w.updates.unshift({ id: `up-${w.seq++}`, teamId: "tm-1", teamName: ME.team ?? "Team A", authorName: ME.name, text: text(b.text), at: nowIso(), edited: false, canEdit: true, canDelete: true, removed: false, replies: [] });
    return ok(team(w));
  }
  if ((m = is("PATCH", "/clinic/team/updates/:id"))) {
    w.updates = w.updates.map((u) => (u.id === m![0] ? { ...u, text: text(b.text), edited: true } : u));
    return ok(team(w));
  }
  if ((m = is("DELETE", "/clinic/team/updates/:id"))) {
    w.updates = w.updates.filter((u) => u.id !== m![0]);
    return ok(team(w));
  }
  if ((m = is("POST", "/clinic/team/updates/:id/replies"))) {
    const who = text(b.memberId);
    w.updates = w.updates.map((u) => (u.id === m![0] ? { ...u, replies: [...u.replies, { id: `rp-${w.seq++}`, authorName: ME.name, from: w.lead ? ("lead" as const) : ("member" as const), memberId: who || null, memberName: u.replies.find((r) => r.memberId === who)?.memberName ?? null, mine: true, text: text(b.text), at: nowIso(), removed: false }] } : u));
    return ok(team(w));
  }
  return null;
}
addMock("my-clinic", answer);
