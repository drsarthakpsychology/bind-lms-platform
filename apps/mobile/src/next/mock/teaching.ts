/**
 * Mock builds only: the invented sessions, lectures and work of src/next/teaching.
 *
 * It fills today's mock server with the shared people (Cohort 2, evening and morning), so every button works through the
 * same routes as the live app, and answers the routes the server does not have yet (src/next/api/teaching.ts).
 * After Start the room fills by itself, and one student leaves early, so the whole session can be tried alone.
 */
import type { AdminTaskRow } from "@/admin/contract";
import { opsMock } from "@/admin/mock-ops";
import { tasksMock } from "@/admin/mock-tasks";
import { addDays, istInstant, todayIST, weekdayOf } from "@/clinic/logic";
import { clinicMock, clinicRoute } from "@/clinic/mock";
import { askAbout, type Leaving, type LectureLine, type Mistake } from "@/next/api/teaching";
import { addMock, matcher, mockFail, mockOk, type MockAsk } from "./hook";
import { at, BATCHES, inBatch, PEOPLE, personNamed, type MockPerson } from "./people";

type State = ReturnType<typeof clinicMock.state>;
type Sess = State["sessions"][number];
type Json = { ok?: boolean; data?: Record<string, unknown> };
const EVE = "b-evening";
const MORN = "b-morning";
const TODAY_ID = "t-today";
const today = todayIST();
const isoOf = (date: string, time: string) => new Date(istInstant(date, time)).toISOString();
const minutes = (iso: string, m: number) => new Date(Date.parse(iso) + m * 60_000).toISOString();
const goes = (p: MockPerson) => !p.lecturesOnly && p.state === "active";

/* ------------------------------------------------------ sessions ------------------------------------------------------ */

const TOPICS = ["Mood disorders", "The first interview", "Psychosis", "Risk and safety", "Anxiety and panic", "Writing a case sheet", "Bipolar disorder", "Substance use"];
const topic = (date: string) => TOPICS[Math.floor(Date.parse(`${date}T00:00:00Z`) / (7 * 86400_000)) % TOPICS.length]!;
const slots: { id: string; day: string; start: string; end: string; kind: "other" | "class" | "online_class"; name: (d: string) => string; place: string | null; link: string | null; cohort: string }[] = [
  { id: "t-tue", day: "tue", start: "11:00", end: "13:00", kind: "other", name: (d) => `Discussion: ${topic(d)}`, place: "Room 2", link: null, cohort: EVE },
  { id: "t-thu", day: "thu", start: "19:00", end: "20:30", kind: "online_class", name: () => "Psychopathology", place: null, link: "https://meet.google.com/abc-defg-hij", cohort: EVE },
  { id: "t-sat", day: "sat", start: "10:00", end: "13:00", kind: "other", name: (d) => `Role play: ${topic(addDays(d, 7))}`, place: "Room 1", link: null, cohort: EVE },
  { id: "t-fri", day: "fri", start: "15:00", end: "17:00", kind: "class", name: () => "Ethics in the clinic", place: "Room 2", link: null, cohort: MORN },
];
const base = { compulsory: true, cancelled: false, movedFrom: null, note: null } as const;

const leavings: Record<string, Record<string, Leaving & { was?: State["scans"][string] }>> = {};
type Q = { question: string | null; asked: boolean; from: number };
const questions: Record<string, Q> = {};
/** The lecture that is the recording, by session. */
const recordings: Record<string, string | null> = {};
let seeded: State | null = null;
let lastPast = "";

function seedSessions(): State {
  const s = clinicMock.state();
  if (s === seeded) return s;
  seeded = s;
  const real = PEOPLE.filter((p) => (p.batchId === EVE || p.batchId === MORN) && goes(p));
  for (const p of real)
    s.students.push({ id: p.id, name: p.name, roll: p.roll, cohortId: p.batchId, batch: p.batchId === EVE ? "evening" : "morning", batchLocked: true, leaveAllowance: 4, base: 8, extras: [], allowanceLog: [] });
  for (const sl of slots) {
    s.slots.push({ id: sl.id, weekday: sl.day as never, kind: sl.kind, title: sl.name(today), start: sl.start, end: sl.end, place: sl.place, link: sl.link, cohortIds: [sl.cohort], compulsory: true, validFrom: addDays(today, -47), validTo: addDays(today, 49) });
    for (let d = addDays(today, -47); d <= addDays(today, 49); d = addDays(d, 1))
      if (d !== today && weekdayOf(d) === sl.day) s.sessions.push({ ...base, id: `${sl.id}-${d}`, date: d, start: sl.start, end: sl.end, kind: sl.kind, title: sl.name(d), place: sl.place, link: sl.link, cohortIds: [sl.cohort], oneOff: false, slotId: sl.id });
  }
  s.sessions.push({ ...base, id: TODAY_ID, date: today, start: "11:00", end: "13:00", kind: "other", title: "Discussion: Mood disorders", place: "Room 2", link: null, cohortIds: [EVE], oneOff: true, slotId: null });
  s.sessions.push({ ...base, id: "t-guest", date: addDays(today, 8), start: "16:00", end: "18:30", kind: "class", title: "How to talk with a family that does not want to hear the diagnosis, with a guest from the hospital", place: "Seminar hall, second floor", link: null, cohortIds: [EVE, MORN], oneOff: true, slotId: null });
  const mine = s.sessions.filter((x) => x.cohortIds.includes(EVE));
  const off = mine.find((x) => x.slotId === "t-thu" && x.date > addDays(today, 3));
  if (off) Object.assign(off, { cancelled: true, note: "No class. The hospital has a function that day." });
  const moved = mine.find((x) => x.slotId === "t-tue" && x.date > addDays(today, 6));
  if (moved) Object.assign(moved, { movedFrom: `${moved.date} 11:00`, start: "12:00", end: "14:00", note: "One hour later, only this week" });

  // The past: most came, some late, a few did not.
  s.sessions
    .filter((x) => x.date < today && !x.cancelled && x.cohortIds.some((c) => c === EVE || c === MORN))
    .forEach((x, k) =>
      real
        .filter((p) => x.cohortIds.includes(p.batchId))
        .forEach((p, i) => {
          if ((i * 7 + k * 5) % 13 === 4) return;
          const late = (i + k) % 11 === 3;
          s.scans[`${x.id}|${p.id}`] = { inAt: minutes(isoOf(x.date, x.start), late ? 14 + (i % 9) : (i % 14) - 6), outAt: minutes(isoOf(x.date, x.end), i % 5), manual: false, note: i === 11 ? "Phone dead" : null };
        }),
    );
  // Two students on leave today, and two who left the last one early.
  const lv = (p: MockPerson, i: number) => s.leaves.push({ id: `t-lv${i}`, cohortId: EVE, userId: p.id, kind: "leave", sessions: [{ id: TODAY_ID, date: today, start: "11:00", title: "Discussion" }], reason: i ? "College exam" : "Fever", leaveAt: null, status: "approved", overLimit: false, cost: 1, createdAt: at(-1, "18:00"), decidedAt: at(-1, "19:00"), decisionNote: null } as never);
  [personNamed("Tara Bose"), personNamed("Om Trivedi")].forEach(lv);
  const last = [...mine].filter((x) => x.date < today && !x.cancelled).sort((a, b) => b.date.localeCompare(a.date))[0];
  if (last) {
    lastPast = last.id;
    const out = (name: string, before: number, reason: string, decision: Leaving["decision"]) => {
      const p = personNamed(name);
      const t = minutes(isoOf(last.date, last.end), -before);
      s.scans[`${last.id}|${p.id}`] = { inAt: isoOf(last.date, last.start), outAt: t, manual: false, note: null };
      (leavings[last.id] ??= {})[p.id] = { at: t, early: true, reason, decision };
    };
    out("Dev Patel", 40, "Not feeling well", null);
    out("Maria Philomina D’Souza Fernandes", 55, "Travel", "fine");
    questions[last.id] = { question: ASK, asked: true, from: 0 };
  }
  questions[TODAY_ID] = { question: ASK, asked: true, from: 0 };
  return s;
}

/** The room fills after Start, one after another. Each student only once, so a mark by hand stays. */
const came: Record<string, Set<string>> = {};
function fill(s: State, x: Sess): void {
  const t = s.tracking?.[x.id];
  if (!t || t.stoppedAt || t.endedAt || x.date !== today) return;
  const seen = (came[x.id] ??= new Set());
  const passed = (Date.now() - Date.parse(t.startedAt)) / 1000;
  const away = new Set(s.leaves.filter((l) => l.status === "approved" && l.sessions.some((y) => y.id === x.id)).map((l) => l.userId));
  s.students
    .filter((p) => x.cohortIds.includes(p.cohortId) && !away.has(p.id))
    .forEach((p, i) => {
      const key = `${x.id}|${p.id}`;
      if (seen.has(p.id) || i % 9 === 4 || passed < 11 + i * 0.6) return;
      seen.add(p.id);
      s.scans[key] ??= { inAt: new Date().toISOString(), outAt: null, manual: false, note: null };
    });
  const kabir = personNamed("Kabir Mehta").id;
  if (x.id === TODAY_ID && passed > 40 && s.scans[`${x.id}|${kabir}`] && !leavings[x.id]?.[kabir]) {
    const now = new Date().toISOString();
    s.scans[`${x.id}|${kabir}`]!.outAt = now;
    (leavings[x.id] ??= {})[kabir] = { at: now, early: true, reason: "Travel", decision: null };
  }
}

const ASK = askAbout("mania and hypomania");
const MISTAKES: Mistake[] = ([["m1", "mania and hypomania", 29, "Bipolar and related disorders"], ["m2", "a delusion and an overvalued idea", 21, "The MSE in depth"], ["m3", "panic and general anxiety", 14, "Anxiety disorders"]] as const).map(([id, label, students, subject]) => ({ id, label, students, of: 72, subject, ask: askAbout(label) }));
const SAID = ["In hypomania the person still goes to work. In mania life breaks down, or it lasts a week.", "Mania is stronger. Hypomania is the small one.", "Hypomania is shorter, four days. No hospital is needed.", "I am not sure. Is it about how long it lasts?", "Mania can bring voices or false beliefs. Hypomania never does.", "Both are the same but mania is with medicine."];

function questionPage(s: State, id: string) {
  const q = questions[id];
  const x = s.sessions.find((y) => y.id === id);
  const t = s.tracking?.[id];
  const over = !!t?.endedAt || (!!x && x.date < today);
  const there = s.students.filter((p) => s.scans[`${id}|${p.id}`]?.inAt);
  const secs = t?.endedAt ? (Date.now() - Date.parse(t.endedAt)) / 1000 : 9999;
  const n = q?.question && over ? Math.min(there.length, 14, Math.floor(secs / 3)) : 0;
  return mockOk({ v: 1, ready: true, canWrite: true, sessionId: id, question: q?.question ?? null, askNow: over && !q?.asked, canChange: n === 0, present: there.length, skipped: n > 10 ? 3 : 0, answers: there.slice(0, n).map((p, i) => ({ userId: p.id, name: p.name, answer: SAID[i % SAID.length], at: new Date().toISOString() })) });
}
function recordingPage(s: State, id: string, canWrite: boolean) {
  seedLectures();
  const x = s.sessions.find((y) => y.id === id);
  const ready = !!x && !x.cancelled && !x.kind.startsWith("opd") && (x.date < today || !!s.tracking?.[id]?.endedAt);
  const lectures = ready ? opsMock.state().lessons.filter((c) => c.published).flatMap((c) => c.lessons.filter((l) => l.status === "unlocked" && l.video === "ready" && x.cohortIds.some((b) => shared[b]?.has(l.id))).map((l) => ({ id: l.id, title: l.title, week: l.week, courseTitle: c.title }))).reverse() : [];
  const on = lectures.find((l) => l.id === recordings[id]);
  return mockOk({ v: 1, ready, canWrite, sessionId: id, linked: on ? { id: on.id, title: on.title } : null, lectures });
}
function stepsOf(s: State, id: string) {
  const t = s.tracking?.[id];
  if (!t) return {};
  const passed = (Date.now() - Date.parse(t.startedAt)) / 60_000;
  const none = !Object.entries(s.scans).some(([k, v]) => k.startsWith(`${id}|`) && v.inAt);
  return { steps: { on: true, undoUntil: none && passed < 1 / 6 ? minutes(t.startedAt, 1 / 6) : null, told: passed > 1 / 6 ? 69 : 0, reminded: passed > 10 ? 12 : 0, asked: passed > 20 ? 8 : 0, notIn: [] } };
}

/** The attendance of one session, with leaving. A student made absent for leaving early counts as missed. */
function page(ask: MockAsk, id: string) {
  const r = clinicRoute("GET", `/clinic/admin/sessions/${id}/attendance`, {}, ask.side);
  const j = r?.json as Json | undefined;
  if (!r || !j?.data) return r;
  const people = Object.fromEntries(Object.entries(leavings[id] ?? {}).map(([u, l]) => [u, { leaving: l }]));
  return mockOk({ ...j.data, life: { dayReady: true, papersFirst: false, people }, ...stepsOf(seedSessions(), id) });
}

function sessions(ask: MockAsk): ReturnType<typeof clinicRoute> {
  const is = matcher(ask);
  let m: string[] | null;
  if (is("GET", "/clinic/admin/overview") && ask.query.teaching) return mockOk({ cohorts: BATCHES.filter((b) => b.state === "running").map((b) => ({ id: b.id, name: b.name })), cohortId: EVE, canWrite: ask.side === "admin" });
  if (!ask.path.startsWith("/clinic/admin/")) return null;
  const s = seedSessions();
  // Today and the student pages name sessions of their own mocks: they are the same rooms here.
  const other = /^\/clinic\/admin\/sessions\/([^/]+)\/(.+)$/.exec(ask.path);
  if (other && !s.sessions.some((x) => x.id === other[1])) {
    const id = /yester|last|past/.test(other[1]!) ? lastPast : TODAY_ID;
    const mine = { ...ask, path: `/clinic/admin/sessions/${id}/${other[2]}` };
    const r = sessions(mine) ?? clinicRoute(ask.method, mine.path, ask.body, ask.side);
    // As the server: the session has the number that was asked for, or the pages would open a second one.
    const j = r?.json as { data?: { session?: { id?: string } } } | undefined;
    if (r && j?.data?.session?.id === id) r.json = { ...j, data: { ...j.data, session: { ...j.data.session, id: other[1]! } } };
    // Their own answer still stands for what they change, so their card moves too.
    return other[1]!.startsWith("ses-") && ask.method === "POST" && /^(tracking|leaving)$/.test(other[2]!) ? null : r;
  }
  const write = ask.method !== "GET" && ask.side !== "admin";
  if ((m = is("POST", "/clinic/admin/sessions/:id/series"))) {
    const one = s.sessions.find((y) => y.id === m![0]);
    const { weekly: _w, ...change } = ask.body as Record<string, unknown>;
    const r = clinicRoute("PATCH", `/clinic/admin/sessions/${m[0]}`, change, ask.side);
    return !r || r.status >= 400 ? r : { ...r, json: { ok: true, data: { session: {}, from: String(change.date ?? one?.date ?? ""), changed: 1, told: change.notify === false ? 0 : 1 } } };
  }
  if ((m = is("GET", "/clinic/admin/sessions/:id/attendance"))) {
    const x = s.sessions.find((y) => y.id === m![0]);
    if (!x || !s.tracking) return x ? page(ask, x.id) : null;
    fill(s, x);
    return page(ask, x.id);
  }
  if ((m = is("POST", "/clinic/admin/sessions/:id/tracking")) && ask.body.action === "end") {
    if (write) return null;
    const id = m[0]!;
    const before = s.tracking?.[id]?.endedAt;
    const at2 = typeof ask.body.at === "string" ? ask.body.at : null;
    if (at2 && Date.parse(at2) > Date.now()) return mockFail(400, "bad_request", "That time has not come yet.");
    const lastIn = Object.entries(s.scans).filter(([k, v]) => k.startsWith(`${id}|`) && v.inAt).map(([, v]) => v.inAt!).sort().pop();
    if (at2 && lastIn && at2 < lastIn) return mockFail(409, "conflict", "The last student came in after that time. Choose a later one.");
    const r = clinicRoute("POST", ask.path, { action: "end" }, ask.side);
    const t = s.tracking?.[id];
    if (r && (r.json as Json).ok && t && at2) {
      const was = before ?? t.endedAt;
      for (const [k, v] of Object.entries(s.scans)) if (k.startsWith(`${id}|`) && v.outAt === was) v.outAt = at2;
      t.endedAt = at2;
    }
    return r && (r.json as Json).ok ? page(ask, id) : r;
  }
  if ((m = is("POST", "/clinic/admin/sessions/:id/leaving"))) {
    if (write) return null;
    const [id] = m as [string];
    const user = String(ask.body.userId);
    const l = leavings[id]?.[user];
    if (!l) return mockFail(404, "not_found", "They did not leave early.");
    const key = `${id}|${user}`;
    const decision = ask.body.decision as Leaving["decision"];
    if (decision === "absent") {
      l.was = s.scans[key];
      delete s.scans[key];
    } else if (l.decision === "absent" && l.was) s.scans[key] = l.was;
    l.decision = decision;
    return mockOk({ leaving: l, message: decision === "absent" ? "Marked absent. The class counts as missed." : "Saved." });
  }
  if ((m = is("GET", "/clinic/admin/sessions/:id/question"))) return questionPage(s, m[0]!);
  if ((m = is("PUT", "/clinic/admin/sessions/:id/question"))) {
    if (write) return null;
    questions[m[0]!] = { question: (ask.body.question as string | null) ?? null, asked: true, from: Date.now() };
    return questionPage(s, m[0]!);
  }
  if ((m = is("GET", "/clinic/admin/sessions/:id/recording"))) return recordingPage(s, m[0]!, ask.side === "admin");
  if ((m = is("PUT", "/clinic/admin/sessions/:id/recording"))) {
    if (write) return null;
    recordings[m[0]!] = (ask.body.lessonId as string | null) ?? null;
    return recordingPage(s, m[0]!, true);
  }
  if ((m = is("POST", "/clinic/admin/sessions/:id/tracking")) && ask.body.action === "undo_start") {
    delete s.tracking?.[m[0]!];
    delete came[m[0]!];
    return page(ask, m[0]!);
  }
  if (is("GET", "/clinic/admin/mistakes")) return mockOk({ items: ask.query.cohort === MORN ? MISTAKES.slice(1).map((x) => ({ ...x, students: x.students - 6 })) : MISTAKES });
  if (is("GET", "/clinic/admin/calendar-link")) return mockOk({ url: `https://vibhapsychology.com/calendar/${ask.query.cohort}/6f2c.ics` });
  if (is("GET", "/clinic/admin/attendance/csv")) return mockOk({ filename: "Attendance.csv", csv: "Session,Date,Student,Status\nMood disorders,2026-12-22,Riya Shah,Present", sessions: 1 });
  return null;
}

/* ------------------------------------------------------ lectures ------------------------------------------------------ */

const COURSE = "tc-1";
const LECTURES = `The clinical interview|Listening before asking|Mental state examination, part one|Mental state examination, part two|Depression, how it looks|Low mood after a loss|Bipolar disorder|Mania and hypomania|Panic and general anxiety|OCD|Trauma and its reactions|Risk and safety|Psychosis, the first signs|Delusions and overvalued ideas|Schizophrenia, the long course|Substance use|Personality, not a label|Children in the clinic|Old age, delirium and dementia|What the family needs to hear, and how to say it when nobody in the room wants to listen|Ethics and the law in India|Medicines, what a psychologist must know|Writing a case sheet|The last session`.split("|");
const line: Record<string, LectureLine> = { "tl-7": { subjectId: "bipolar", text: "Read Depressive disorders first." } };
const shared: Record<string, Set<string>> = { [EVE]: new Set(), [MORN]: new Set(), "b-next": new Set() };
const SUBJECTS = [["interview-mse", "The psychiatric interview and MSE"], ["mse-deep", "The MSE in depth"], ["case-sheet", "Writing the case sheet"], ["depression", "Depressive disorders"], ["bipolar", "Bipolar and related disorders"], ["suicide", "Suicide, self-harm and risk"], ["anxiety", "Anxiety disorders"], ["ocd", "Obsessive-compulsive disorders"], ["trauma", "Trauma and stress"], ["psychosis", "Schizophrenia spectrum and catatonia"], ["personality", "Personality disorders"], ["substance", "Substance use"], ["ethics-law", "Ethics and Indian mental health law"]].map(([id, title]) => ({ id: id!, title: title! }));
let watched: Record<string, { watched: number; of: number; sent: number }> = {};

const HOUR = 3600_000;
const back = (h: number) => new Date(Date.now() - h * HOUR).toISOString();
let sub = 0;
const row = (p: MockPerson, o: Partial<AdminTaskRow> = {}): AdminTaskRow => ({ studentId: p.id, name: p.name, email: p.email, rollNumber: p.roll, cohorts: [BATCHES.find((b) => b.id === p.batchId)?.name ?? ""], onRoster: true, submissionId: o.state && o.state !== "not_done" ? `ts-${++sub}` : null, state: "not_done", sentAt: null, late: false, link: null, text: null, note: null, hasAudio: false, files: [], quiz: null, score: null, feedback: null, redoCount: 0, reviewedAt: null, flags: [], ...o });

function seedLectures(): void {
  const o = opsMock.state();
  if (o.lessons.some((c) => c.id === COURSE)) return;
  const lessons = LECTURES.map((title, i) => {
    const n = i + 1;
    const id = `tl-${n}`;
    const status = n <= 18 ? ("unlocked" as const) : n <= 21 ? ("live" as const) : ("hidden" as const);
    const video = n === 22 ? ("getting-ready" as const) : n === 23 ? ("none" as const) : n === 24 ? ("failed" as const) : ("ready" as const);
    const task = n % 3 === 1 || n === 8 ? { live: status === "unlocked" } : null;
    if (n <= 19) shared[EVE]!.add(id);
    if (n <= 17) shared[MORN]!.add(id);
    watched[id] = { watched: status === "unlocked" ? Math.max(3, 74 - ((n * 11) % 47)) : 0, of: 76, sent: task?.live ? 20 + ((n * 7) % 40) : 0 };
    return { id, title, week: Math.floor(i / 3) + 1, status, hasVideo: video === "ready" || video === "getting-ready", order: n, description: n === 7 ? "The two poles, how to ask about a past high, and why the first medicine matters.\nPages 131 to 139." : "", video, task, ...(n === 22 ? { prep: { kind: "new" as const, ready: false, late: true, failed: true } } : n === 17 ? { prep: { kind: "next" as const, ready: true, late: false, failed: false } } : {}) };
  });
  o.lessons.splice(0, o.lessons.length, { id: COURSE, title: "Clinical Psychology Foundations", published: true, lessons }, { id: "tc-2", title: "Psychology Lab, step by step", published: false, lessons: [{ id: "tl-31", title: "Stroop, try it yourself", week: 1, status: "hidden", hasVideo: false, order: 1, description: "", video: "none", task: null }] });
  o.running[COURSE] = BATCHES.filter((b) => b.state !== "ended").map((b) => ({ id: b.id, name: b.name }));
  o.courseCohorts.splice(0, o.courseCohorts.length, ...BATCHES.map((b) => ({ id: b.id, name: b.name, status: b.state === "ended" ? "ended" : b.state === "soon" ? "upcoming" : "active" })));
  o.people.splice(0, o.people.length, ...PEOPLE.map((p, i) => ({ id: p.id, email: p.email, name: p.name, cohortIds: [p.batchId], enrolled: i % 41 !== 40 })));
  o.materials.splice(0, o.materials.length, ...([["Reading list", "document", "pdf", 2_400_000, null], ["The case sheet we use, with an example of how to fill each part", "document", "pdf", 840_000, null], ["Interview with a patient, sound only", "audio", "mp3", 18_200_000, null], ["Mental Healthcare Act, in simple words", "link", null, null, "https://example.com/act"]] as const).map(([title, kind, format, sizeBytes, url], i) => ({ id: `mat-${i + 1}`, title, kind, format, sizeBytes, url, status: "ready" as const })));
  const quiz = [
    { id: "q1", q: "How long must a manic episode last?", options: ["One day", "Four days", "One week"], answer: 2, why: "One week, or any time when hospital is needed." },
    { id: "q2", q: "Which one still allows normal work?", options: ["Mania", "Hypomania"], answer: 1, why: "Hypomania changes a person, but life goes on." },
  ];
  const plain = { on: true, parts: [], dueHours: 72, dueMoved: false, dueAt: null, allowLate: true, required: true, lockWatched: false, objectives: "", prompts: [], guidelines: "", minWords: null, maxWords: null, rubric: "", maxMarks: null, resubmit: "until_accepted" as const, quiz: [] };
  o.tasks["tl-7"] = { id: "tl-7", exists: true, live: true, hasHandIns: true, needsDbStep: false, lectureOpen: true, setup: { ...plain, kind: "quiz", instructions: "Answer each question, then send your answers.", dueAt: at(2, "20:00"), dueMoved: true, maxMarks: 5, quiz } };
  o.tasks["tl-8"] = { id: "tl-8", exists: true, live: true, hasHandIns: true, needsDbStep: false, lectureOpen: true, setup: { ...plain, kind: "text", instructions: "Write down how you would ask about a past high, in the words you would use.", minWords: 80, maxWords: 300 } };
  o.tasks["tl-1"] = { id: "tl-1", exists: true, live: true, hasHandIns: true, needsDbStep: false, lectureOpen: true, setup: { ...plain, kind: "linkedin", instructions: "Write a LinkedIn post about what you learned from this lecture. Make the post public, then paste its link here." } };

  const eve = inBatch(EVE);
  const post = (p: MockPerson) => ({ url: `https://www.linkedin.com/posts/${p.first.toLowerCase()}-psychology_first-interview-activity-74000`, handle: `${p.first.toLowerCase()}-psychology` });
  const N = personNamed;
  const lecture = (n: number, kind: string, kindLabel: string, maxMarks: number | null, rows: AdminTaskRow[]) => ({ lessonId: `tl-${n}`, title: LECTURES[n - 1]!, task: { id: `tt-${n}`, title: "Your task", kind, kindLabel, dueAt: at(n === 7 ? 2 : -1, "20:00"), allowLate: true, published: true, required: true, maxMarks }, remindedToday: false, rows });
  const list = tasksMock.state();
  list.splice(0, list.length,
    lecture(7, "quiz", "Quiz", 5, [
      row(N("Meera Joshi"), { state: "sent", sentAt: back(26), quiz: { right: 4, total: 5 } }),
      row(N("Arjun Nair"), { state: "sent", sentAt: back(9), quiz: { right: 2, total: 5 }, note: "I mixed up question 2 and 3. Can we talk about it on Tuesday?" }),
      ...eve.slice(20, 41).map((p, i) => row(p, { state: "accepted", sentAt: back(40 + i), quiz: { right: 3 + (i % 3), total: 5 }, score: 3 + (i % 3), reviewedAt: back(20) })),
      ...eve.slice(41, 56).map((p) => row(p)),
    ]),
    lecture(8, "text", "Written reflection", null, [
      row(N("Isha Verma"), { state: "sent", sentAt: back(31), text: "I would start with a time that was good. Have there been days when you felt much better than usual, better than your friends? How much did you sleep then? What did you do with all that energy?\n\nI would not use the word mania. I would ask what others said about those days, because people often enjoy them and do not see the problem. At the end I would ask about money, driving and new plans, one by one, slowly." }),
      row(N("Venkata Lakshmi Narasimhan Subramanian"), { state: "sent", sentAt: back(20), late: true, files: [{ id: "f1", name: "asking about a past high, second version with changes.pdf", format: "pdf" }], hasAudio: true }),
      row(N("Zoya Khan"), { state: "sent", sentAt: back(5), text: "My patient Mr Ramesh Patel from Maninagar told me he bought two scooters in one week. I would ask how he slept in that week.", flags: [{ kind: "name_not_in_link", text: "This may name a patient" }] }),
      row(N("Rohan Das"), { state: "redo", sentAt: back(60), text: "I would ask if they had mania.", feedback: "Write the words you would really use, without the word mania.", redoCount: 1, reviewedAt: back(30) }),
      ...eve.slice(22, 40).map((p, i) => row(p, { state: "accepted", sentAt: back(50 + i), text: "I would ask about sleep first, then about plans.", reviewedAt: back(26) })),
      ...eve.slice(40, 60).map((p) => row(p)),
    ]),
    lecture(1, "linkedin", "LinkedIn post", 10, [
      row(N("Kabir Mehta"), { state: "sent", sentAt: back(52), link: post(N("Kabir Mehta")), note: "I made it public this morning." }),
      row(N("Sana Qureshi"), { state: "sent", sentAt: back(47), link: { url: "https://www.linkedin.com/posts/someone_interview-7400", handle: "someone" }, flags: [{ kind: "handle_differs", text: "The name in the link is not Sana" }] }),
      row(N("Farhan Ansari"), { state: "rejected", sentAt: back(90), link: post(N("Farhan Ansari")), feedback: "This is not your own post.", reviewedAt: back(70) }),
      ...eve.slice(20, 58).map((p, i) => row(p, { state: "accepted", sentAt: back(100 + i), link: post(p), score: 6 + (i % 4), reviewedAt: back(80) })),
    ]),
  );
  for (const l of list) watched[l.lessonId] = { ...watched[l.lessonId]!, sent: l.rows.filter((r) => r.state !== "not_done").length };
}

function lectures(ask: MockAsk) {
  const is = matcher(ask);
  let m: string[] | null;
  if (!ask.path.startsWith("/admin/")) return null;
  seedLectures();
  const o = opsMock.state();
  const admin = ask.side === "admin";
  if (is("GET", "/admin/lessons/watched")) return mockOk({ items: watched });
  if ((m = is("GET", "/admin/lessons/:id/line"))) return mockOk({ line: line[m[0]!] ?? null, subjects: SUBJECTS });
  if ((m = is("PUT", "/admin/lessons/:id/line"))) {
    line[m[0]!] = ask.body.line as LectureLine;
    return mockOk({ line: line[m[0]!], subjects: SUBJECTS });
  }
  if ((m = is("GET", "/admin/lessons/:id/delete"))) {
    const l = o.lessons.flatMap((c) => c.lessons).find((x) => x.id === m![0]);
    const w = watched[m[0]!];
    if (!l) return mockFail(404, "not_found", "That lecture is not there any more.");
    return mockOk({ title: l.title, watched: w?.watched ?? 0, handIns: w?.sent ?? 0, tasks: l.task ? 1 : 0, lectures: 1, allowed: true, instead: "hide", lines: [...(w?.watched ? [`${w.watched} students watched it. That record goes too.`] : []), ...(w?.sent ? [`${w.sent} pieces of work go too, with your marks.`] : []), "The video, the notes and the task go too.", "It cannot come back."] });
  }
  if ((m = is("GET", "/admin/courses/:id/delete"))) {
    const c = o.lessons.find((x) => x.id === m![0]);
    const n = c ? c.lessons.reduce((a, l) => a + (watched[l.id]?.sent ?? 0), 0) : 0;
    return mockOk({ title: c?.title ?? "", watched: 0, handIns: n, tasks: 0, lectures: c?.lessons.length ?? 0, allowed: n === 0, instead: "draft", lines: [`${c?.lessons.length ?? 0} lectures go too, with their files.`, ...(n ? [`Students sent ${n} pieces of work in it.`] : []), "It cannot come back."] });
  }
  if ((m = is("POST", "/admin/lessons/:id/delete")) && admin) {
    for (const c of o.lessons) c.lessons = c.lessons.filter((l) => l.id !== m![0]);
    const list = tasksMock.state();
    const i = list.findIndex((l) => l.lessonId === m![0]);
    if (i >= 0) list.splice(i, 1);
    watched = Object.fromEntries(Object.entries(watched).filter(([id]) => id !== m![0]));
    return mockOk({ deleted: true });
  }
  if ((m = is("POST", "/admin/courses/:id/delete")) && admin) {
    o.lessons.splice(o.lessons.findIndex((c) => c.id === m![0]), 1);
    return mockOk({ deleted: true });
  }
  if ((m = is("GET", "/admin/cohorts/:id/lectures")) || (m = is("POST", "/admin/cohorts/:id/lectures"))) {
    const set = shared[m[0]!];
    if (!set) return null;
    if (ask.method === "POST") for (const id of ask.body.lessonIds as string[]) if (ask.body.shared) set.add(id); else set.delete(id);
    const items = o.lessons.flatMap((c) => c.lessons.map((l) => ({ id: l.id, title: l.title, courseId: c.id, courseTitle: c.title, week: l.week, state: l.status === "unlocked" ? "open" : l.status === "live" ? "locked" : "hidden", shared: set.has(l.id) })));
    return mockOk({ v: 1, cohortId: m[0], cohortName: BATCHES.find((b) => b.id === m![0])?.name ?? "", canWrite: admin, sharedCount: set.size, items });
  }
  // Every hand-in as the live server lists it.
  if (is("GET", "/admin/submissions")) {
    const items = tasksMock.state().flatMap((l) => l.rows.filter((r) => r.submissionId && (!ask.query.student || r.studentId === ask.query.student)).map((r) => ({ id: r.submissionId, studentId: r.studentId, studentEmail: r.email, studentName: r.name, assignmentId: l.task.id, assignmentTitle: "Your task", lessonTitle: l.title, lessonId: l.lessonId, courseId: COURSE, courseTitle: "Clinical Psychology Foundations", status: r.state === "sent" ? "pending" : r.state, state: r.state, submittedAt: r.sentAt, late: r.late, text: r.text, hasAudio: r.hasAudio, files: r.files, score: r.score, feedback: r.feedback, note: r.note, linkUrl: r.link?.url ?? null, linkHandle: r.link?.handle ?? null, quiz: r.quiz })));
    const shown = ask.query.status === "pending" ? items.filter((x) => x.state === "sent") : items;
    return mockOk({ v: 1, items: shown, nextCursor: null, pending: items.filter((x) => x.state === "sent").length, courses: [], assignments: [], canWrite: admin });
  }
  return written(ask) ?? klass(ask);
}

/* -------------------------------------------------- written answers -------------------------------------------------- */

const POINTS = ["Asks about sleep without leading", "Asks what others noticed", "Asks about money, driving and new plans", "Asks how long it lasted", "Asks about family history"];
const answers = [
  { id: "wa-1", p: personNamed("Ananya Rao"), question: "How do you ask about a past high in someone who came with low mood?", body: "First I ask about sleep in the good days. Then I ask what the family noticed in that time. I ask how long it lasted, and whether they spent more money than usual.", ownTicks: [0, 1, 2, 3], hours: 28 },
  { id: "wa-2", p: personNamed("Riya Shah"), question: "Name five things you write in the first line of a mental state examination.", body: "Appearance, behaviour, eye contact, speech and how the person was towards me.", ownTicks: [0, 1], hours: 12 },
].map((a) => ({ ...a, ticks: null as number[] | null, comment: null as string | null, sentAt: back(a.hours) }));
const MARKS = [2, 2, 2, 2, 2];
function written(ask: MockAsk) {
  const is = matcher(ask);
  let m: string[] | null;
  const score = (t: number[] | null) => (t ? `${t.reduce((n, i) => n + (MARKS[i] ?? 0), 0)} of 10` : null);
  if (is("GET", "/admin/written")) return mockOk({ items: answers.filter((a) => (ask.query.show === "marked") === !!a.ticks).map((a) => ({ id: a.id, studentId: a.p.id, student: a.p.name, question: a.question, status: a.ticks ? "marked" : "sent", sentAt: a.sentAt, score: score(a.ticks) })) });
  const a = (m = is("GET", "/admin/written/:id") ?? is("POST", "/admin/written/:id")) ? answers.find((x) => x.id === m![0]) : null;
  if (!m) return null;
  if (!a) return mockFail(404, "not_found", "That answer is not here any more.");
  if (ask.method === "POST") {
    Object.assign(a, { ticks: ask.body.ticks, comment: ask.body.comment });
    return mockOk({ marked: true });
  }
  return mockOk({ id: a.id, student: a.p.name, question: a.question, points: POINTS, marks: MARKS, body: a.body, photoUrls: [], ownTicks: a.ownTicks, status: a.ticks ? "marked" : "sent", ticks: a.ticks, comment: a.comment, sentAt: a.sentAt });
}

/* ----------------------------------------------------- the class ----------------------------------------------------- */

const HARD = [["bipolar", "Bipolar and related disorders", 47, 38], ["mse-deep", "The MSE in depth", 52, 44], ["ethics-law", "Ethics and Indian mental health law", 58, 21]] as const;
function klass(ask: MockAsk) {
  if (!matcher(ask)("GET", "/admin/learning")) return null;
  const list = PEOPLE.filter((p) => p.state !== "ended" && p.batchId !== "b-next");
  const rows = list.map((p, i) => ({ id: p.id, name: p.name, email: p.email, cohorts: BATCHES.filter((b) => b.id === p.batchId).map((b) => ({ id: b.id, name: b.name })), lecturesDone: p.lecturesDone, lecturesAvailable: p.lecturesOpen, modulesDone: Math.floor(p.lecturesDone / 5), modulesTotal: 40, sectionsDone: p.lecturesDone * 3, testsTaken: 3, avgTestPct: p.login === "in" ? 41 + ((i * 13) % 52) : null, answered: p.login === "in" ? 40 + ((i * 17) % 300) : 0, rightPct: p.login === "in" ? 50 + ((i * 7) % 40) : null, weak: i % 3 ? [] : ["Bipolar and related disorders"], lastActive: p.quietDays === null ? null : back(p.quietDays * 24 + 2), minutes7: p.quietDays === null || p.quietDays > 6 ? 0 : 20 + ((i * 31) % 260), behind: p.login !== "in" || p.lecturesDone < 11, progress: Math.round((p.lecturesDone / 30) * 100), account: p.state === "paused" ? "paused" : "active" }));
  const n = list.length;
  return mockOk({ v: 1, today, students: rows, cohorts: BATCHES.filter((b) => b.state === "running").map((b) => ({ id: b.id, name: b.name })), class: { students: n, started: n - 9, modules: [], hardest: HARD.map(([id, title, avgTestPct, takers]) => ({ id, title, avgTestPct, takers })), mixups: MISTAKES.map((x) => ({ label: x.label, times: x.students * 2, students: x.students })) } });
}

addMock("teaching", (ask) => sessions(ask) ?? lectures(ask));
/** For the other areas' mocks: the discussion of today and the last one that is over. */
export const teachingMock = { todayId: TODAY_ID, lastId: () => (seedSessions(), lastPast) };
