/** The server of the Students screens for the preview: invented people, and what you change stays until you close it. */
import { CAME_FROM, crmWord } from "@/api/contract-crm";
import { ApiFailure } from "@/api/errors";
import type * as S from "../api/students-types";
import { at, BATCHES, day, PEOPLE, personNamed, TODAY, workday, type MockPerson } from "./people";

const wait = <T>(v: T, ms = 260): Promise<T> => new Promise((r) => setTimeout(() => r(JSON.parse(JSON.stringify(v ?? null)) as T), ms));
const lost = (what: string) => new ApiFailure("not_found", what, 404);
const WD = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MO = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const wd = (d: string) => WD[new Date(`${d}T00:00:00Z`).getUTCDay()]!;
const dm = (d: string) => `${Number(d.slice(8))} ${MO[Number(d.slice(5, 7)) - 1]}`;
const clock = (t: string) => `${Number(t.slice(0, 2)) % 12 || 12}:${t.slice(3)}`;
const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

type Extra = {
  photo: string | null;
  endedOn: string | null;
  pausedOn: string | null;
  scope: "full" | "lectures";
  closed: Set<string>;
  opdOn: boolean;
  extra: number;
  note: string;
  phoneUsed: number;
  phoneMore: number;
  firstDay: string;
  batches: string[];
  linkDay: string | null;
  wrote: boolean;
  removed: Record<string, S.DayRow>;
  moved: Record<string, string>;
  fixed: Set<string>;
  away: S.Away[];
  caseEdits: Record<string, { date?: string; name?: string; off?: string | null }>;
  offline: { date: string; remark: string }[];
  given: Set<string>;
  accepted: number;
};
type P = MockPerson & { x: Extra };

const SECTIONS: { key: string; name: string; group: string }[] = [
  { key: "study", name: "Subjects and modules", group: "Learning" },
  { key: "medicines", name: "Medicines", group: "Learning" },
  { key: "casebook", name: "Casebook", group: "Learning" },
  { key: "lab", name: "Psychology Lab", group: "Learning" },
  { key: "games", name: "Games and the board", group: "Practise" },
  { key: "tests", name: "Tests and exam practice", group: "Practise" },
  { key: "doubts", name: "Doubts", group: "Together" },
  { key: "team", name: "Team and partner", group: "Together" },
  { key: "care", name: "Care: calm tools and self checks", group: "Together" },
];
const LECTURES = ["What clinical psychology is", "The first interview", "Mental state examination, part one", "Mental state examination, part two", "History taking with a family", "Mood disorders", "Anxiety and panic", "Obsessions and compulsions", "Psychosis, first signs", "Risk and safety planning", "Personality and its difficulties", "Substance use", "Children and adolescents", "Sleep", "Trauma and stress", "Memory and the older adult", "Psychological testing, an overview", "Projective tests", "Intelligence tests", "Writing a report", "Cognitive therapy, first steps", "Behavioural activation", "Exposure", "Working with a psychiatrist", "Medicines a psychologist should know", "Ethics and secrecy", "Culture and language in the clinic", "Supervision", "Case formulation", "Ending a therapy"].map((title, i) => ({ id: `tl-${i + 1}`, title, course: i < 20 ? "Clinical Psychology Foundations" : "Working in the clinic" }));
const QUESTIONS = ["What did you notice first, and what did it make you think?", "Which question opened the conversation?", "What would you ask next time?", "What was hard to hear, and why?"];
const ANSWERS = [
  "She answered every question with one word until I asked about her garden. Then she looked up. I learned that a plain question about daily life can open more than a question about feelings.",
  "He kept looking at the door. I thought he was bored, but he was afraid that someone from his office would see him. Next time I will say at the start who can come in.",
  "The mother spoke for her son the whole time. I should have asked for five minutes alone with him earlier. When he spoke, his story was quite different.",
  "I wanted to give advice too fast. My partner waited, and the silence brought the real reason. I will count to ten before I speak.",
];

let people: P[] = [];
let batches: S.BatchInfo[] = [];
let deleted = new Set<string>();
const numberHidden: Record<string, boolean> = {};
let asked: (S.Asked & { purpose: string; to: string; needed: string | null; about: string })[] = [];
let given: S.Given[] = [];
let kinds: S.Kind[] = [];
let signs: S.Signatory[] = [];
let letters: Record<string, S.Letter> = {};
let enquiries: S.EnquiryPage[] = [];
let deletionAsk: { id: string; studentId: string; reason: string; day: string } | null = null;

function fresh(p: MockPerson, i: number): P {
  return {
    ...p,
    x: {
      photo: null,
      endedOn: p.state === "ended" ? day(-14) : null,
      pausedOn: p.state === "paused" ? day(-23) : null,
      scope: p.lecturesOnly ? "lectures" : "full",
      closed: new Set(i % 37 === 4 ? ["lab"] : []),
      opdOn: p.opd,
      extra: p.name === "Kabir Mehta" ? 2 : 0,
      note: p.name === "Meera Joshi" ? "Travels from Anand, evening is better." : "",
      phoneUsed: i % 4 === 3 ? 1 : i % 41 === 5 ? 2 : 0,
      phoneMore: 0,
      firstDay: p.firstDay,
      batches: p.name === "Tara Bose" ? [p.batchId, "b-next"] : [p.batchId],
      linkDay: p.login === "in" ? null : day(p.login === "expired" ? -5 : -2),
      wrote: false,
      removed: {},
      moved: {},
      fixed: new Set(),
      away: p.name === "Kabir Mehta" ? [{ id: "a-1", from: day(12), to: day(16), reason: "My sister’s wedding in Rajkot" }] : [],
      caseEdits: {},
      offline: [],
      given: new Set(p.name === "Riya Shah" ? ["tl-24"] : []),
      accepted: 0,
    },
  };
}
const KINDS: S.Kind[] = [
  { id: "k-1", type: "certificate", name: "Course completion", about: "For finishing the whole course.", rule: "8 cases accepted, reflections written, 3 sessions missed at most", given: 15, on: true, earned: 2 },
  { id: "k-2", type: "certificate", name: "For now", about: "Until the final one is ready. It runs out on a day you pick.", rule: "You give it by hand", given: 3, on: true, earned: null },
  { id: "k-3", type: "certificate", name: "Special recognition", about: "For something a student did well.", rule: "You give it by hand", given: 4, on: true, earned: null },
  { id: "k-4", type: "certificate", name: "Psychological testing", about: "For the testing module.", rule: "All tests of the module passed", given: 9, on: false, earned: 6 },
  { id: "k-5", type: "badge", name: "First case", about: "The first case was accepted.", rule: "1 case accepted", given: 118, on: true, earned: 4 },
  { id: "k-6", type: "badge", name: "Good listener", about: "Four reflections in a row, in time.", rule: "4 reflections in time", given: 37, on: true, earned: 7 },
  { id: "k-7", type: "badge", name: "Helping hand", about: "Helped five people with a doubt.", rule: "You give it by hand", given: 12, on: true, earned: null },
  { id: "k-8", type: "badge", name: "Halfway there", about: "Four of eight cases.", rule: "4 cases accepted", given: 64, on: true, earned: 0 },
  { id: "k-9", type: "badge", name: "Early bird", about: "Ten mornings in time.", rule: "10 OPD days in time", given: 8, on: false, earned: 3 },
  { id: "k-10", type: "badge", name: "Team player", about: "Named by the team.", rule: "You give it by hand", given: 5, on: true, earned: null },
];
function certificatesOf(): S.Given[] {
  const out: S.Given[] = [];
  PEOPLE.filter((p) => p.state === "ended").forEach((p, i) =>
    out.push({ id: `VSP-C-${1042 + i}`, studentId: p.id, name: p.name, title: "Clinical Psychology Foundations", type: "certificate", kind: "Completion", day: day(-14), state: i === 4 ? "cancelled" : "valid", stateWords: i === 4 ? "Cancelled on " + dm(day(-9)) + ". The name was wrong." : "Valid", email: p.email, emailWords: i === 6 ? "Did not arrive" : i > 12 ? "Waits for tomorrow" : "Emailed", emailBad: i === 6, page: `https://vibhapsychology.com/verify/VSP-C-${1042 + i}`, canCorrect: i !== 4, hasPdf: true }),
  );
  const add = (name: string, title: string, type: S.Given["type"], kind: string, n: number, state: S.Given["state"] = "valid", words = "Valid") => {
    const p = personNamed(name);
    out.push({ id: `VSP-${type[0]!.toUpperCase()}-${1100 + out.length}`, studentId: p.id, name, title, type, kind, day: day(n), state, stateWords: words, email: p.email, emailWords: state === "draft" ? "Not given yet" : "Emailed", emailBad: false, page: type === "badge" ? null : `https://vibhapsychology.com/verify/x${out.length}`, canCorrect: type === "certificate", hasPdf: type !== "badge" });
  };
  add("Ananya Rao", "Outstanding case discussion", "certificate", "Special recognition", -3);
  add("Riya Shah", "Good listener", "badge", "Badge", -5);
  add("Dev Patel", "First case", "badge", "Badge", -8);
  add("Meera Iyer", "Clinical Psychology Foundations", "certificate", "For now", -11, "runs", `Runs out on ${dm(day(49))}`);
  add("Venkata Lakshmi Narasimhan Subramanian", "Halfway there", "badge", "Badge", -12);
  add("Isha Verma", "Clinical Psychology Foundations", "certificate", "Completion", -1, "draft", "Draft");
  out.push({ id: "VSP-C-1150", studentId: null, name: "Dr. Nalini Prabhakar", title: "For teaching our students", type: "certificate", kind: "Own words", day: day(-20), state: "valid", stateWords: "Valid", email: "nalini.p@example.com", emailWords: "Emailed", emailBad: false, page: "https://vibhapsychology.com/verify/VSP-C-1150", canCorrect: true, hasPdf: true });
  return out.sort((a, b) => b.day.localeCompare(a.day));
}
function enquiriesOf(): S.EnquiryPage[] {
  const NAMES = `Farah Sheikh|Nitin Rathod|Shalini Venkataraghavan Krishnamurthy|Joel Mathew|Prachi Dholakia|Imran Pathan|Sowmya Raghunath|Harshita Goel|Dhruv Barot|Lisa D’Cunha|Manav Khatri|Ruchi Pathak|Zainab Merchant|Yuvraj Rana|Garima Sethi|Hiral Panchal|Kunal Oza|Tanisha Roy|Amol Kadam|Bhoomi Vaghela|Chirag Limbachiya|Deepa Nair`.split("|");
  const ST: S.Stage[] = ["fee", "new", "new", "contacted", "called", "paid", "fee", "new", "noReply", "joined", "contacted", "no", "called", "new", "fee", "noReply", "joined", "contacted", "paid", "no", "called", "contacted"];
  const ASK = ["about fees", "when the next batch starts", "whether nurses can join", "for the timetable", "whether it can be done beside a job", "for a call"];
  return NAMES.map((name, i) => {
    const stage = ST[i]!;
    const days = i === 0 ? -6 : -1 - ((i * 3) % 24);
    const touch = stage === "new" ? null : day(Math.max(days + 1, -((i * 2) % 9) - 1));
    const student = stage === "joined" ? PEOPLE[80 + i]! : null;
    const ask = ASK[i % ASK.length]!;
    const history: S.EnquiryPage["history"] = [{ at: at(days, "18:20"), title: "Filled the form on the website", words: `Asked ${ask}` }];
    if (stage !== "new") history.unshift({ at: at(days + 1, "12:10"), title: "You wrote on WhatsApp", words: null });
    if (["called", "fee", "paid", "joined"].includes(stage)) history.unshift({ at: at(days + 1, "16:40"), title: "Call done", words: i === 0 ? "Works at a school until 4. Evening batch would suit her." : null });
    if (["fee", "paid", "joined"].includes(stage)) history.unshift({ at: at(Math.max(days + 2, -3), "11:05"), title: "Fee shared", words: null });
    if (["paid", "joined"].includes(stage)) history.unshift({ at: at(-2, "15:30"), title: "Paid ₹18,000", words: "By UPI" });
    return {
      key: `q-${i + 1}`,
      name,
      email: `${name.toLowerCase().replace(/[^a-z ]/g, "").replace(/ +/g, ".")}@example.com`,
      phone: i === 9 ? null : `90001${String(20000 + i * 53).slice(-5)}`,
      stage,
      asked: ask,
      message: i % 4 === 3 ? null : ["I finished my B.A. last year and I want to see real patients before I choose a master’s. How much are the fees and can I pay in two parts?", "When does the next batch start? I am free only in the evening.", "I am a nurse. Can I join without a psychology degree?"][i % 3]!,
      source: ["Website form", "Instagram", "A friend"][i % 3]!,
      how: (["form", "other", "website"] as const)[i % 3]!,
      day: day(days),
      lastTouch: touch,
      callBack: i === 0 || i === 10 ? TODAY : i === 4 ? day(-2) : i === 12 ? day(3) : null,
      paid: ["paid", "joined"].includes(stage) ? { amount: 18000, day: day(-2) } : null,
      invited: stage === "joined",
      studentId: student?.id ?? null,
      batch: student ? "Cohort 2, morning" : null,
      step: ({ new: "new", contacted: "talked", called: i === 4 ? "visit" : "talked", fee: "price", paid: "paid", joined: "paid", noReply: "lost", no: "lost" } as const)[stage],
      from: (["website", "instagram", "past_student", "college", "google_ads"] as const)[i % 5]!,
      lost: stage === "noReply" ? "no_answer" : stage === "no" ? "distance" : null,
      fresh: stage === "new",
      crmReady: true,
      answers: [
        { form: "Ask about the course", items: [["What do you do now?", ["School counsellor", "Student, final year", "Nurse"][i % 3]!], ["Which time suits you?", i % 2 ? "Morning" : "Evening"], ["How did you hear of us?", ["Instagram", "A friend", "Google"][i % 3]!]] },
        ...(i % 5 === 0 ? [{ form: "Open day, December", items: [["Will you come?", "Yes, with one friend"]] as [string, string][] }] : []),
      ],
      history,
    };
  });
}
function reset(): void {
  people = PEOPLE.map(fresh);
  deleted = new Set();
  kinds = KINDS.map((k) => ({ ...k }));
  signs = [{ name: "Kavya Bothra", role: "Chief Operating Officer, VIBHA School of Psychology", picture: null }, { name: "Dr. Raghav Menon", role: "Consultant psychiatrist", picture: null }];
  letters = {};
  given = certificatesOf();
  enquiries = enquiriesOf();
  batches = BATCHES.map((b) => ({ id: b.id, name: b.name, state: b.state, starts: b.starts, ends: b.ends, size: 0, hidden: false }));
  const ask = (id: string, name: string, kind: S.AskKind, title: string, words: string, stage: S.Asked["stage"], n: number, more: Partial<(typeof asked)[number]> = {}): (typeof asked)[number] => ({ id, kind, studentId: personNamed(name).id, name, title, words, stage, delivery: null, address: null, standing: null, day: day(n), purpose: "", to: "", needed: null, about: "", ...more });
  asked = [
    ask("co-2", "Kabir Shah", "letter", "Letter for a college", `Needed by ${dm(day(15))}`, "writing", -4, { purpose: "Admission to a master’s in clinical psychology", to: "The Admission Office, Christ University, Bengaluru", needed: day(15), about: "I would like it to say that I worked in the OPD and took part in the case discussions." }),
    ask("co-1", "Meera Joshi", "letter", "Letter for work", "No date given", "asked", -1, { purpose: "A job as a school counsellor", to: "The Principal, Udgam School, Ahmedabad", about: "Please write how many hours I did." }),
    ask("r-3", "Zoya Khan", "certificate", "Printed certificate, by post", `${personNamed("Zoya Khan").cases} of 8 cases so far`, "asked", -2, { delivery: "post", address: "B 402, Shanti Residency, near Law Garden, Ahmedabad 380006", standing: `${personNamed("Zoya Khan").cases} of 8 cases, sessions fine` }),
    ask("r-4", "Farhan Ansari", "data", "A copy of the data", "Everything VIBHA keeps", "asked", -1),
  ];
  deletionAsk = { id: "rm-1", studentId: personNamed("Tara Bose").id, reason: "I moved to Canada and will not finish the course.", day: day(-2) };
}
reset();

const alive = () => people.filter((p) => !deleted.has(p.id));
function get(id: string): P {
  const p = people.find((x) => x.id === id);
  if (!p || deleted.has(id)) throw lost("This account was deleted.");
  return p;
}
const batchOf = (id: string) => batches.find((b) => b.id === id);
const doing = (p: P) => p.x.opdOn && p.x.scope === "full";
const stateOf = (p: P): S.Student["state"] => (p.x.endedOn ? "ended" : p.x.pausedOn ? "paused" : "active");
/** The things only a few have, so that every sentence and every state can be seen once. */
const special = (p: P) => ({
  papers: p.name === "Isha Verma" ? 2 : p.name === "Ananya Rao" ? 1 : p.name.startsWith("Maria Philomina") ? 3 : 0,
  missing: p.name === "Meera Joshi" ? 2 : p.name === "Ishaan Kulkarni" ? 1 : 0,
  leave: p.name === "Kabir Mehta" ? "fever since last night" : p.name === "Meera Iyer" ? "a wedding in the family" : null,
  late: p.name === "Kabir Mehta" ? 20 : null,
  noMiss: p.canMiss === 0 && p.sessionsHeld > 0,
});

function nextOpd(p: P): S.Student["nextOpd"] {
  const row = dayRows(p).find((r) => r.kind === "opd" && r.ahead);
  const w = people.find((x) => x.id === p.partnerId && !deleted.has(x.id) && !x.x.endedOn);
  return row ? { date: row.date, time: row.time ?? "11:00", with: w ? { id: w.id, name: w.name } : null } : null;
}
function reasons(p: P): S.Reason[] {
  if (stateOf(p) !== "active" || p.login !== "in" || batchOf(p.x.batches[0] ?? "")?.state !== "running") return [];
  const s = special(p);
  const out: S.Reason[] = [];
  if ((p.quietDays ?? 0) >= 7) out.push({ key: "quiet", words: `Not opened for ${p.quietDays} days` });
  if (s.missing) out.push({ key: "cases", words: `Papers for ${many(s.missing, "case")} missing` });
  else if (doing(p) && p.cases + p.x.accepted <= 1) out.push({ key: "cases", words: `Only ${many(p.cases, "case")} so far` });
  if (s.noMiss) out.push({ key: "sessions", words: "Can miss 0 more sessions" });
  if (p.lecturesDone < 7 && p.lecturesOpen > 7) out.push({ key: "lectures", words: `Only ${p.lecturesDone} of ${p.lecturesOpen} lectures` });
  return out;
}
function fixes(p: P, i: number): S.Fix[] {
  if (stateOf(p) !== "active") return [];
  const out: S.Fix[] = [];
  if (p.login === "expired") out.push("login");
  if (i % 61 === 12) out.push("mail");
  if (!p.mobile) out.push("mobile");
  if (p.login === "in" && i % 24 === 21) out.push("details");
  if (doing(p) && p.login === "in" && !nextOpd(p) && batchOf(p.x.batches[0] ?? "")?.state === "running") out.push("opdDay");
  if (i % 47 === 9) out.push("caseCount");
  if (i % 53 === 8) out.push("leave");
  return out;
}
function view(p: P): S.Student {
  const i = Number(p.id.replace(/\D/g, "")) - 1;
  const r = reasons(p);
  const first = p.x.firstDay > TODAY ? p.x.firstDay : null;
  const started = !first;
  return {
    id: p.id,
    name: p.name,
    photo: p.x.photo,
    roll: p.roll,
    email: p.email,
    mobile: p.mobile,
    batches: p.x.batches.map((b) => ({ id: b, name: batchOf(b)?.name ?? "Batch" })),
    state: stateOf(p),
    since: p.x.endedOn ?? p.x.pausedOn,
    login: p.login,
    loginDay: p.x.linkDay,
    lecturesOnly: p.x.scope === "lectures",
    opd: doing(p),
    startsOn: first,
    cases: doing(p) || p.x.endedOn ? { done: p.cases + p.x.accepted + p.x.offline.length, asked: 8 + p.x.extra, extra: p.x.extra } : null,
    nextOpd: doing(p) ? nextOpd(p) : null,
    sessions: p.sessionsHeld && started ? { came: p.sessionsCame, held: p.sessionsHeld, canMiss: p.canMiss } : null,
    lectures: { done: p.lecturesDone, open: p.lecturesOpen },
    lastSeen: p.quietDays === null ? null : p.quietDays === 0 ? at(0, "09:10") : at(-p.quietDays, "20:15"),
    now: p.quietDays === 0 && i % 5 === 0 && !p.x.endedOn && !p.x.pausedOn,
    reasons: r,
    fixes: fixes(p, i),
    numberUnseen: p.login === "in" && !!p.mobile && i % 19 === 4,
    already: r.some((x) => x.key === "quiet") ? (p.x.wrote ? "You wrote today" : `Email sent ${wd(day(-2))}`) : p.x.wrote ? "You wrote today" : null,
    wrote: p.x.wrote,
    oftenLate: p.name === "Kabir Mehta" || i % 34 === 12,
  };
}
function info(b: S.BatchInfo): S.BatchInfo {
  return { ...b, size: alive().filter((p) => p.x.batches.includes(b.id) && (b.state === "ended" || !p.x.endedOn)).length };
}

const SESSIONS = ["Case discussion: a panic attack", "Class: the mental state examination", "Role play: the first five minutes", "Case discussion: low mood after a birth", "Class: risk and safety", "Case discussion: a boy who does not speak", "Role play: asking about suicide", "Class: medicines, the basics", "Case discussion: two voices", "Class: writing a case", "Case discussion: sleepless"];
/** The sessions of the teaching area: the same days and addresses, so a day here opens the right session there. */
const weekday = (d: string) => new Date(`${d}T00:00:00Z`).getUTCDay();
const SLOT: Record<number, [string, string]> = { 2: ["t-tue", "11:00"], 5: ["t-fri", "15:00"], 6: ["t-sat", "10:00"] };
const NEXT = [1, 2, 3, 4, 5, 6, 7].map(day).find((d) => weekday(d) === 2)!;
const PAST = Array.from({ length: 200 }, (_, i) => day(-1 - i)).filter((d) => SLOT[weekday(d)]).map((d) => ({ d, slot: SLOT[weekday(d)]![0], time: SLOT[weekday(d)]![1] }));
const kindOf = (i: number): S.HourKind => (SESSIONS[i]!.startsWith("Class") ? "class" : SESSIONS[i]!.startsWith("Role") ? "roleplay" : "discussion");
function dayRows(p: P): S.DayRow[] {
  const rows: S.DayRow[] = [];
  const time = p.nextOpd?.time ?? (p.batchId === "b-evening" ? "17:00" : "11:00");
  const mate = people.find((x) => x.id === p.partnerId && !deleted.has(x.id))?.name;
  const put = (r: Omit<S.DayRow, "fixed" | "why" | "to"> & Partial<S.DayRow>) => {
    if (p.x.removed[r.id]) return;
    rows.push({ why: [], to: null, ...r, date: p.x.moved[r.id] ?? r.date, fixed: p.x.fixed.has(r.id) });
  };
  if (doing(p) && p.nextOpd && !p.x.endedOn) {
    const why = [`${p.first} chose ${time === "17:00" ? "evenings" : "mornings"}`, mate ? `${mate} comes the same way` : "This day had a free seat", "At least a week lies between two OPD days"];
    [0, 14, 28].slice(0, Math.max(1, Math.min(3, 8 - p.cases))).forEach((n, i) => {
      const d = i ? workdayAfter(p.nextOpd!.date, n) : p.nextOpd!.date;
      put({ id: `o-${i}`, kind: "opd", date: d, time, title: i === 0 && mate ? `OPD with ${mate}` : "OPD", words: time === "17:00" ? "Evening" : "Morning", tone: null, ahead: true, why });
    });
  }
  if (p.sessionsHeld && !p.x.endedOn && p.x.scope === "full") {
    put({ id: "s-a", kind: "session", date: NEXT, time: "11:00", title: "Case discussion: when worry never stops", words: "Room 2 or online", tone: null, ahead: true, to: `/admin/session/t-tue-${NEXT}` });
    SESSIONS.slice(0, p.sessionsHeld).forEach((t, i) => {
      const miss = i < p.sessionsHeld - p.sessionsCame;
      const late = !miss && (i * 5 + p.cases) % 7 === 2;
      put({ id: `s-${i}`, kind: "session", date: PAST[i]!.d, time: PAST[i]!.time, title: t, words: miss ? (i === 0 ? "On leave" : "Did not come") : late ? "Came, 6 minutes late" : "Came", tone: miss ? (i === 0 ? "careful" : "problem") : "good", ahead: false, to: `/admin/session/${PAST[i]!.slot}-${PAST[i]!.d}` });
    });
  }
  const done = p.cases + p.x.accepted;
  for (let i = 0; i < done; i++) put({ id: `h-${i}`, kind: "opd", date: workday(-5 - i * 6), time, title: "OPD", words: `Came ${clock(time === "17:00" ? "16:52" : "10:52")}, left ${clock(time === "17:00" ? "19:58" : "13:40")}. 1 case accepted`, tone: "good", ahead: false });
  return rows.sort((a, b) => (a.ahead === b.ahead ? (a.ahead ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)) : a.ahead ? -1 : 1));
}
function workdayAfter(d: string, n: number): string {
  const t = Date.parse(`${d}T00:00:00Z`) + n * 86400_000;
  const iso = new Date(t).toISOString().slice(0, 10);
  return new Date(t).getUTCDay() === 0 ? new Date(t + 86400_000).toISOString().slice(0, 10) : iso;
}
function caseRows(p: P): S.CaseRow[] {
  const s = special(p);
  const done = p.cases + p.x.accepted;
  const rows: S.CaseRow[] = [];
  const total = done + s.papers + s.missing;
  for (let i = 0; i < total; i++) {
    const n = i + 1;
    const id = `c-${n}`;
    const e = p.x.caseEdits[id] ?? {};
    const papers: S.CaseRow["papers"] = i < done ? "accepted" : i < done + s.papers ? "sent" : "missing";
    const date = e.date ?? workday(-4 - (total - n) * 6);
    const late = (n * 3 + p.cases) % 4 === 0;
    const written = papers === "accepted" ? !(n === done && p.cases % 3 === 0) : papers === "sent" && n % 2 === 0;
    const due = day(Math.round((Date.parse(date) - Date.parse(TODAY)) / 86400_000) + 2);
    rows.push({
      id,
      n,
      date,
      name: e.name ?? ["Panic at work", null, "Low mood, a mother of two", "Exam fear", null, "Sleepless since June", "A quiet boy", null, "Hands that must be washed"][i % 9] ?? null,
      papers,
      paperId: papers === "missing" ? null : papers === "sent" ? `pa-${p.id}${i > done ? `-${i - done + 1}` : ""}` : `${p.id}-${id}`,
      pages: papers === "missing" ? null : 4 + (n % 4),
      remark: null,
      offline: false,
      extra: n > 8,
      off: e.off ?? null,
      reflection: { state: written ? "written" : due < TODAY ? "late" : "waiting", due, question: QUESTIONS[n % QUESTIONS.length]!, text: written ? ANSWERS[n % ANSWERS.length]! : null, at: written ? at(Math.min(0, Math.round((Date.parse(due) - Date.parse(TODAY)) / 86400_000) + (late ? 2 : -1)), "21:40") : null, late: written && late },
    });
  }
  p.x.offline.forEach((o, i) => rows.push({ id: `f-${i}`, n: total + i + 1, date: o.date, name: o.remark || null, papers: "accepted", paperId: null, pages: null, remark: null, offline: true, extra: false, off: p.x.caseEdits[`f-${i}`]?.off ?? null, reflection: null }));
  return rows.reverse();
}
function hoursOf(p: P): S.HourLine[] {
  const past = dayRows(p).filter((r) => !r.ahead);
  const opd = past.filter((r) => r.kind === "opd").map((r) => ({ day: r.date, words: r.words.split(".")[0]!, hours: dayHours }));
  const of = (k: S.HourKind) => past.flatMap((r) => (r.kind === "session" && r.tone === "good" && kindOf(Number(r.id.slice(2))) === k ? [{ day: r.date, words: r.title.replace(/^[^:]+: /, ""), hours: 2 }] : []));
  const line = (kind: S.HourKind, label: string, days: { day: string; words: string; hours: number }[], one: string): S.HourLine => {
    const n = days.reduce((a, d) => a + d.hours, 0);
    return { kind, label, counted: n, from: days.length ? `from ${many(days.length, one)}` : `no ${one}s`, days, written: n };
  };
  return [line("opd", "OPD", opd, "OPD day"), line("discussion", "Discussions", of("discussion"), "session"), line("class", "Classes", of("class"), "session"), line("roleplay", "Role plays", of("roleplay"), "session")];
}
export function letterText(l: Pick<S.Letter, "name" | "to" | "purpose" | "hours">): string {
  const w = (l.hours ?? []).filter((h) => h.written > 0);
  const total = w.reduce((a, h) => a + h.written, 0);
  const list = w.map((h) => `${h.written} hours of ${h.kind === "opd" ? "OPD" : h.label.toLowerCase()}`);
  const said = list.length > 1 ? `${list.slice(0, -1).join(", ")} and ${list[list.length - 1]}` : (list[0] ?? "");
  return `To\n${l.to || "Whom it may concern"}\n\nThis letter is about ${l.name}, a student of the VIBHA School of Psychology in Ahmedabad.\n\n${l.name} took part in our clinical training and completed ${said}, ${total} hours together. All work was supervised.\n\nWe write this letter for the following reason: ${l.purpose.replace(/\.$/, "")}.\n\nPlease write to us if you need anything more.`;
}
function letterOf(id: string): S.Letter {
  if (letters[id]) return letters[id]!;
  const r = asked.find((a) => a.id === id);
  if (!r) throw lost("This request was answered or taken back.");
  const p = get(r.studentId);
  const l: S.Letter = { id, studentId: p.id, name: p.name, first: p.first, purpose: r.purpose, to: r.to, neededBy: r.needed, about: r.about, hours: hoursOf(p), gaps: p.name === "Kabir Shah" ? "1 OPD day has no accepted papers yet, so it is not counted." : null, body: "", saved: false, stage: r.stage === "ready" ? "ready" : "hours", dayHours };
  l.body = letterText(l);
  return (letters[id] = l);
}
const sorted = (l: S.Given[]) => l.sort((a, b) => b.day.localeCompare(a.day));
let serial = 1200;
let dayHours = 4;
function put(name: string, studentId: string | null, email: string, b: Pick<S.GiveBody, "title" | "ends"> & { type: "certificate" | "badge"; kind: string }): void {
  serial++;
  given = sorted([{ id: `VSP-${b.type === "badge" ? "B" : "C"}-${serial}`, studentId, name, title: b.title, type: b.type, kind: b.kind, day: TODAY, state: b.ends ? "runs" : "valid", stateWords: b.ends ? `Runs out on ${dm(b.ends)}` : "Valid", email, emailWords: "Emailed", emailBad: false, page: b.type === "badge" ? null : `https://vibhapsychology.com/verify/VSP-C-${serial}`, canCorrect: b.type === "certificate", hasPdf: b.type === "certificate" }, ...given]);
}
const KIND_NAME: Record<S.GiveKind, string> = { completion: "Completion", provisional: "For now", recognition: "Special recognition", custom: "Own words" };

export const mockStudents: S.StudentsSource = {
  list: () => wait({ students: alive().map(view), batches: batches.map(info), unchecked: [] }, 420),
  async one(id) {
    const p = get(id);
    const v = view(p);
    const s = special(p);
    const mine = asked.find((a) => a.studentId === id && a.stage !== "ready" && a.kind === "letter");
    const certs = given.filter((g) => g.studentId === id && g.state !== "cancelled").length;
    return wait({
      ...v,
      waits: {
        papers: Math.max(0, s.papers - p.x.accepted),
        paperId: s.papers > p.x.accepted ? (caseRows(p).filter((c) => c.papers === "sent").pop()?.paperId ?? null) : null,
        missing: s.missing,
        missingSince: s.missing ? day(-4) : null,
        leave: s.leave ? { id: "r-leave-1", words: s.leave } : null,
        lateMinutes: s.late && v.nextOpd?.date === TODAY ? s.late : null,
        asked: mine ? { id: mine.id, words: "Asked for a letter" } : null,
      },
      loginLine: p.login === "in" ? "Signed in, all fine" : p.login === "expired" ? `The login link ran out on ${dm(p.x.linkDay ?? TODAY)}` : `Invited on ${dm(p.x.linkDay ?? TODAY)}, not opened`,
      teamNumber: { hidden: !!numberHidden[p.id], told: p.login === "in" && !numberHidden[p.id] },
      phone: p.login === "in" ? { name: ["Redmi Note 12", "iPhone 13", "Samsung Galaxy A15", "OnePlus Nord"][Number(p.id.slice(2)) % 4]!, used: p.x.phoneUsed, limit: 2 + p.x.phoneMore, again: p.x.phoneUsed >= 2 + p.x.phoneMore ? day(9) : null } : null,
      about: { city: p.city, study: p.study, work: p.work, changed: p.login === "in" ? `Changed on ${dm(day(-12))} by ${p.first}` : null },
      firstDay: p.x.firstDay,
      lastDay: day(140),
      lines: {
        learning: `${p.lecturesDone} of ${p.lecturesOpen}. ${v.now ? "On VIBHA now" : p.quietDays === null ? "Never here yet" : p.quietDays === 0 ? "Here today" : p.quietDays === 1 ? "Here yesterday" : `Last here ${p.quietDays} days ago`}`,
        messages: p.login !== "in" ? "Nothing yet" : p.x.wrote ? "You wrote today" : Number(p.id.slice(2)) % 3 ? `They answered on ${wd(day(-4))}` : "Your last message was read",
        certificates: `${certs ? many(certs, "given", "given") : "None yet"}${mine ? ". Asked for a letter" : ""}`,
      },
      note: p.x.note,
      canWrite: true,
    } satisfies S.StudentPage);
  },
  messages(id) {
    const p = get(id);
    if (p.login !== "in") return wait([]);
    return wait([...(p.x.wrote ? [{ id: "m0", at: new Date().toISOString(), title: "How are you?", words: "You wrote. Not opened yet", from: "you" as const }] : []), { id: "m1", at: at(-3, "18:05"), title: "The exam week", words: "To the batch. Opened", from: "you" as const }, { id: "m2", at: at(-4, "21:12"), title: "Can I bring my case sheets on paper?", words: `${p.first} wrote`, from: "them" as const }, { id: "m3", at: at(-8, "12:30"), title: "New lecture: Sleep", words: "To the batch. Not opened", from: "you" as const }]);
  },
  days(id) {
    const p = get(id);
    return wait({ rows: dayRows(p), leave: p.sessionsHeld ? { used: Number(p.id.slice(2)) % 3, left: 3 - (Number(p.id.slice(2)) % 3) } : null, away: p.x.away, partner: ((w) => (w ? { id: w.id, name: w.name } : null))(people.find((x) => x.id === p.partnerId && !deleted.has(x.id))), times: doing(p) ? (p.batchId === "b-evening" ? "Evenings, not on Fridays" : "Mornings, any day") : null, opd: doing(p), extra: p.x.extra, firstDay: p.x.firstDay, full: p.cases >= 8, batchId: p.x.batches[0] ?? null });
  },
  cases(id) {
    const p = get(id);
    const v = view(p);
    return wait({ asked: 8, extra: p.x.extra, done: v.cases?.done ?? 0, rows: caseRows(p), batchId: p.x.batches[0] ?? null });
  },
  learning(id) {
    const p = get(id);
    const n = p.lecturesDone;
    const quiet = p.quietDays ?? 99;
    return wait({
      done: n,
      open: p.lecturesOpen,
      stopped: p.login === "in" && n > 0 && n < 30 ? { id: LECTURES[n]!.id, title: LECTURES[n]!.title, minute: 22 } : null,
      tasks: n ? { sent: Math.min(9, Math.ceil(n / 2)), total: 9, items: LECTURES.slice(0, 9).map((l, i) => ({ id: `t-${i}`, title: l.title, words: i < Math.ceil(n / 2) ? ["Accepted", "Sent, waits for you", "Accepted, 8 of 10"][i % 3]! : i === Math.ceil(n / 2) ? `Due ${wd(day(-2))}, not sent` : `Due ${dm(day(i))}`, due: i === Math.ceil(n / 2), to: null })) } : null,
      lectures: LECTURES.slice(0, p.lecturesOpen).map((l, i) => ({ id: l.id, title: l.title, words: i < n ? `Watched, ${38 + ((i * 7) % 25)} minutes` : i === n && n ? "Stopped at minute 22" : "Not opened", state: i < n ? "done" : i === n && n ? "open" : "new" })),
      doubts: n > 8 ? [{ id: "q1", title: "Is a panic attack always anxiety?", words: `Answered on ${wd(day(-6))}` }, { id: "q2", title: "How long may I be silent in an interview?", words: "Waits for you" }] : [],
      mixes: n > 5 ? ["Delusion and overvalued idea", "Affect and mood", "Compulsion and habit"].slice(0, 1 + (n % 3)) : [],
      tests: n > 10 ? [{ title: "The first interview", words: "Passed, 9 of 10" }, { title: "Mood disorders", words: "Not passed yet, 6 of 10" }] : [],
      days: Array.from({ length: 14 }, (_, i) => ({ day: day(i - 13), min: 13 - i < quiet ? 0 : (i * 17 + n * 5) % 58 })),
      recent: n ? [{ at: at(-quiet, "20:15"), what: `Watched ${LECTURES[n]?.title ?? "a lecture"}` }, { at: at(-quiet, "19:50"), what: "Answered 12 questions" }, { at: at(-quiet - 1, "21:30"), what: "Read Lithium" }, { at: at(-quiet - 2, "08:40"), what: "Wrote a doubt" }, { at: at(-quiet - 3, "22:10"), what: "Played the case game" }] : [],
    } satisfies S.Learning);
  },
  access(id) {
    const p = get(id);
    const full = p.x.scope === "full";
    return wait({
      scope: p.x.scope,
      sections: SECTIONS.map((s) => ({ ...s, open: full && !p.x.closed.has(s.key), ...(s.key === "casebook" ? { closedForAll: true } : {}) })),
      held: LECTURES.slice(0, Math.min(p.lecturesOpen, 24)).map((l) => ({ ...l, open: true, given: p.x.given.has(l.id), from: [batchOf(p.x.batches[0] ?? "")?.name ?? ""].filter(Boolean) })).filter((l) => l.given || Number(l.id.slice(3)) % 6 === 1),
      others: LECTURES.filter((l) => !p.x.given.has(l.id)).slice(24),
    });
  },
  sections: () => wait(SECTIONS.map((s) => ({ ...s, open: true, ...(s.key === "casebook" ? { closedForAll: true } : {}) }))),
  week(back) {
    const act = alive().filter((p) => batchOf(p.x.batches[0] ?? "")?.state === "running" && stateOf(p) === "active");
    const pick = (n: number, from: number, note: (p: P) => string) => act.slice(from, from + n).map((p) => ({ id: p.id, name: p.name, note: note(p) }));
    const here = act.filter((p) => p.quietDays !== null && p.quietDays < 7).length - back * 3;
    const monday = -((new Date(`${TODAY}T00:00:00Z`).getUTCDay() + 6) % 7) - back * 7;
    return wait({
      from: day(monday),
      to: day(monday + 6),
      here,
      total: act.length,
      begun: true,
      lines: [
        { key: "class", label: "Sessions", value: "129 came, 9 did not", was: "121 and 14 the week before", people: pick(9, 20, () => "Did not come") },
        { key: "opd", label: "OPD", value: "34 came, 2 did not", was: "30 and 3 the week before", people: pick(2, 40, () => "Did not come") },
        { key: "cases", label: "Case papers", value: "31 accepted, 4 wait for you", was: "28 accepted the week before", people: [personNamed("Isha Verma"), personNamed("Dev Patel")].map((p) => ({ id: p.id, name: p.name, note: "Sent, waits for you" })) },
        { key: "work", label: "Lecture tasks", value: "84 sent, 23 due", was: "79 sent the week before", people: pick(12, 60, () => "1 task is due") },
        { key: "help", label: "Need help", value: many(act.filter((p) => reasons(p).length).length, "student"), was: "16 the week before", people: act.filter((p) => reasons(p).length).map((p) => ({ id: p.id, name: p.name, note: reasons(p)[0]!.words })) },
        { key: "waiting", label: "Wait for your answer", value: "11", was: "9 the week before", people: pick(4, 2, () => "Wrote a message") },
      ],
      now: back ? [] : act.filter((p) => view(p).now).map((p, i) => ({ id: p.id, name: p.name, where: ["Watching Mood disorders", "In Medicines", "Playing the case game", "Reading a note"][i % 4]! })),
      places: [{ label: "Lectures", min: 3120 }, { label: "Practise", min: 1480 }, { label: "Medicines", min: 760 }, { label: "Subjects", min: 540 }, { label: "Care", min: 130 }],
      failed: [],
    });
  },
  batches: () => wait(batches.map(info)),
  batch(id) {
    const b = batchOf(id);
    if (!b) throw lost("This batch was deleted.");
    const all = alive().filter((p) => p.x.batches.includes(id));
    const run = b.state === "running";
    return wait({
      ...info(b),
      needHelp: all.filter((p) => reasons(p).length).length,
      notIn: all.filter((p) => p.login !== "in" && !p.x.endedOn).length,
      lectures: b.state === "soon" ? 4 : 30,
      course: "Clinical Psychology Foundations",
      next: run ? [{ kind: "session", words: `Case discussion, ${wd(NEXT)} at 11 am`, to: `/admin/session/t-tue-${NEXT}` }, { kind: "opd", words: `OPD today, ${id === "b-evening" ? "5 pm" : "11 am"}, 2 students`, to: "/admin/opd" }] : [],
      sent: b.state === "soon" ? [] : [{ title: "The exam week", words: `${dm(day(-3))}. 68 of 76 opened it` }, { title: "New lecture: Sleep", words: `${dm(day(-8))}. 71 of 76 opened it` }],
      open: run ? [{ words: "4 case papers to read", to: "/admin/opd/papers", papers: true }, { words: "3 leave requests", to: "/admin/opd/requests", papers: false }, { words: "1 letter being made", to: "/admin/certificates", papers: false }, { words: "41 OPD days to come", to: "/admin/opd", papers: false }] : [],
    });
  },
  certificates: () => wait({ asked: asked.filter((a) => a.stage !== "collected" && !(a.stage === "ready")), given, emailsWait: given.filter((g) => g.emailWords === "Waits for tomorrow").length }),
  giveSetup: () =>
    wait({
      kinds: [
        { id: "completion", name: "Completion", about: "For finishing the course", heading: "Certificate of Completion", lead: "This is to certify that", connector: "has successfully completed", title: "Clinical Psychology Foundations" },
        { id: "provisional", name: "For now", about: "Until the final one is ready. It runs out", heading: "Provisional Certificate", lead: "This is to certify that", connector: "has provisionally completed", title: "Clinical Psychology Foundations" },
        { id: "recognition", name: "Special recognition", about: "For something they did well", heading: "Special Recognition", lead: "This recognises", connector: "for", title: "Outstanding case discussion" },
        { id: "custom", name: "Own words", about: "You write every line", heading: "Certificate", lead: "This is presented to", connector: "for", title: "" },
      ],
      badges: kinds.filter((k) => k.type === "badge").map((k) => ({ id: k.id, name: k.name, about: k.about, auto: k.rule !== "You give it by hand", given: k.given, on: k.on })),
      signs,
      emailsLeft: 180,
    }),
  setup: () => wait({ kinds, signs, emails: { left: 180, limit: 300, waiting: 2 }, needs: "8 cases accepted, and no more than 3 sessions missed" }),
  letter: (id) => wait(letterOf(id)),
  deleteCount(kind, id) {
    if (kind === "batch") {
      const b = batchOf(id);
      if (!b) throw lost("This batch was deleted.");
      const all = alive().filter((p) => p.x.batches.includes(id));
      const also = all.filter((p) => p.x.batches.length > 1);
      return wait({ word: b.name, ended: b.state === "ended", counts: [{ label: "students", n: all.length - also.length }, { label: "certificates", n: given.filter((g) => all.some((p) => p.id === g.studentId)).length }, { label: "attendance marks", n: all.length * 14 }, { label: "cases", n: all.reduce((n, p) => n + p.cases, 0) }, { label: "PDFs", n: all.reduce((n, p) => n + p.cases, 0) }, { label: "doubts", n: 38 }], stay: also.length, also: also.map((p) => ({ id: p.id, name: p.name, words: `${p.sessionsCame} attendance marks, ${many(p.cases, "case")}` })), asked: null, certificates: 0 }, 700);
    }
    const p = get(id);
    const certs = given.filter((g) => g.studentId === id).length;
    return wait({ word: p.name, ended: !!p.x.endedOn, counts: [{ label: "certificates", n: certs }, { label: "attendance marks", n: p.sessionsCame + p.cases }, { label: "cases", n: p.cases }, { label: "PDFs", n: p.cases }, { label: "tasks", n: Math.ceil(p.lecturesDone / 2) }, { label: "doubts", n: 3 }].filter((c) => c.n), stay: 0, also: [], asked: deletionAsk?.studentId === id ? { id: deletionAsk.id, reason: deletionAsk.reason, day: deletionAsk.day } : null, certificates: certs }, 700);
  },
  enquiries: () => wait({ items: enquiries.map(({ answers: _a, history: _h, crmReady: _r, ...e }) => e), emailsLeft: 180 }),
  enquiry(key) {
    const e = enquiries.find((x) => x.key === key);
    if (!e) throw lost("This enquiry is gone.");
    return wait(e);
  },

  pause: (ids, on) => (ids.forEach((id) => (get(id).x.pausedOn = on ? TODAY : null)), wait(null)),
  end: (id) => ((get(id).x.endedOn = TODAY), wait(null)),
  reopen: (id) => ((get(id).x.endedOn = null), wait(null)),
  loginLinks(ids) {
    ids.forEach((id) => {
      const p = get(id);
      if (p.login !== "in") p.login = "invited";
      p.x.linkDay = TODAY;
    });
    return wait({ sent: ids.length, left: [], url: "https://vibhapsychology.com/welcome/sample" });
  },
  allowPhone: (id) => ((get(id).x.phoneMore += 1), wait(null)),
  detailsRev: async () => undefined,
  save(id, w) {
    const p = get(id);
    if (w.email && alive().some((x) => x.id !== id && x.email === w.email)) throw new ApiFailure("bad_request", "This email belongs to someone else in VIBHA.", 400);
    if (w.name) p.name = w.name;
    if (w.email) p.email = w.email;
    if (w.mobile !== undefined) p.mobile = w.mobile || null;
    if (w.roll) p.roll = w.roll;
    if (w.city !== undefined) p.city = w.city;
    if (w.study !== undefined) p.study = w.study;
    if (w.work !== undefined) p.work = w.work;
    if (w.firstDay) p.x.firstDay = w.firstDay;
    return wait({ note: null });
  },
  move(ids, to, from) {
    ids.forEach((id) => {
      const p = get(id);
      p.x.batches = [...p.x.batches.filter((b) => b !== from && b !== to), ...(to ? [to] : [])];
    });
    return wait(null);
  },
  setPhoto: (id, url) => ((get(id).x.photo = url), wait(null)),
  askPhoto: () => wait(null),
  teamNumber: (id, hidden) => ((numberHidden[id] = hidden), wait(null)),
  askDetails: () => wait(null),
  setNote: (id, note) => ((get(id).x.note = note), wait(null)),
  remind: (ids) => (ids.forEach((id) => (get(id).x.wrote = true)), wait(null)),
  setOpd: (id, on) => ((get(id).x.opdOn = on), wait(null)),
  setExtra: (id, n) => ((get(id).x.extra = n), wait(null)),
  setAway(id, a) {
    const x = get(id).x;
    if ("remove" in a) x.away = x.away.filter((y) => y.id !== a.remove);
    else x.away = [...x.away.filter((y) => y.id !== a.id), { id: a.id ?? `a-${++serial}`, from: a.from, to: a.to, reason: a.reason }].sort((m, n) => m.from.localeCompare(n.from));
    return wait(null);
  },
  dayOff(id, row) {
    const p = get(id);
    const r = dayRows(p).find((x) => x.id === row);
    if (r) p.x.removed[row] = r;
    return wait(null);
  },
  dayBack: (id, row) => (delete get(id).x.removed[row], wait(null)),
  dayFixed: (id, row, on) => (on ? get(id).x.fixed.add(row) : get(id).x.fixed.delete(row), wait(null)),
  dayMove: (id, row, date) => ((get(id).x.moved[row] = date), wait(null)),
  freeDays(id) {
    const p = get(id);
    const half = p.batchId === "b-evening" ? ("evening" as const) : ("morning" as const);
    return wait(Array.from({ length: 35 }, (_, i) => day(i + 1)).filter((d) => new Date(`${d}T00:00:00Z`).getUTCDay() !== 0).map((date, i) => ({ date, half, free: i % 3 === 0 ? 0 : 1 + (i % 2), why: i % 3 === 0 ? "This day is full" : p.x.away.some((a) => a.from <= date && a.to >= date) ? `${p.first} is away` : null })));
  },
  addOffline: (id, b) => ((get(id).x.offline = [...get(id).x.offline, ...Array.from({ length: b.count }, () => ({ date: b.date, remark: b.remark }))]), wait(null)),
  changeCase: (id, caseId, b) => ((get(id).x.caseEdits[caseId] = { ...get(id).x.caseEdits[caseId], ...b }), wait(null)),
  setAccess(ids, b) {
    ids.forEach((id) => {
      const x = get(id).x;
      if (b.scope) x.scope = b.scope;
      Object.entries(b.sections ?? {}).forEach(([k, open]) => (open ? x.closed.delete(k) : x.closed.add(k)));
    });
    return wait(null);
  },
  giveLecture: (id, l, on) => (on ? get(id).x.given.add(l) : get(id).x.given.delete(l), wait(null)),

  editBatch: (id, b) => (Object.assign(batchOf(id) ?? {}, b), wait(null)),
  makeBatch(b) {
    const id = `b-${++serial}`;
    batches = [...batches, { id, ...b, size: 0, hidden: false }];
    return wait({ id });
  },
  hideBatch: (id, hidden) => (Object.assign(batchOf(id) ?? {}, { hidden }), wait(null)),
  endBatch: (id) => (Object.assign(batchOf(id) ?? {}, { state: "ended", ends: TODAY }), wait(null)),
  reopenBatch: (id) => (Object.assign(batchOf(id) ?? {}, { state: "running" }), wait(null)),

  checkEmails: (emails, batchId) =>
    wait(
      emails.map((email) => {
        const p = alive().find((x) => x.email === email.toLowerCase());
        const b = p ? batchOf(p.x.batches[0] ?? "") : null;
        return !p ? { email, is: "new" as const, words: null } : p.x.batches.includes(batchId ?? "") ? { email, is: "here" as const, words: `${p.name} is already in this batch` } : { email, is: "elsewhere" as const, words: `${p.name} is already in ${b?.name ?? "VIBHA"}. Will be added to this batch too` };
      }),
    ),
  add(b) {
    const ids: string[] = [];
    const failed: { email: string; reason: string }[] = [];
    b.people.forEach((n) => {
      const old = alive().find((x) => x.email === n.email);
      if (old) {
        if (!old.x.batches.includes(b.batchId)) old.x.batches = [...old.x.batches, b.batchId];
        ids.push(old.id);
        return;
      }
      if (n.email.startsWith("fail")) {
        failed.push({ email: n.email, reason: "This address does not take emails" });
        return;
      }
      const i = people.length;
      const name = n.name || n.email.split("@")[0]!.split(/[._]/).map((x) => x.charAt(0).toUpperCase() + x.slice(1)).join(" ");
      const id = `s-${i + 1}`;
      const base = PEOPLE[0]!;
      people.push(fresh({ ...base, id, name, first: name.split(" ")[0]!, roll: `VSP26${String(i + 1).padStart(3, "0")}`, email: n.email, mobile: n.mobile || null, batchId: b.batchId, lecturesOnly: b.lecturesOnly, opd: b.opd, state: "active", login: "invited", cases: 0, nextOpd: null, partnerId: null, sessionsCame: 0, sessionsHeld: 0, canMiss: 3, lecturesDone: 0, quietDays: null, firstDay: b.firstDay, team: null }, 1));
      people[i]!.x.linkDay = TODAY;
      people[i]!.x.extra = 0;
      ids.push(id);
    });
    const e = b.enquiry ? enquiries.find((x) => x.key === b.enquiry) : null;
    if (e && ids[0]) Object.assign(e, { stage: "joined", studentId: ids[0], invited: true, batch: batchOf(b.batchId)?.name ?? null, history: [{ at: at(0, "16:00"), title: `Became a student in ${batchOf(b.batchId)?.name ?? "a batch"}`, words: null }, ...e.history] });
    const tomorrow = b.mail ? Math.max(0, ids.length - 20) : 0;
    return wait({ added: ids.length, failed, mailed: b.mail ? ids.length - tomorrow : 0, tomorrow, ids }, 1200);
  },

  answerAsk(id, to) {
    const a = asked.find((x) => x.id === id);
    if (a && to === "no") asked = asked.filter((x) => x.id !== id);
    else if (a) a.stage = to as S.Asked["stage"];
    return wait(null);
  },
  cancelCertificate(id, reason) {
    const g = given.find((x) => x.id === id);
    if (g) Object.assign(g, { state: "cancelled", stateWords: `Cancelled today. ${reason}`, canCorrect: false });
    return wait(null);
  },
  sendAgain(id) {
    const g = given.find((x) => x.id === id);
    if (g) Object.assign(g, { emailWords: "Emailed", emailBad: false });
    return wait(null);
  },
  pdf: (id, of) => wait({ url: "https://vibhapsychology.com/", name: `${of}-${id}.pdf` }),
  whoIsShort: (ids) => wait(ids.flatMap((id) => {
    const v = view(get(id));
    const w = [...(v.cases && v.cases.done < v.cases.asked ? [`${v.cases.done} of ${v.cases.asked} cases`] : []), ...(v.sessions?.canMiss === 0 ? ["missed too many sessions"] : [])];
    return w.length ? [{ id, name: v.name, words: w.join(", ") }] : [];
  })),
  whoEarned: () => wait([personNamed("Isha Verma"), ...inEnded().slice(0, 2)].map((p) => ({ id: p.id, name: p.name }))),
  give(b) {
    if (b.replaces) {
      const old = given.find((g) => g.id === b.replaces);
      if (old) Object.assign(old, { state: "cancelled", stateWords: "A corrected one was sent", canCorrect: false });
    }
    b.people.forEach((p) => put(p.name, p.id, people.find((x) => x.id === p.id)?.email ?? "", { title: b.title, ends: b.ends, type: "certificate", kind: KIND_NAME[b.kind] }));
    return wait({ given: b.people.length, failed: [] }, 1100);
  },
  giveOutsider: (b, o) => (put(o.name, null, o.email, { title: b.title, ends: b.ends, type: "certificate", kind: KIND_NAME[b.kind] }), wait({ given: 1, failed: [] }, 900)),
  giveBadge(badge, ids) {
    const k = kinds.find((x) => x.id === badge);
    ids.forEach((id) => put(get(id).name, id, get(id).email, { title: k?.name ?? "Badge", ends: null, type: "badge", kind: "Badge" }));
    if (k) k.given += ids.length;
    return wait({ given: ids.length, failed: [] }, 700);
  },
  saveLetter(id, b) {
    const l = letterOf(id);
    if (b.hours) l.hours = (l.hours ?? []).map((h) => ({ ...h, written: b.hours![h.kind] ?? h.written }));
    if (b.dayHours) {
      dayHours = b.dayHours;
      l.dayHours = dayHours;
      l.hours = (l.hours ?? []).map((h) => {
        if (h.kind !== "opd") return h;
        const days = h.days.map((d) => ({ ...d, hours: dayHours }));
        return { ...h, days, counted: days.length * dayHours, written: h.written === h.counted ? days.length * dayHours : h.written };
      });
    }
    if (b.body !== undefined) l.body = b.body;
    if (b.stage) {
      l.stage = b.stage;
      const r = asked.find((a) => a.id === id);
      if (r) r.stage = b.stage === "ready" ? "ready" : "writing";
      if (b.stage === "ready") given = sorted([{ id: `VSP-L-${++serial}`, studentId: l.studentId, name: l.name, title: r?.title ?? "Letter", type: "letter", kind: "Letter", day: TODAY, state: "valid", stateWords: "Signed and ready", email: get(l.studentId).email, emailWords: "Told to collect it", emailBad: false, page: null, canCorrect: false, hasPdf: true }, ...given]);
      else given = given.filter((g) => !(g.type === "letter" && g.studentId === l.studentId && g.day === TODAY));
    }
    l.saved = true;
    return wait(l);
  },
  switchKind: (id, on) => (Object.assign(kinds.find((k) => k.id === id) ?? {}, { on }), wait(null)),
  makeKind: (b) => ((kinds = [...kinds, { id: `k-${++serial}`, given: 0, on: true, earned: 0, ...b }]), wait(null)),
  draftsFor(kind) {
    const k = kinds.find((x) => x.id === kind);
    const made = k?.earned ?? 0;
    if (k) k.earned = 0;
    return wait({ made });
  },
  giveEarned() {
    let n = 0;
    kinds.filter((k) => k.type === "badge" && k.on).forEach((k) => {
      n += k.earned ?? 0;
      k.given += k.earned ?? 0;
      k.earned = k.earned === null ? null : 0;
    });
    return wait({ given: n }, 900);
  },
  saveSigns: (s) => ((signs = s), wait(null)),

  async deleteForGood(kind, id, _typed, _also, onLeft) {
    if (kind === "batch") {
      const all = alive().filter((p) => p.x.batches.includes(id) && p.x.batches.length === 1);
      for (let left = all.length; left > 0; left -= 12) {
        onLeft(left);
        await wait(null, 700);
      }
      all.forEach((p) => deleted.add(p.id));
      batches = batches.filter((b) => b.id !== id);
    } else {
      await wait(null, 1200);
      deleted.add(id);
      if (deletionAsk?.studentId === id) deletionAsk = null;
    }
    return { warning: null };
  },
  keepAccount: () => ((deletionAsk = null), wait(null)),

  change(key, b) {
    const e = enquiries.find((x) => x.key === key);
    if (!e) throw lost("This enquiry is gone.");
    const now = new Date().toISOString();
    if (b.stage) e.stage = b.stage;
    if (b.callBack !== undefined) e.callBack = b.callBack;
    if (b.stage || b.touch) e.lastTouch = TODAY;
    if (b.touch) e.history = [{ at: now, title: { call: "You called", whatsapp: "You wrote on WhatsApp", email: "You sent an email" }[b.touch], words: null }, ...e.history];
    if (b.note) e.history = [{ at: now, title: "Note", words: b.note }, ...e.history];
    return wait(null);
  },
  crm(key, b) {
    const e = enquiries.find((x) => x.key === key);
    if (!e) throw lost("This enquiry is gone.");
    const step = b.step ?? (b.call === "talked" && ["new", "lost"].includes(e.step) ? "talked" : undefined);
    if (step) Object.assign(e, { step, stage: ({ new: "new", talked: "called", visit: "called", price: "fee", lost: "no" } as const)[step], lost: b.reason ?? null });
    if (b.from) e.from = b.from;
    if (b.next !== undefined || step === "lost") e.callBack = b.next ?? null;
    e.fresh = false;
    const words = [b.call === "no_answer" ? "No answer" : "", b.note ?? ""].filter(Boolean).join(". ") || null;
    if (b.call || b.note) e.history = [{ at: new Date().toISOString(), title: b.call ? "Call" : "Note", words }, ...e.history];
    if (b.call) e.lastTouch = TODAY;
    return wait(null);
  },
  addPerson(b) {
    const key = `q-${enquiries.length + 1}`;
    enquiries = [{ ...enquiries[1]!, key, name: b.name, phone: b.phone || null, email: b.email ?? "", from: b.from, callBack: b.next ?? null, step: "new", stage: "new", fresh: false, lost: null, message: null, answers: [], source: crmWord(CAME_FROM, b.from), day: TODAY, lastTouch: null, history: b.note ? [{ at: new Date().toISOString(), title: "Note", words: b.note }] : [] }, ...enquiries];
    return wait({ key });
  },
  deletePerson(key) {
    enquiries = enquiries.filter((x) => x.key !== key);
    return wait(null);
  },
  addEmail(key, email) {
    const e = enquiries.find((x) => x.key === key);
    if (!e) throw lost("This enquiry is gone.");
    const to = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new ApiFailure("bad_request", "Check the email address.", 400);
    const other = enquiries.find((x) => x.email === to);
    if (other) throw new ApiFailure("conflict", "Another person already has this email.", 409, { openKey: other.key });
    e.email = to;
    return wait({ key });
  },
  paid(key, b) {
    const e = enquiries.find((x) => x.key === key);
    if (!e) throw lost("This enquiry is gone.");
    e.paid = b ? { amount: b.amount, day: TODAY } : null;
    if (b) e.stage = "paid";
    else if (e.stage === "paid") e.stage = "fee";
    e.history = [{ at: new Date().toISOString(), title: b ? `Paid${b.amount ? ` ₹${b.amount.toLocaleString("en-IN")}` : ""}` : "Not paid after all", words: b?.note || null }, ...e.history];
    return wait(null);
  },
  emailMany(keys) {
    keys.forEach((k) => void mockStudents.change(k, { touch: "email" }));
    return wait({ sent: Math.min(20, keys.length), tomorrow: Math.max(0, keys.length - 20) }, 900);
  },
};
function inEnded(): P[] {
  return alive().filter((p) => p.x.endedOn);
}
export const resetStudentsMock = reset;
