import type { RawResponse } from "@/api/client";
import { callsMockState } from "@/calls/mock";
import type { AdminClosed, AdminClosedBody } from "@/api/contract";
import type { AddAdminBody, AdminChange, Closed, ReplyHours, TeamAdmin, UseData } from "@/next/api/settings";
import { addMock, mockFail, mockOk, type MockAsk } from "./hook";
import { at as moment, day, PEOPLE } from "./people";

/** Invented answers for More and Settings, only in the web build with invented people. */
const MIN = 60_000;
const DAY = 1440;
const ago = (min: number) => new Date(Date.now() - min * MIN).toISOString();
const CLOSED_KEY = "vibha.mock.closed";
const store = () => (typeof window === "undefined" ? null : window.localStorage);

const state = {
  message: "We are repairing the app. Your work is safe.",
  reply: { from: "11:00", to: "17:00" } as ReplyHours,
  admins: [
    { id: "me", email: "kavya@example.com", name: "Kavya Bothra", role: "admin", blocked: false },
    { id: "a2", email: "vishwa.dave@example.com", name: "Dr. Vishwa Dave", role: "admin", blocked: false },
    { id: "a3", email: "reception@example.com", name: "Pooja Trivedi", role: "view_admin", blocked: false },
    { id: "a4", email: "neha.raghunathan@example.com", name: "Neha Venkatasubramanian Raghunathan", role: "view_admin", blocked: false, waiting: ago(2 * DAY) },
  ] as TeamAdmin[],
  parts: [
    { title: "Learning", items: [
      ["learn", "Notes and games", "Lessons, notes and the quiz board", 1], ["lab", "Psychology Lab", "8 experiments", 1], ["case_library", "Casebook", "Cases to read, step by step", 1],
    ] },
    { title: "Practice", items: [
      ["two_minute_clinic", "Guess from clues", "One patient, one clue at a time", 1], ["judgment", "Patient decisions", "What would you do next?", 1], ["mse", "Mental state exam", "Look, listen, then name it", 1], ["ethics", "Ethics and law", "Consent, and when to refer", 1], ["osce", "Timed stations", "Practice with a clock, for exams", 0], ["testing_lab", "Testing Lab", "Give a test, score it, write the report", 1], ["formulation", "Case formulation", "Put one patient’s story together", 1],
    ] },
    { title: "Me", items: [["journal", "Journal", "Private, nobody else reads it", 1], ["weak_spots", "Weak spots", "Where each student keeps slipping", 0]] },
  ].map((g) => ({ title: g.title, items: g.items.map(([key, name, about, on]) => ({ key: String(key), name: String(name), about: String(about), state: on ? ("unlocked" as const) : ("off" as const) })) })),
  changes: [
    { id: "c1", who: "Dr. Vishwa Dave", what: "Approved leave for Kabir Mehta, 30 December", at: ago(95) },
    { id: "c2", who: "Dr. Vishwa Dave", what: "Moved Ananya Rao from 2 January to 5 January", at: ago(110) },
    { id: "c3", who: "Dr. Vishwa Dave", what: "Accepted the papers of Isha Verma, case 3", at: ago(1 * DAY + 60) },
    { id: "c4", who: "Dr. Vishwa Dave", what: "Changed the mobile number of Meera Iyer", at: ago(2 * DAY) },
    { id: "c5", who: "Dr. Vishwa Dave", what: "Gave Arjun Nair the badge First module done", at: ago(4 * DAY) },
    { id: "c6", who: "Dr. Vishwa Dave", what: "Switched Weak spots off for students", at: ago(9 * DAY) },
  ] as AdminChange[],
};

function closedNow(): Closed | null {
  try {
    const t = store()?.getItem(CLOSED_KEY);
    return t ? (JSON.parse(t) as Closed) : null;
  } catch {
    return null;
  }
}
const admin = (): AdminClosed => {
  const c = closedNow();
  return { v: 1, closed: !!c, message: c?.message ?? state.message, backAt: c?.backAt ?? null, since: c?.since ?? null, students: 48, usingNow: 6, warnings: ["OPD starts at 5:00 pm."] };
};

const USE: UseData = {
  fill: [
    { id: "videos", name: "Lecture videos", word: "86 of 100 GB", pct: 86 },
    { id: "papers", name: "Case papers", word: "3.1 of 10 GB", pct: 31 },
    { id: "database", name: "Names, marks and answers", word: "155 of 500 MB", pct: 31 },
    { id: "emails", name: "Emails today", word: "62 of 100", pct: 62 },
  ],
  ai: [
    { name: "Practice patients", job: "Plays the patient", ok: true, week: 412, share: 41 },
    { name: "Reading aloud", job: "Gives the patient a voice", ok: true, week: 188, share: 19 },
    { name: "Second helper", job: "Steps in when the first is busy", ok: false, week: 0, share: null },
  ],
  stops: [
    { step: "Opened the website", people: 1240 },
    { step: "Read about the programme", people: 610 },
    { step: "Opened the form", people: 148 },
    { step: "Sent the form", people: 57 },
  ],
  monday: { at: ago(5 * DAY), ok: false, text: "Videos 86 percent full. Emails and keys are fine." },
};

const wait = <T,>(v: T): RawResponse => mockOk(JSON.parse(JSON.stringify(v)) as T);
const no = (message: string) => mockFail(409, "conflict", message);
let old = 214;

function answer(ask: MockAsk): RawResponse | null {
  const { method, path } = ask;
  const body: unknown = ask.body;
  const at = `${method} ${path}`;
  switch (at) {
    case "GET /config/closed":
      return wait({ closed: closedNow() });
    case "GET /admin/closed":
      return wait(admin());
    case "PUT /admin/closed": {
      const b = body as AdminClosedBody;
      if (b.closed) {
        state.message = b.message;
        store()?.setItem(CLOSED_KEY, JSON.stringify({ since: new Date().toISOString(), message: b.message, backAt: b.backAt ?? null } satisfies Closed));
      } else store()?.removeItem(CLOSED_KEY);
      return wait(admin());
    }
    case "GET /admin/admins":
      return wait({ me: "me", items: state.admins });
    case "POST /admin/admins": {
      const b = body as AddAdminBody;
      const email = b.email.trim().toLowerCase();
      if (state.admins.some((a) => a.email === email)) return no("This person is an admin already.");
      const name = email.split("@")[0]!.split(".").map((w) => w[0]!.toUpperCase() + w.slice(1)).join(" ");
      const student = PEOPLE.find((p) => p.email === email);
      if (student && !b.studentToo) return mockFail(409, "conflict", `${student.name} is a student here. Make them an admin?`, { reason: "is_student", name: student.name });
      state.admins.push({ id: `a${Date.now()}`, email, name: student?.name ?? name, role: b.role, blocked: false, waiting: b.studentToo ? null : new Date().toISOString() });
      return wait({ added: true, ...(b.studentToo ? {} : { setupUrl: "https://vibhapsychology.com/setup?token=sample" }) });
    }
    case "GET /admin/changes":
      return wait({ v: 1, items: state.changes.map((c) => ({ id: c.id, at: c.at, who: c.who, me: false, line: c.what })), next: null });
    case "GET /admin/reply-hours":
      return wait(state.reply);
    case "PUT /admin/reply-hours":
      state.reply = body as ReplyHours;
      return wait(state.reply);
    case "GET /admin/switches":
      return wait({ groups: state.parts });
    case "GET /admin/use":
      return wait(USE);
    case "POST /test-mode/login-reset":
    case "DELETE /test-mode/account":
      return wait({ done: true });
    case "GET /clinic/admin/opd/papers/remove-old":
      return wait({ cohortId: "c1", completedAt: "2023-09-30", removableFrom: "2026-09-30", eligible: true, count: old, bytes: old * 1.4e6 });
    case "POST /clinic/admin/opd/papers/remove-old": {
      const removed = old;
      old = 0;
      return wait({ removed, failed: 0, left: 0 });
    }
  }
  const role = /^POST \/admin\/admins\/([^/]+)\/(role|resend)$/.exec(at);
  if (role) {
    const p = state.admins.find((a) => a.id === role[1]);
    if (!p) return no("That person is not an admin any more.");
    if (role[2] === "resend") return wait({ sent: true });
    const to = (body as { role: string }).role;
    if (to === "admin" || to === "view_admin") p.role = to;
    else state.admins = state.admins.filter((a) => a !== p);
    return wait({ id: p.id });
  }
  const part = /^POST \/admin\/switches\/(.+)$/.exec(at);
  if (part) {
    for (const g of state.parts) for (const i of g.items) if (i.key === part[1]) i.state = (body as { state: "off" | "unlocked" }).state;
    return wait({ key: part[1] });
  }
  return null;
}
addMock("settings", answer);

// Calls: weekdays from 4 to 5, one day off, and one call that is booked (src/calls/mock.ts keeps them).
const calls = callsMockState();
calls.setup.hours = [1, 2, 3, 4, 5].map((weekday) => ({ weekday, start: "16:00", end: "17:00" }));
calls.setup.daysOff = [day(6)];
if (!calls.list.length)
  calls.list.push({ id: "call-dev", userId: "dev", name: "Dev Patel", roll: null, note: null, startsAt: moment(3, "16:15"), minutes: 15, topic: "opd", reason: "I want to understand how the case sheet is checked.", phone: "+91 98250 00000", status: "booked", cancelledBy: null, cancelReason: null, canCancel: true });
