/**
 * The invented people of the new app's preview. Everybody here is made up.
 * One list for all areas, so Riya Shah is the same person on every screen:
 * the same number, batch, partner, cases and next OPD.
 *
 * All days are counted from today, so the preview never looks old.
 * Mock only: never import this from a screen, only from a mock.
 */

/** Today in India, `YYYY-MM-DD`. */
export const TODAY = new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

/** The day `n` days from today, `YYYY-MM-DD`. */
export function day(n: number): string {
  return new Date(Date.parse(`${TODAY}T00:00:00Z`) + n * 86400_000).toISOString().slice(0, 10);
}
/** The same, but never a Sunday: then it is the Monday after. */
export function workday(n: number): string {
  const d = day(n);
  return new Date(`${d}T00:00:00Z`).getUTCDay() === 0 ? day(n + 1) : d;
}
/** The `n`th OPD day from today, Monday to Saturday: 0 is today (Monday when today is Sunday). Two pairs share one OPD, so it has at most 4 students. */
export function opdDate(n: number): string {
  let d = workday(0);
  for (let i = 0; i < Math.abs(n); i++) {
    do d = new Date(Date.parse(`${d}T00:00:00Z`) + Math.sign(n) * 86400_000).toISOString().slice(0, 10);
    while (new Date(`${d}T00:00:00Z`).getUTCDay() === 0);
  }
  return d;
}
/** A moment, as the server writes it: `at(-1, "19:40")` is yesterday evening in India. */
export const at = (n: number, time = "12:00") => new Date(`${day(n)}T${time}:00+05:30`).toISOString();

export type MockBatch = { id: string; name: string; state: "soon" | "running" | "ended"; starts: string; ends: string; course: string };

export const BATCHES: MockBatch[] = [
  { id: "b-evening", name: "Cohort 2, evening", state: "running", starts: day(-47), ends: day(49), course: "Clinical Psychology Foundations" },
  { id: "b-morning", name: "Cohort 2, morning", state: "running", starts: day(-47), ends: day(49), course: "Clinical Psychology Foundations" },
  { id: "b-next", name: "Cohort 3", state: "soon", starts: workday(9), ends: day(107), course: "Clinical Psychology Foundations" },
  { id: "b-first", name: "Cohort 1", state: "ended", starts: day(-180), ends: day(-14), course: "Clinical Psychology Foundations" },
];

export type MockPerson = {
  id: string;
  name: string;
  /** Together they are the whole name. */
  first: string;
  roll: string;
  email: string;
  /** Ten digits, or null when we do not have it. The numbers do not exist. */
  mobile: string | null;
  batchId: string;
  /** Lectures only: no OPD, no sessions. */
  lecturesOnly: boolean;
  /** Does OPD. */
  opd: boolean;
  state: "active" | "paused" | "ended";
  /** The login: in, invited and not opened, or the link ran out. */
  login: "in" | "invited" | "expired";
  city: string;
  study: string;
  work: string;
  /** Cases with accepted papers, and how many are asked. */
  cases: number;
  casesAsked: number;
  /** The next OPD, with whom. */
  nextOpd: { date: string; time: string; half: "morning" | "evening" } | null;
  partnerId: string | null;
  /** Sessions (discussions, classes, role plays) so far, and how many more may be missed. */
  sessionsCame: number;
  sessionsHeld: number;
  canMiss: number;
  lecturesDone: number;
  lecturesOpen: number;
  /** Days since they last opened the app, null when never. */
  quietDays: number | null;
  firstDay: string;
  team: string | null;
};

// The people every area may name. The first ones are the same in all previews.
const NAMED = `Riya Shah|Kabir Mehta|Ananya Rao|Dev Patel|Meera Iyer|Arjun Nair|Isha Verma|Meera Joshi|Rohan Das|Zoya Khan|Aditi Rao|Ishaan Kulkarni|Sana Qureshi|Venkata Lakshmi Narasimhan Subramanian|Kabir Shah|Maria Philomina D’Souza Fernandes|Ananya Iyer|Tara Bose|Farhan Ansari|Om Trivedi`.split("|");
const FIRST = `Aarav Aditya Akash Amrita Anika Anjali Ankit Aparna Bhavya Charu Deepak Devika Diya Esha Gaurav Gauri Harsh Hetal Ira Jatin Jhanvi Karan Kavita Khushi Kritika Lakshmi Lavanya Madhav Manasi Mihir Mitali Nandini Neel Neha Nikhil Nisha Pallavi Parth Pooja Pranav Priya Rahul Rashmi Reva Rishi Ritika Saanvi Sahil Sameer Sanjana Shreya Siddharth Simran Sneha Suhani Tanvi Tejas Uma Varun Vidya Vikram Yash`.split(" ");
const LAST = `Agarwal Bhatt Chatterjee Chauhan Dalal Desai Deshpande Dutta Ghosh Gokhale Gupta Hegde Jain Jadeja Kapoor Kaur Krishnan Kumar Malhotra Menon Mishra Modi Mukherjee Nambiar Pandey Parikh Parmar Pillai Prajapati Raval Reddy Saxena Sharma Shetty Singh Solanki Srinivasan Thakkar Thomas Vyas`.split(" ");
const CITIES = ["Ahmedabad", "Gandhinagar", "Anand", "Vadodara", "Surat", "Rajkot", "Mumbai", "Pune", "Jaipur", "Bengaluru"];
const STUDIES = ["B.A. Psychology", "M.A. Clinical Psychology", "M.Sc. Psychology", "B.Sc. Nursing", "B.A. Psychology, third year", "BPT"];
const WORKS = ["Student", "Student", "Student", "School counsellor", "Working and studying", "Physiotherapist"];

const TOTAL = 200;
const RUNNING = 76; // each of the two running batches
const SOON = 32;

function nameOf(i: number): string {
  if (i < NAMED.length) return NAMED[i]!;
  const n = i - NAMED.length;
  // Two people can have the same name in real life, so it happens once here too.
  if (n === 40) return "Riya Shah";
  return `${FIRST[(n * 7) % FIRST.length]} ${LAST[(n * 11 + Math.floor(n / LAST.length)) % LAST.length]}`;
}

const batchOf = (i: number) => (i < RUNNING ? "b-evening" : i < RUNNING * 2 ? "b-morning" : i < RUNNING * 2 + SOON ? "b-next" : "b-first");

function person(i: number): MockPerson {
  const name = nameOf(i);
  const batchId = batchOf(i);
  const running = batchId === "b-evening" || batchId === "b-morning";
  const ended = batchId === "b-first";
  const lecturesOnly = running && i % 19 === 18;
  const opd = running && !lecturesOnly && i % 23 !== 22;
  const login = ended ? "in" : batchId === "b-next" ? (i % 3 === 0 ? "in" : "invited") : i % 29 === 13 ? "expired" : i % 31 === 17 ? "invited" : "in";
  const quietDays = login !== "in" ? null : ended ? 14 + (i % 9) : i === 7 ? 9 : i % 17 === 9 ? 8 + (i % 6) : i % 6;
  const casesAsked = opd || ended ? 8 : 0;
  const cases = ended ? 8 - (i % 5 === 0 ? 1 : 0) : !opd ? 0 : i === 0 ? 3 : i === 7 ? 5 : i % 13 === 11 ? 1 : 2 + ((i * 3) % 5);
  const planned = opd && login === "in" && i % 21 !== 20;
  const half = batchId === "b-evening" ? "evening" : "morning";
  // Two people share a day: 0 with 1, 2 with 3 and so on.
  const pair = Math.floor(i / 2);
  const held = running && !lecturesOnly ? 11 : ended ? 24 : 0;
  const missed = held ? (i % 14 === 5 ? 3 : (i * 3) % 3) : 0;
  return {
    id: `s-${i + 1}`,
    name,
    first: name.split(" ")[0]!,
    roll: `VSP26${String(i + 1).padStart(3, "0")}`,
    email: `${name.toLowerCase().replace(/[^a-z ]/g, "").replace(/ +/g, ".")}${i === NAMED.length + 40 ? "2" : ""}@example.com`,
    mobile: i % 27 === 26 ? null : `90000${String(10000 + i * 37).slice(-5)}`,
    batchId,
    lecturesOnly,
    opd,
    state: ended ? "ended" : i === 33 || i === 101 ? "paused" : "active",
    login,
    city: CITIES[i % CITIES.length]!,
    study: STUDIES[i % STUDIES.length]!,
    work: WORKS[(i * 5) % WORKS.length]!,
    cases,
    casesAsked,
    nextOpd: planned ? { date: opdDate(Math.floor((pair % 38) / 2)), time: half === "evening" ? "17:00" : "11:00", half } : null,
    partnerId: null,
    sessionsCame: held - missed,
    sessionsHeld: held,
    canMiss: held ? Math.max(0, 3 - missed) : 0,
    lecturesDone: login !== "in" ? 0 : ended ? 30 : batchId === "b-next" ? 0 : 6 + ((i * 7) % 20),
    lecturesOpen: batchId === "b-next" ? 4 : 30,
    quietDays,
    firstDay: BATCHES.find((b) => b.id === batchId)!.starts,
    team: opd ? `Team ${"ABCDEFGH"[Math.floor((i % RUNNING) / 10)]}` : null,
  };
}

function build(): MockPerson[] {
  const list = Array.from({ length: TOTAL }, (_, i) => person(i));
  return list.map((p, i) => {
    const other = list[i % 2 ? i - 1 : i + 1];
    const together = !!p.nextOpd && !!other?.nextOpd && other.batchId === p.batchId && other.nextOpd.date === p.nextOpd.date;
    return together ? { ...p, partnerId: other.id } : p;
  });
}

/** 200 people: two running batches of 76, one of 32 that starts soon, one of 16 that has ended. */
export const PEOPLE: MockPerson[] = build();

const byId = new Map(PEOPLE.map((p) => [p.id, p]));
export const personById = (id: string): MockPerson | undefined => byId.get(id);
/** Riya Shah, or whoever you need by name. The first one with this name. */
export function personNamed(name: string): MockPerson {
  const p = PEOPLE.find((x) => x.name === name);
  if (!p) throw new Error(`No invented person called ${name}`);
  return p;
}
export const inBatch = (batchId: string): MockPerson[] => PEOPLE.filter((p) => p.batchId === batchId);

/** The student the preview is signed in as. */
export const ME = personNamed("Riya Shah");
