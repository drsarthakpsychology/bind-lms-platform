/**
 * Messages on samples: the invented people of ./people write, ask, report and book calls. Mock builds only.
 * It answers the routes of src/next/api/messages.ts, also the ones the real server does not have yet.
 */
import type { AdminFormDraft, AdminFormField } from "@/admin/contract";
import type { AdminCall, ClinicTeamUpdate, DoubtPlace, DoubtReply, EmailPart } from "@/api/contract";
import type { Design, SentPerson } from "@/next/api/messages";
import { addMock, matcher, mockFail, mockOk, type MockAsk } from "./hook";
import { at, BATCHES, day, inBatch, PEOPLE, personById, personNamed, TODAY, type MockPerson } from "./people";

const MIN = 60_000;
const ago = (min: number) => new Date(Date.now() - min * MIN).toISOString();
const H = 60;
const D = 24 * H;
/** Notes of the admins, by concern. */
const NOTES: Record<string, { id: string; body: string; author: string; createdAt: string }[]> = {};
const TEAM = "Kavya, VIBHA";

type Doubt = { id: string; who: MockPerson; title: string; body: string; kind: "doubt" | "complaint"; topic: string | null; at: string; place?: DoubtPlace; status: "open" | "solved" | "hidden"; replies: DoubtReply[] };
let seq = 0;
const reply = (author: string, body: string, min: number): DoubtReply => ({ id: `rp${++seq}`, author, mine: author === TEAM, body, votes: author === TEAM ? 3 : 1, youVoted: false, isSolution: false, createdAt: ago(min) }) as DoubtReply;
const doubt = (name: string, title: string, min: number, o: Partial<Omit<Doubt, "who" | "title" | "at">> = {}): Doubt => ({ id: `d${++seq}`, who: personNamed(name), title, body: "", kind: "doubt", topic: null, status: "open", replies: [], ...o, at: ago(min) });

function doubts(): Doubt[] {
  const panic: DoubtPlace = { at: "quiz", page: "Panic and anxiety", path: "/practise", q: { key: "quiz:panic1", text: "A woman of 24 has sudden fear, a racing heart and a fear of dying. It peaks within minutes. Heart tests are normal. What fits best?", right: "Panic disorder", pick: "Generalised anxiety disorder" }, wrong: true };
  return [
    doubt("Meera Iyer", "About my OPD partner", 2 * D + 3 * H, { id: "do-1", kind: "complaint", body: "I do not feel comfortable with how my OPD partner talks to patients and to me. On Tuesday he laughed when someone cried. I do not want him to know that I wrote this. Can I come on another day?" }),
    doubt("Zoya Khan", "Is lithium safe together with ibuprofen?", 2 * D, { body: "A person I sat with in the OPD takes lithium and asked about a painkiller for her back. The senior said no, but I did not understand why.", topic: "Medicines", place: { at: "medicine", page: "Lithium", part: "Do not mix with", path: "/medicine/lithium" } }),
    doubt("Kabir Mehta", "What is the difference between flat and blunted affect?", 1 * D + 7 * H, { body: "In the lecture both words came. Is it one scale, or two different findings?", topic: "Mental state examination", place: { at: "lecture", page: "The mental state examination", part: "18:20", path: "/lecture/mse" } }),
    doubt("Ananya Rao", "Difference between blunted affect and flat affect?", 1 * D + 2 * H, { body: "I wrote flat in my case and the paper came back. What should I write?", topic: "Mental state examination" }),
    doubt("Arjun Nair", "Blunted or flat affect, what is the difference", 20 * H, { body: "", topic: "Mental state examination" }),
    doubt("Venkata Lakshmi Narasimhan Subramanian", "I think this answer is wrong", 17 * H, { body: "She also worries every day for months, that is in the first line of the story. So why is it not generalised anxiety?", place: panic }),
    doubt("Sana Qureshi", "When do I have to tell someone that a patient is in danger?", 9 * H, { body: "He said he sometimes thinks about not being here any more. I told my team lead. Should I have told the doctor at once?", topic: "Risk and safety", replies: [reply("Farhan Ansari", "I think always at once, also when you are not sure.", 7 * H)] }),
    doubt("Isha Verma", "How long should a first interview take?", 3 * H, { body: "Mine took 70 minutes and the patient was tired. Seniors finish in 30. What do I leave out?", topic: "First interview", replies: [reply(TEAM, "30 to 40 minutes is enough for a first time. Begin with why they came today. The family story can wait for the second visit.", 5 * H), reply("Isha Verma", "Thank you. And if they start to cry, do I stop the interview?", 3 * H)] }),
    doubt("Tara Bose", "Where do I find the sleep diary for my patient?", 40, { body: "The one with the week on one page.", topic: "OPD" }),
    doubt("Rohan Das", "How do I tell low mood from depression?", 4 * D, { status: "solved", topic: "Depression", replies: [reply(TEAM, "Ask three things: how long, how much of the day, and what has stopped. Two weeks or more, most of the day, with loss of interest, points to an episode.", 3 * D)] }),
    doubt("Dev Patel", "Can I use Hindi words in the case paper?", 5 * D, { topic: "Case papers", replies: [reply(TEAM, "Yes. Write what the patient said in their own words, and the meaning in English beside it.", 4 * D + 8 * H)] }),
    doubt("Isha Verma", "May I write down what the family says?", 2 * H, { body: "The mother told me more than the patient. Does it go into the case?", topic: "First interview" }),
    doubt("Isha Verma", "What do I wear for the OPD?", 6 * D, { topic: "OPD", replies: [reply(TEAM, "Simple and closed shoes. Your name on the left side.", 5 * D)] }),
    doubt("Om Trivedi", "Who has the answers of last week’s test?", 6 * D, { status: "hidden" }),
  ];
}

const emails = () => [
  { id: "e1", who: personNamed("Rohan Das"), subject: "Re: Your OPD day has moved", about: "Your OPD day has moved", at: ago(1 * D + 5 * H), body: "Dear Kavya,\n\nThank you for telling me early. The new day is my cousin’s wedding in Surat. Can I come on the Thursday after it?\n\nRohan" },
  { id: "e2", who: personNamed("Maria Philomina D’Souza Fernandes"), subject: "Re: Welcome to VIBHA", about: "Welcome to VIBHA", at: ago(6 * H), body: "Hello,\n\nMy name is long and the certificate preview cuts it. Please write it as Maria D’Souza Fernandes.\n\nThank you" },
  { id: "e3", who: null, from: "Harshida Bhatt", email: "harshida.bhatt@example.com", subject: "Dates of the next batch", about: null, at: ago(2 * H), body: "Namaste, my daughter finished her B.A. this year. When does the next batch start, and is it on weekends?" },
];

const reports = () => [{ id: "w1", doubtId: "do-9", source: "doubts", about: "content", kind: "reply", text: "If you had listened in class you would not ask such a stupid question.", author: "Farhan Ansari", authorId: personNamed("Farhan Ansari").id, reason: "Rude words", where: "How do I start a role play?", at: ago(8 * H) }];

const call = (name: string, startsAt: string, topic: AdminCall["topic"], reason: string, o: Partial<AdminCall> = {}): AdminCall => {
  const p = personNamed(name);
  return { id: `c${++seq}`, startsAt, minutes: 15, topic, reason, phone: `+91 ${p.mobile ?? "9000010000"}`, status: "booked", cancelledBy: null, cancelReason: null, userId: p.id, name: p.name, roll: p.roll, note: null, ...o } as AdminCall;
};
const soon = () => new Date(Math.ceil((Date.now() + 25 * MIN) / (15 * MIN)) * 15 * MIN).toISOString();
const calls = () => ({
  upcoming: [call("Dev Patel", soon(), "attendance", "I missed two discussions because of my job. I want to know if I can still get the certificate."), call("Ishaan Kulkarni", at(2, "16:15"), "opd", "I would like to change from the morning to the evening.")],
  toMark: [call("Aditi Rao", ago(1 * D + 2 * H), "personal", "I want to talk about a break for my exams.")],
  past: [call("Farhan Ansari", at(-5, "15:30"), "study", "How do I plan the reading beside my work?", { status: "done", note: "Works until 5. Give him evening days only." })],
});

const team = (letter: string) => `t-evening-${letter}`;
const updates = (): ClinicTeamUpdate[] => [
  { id: "u1", teamId: team("A"), teamName: "Team A", authorName: "Riya Shah", text: "Tomorrow we meet at the gate at 10:45. Bring the two sheets.", at: ago(1 * D + 1 * H), edited: false, canEdit: true, canDelete: true, removed: false, replies: [{ id: "tr1", authorName: "Kabir Mehta", from: "member", memberId: personNamed("Kabir Mehta").id, memberName: "Kabir Mehta", mine: false, text: "Do we also bring the old papers of the patient from last week?", at: ago(4 * H), removed: false }] },
  { id: "u2", teamId: team("B"), teamName: "Team B", authorName: "Aditi Rao", text: "Room 4 is closed on Friday, we sit in Room 2.", at: ago(2 * D), edited: false, canEdit: true, canDelete: true, removed: false, replies: [{ id: "tr2", authorName: TEAM, from: "admin", memberId: null, memberName: null, mine: true, text: "Thank you Aditi. Please tell the desk too.", at: ago(1 * D + 20 * H), removed: false }] },
];

type SentRow = { batchId: string; title: string; body: string; to: string; sentAt: string; byEmail: boolean; askRead: boolean; design: Design | null; people: SentPerson[] };
const sentTo = (who: MockPerson[], min: number, o: { not: number; read?: boolean; mail?: boolean; back?: string[] }): SentPerson[] =>
  who.map((p, i) => {
    const opened = i >= o.not;
    const back = o.back?.includes(p.id);
    return { id: p.id, name: p.name, state: !opened ? "not" : o.read && i % 5 !== 0 ? "read" : "opened", at: opened ? ago(Math.max(3, min - 6 - ((i * 37) % Math.max(8, min * 0.7)))) : null, mail: !o.mail ? null : back ? "back" : !opened ? "arrived" : i % 3 === 0 ? "opened" : "opened" };
  });
const DESIGN: Design = {
  subject: "The new batch starts in January",
  parts: [
    { id: "p1", kind: "heading", text: "A new batch starts, {first_name}" },
    { id: "p2", kind: "text", text: "Twelve weeks of lectures, discussions and OPD with real patients, together with a small team." },
    { id: "p3", kind: "facts", rows: [{ name: "First day", value: "Monday 5 January" }, { name: "Where", value: "Ahmedabad, and online" }] },
    { id: "p4", kind: "button", text: "Keep my place", link: "https://vibhapsychology.com/join" },
  ],
};
function sent(): SentRow[] {
  const eve = inBatch("b-evening");
  const teamA = eve.filter((p) => p.team === "Team A").slice(0, 6);
  const first = PEOPLE.filter((p) => p.batchId === "b-first");
  return [
    { batchId: "m1", title: "OPD tomorrow starts at 11:30", body: "Dear all,\n\nthe doctor comes a little later tomorrow. Please be at the gate at 11:15 and not at 10:45.\n\nBring your case sheets.", to: "OPD tomorrow", sentAt: ago(3 * H), byEmail: false, askRead: true, design: null, people: sentTo(teamA, 3 * H, { not: 1, read: true }) },
    { batchId: "m2", title: "The discussion moves to Room 2", body: "From this week the Thursday discussion is in Room 2, on the first floor. The time stays the same.", to: "Cohort 2, evening", sentAt: ago(2 * D + 4 * H), byEmail: true, askRead: false, design: null, people: sentTo(eve.slice(0, 42), 2 * D + 4 * H, { not: 11, mail: true, back: [eve[3]!.id] }) },
    { batchId: "m3", title: "The new batch starts in January", body: "", to: "Cohort 1", sentAt: ago(4 * D), byEmail: true, askRead: false, design: DESIGN, people: sentTo(first, 4 * D, { not: 3, mail: true }) },
    { batchId: "m4", title: "Your papers for Case 3", body: "Dear Dev, the third page is blurry. Please send the whole PDF again today.", to: "Dev Patel", sentAt: ago(5 * D), byEmail: false, askRead: false, design: null, people: sentTo([personNamed("Dev Patel")], 5 * D, { not: 0 }) },
    { batchId: "m5", title: "Happy Diwali from all of us", body: "No lectures and no OPD until Monday. Rest well.", to: "Everyone", sentAt: ago(40 * D), byEmail: true, askRead: false, design: null, people: sentTo(PEOPLE.filter((p) => p.state !== "ended"), 40 * D, { not: 0, mail: true }) },
  ];
}

const failed = () => {
  const row = (n: number, name: string, subject: string, kind: string, why: string, min: number, o: { address?: string; retryNow?: boolean } = {}) => {
    const p = personNamed(name);
    return { id: `f${n}`, to: o.address ?? p.email, name: p.name, studentId: p.id, subject, kind, why, retryNow: o.retryNow !== false, canResend: true, tries: 1 + (n % 2), at: ago(min) };
  };
  return [row(1, "Isha Verma", "Your new OPD day", "OPD", "The inbox is full.", 5 * H), row(2, "Farhan Ansari", "Your certificate is ready", "Certificate", "The other side did not answer.", 26 * H)];
};
const bounced = () => [{ userId: personNamed("Rohan Das").id, name: "Rohan Das", email: "rohan.das@gmial.com", why: "bounced" as const, at: ago(7 * H) }];

const Q = (key: string, type: string, label: string, required = false, more: Partial<AdminFormField> = {}): AdminFormField => ({ key, type, label, required, ...more });
const WHO: AdminFormField[] = [Q("full_name", "text", "Full name", true), Q("email_address", "email", "Email", true), Q("mobile_number", "phone", "Phone")];
type Answer = { id: string; at: string; name: string; email: string; phone: string; studentId: string | null; answers: { key: string; label: string; text: string }[]; emailed: boolean };
type Form = { id: string; draft: AdminFormDraft; answers: Answer[]; fresh: number };
function forms(): Form[] {
  const why = ["I want to learn how to talk to a patient who does not want to talk.", "My college does not teach interviews.", "I work in a school and see many children with worries.", "A friend was in your last workshop and told me about it.", "I am not sure yet if clinical work is for me. I want to try."];
  const fields: AdminFormField[] = [...WHO, Q("day", "single_choice", "Which day suits you?", true, { options: ["Saturday", "Sunday", "Both"] }), Q("why", "long_text", "Why do you want to come?", true), Q("been", "yes_no", "Were you at a workshop before?"), Q("which", "text", "Which one?", false, { showIf: { key: "been", is: ["Yes"] } })];
  const people = PEOPLE.filter((p) => p.batchId === "b-next").slice(0, 28);
  const answers = people.map((p, i): Answer => ({ id: `a${i + 1}`, at: ago(35 + i * 190), name: p.name, email: p.email, phone: p.mobile ?? "", studentId: i % 4 === 0 ? p.id : null, emailed: i > 20, answers: [{ key: "day", label: "Which day suits you?", text: ["Saturday", "Sunday", "Both"][i % 3]! }, { key: "why", label: "Why do you want to come?", text: why[i % why.length]! }, { key: "been", label: "Were you at a workshop before?", text: i % 5 ? "No" : "Yes" }, ...(i % 5 ? [] : [{ key: "which", label: "Which one?", text: "The one on sleep in August" }])] }));
  const simple = (id: string, title: string, n: number, open: boolean, min: number, fresh: number): Form => ({
    id,
    fresh,
    draft: { title, description: "", isActive: open, fields: [...WHO, Q("good", "long_text", "What was good?"), Q("better", "long_text", "What should be better?")] },
    answers: inBatch("b-evening").slice(0, n).map((p, i) => ({ id: `${id}-${i}`, at: ago(min + i * 300), name: p.name, email: p.email, phone: p.mobile ?? "", studentId: p.id, emailed: false, answers: [{ key: "good", label: "What was good?", text: ["The role plays.", "That we could ask everything.", "The small groups."][i % 3]! }, { key: "better", label: "What should be better?", text: ["More time for questions.", "Please start on time.", "Nothing."][i % 3]! }] })),
  });
  return [
    { id: "fm1", fresh: 4, draft: { title: "Workshop sign up", description: "Two days on the first interview. Free for students.", isActive: true, fields }, answers },
    simple("fm2", "How was the first month?", 19, true, 2 * D, 0),
    simple("fm3", "Lunch on the OPD day", 0, true, 0, 0),
    simple("fm4", "Pictures for the website, may we use yours?", 41, false, 30 * D, 0),
  ];
}

const fresh = () => ({ doubts: doubts(), emails: emails(), reports: reports(), calls: calls(), updates: updates(), sent: sent(), later: [{ id: "l1", title: "Bring your reflections", to: "Team B", at: "", total: 5 }] as { id: string; title: string; to: string; at: string; total: number }[], failed: failed(), bounced: bounced(), waiting: 4, left: 38, forms: forms() });
let s = fresh();
export const messagesMock = { reset: () => void (s = fresh()), state: () => s };

const isOut = (p: MockPerson) => p.state !== "ended";
const owes = (p: MockPerson, i: number) => [
  ...(p.opd && i % 13 === 1 ? [{ key: "pdf", label: `Papers of ${new Date(`${day(-4)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" })}, last date today` }] : []),
  ...(p.opd && i % 17 === 3 ? [{ key: "assignments", label: "1 task of the lecture on sleep" }] : []),
  ...(p.canMiss === 0 && p.sessionsHeld > 0 && isOut(p) ? [{ key: "attendance", label: "Can not miss one more session" }] : []),
  ...((p.quietDays ?? 0) >= 7 && isOut(p) ? [{ key: "quiet", label: `Not opened for ${p.quietDays} days` }] : []),
];
const TEXTS = {
  pdf: { title: "Your case papers are missing", text: "Please send the PDF of your OPD day. Without it the day does not count." },
  assignments: { title: "A task is still open", text: "Please send your task. It takes about 15 minutes." },
  attendance: { title: "Your attendance is low", text: "You can not miss one more session. If something is wrong, write to me and we find a way." },
  quiet: { title: "Is everything all right?", text: "You have not opened VIBHA for some days. If something is difficult, tell me. We find a way." },
  any: { title: "", text: "" },
};

const batchName = (id: string) => BATCHES.find((b) => b.id === id)?.name ?? "";
const idsOf = (b: Record<string, unknown>): MockPerson[] => {
  const to = String(b.to ?? "students");
  if (to === "everyone") return PEOPLE.filter(isOut);
  if (to === "course") return PEOPLE.filter((p) => p.batchId === "b-evening" || p.batchId === "b-morning");
  if (to === "cohort") return inBatch(String(b.toId));
  return (Array.isArray(b.userIds) ? (b.userIds as string[]) : []).map(personById).filter((p): p is MockPerson => !!p);
};
function put(b: Record<string, unknown>, title: string, body: string, design: Design | null) {
  const who = idsOf(b);
  if (!who.length) return mockFail(400, "bad_request", "Pick who gets it.");
  const to = String(b.toWords ?? (who.length === 1 ? who[0]!.name : `${who.length} students`));
  const id = `m${Date.now()}`;
  if (b.when === "tomorrow_9") {
    s.later.unshift({ id, title, to, at: at(1, "09:00"), total: who.length });
    return mockOk({ sent: 0, created: 0, emailed: 0, emailFailed: 0, emailQueued: 0, batchId: null, scheduled: { id, at: at(1, "09:00") } });
  }
  const byEmail = b.alsoEmail === true || !!design;
  const go = byEmail ? Math.min(who.length, s.left) : 0;
  s.left -= go;
  s.waiting += byEmail ? who.length - go : 0;
  s.sent.unshift({ batchId: id, title, body, to, sentAt: new Date().toISOString(), byEmail, askRead: b.askRead === true, design, people: who.map((p, i) => ({ id: p.id, name: p.name, state: "not", at: null, mail: byEmail ? (i < go ? "arrived" : "waits") : null })) });
  return mockOk({ sent: who.length, created: who.length, emailed: go, emailFailed: 0, emailQueued: byEmail ? who.length - go : 0, queued: byEmail ? who.length - go : 0, failed: 0, batchId: id });
}
const counts = (r: SentRow) => ({ batchId: r.batchId, title: r.title, to: r.to, sentAt: r.sentAt, total: r.people.length, opened: r.people.filter((p) => p.state !== "not").length, read: r.askRead ? r.people.filter((p) => p.state === "read").length : null, byEmail: r.byEmail, askRead: r.askRead, type: "announcement" });
const formUrl = (id: string) => `https://vibhapsychology.com/f/${id}`;

function answer(ask: MockAsk) {
  if (ask.side !== "admin" && ask.side !== "viewadmin") return null;
  const is = matcher(ask);
  const b = ask.body;
  const canWrite = ask.side === "admin";
  let m: string[] | null;
  if (!canWrite && ask.method !== "GET" && /^\/(admin\/(messages|doubts|inbox|emails|forms|calls|nudge|wall-reports)|clinic\/admin\/team-updates)/.test(ask.path)) return mockFail(403, "forbidden", "Only a Super Admin can send.");

  /* the inbox */
  if (is("GET", "/admin/doubts")) {
    const items = s.doubts.filter((d) => !ask.query.student || d.who.id === ask.query.student).filter((d) => !ask.query.kind || d.kind === ask.query.kind).map((d) => {
      const last = d.replies[d.replies.length - 1];
      return { id: d.id, title: d.title, topic: d.topic, kind: d.kind, status: d.status, cohortId: d.who.batchId, author: d.who.name, mine: false, replies: d.replies.length, lastReplyBy: last ? (last.author === TEAM ? "faculty" : "student") : null, lastReplyAt: last?.createdAt ?? null, createdAt: d.at, place: d.place };
    });
    return mockOk({ items, nextCursor: null, cohorts: BATCHES.slice(0, 2).map((x) => ({ id: x.id, name: x.name })), ready: true });
  }
  if ((m = is("GET", "/doubts/:id"))) {
    const d = s.doubts.find((x) => x.id === m![0]);
    return d ? mockOk({ id: d.id, title: d.title, topic: d.topic, kind: d.kind, status: d.status, cohortId: d.who.batchId, author: d.who.name, mine: false, createdAt: d.at, place: d.place, body: d.body, replies: d.replies }) : null;
  }
  if (is("GET", "/admin/inbox")) {
    const open = s.doubts.filter((d) => d.status === "open" && d.replies[d.replies.length - 1]?.author !== TEAM);
    return mockOk({
      v: 1,
      ready: true,
      canWrite,
      threads: open.map((d) => ({ id: d.id, title: d.title, body: d.replies.some((r) => r.author === TEAM) ? d.replies[d.replies.length - 1]!.body : d.body, kind: d.kind, cohortId: d.who.batchId, cohortName: batchName(d.who.batchId), authorId: d.who.id, author: d.who.name, authorEmail: d.who.email, createdAt: d.at, reason: d.kind === "complaint" ? "concern" : d.replies.some((r) => r.author === TEAM) ? "student-replied" : "unanswered" })),
      emails: s.emails.map((e) => ({ id: e.id, fromEmail: e.who?.email ?? e.email, fromName: e.who?.name ?? e.from, subject: e.subject, about: e.about, body: e.body, receivedAt: e.at, studentId: e.who?.id ?? null })),
    });
  }
  if ((m = is("POST", "/admin/doubts/:id/reply"))) {
    const d = s.doubts.find((x) => x.id === m![0]);
    if (!d) return null;
    d.replies.push({ ...reply(TEAM, String(b.text ?? "").trim(), 0), votes: 0 });
    return mockOk({ sent: true });
  }
  if ((m = is("POST", "/admin/doubts/:id/draft"))) {
    const d = s.doubts.find((x) => x.id === m![0]);
    if (!d) return null;
    const text = /affect/i.test(d.title) ? "They are two points on one scale. Blunted: the feelings show, but much less than you expect. Flat: almost nothing shows, the face and the voice stay the same whatever you talk about. Write what you saw, for example: she spoke about her father’s death in the same voice as about lunch." : d.kind === "complaint" ? `Dear ${d.who.first}, thank you for telling me. It stays between us. I will move you to another day and I will speak with him without your name.` : /lithium/i.test(d.title) ? "The senior was right. Painkillers like ibuprofen can make lithium build up in the body. She should ask the doctor before she takes any painkiller. Our part is to pass the question on, never to name a medicine ourselves." : `Good question, ${d.who.first}. Start from what you saw, then ask how long it lasts and what it stops the person from doing. Bring it to the next discussion too.`;
    return mockOk({ text });
  }
  if ((m = is("GET", "/admin/doubts/:id/notes")) || (m = is("POST", "/admin/doubts/:id/notes"))) {
    const list = (NOTES[m[0]!] ??= []);
    if (b.text) list.push({ id: `note-${list.length + 1}`, body: String(b.text), author: TEAM, createdAt: new Date().toISOString() });
    return mockOk({ v: 1, ready: true, canWrite: true, notes: [...list] });
  }
  if ((m = is("POST", "/admin/doubts/:id/close"))) {
    const d = s.doubts.find((x) => x.id === m![0]);
    if (d) d.status = "solved";
    return mockOk({ closed: true });
  }
  if ((m = is("POST", "/admin/doubts/:id/hide"))) {
    const d = s.doubts.find((x) => x.id === m![0]);
    if (d) d.status = b.hidden ? "hidden" : "open";
    s.reports = s.reports.filter((r) => r.doubtId !== m![0]);
    return mockOk({ hidden: b.hidden === true });
  }
  if (is("GET", "/admin/wall-reports")) return mockOk({ v: 1, items: s.reports });
  if ((m = is("POST", "/admin/wall-reports/:id/close"))) {
    s.reports = s.reports.filter((r) => r.id !== m![0]);
    return mockOk({ closed: true });
  }
  if ((m = is("POST", "/admin/inbox/emails/:id/reply")) || (m = is("POST", "/admin/inbox/emails/:id/read"))) {
    s.emails = s.emails.filter((e) => e.id !== m![0]);
    return mockOk({ sent: true });
  }
  if (is("GET", "/admin/calls")) return mockOk({ v: 1, ready: true, canWrite, today: TODAY, setup: { minutes: 15, noticeHours: 3, daysAhead: 14, paused: false, hours: [{ weekday: 1, start: "15:00", end: "17:00" }, { weekday: 4, start: "15:00", end: "17:00" }], daysOff: [] }, ...s.calls });
  if (is("POST", "/admin/calls/decide")) {
    const c = [...s.calls.upcoming, ...s.calls.toMark, ...s.calls.past].find((x) => x.id === b.id);
    if (!c) return mockFail(404, "not_found", "This call is not there any more.");
    if (b.action === "note") c.note = String(b.text ?? "") || null;
    else {
      s.calls.upcoming = s.calls.upcoming.filter((x) => x !== c);
      s.calls.toMark = s.calls.toMark.filter((x) => x !== c);
      s.calls.past = s.calls.past.filter((x) => x !== c);
      if (b.action === "undo") {
        c.status = "over";
        s.calls.toMark.push(c);
      } else {
        c.status = b.action === "done" ? "done" : b.action === "missed" ? "missed" : "cancelled";
        if (b.action === "cancel") Object.assign(c, { cancelledBy: "admin", cancelReason: String(b.text ?? "") });
        s.calls.past.unshift(c);
      }
    }
    return mockOk({ message: "Saved." });
  }
  if (is("GET", "/clinic/admin/team-updates")) return mockOk({ v: 1, ready: true, teams: "ABCDEFG".split("").map((l) => ({ id: team(l), name: `Team ${l}`, cohortName: batchName("b-evening") })), updates: s.updates });
  if ((m = is("POST", "/clinic/admin/team-updates/:id/replies"))) {
    const u = s.updates.find((x) => x.id === m![0]);
    const to = typeof b.memberId === "string" ? personById(b.memberId) : undefined;
    u?.replies.push({ id: `tr${++seq}`, authorName: TEAM, from: "admin", memberId: to?.id ?? null, memberName: to?.name ?? null, mine: true, text: String(b.text ?? ""), at: new Date().toISOString(), removed: false });
    return mockOk({ ok: true });
  }
  if ((m = is("DELETE", "/clinic/admin/team-updates/:id"))) {
    s.updates = s.updates.filter((u) => u.id !== m![0]);
    return mockOk({ ok: true });
  }

  /* sending */
  if (is("GET", "/admin/messages"))
    return mockOk({ v: 1, ready: true, batches: s.sent.map(counts), items: [], cohorts: BATCHES.map((x) => ({ id: x.id, name: x.name, status: x.state === "soon" ? "upcoming" : x.state === "running" ? "active" : "ended", members: inBatch(x.id).length })), courses: [{ id: "k1", title: "Clinical Psychology Foundations", members: 152 }], students: PEOPLE.filter(isOut).length });
  if (is("POST", "/admin/messages")) return put(b, String(b.title ?? ""), String(b.body ?? ""), null);
  if (is("GET", "/admin/messages/scheduled")) return mockOk({ v: 1, ready: true, items: s.later.map((l) => ({ id: l.id, title: l.title, text: "", to: l.to, at: l.at || at(1, "09:00"), alsoEmail: false, askRead: false, error: null })) });
  if ((m = is("DELETE", "/admin/messages/scheduled/:id"))) {
    s.later = s.later.filter((l) => l.id !== m![0]);
    return mockOk({ ok: true });
  }
  if ((m = is("GET", "/admin/messages/:id"))) {
    const r = s.sent.find((x) => x.batchId === m![0]);
    return r ? mockOk({ v: 1, ...counts(r), text: r.body, people: r.people.map((p) => ({ userId: p.id, name: p.name, openedAt: p.state === "not" ? null : (p.at ?? r.sentAt), readAt: p.state === "read" ? (p.at ?? r.sentAt) : null, email: p.mail === "back" ? "came_back" : p.mail === "waits" ? "waiting" : p.mail })) }) : mockFail(404, "not_found", "This message is not there any more.");
  }
  if (is("GET", "/admin/emails/design")) return mockOk({ v: 1, items: s.sent.filter((r) => r.design).map((r) => ({ id: r.batchId, at: r.sentAt, to: r.to, design: r.design })) });
  if (is("POST", "/admin/emails/designed")) {
    if (b.action !== "send") return mockOk({ sent: true, message: "Test sent to your own email." });
    const parts = (Array.isArray(b.parts) ? (b.parts as EmailPart[]) : []).map((p, i): Design["parts"][number] => (p.kind === "button" ? { id: `x${i}`, kind: "button", text: p.label, link: p.url } : p.kind === "picture" ? { id: `x${i}`, kind: "picture", uri: p.url, words: p.alt ?? "" } : { id: `x${i}`, ...p }));
    put(b, String(b.subject ?? ""), "", { subject: String(b.subject ?? ""), parts });
    return mockOk({ sent: idsOf(b).length, waiting: 0, failed: 0, alreadySent: 0 });
  }
  if (is("GET", "/admin/students") && !ask.query.flag) {
    const q = (ask.query.search ?? "").toLowerCase();
    const rows = PEOPLE.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!ask.query.cohort || p.batchId === ask.query.cohort));
    return mockOk({ v: 1, total: rows.length, nextCursor: null, cohorts: BATCHES.map((x) => ({ id: x.id, name: x.name })), items: rows.map((p) => ({ id: p.id, name: p.name, email: p.email, rollNumber: p.roll, mobileNumber: p.mobile, scope: p.lecturesOnly ? "lectures_only" : "full", blocked: p.state === "paused", expiresAt: null, account: p.state === "paused" ? "locked" : p.login === "invited" ? "set-up" : p.login === "expired" ? "link-expired" : "active", presence: p.login !== "in" ? "never" : (p.quietDays ?? 0) >= 7 ? "quiet" : p.quietDays === 0 ? "today" : "week", lastSeen: p.quietDays === null ? null : ago(p.quietDays * D + 90), cohorts: [{ id: p.batchId, name: batchName(p.batchId) }], minutes7: 40, activeDays30: 12, lecturesDone: p.lecturesDone, lecturesAvailable: p.lecturesOpen, xp: 0, flags: (p.quietDays ?? 0) >= 7 ? ["quiet"] : [], status: p.state, progressPct: 40, lecturesOnly: p.lecturesOnly, cohort: batchName(p.batchId) })) });
  }
  if ((m = is("GET", "/admin/students/:id/messages"))) {
    const id = m[0]!;
    const items = s.sent.flatMap((r) => r.people.filter((p) => p.id === id).map((p) => ({ id: r.batchId, title: r.title, at: r.sentAt, opened: p.state !== "not", from: r.byEmail ? "email" : "bell", state: p.state === "not" ? "Not opened" : "Opened", failed: p.mail === "back" })));
    return mockOk({ v: 1, items });
  }
  if (is("GET", "/clinic/admin/opd/teams") && /^b-(evening|morning)$/.test(ask.query.cohort ?? "")) {
    const cohort = ask.query.cohort!;
    const half = cohort === "b-evening" ? "evening" : "morning";
    const people = inBatch(cohort).filter((p) => p.team);
    const letters = [...new Set(people.map((p) => p.team!))];
    return mockOk({ v: 1, ready: true, cohortId: cohort, teams: letters.map((name, i) => ({ id: `t-${half}-${name.slice(-1)}`, name, batch: half, position: i, leadId: people.find((p) => p.team === name)!.id, members: people.filter((p) => p.team === name).slice(0, 6).map((p, k) => ({ userId: p.id, name: p.name, roll: p.roll, lead: k === 0 })), days: 2 })), students: [], waiting: [] });
  }
  if (is("GET", "/clinic/admin/opd/board") && /^b-(evening|morning)$/.test(ask.query.cohort ?? "")) return mockOk({ v: 1, cohortId: ask.query.cohort, rows: inBatch(ask.query.cohort!).filter((p) => p.nextOpd).map((p) => ({ userId: p.id, name: p.name, roll: p.roll, next: { date: p.nextOpd!.date, batch: p.nextOpd!.half } })) });
  if (is("GET", "/admin/nudge")) return mockOk({ v: 1, canSend: canWrite, students: PEOPLE.map((p, i) => ({ id: p.id, name: p.name, roll: p.roll, owes: owes(p, i) })).filter((p) => p.owes.length), texts: TEXTS });
  if (is("POST", "/admin/nudge")) return put({ ...b, to: "students" }, String(b.title ?? ""), String(b.text ?? ""), null);

  /* emails that did not go */
  if (is("GET", "/admin/emails/waiting")) return mockOk({ configured: true, limit: 100, left: s.left, waiting: s.waiting, kinds: s.waiting ? [{ label: "Certificates", count: Math.min(4, s.waiting) }, ...(s.waiting > 4 ? [{ label: "Messages", count: s.waiting - 4 }] : [])] : [], bounced: s.bounced, canWrite });
  if (is("POST", "/admin/emails/waiting")) {
    const n = Math.min(s.left, s.waiting);
    s.left -= n;
    s.waiting -= n;
    return mockOk({ error: null, sent: n, failed: 0, left: s.waiting });
  }
  if (is("GET", "/admin/emails/failed")) return mockOk({ v: 1, items: s.failed, canWrite });
  if (is("POST", "/admin/emails/failed/retry") || is("POST", "/admin/emails/failed/clear")) {
    const ids = Array.isArray(b.ids) ? (b.ids as string[]) : null;
    const hit = s.failed.filter((f) => !ids || ids.includes(f.id));
    s.failed = s.failed.filter((f) => !hit.includes(f));
    return mockOk({ error: null, sent: hit.length, cleared: hit.length, failed: 0, alreadyDelivered: 0 });
  }
  if (is("POST", "/admin/emails/address")) {
    if (!/^\S+@\S+\.\S+$/.test(String(b.email))) return mockFail(400, "bad_request", "That is not an email address.");
    s.bounced = s.bounced.filter((x) => x.userId !== b.userId);
    return mockOk({ saved: true });
  }

  /* forms */
  if (is("GET", "/admin/forms")) return mockOk({ v: 1, canWrite, total: s.forms.length, open: s.forms.filter((f) => f.draft.isActive).length, forms: s.forms.map((f) => ({ id: f.id, title: f.draft.title, open: f.draft.isActive, answers: f.answers.length, fresh: f.fresh, lastAnswerAt: f.answers[0]?.at ?? null, url: formUrl(f.id) })) });
  if (is("POST", "/admin/forms")) {
    const id = `fm${s.forms.length + 1}`;
    s.forms.unshift({ id, fresh: 0, draft: b as unknown as AdminFormDraft, answers: [] });
    return mockOk({ id });
  }
  if ((m = is("GET", "/admin/forms/:id/edit"))) {
    const f = s.forms.find((x) => x.id === m![0]);
    return f ? mockOk({ v: 1, id: f.id, ...f.draft, usedKeys: f.draft.fields.map((x) => x.key), answers: f.answers.length, url: formUrl(f.id) }) : null;
  }
  if ((m = is("PUT", "/admin/forms/:id/edit"))) {
    const f = s.forms.find((x) => x.id === m![0]);
    if (f) f.draft = b as unknown as AdminFormDraft;
    return f ? mockOk({ id: f.id }) : null;
  }
  if ((m = is("POST", "/admin/forms/:id/change"))) {
    const f = s.forms.find((x) => x.id === m![0]);
    if (!f) return null;
    if (b.action === "copy") {
      const id = `fm${s.forms.length + 1}`;
      s.forms.unshift({ id, fresh: 0, answers: [], draft: { ...f.draft, title: `Copy of ${f.draft.title}`, isActive: false } });
      return mockOk({ id, outcome: "copied" });
    }
    if (b.action === "remove" && !f.answers.length) {
      s.forms = s.forms.filter((x) => x !== f);
      return mockOk({ id: f.id, outcome: "deleted" });
    }
    f.draft = { ...f.draft, isActive: b.action === "open" };
    return mockOk({ id: f.id, outcome: f.draft.isActive ? "opened" : "closed" });
  }
  if ((m = is("GET", "/admin/forms/:id"))) {
    const f = s.forms.find((x) => x.id === m![0]);
    if (!f) return null;
    f.fresh = 0;
    return mockOk({ v: 1, form: { id: f.id, title: f.draft.title, open: f.draft.isActive, url: formUrl(f.id) }, total: f.answers.length, nextCursor: null, waiting: 0, allowance: { configured: true, limit: 100, left: s.left }, mergeFields: [{ key: "first_name", label: "First name" }, { key: "name", label: "Full name" }], limits: { subject: 200, body: 10_000, recipients: 500 }, canWrite, items: f.answers.map((a) => ({ ...a, when: null, emailed: a.emailed ? { lastSentAt: ago(D), sent: 1, waiting: 0, failed: 0 } : null })) });
  }
  if ((m = is("POST", "/admin/forms/:id/email"))) {
    const f = s.forms.find((x) => x.id === m![0]);
    const to = f?.answers.filter((a) => b.submissionIds === "all" || (b.submissionIds as string[]).includes(a.id)) ?? [];
    const go = to.slice(0, s.left);
    s.left -= go.length;
    s.waiting += to.length - go.length;
    go.forEach((a) => (a.emailed = true));
    return mockOk({ sent: go.map((a) => a.name), queued: to.slice(go.length).map((a) => a.name), failed: [], noEmail: [], duplicates: 0, remainingToday: s.left, queueFailed: false });
  }
  return null;
}
addMock("messages", answer);
