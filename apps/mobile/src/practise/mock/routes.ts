/*
 * The mock server's Practise reads (mock builds only), in the server's own
 * shapes (src/practise/contract.ts): the hub, each tool's first screen,
 * Exam Prep, long answers and the boards. Content is sampled from the
 * website (scratchpad extract.ts), so the screens draw real cases.
 */
import type { AppTarget } from "@/api/contract";
import type * as C from "../contract";
import { caseState, mockHistory, MOCK_SPECS, prepData } from "./cases";
import { escapeRooms, escapeSaved, teamsOf, wardCampaigns, wardSaved } from "./games";
import { PlayError } from "./kit";
import tools from "./tools.json";
import more from "./tools2.json";

const T = tools as any;
const M = more as any;
const practice = (tool: string | null, web: string): AppTarget => ({ screen: "practice", tool, web });
const game = (g: string, web: string): AppTarget => ({ screen: "game", game: g, web });
const row = (id: string, title: string, meta: string, kind: C.PractiseRow["kind"], target: AppTarget, extra: Partial<C.PractiseRow> = {}): C.PractiseRow => ({ id, title, meta, kind, target, trailing: null, locked: false, play: "native", ...extra });

const topic = (id: string, label: string, line: string) => ({ id, label, line });
export function hub(): C.PractiseHubData {
  const { doneItems, started } = caseState;
  const half = (tool: string) => ([...started.keys()].some((k) => k.startsWith(`${tool}:`)) ? "Half way" : null);
  return {
    v: 1,
    places: [
      { id: "daily", title: "Daily case", line: "Work out the diagnosis", state: doneItems.has("daily:today") ? "Done today" : null, target: practice("daily", "/practice/daily") },
      { id: "clues", title: "Guess from clues", line: "Recognise it", state: half("detective"), target: practice("detective", "/practice/detective"), topics: [topic("all", "Everything", "Patients, disorders and medicines."), topic("disorder", "Disorders", "Name the disorder from its clues."), topic("drug", "Medicines", "Name the medicine from its clues.")] },
      { id: "decisions", title: "Patient decisions", line: "Choose what to do", state: half("wwyd"), target: practice("scenarios", "/practice/scenarios"), topics: [topic("all", "Everything", "A mix, with the ones you got wrong."), topic("law", "Law and ethics", "What to do, and the law behind it.")], more: { title: "Longer cases", choices: [{ ...topic("week", "One patient, a whole week", "Your choices change the ending."), target: game("ward", "/games/ward") }, { ...topic("together", "Solve a case together", "With your team, or alone."), target: game("escape", "/games/escape") }] } },
      { id: "quiz", title: "Quick quiz", line: "Test your facts", state: null, target: game("quiz", "/games/quiz"), topics: [topic("all", "Everything", "A mix that leans on what you got wrong."), topic("medicines", "Medicines", "How they work, side effects, risky mixes, prescriptions.")], more: { title: "Other ways to play", choices: [{ ...topic("clock", "Against the clock", "One minute. Beat your best."), target: game("blitz", "/games/blitz") }, { ...topic("duel", "Duel", "Look-alike patients, you against another player."), target: game("duel", "/games/duel") }] } },
      { id: "mse", title: "Mental state exam", line: "Name what you see", state: null, target: game("mse", "/games/mse"), topics: [topic("all", "My level", "Gets harder after three good rounds."), topic("2", "Building", "Findings that look alike")] },
      { id: "revise", title: "Revise today", line: "Everything due again", state: "3 due", target: { screen: "unknown", web: "/revise" } },
      { id: "exam", title: "Exam practice", line: "Questions, mock tests, interview", state: null, target: practice(null, "/prep") },
    ],
    practical: [{ id: "osce", title: "Practical exam", line: "One task, out loud, against the clock", target: practice("osce", "/practice/osce") }],
    // What older apps draw.
    cases: [row("daily", "Daily case", "One new patient a day.", "case", practice("daily", "/practice/daily")), row("detective", "Guess from clues", "Name it from clues.", "case", practice("detective", "/practice/detective")), row("wwyd", "Patient decisions", "Choose what to do.", "case", practice("scenarios", "/practice/scenarios"))],
    games: [row("mse-lab", "Mental state exam", "Name what you see in an interview.", "game", game("mse", "/games/mse"))],
    prep: [row("prep", "Exam practice", "Questions with answers and explanations", "prep", practice("prep", "/prep"))],
    boards: [row("league", "Leaderboard", "This week, most improved and OPD teams", "board", { screen: "unknown", web: "/leaderboard" })],
    newCases: { practice: null, games: null },
    resume: null,
  };
}

/** Done, New, This week and half-way, as caseLibrary does on the server. */
function library(tool: string, ids: string[]): C.CaseLibrary {
  const { doneItems, started } = caseState;
  const items = ids.map((id, i) => ({ id, mark: (doneItems.has(`${tool}:${id}`) ? "done" : i % 3 === 1 ? "week" : "new") as C.CaseMark }));
  items.sort((a, b) => Number(a.mark === "done") - Number(b.mark === "done"));
  const progress = [...started.entries()].filter(([k]) => k.startsWith(`${tool}:`)).map(([k, v]) => ({ item: k.slice(tool.length + 1), state: JSON.parse(v.token) as unknown, at: 0 }));
  if (tool === "ward") progress.push(...wardSaved().filter(([item]) => !progress.some((p) => p.item === item)).map(([item, token]) => ({ item, state: { token } as unknown, at: 0 })));
  if (tool === "escape") progress.push(...escapeSaved().map(([item, token]) => ({ item, state: { token } as unknown, at: 0 })));
  const fresh = items.filter((x) => x.mark !== "done").length;
  return { items, recycled: fresh === 0, fresh, progress, recycleLine: fresh === 0 ? "You have done every case. They come round again, oldest first." : null };
}

const tool = (id: C.PractiseToolId, title: string, howTo: string[], data: Record<string, unknown>, cases: C.CaseLibrary | null = null, records: C.PractiseRecordKind[] = []): C.PractiseTool => ({ v: 1, tool: id, title, howTo, data, cases, moves: [], records });

/** The server's split OSCE payload (?split=1): stations without the after-part, which play osce.debrief sends. */
const OSCE_LATER = ["role_brief", "cues", "walk"] as const;
export function osceDebrief(id: unknown): Record<string, unknown> | null {
  const s = (M.osce.stations as Record<string, unknown>[]).find((x) => x.id === id);
  return s ? { id: s.id, ...Object.fromEntries(OSCE_LATER.filter((k) => s[k] !== undefined).map((k) => [k, s[k]])) } : null;
}
const osceSplit = () => ({ ...M.osce, debriefLater: true, stations: (M.osce.stations as Record<string, unknown>[]).map((s) => Object.fromEntries(Object.entries(s).filter(([k]) => !(OSCE_LATER as readonly string[]).includes(k)))) });

export function practiseTool(id: string, q: URLSearchParams = new URLSearchParams()): C.PractiseTool {
  const ids = (xs: { id: string }[]) => xs.map((x) => x.id);
  switch (id) {
    case "wwyd":
      // ?split=1 (newer app builds): no cases and no grades; the round is dealt and graded through play wwyd.* (./wwyd.ts).
      if (q.get("split") === "1") return tool("wwyd", "Patient decisions", ["Read what the patient says, then pick your response."], { dealt: true }, library("wwyd", ids([...T.wwyd, ...M.wwyd.scenarios])));
      return tool("wwyd", "Patient decisions", ["Read what the patient says, then pick your response."], { scenarios: [...T.wwyd, ...M.wwyd.scenarios.filter((s: { id: string }) => !T.wwyd.some((t: { id: string }) => t.id === s.id))], words: M.wwyd.words }, library("wwyd", ids([...T.wwyd, ...M.wwyd.scenarios])));
    case "judgment":
      return tool("judgment", "Judgment calls", ["Say whether each new fact makes the diagnosis more or less likely."], M.judgment, null, ["judgment", "competency"]);
    case "osce":
      return tool("osce", "Practical exam", ["One task against the clock, like the real exam.", "Voice works best."], q.get("split") === "1" ? osceSplit() : M.osce, library("osce", ids(M.osce.stations)), ["osce", "competency", "quiz"]);
    case "formulation":
      return tool("formulation", "Build the formulation", ["Sort the factors into the 5 Ps.", "Write the story in your own words.", "Compare with the answer."], { cases: T.formulation }, library("formulation", ids(T.formulation)), ["formulation"]);
    case "weak-spots":
      return tool("weak-spots", "Weak spots", ["The skills you miss most, with a drill made from them."], M.weak);
    case "mse":
      return tool("mse", "Mental state exam", ["Write what you can see and hear, not what you conclude."], M.mse, null, ["mse"]);
    case "ward":
      return tool("ward", "One patient, a whole week", ["Read each session, then make the call.", "See why it was strong or weak."], { campaigns: wardCampaigns(), teamsOn: true, teams: teamsOf("ward") }, library("ward", wardCampaigns().map((c) => c.id)));
    case "escape":
      return tool("escape", "Solve a case together", ["Anyone can answer any door. Wrong answers add 20 seconds.", "Two misses on a door open its hint."], { rooms: escapeRooms(), teamsOn: true, teams: teamsOf("escape").filter((t) => t.status !== "done") }, library("escape", escapeRooms().map((r) => r.id)));
    case "duel":
      return tool("duel", "Duel", ["Pick the diagnosis: +100.", "Then pick what tells it apart from its look-alike: +50.", "Same points? The faster player wins."], { profile: { available: false, rating: 1200, rd: 350, tier: "Unranked", games: 0, wins: 0, losses: 0, draws: 0, forfeits: 0, peak: 1200 }, offlineItems: M.duel });
    default:
      throw new PlayError(404, "not_found", "That could not be found.");
  }
}

/* ------------------------------------------------------------------- prep */

const stat = (qids: string[]): C.PrepStats => ({ total: qids.length, answered: qids.filter((q) => prepData.answered.has(q)).length, right: qids.filter((q) => prepData.answered.get(q)).length });
const SET = 5;
type PQ = { id: string; subject: string; topic: string; type: string; stem: string; passage?: string; statements?: string[]; lists?: unknown; options: string[] };
const view = (q: PQ): C.PrepQuestion => ({ id: q.id, subject: q.subject, topic: q.topic, type: q.type, stem: q.stem, ...(q.passage ? { passage: q.passage } : {}), ...(q.statements ? { statements: q.statements } : {}), ...(q.lists ? { lists: q.lists } : {}), options: q.options });
const saved = new Set<string>();

export function prepHome(): C.PrepHome {
  const wrong = [...prepData.answered.entries()].filter(([, v]) => !v).length;
  return {
    v: 1,
    preview: false,
    resume: null,
    subjects: prepData.SUBJECTS.map((s) => {
      const qids = prepData.PREP.filter((q) => q.subject === s.id).map((q) => q.id);
      const st = stat(qids);
      return { id: s.id, title: s.title, optional: false, questions: st.total, done: st.answered, best: st.answered ? Math.round((st.right / st.answered) * 100) : null, stats: st };
    }),
    saved: saved.size,
    wrong,
    canSave: true,
    more: [row("mock", "Mock tests", "Timed papers with marking", "prep", { screen: "practice", tool: "mock", web: "/prep/mock" })],
  };
}
export function prepMocks(): C.PrepMocks {
  return { v: 1, specs: MOCK_SPECS as unknown as C.PrepMocks["specs"], history: mockHistory.map(({ result: _r, ...h }) => h) as unknown as C.PrepMocks["history"] };
}
export function prepMockResult(id: string): C.PrepMockResult {
  const h = mockHistory.find((x) => x.id === id);
  if (!h) throw new PlayError(404, "not_found", "That could not be found.");
  return { v: 1, id, specId: h.specId, title: h.result.title, result: h.result as unknown as Record<string, unknown> };
}
export function prepSubject(id: string): C.PrepSubjectDetail {
  const s = prepData.SUBJECTS.find((x) => x.id === id);
  const t = prepData.TOPICS.find((x) => x.subject === id);
  if (!s || !t) throw new PlayError(404, "not_found", "That could not be found.");
  return { v: 1, id, title: s.title, stats: stat(t.topics.flatMap((x) => x.ids)), topics: t.topics.map((x) => ({ id: x.id, title: x.title, stats: stat(x.ids) })), long: prepData.LONG.filter((l) => l.subject === id).length };
}
function setOf(title: string, idsAll: string[], n: number, id: string): C.PrepSet {
  const sets = Array.from({ length: Math.max(1, Math.ceil(idsAll.length / SET)) }, (_, k) => ({ n: k + 1, stats: stat(idsAll.slice(k * SET, k * SET + SET)) }));
  const k = Math.min(Math.max(1, n), sets.length);
  const ids = idsAll.slice((k - 1) * SET, k * SET);
  const prior = Object.fromEntries(ids.filter((q) => prepData.answered.has(q)).map((q) => [q, prepData.answered.get(q)!]));
  const start = ids.findIndex((q) => !prepData.answered.has(q));
  return { v: 1, id, title: sets.length > 1 ? `${title} · Set ${k}` : title, sets, set: k, start: start < 0 ? 0 : start, questions: ids.map((q) => view(prepData.PREP.find((x) => x.id === q)!)), prior, saved: [...saved].filter((q) => ids.includes(q)), canSave: true, preview: false, next: null };
}
export function prepTopic(subject: string, topic: string, n: number): C.PrepSet {
  const tp = prepData.TOPICS.find((x) => x.subject === subject)?.topics.find((x) => x.id === topic);
  if (!tp) throw new PlayError(404, "not_found", "That could not be found.");
  const open = tp.ids.findIndex((q) => !prepData.answered.has(q));
  const first = n || (open < 0 ? 1 : 1 + Math.floor(open / SET));
  return setOf(tp.title, tp.ids, first, `${subject}/${topic}`);
}
export function prepList(list: string): C.PrepSet {
  const ids = list === "saved" ? [...saved] : [...prepData.answered.entries()].filter(([, v]) => !v).map(([k]) => k);
  return { ...setOf(list === "saved" ? "Saved questions" : "Practise again", ids.slice(0, SET), 1, list), sets: [], page: { page: 1, pages: 1, total: ids.length } };
}
export const toggleSaved = (id: string, on: boolean) => (on ? saved.add(id) : saved.delete(id));

export type Long = { id: string; subject: string; topic: string; marks: number; difficulty: number; question: string; plan: string[]; answer: string; keyPoints: string[]; pitfalls?: string[] };
/** The website's answer text ("## " headings, "- " bullets) as Study blocks. */
export function blocks(text: string) {
  const out: ({ t: "h3"; text: string } | { t: "p"; text: string } | { t: "ul"; items: { text: string }[] })[] = [];
  for (const l of text.split("\n").map((x) => x.trim()).filter(Boolean)) {
    if (l.startsWith("## ")) out.push({ t: "h3", text: l.slice(3) });
    else if (l.startsWith("- ")) {
      const last = out[out.length - 1];
      if (last?.t === "ul") last.items.push({ text: l.slice(2) });
      else out.push({ t: "ul", items: [{ text: l.slice(2) }] });
    } else if (!l.startsWith("|")) out.push({ t: "p", text: l });
  }
  return out;
}
export function prepLong(subject?: string, topic?: string, id?: string): C.PrepLong {
  const L = prepData.LONG as Long[];
  const title = (s: string) => prepData.SUBJECTS.find((x) => x.id === s)?.title ?? s;
  if (!subject) return { v: 1, level: "home", data: { subjects: [...new Set(L.map((l) => l.subject))].map((s) => ({ subject: s, title: title(s), count: L.filter((l) => l.subject === s).length })) } };
  const mine = L.filter((l) => l.subject === subject);
  if (!mine.length) throw new PlayError(404, "not_found", "That could not be found.");
  if (!topic) return { v: 1, level: "subject", data: { subject, title: title(subject), topics: [...new Set(mine.map((l) => l.topic))].map((t) => ({ id: t, title: t.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()), count: mine.filter((l) => l.topic === t).length })) } };
  const items = mine.filter((l) => l.topic === topic);
  if (!id) return { v: 1, level: "topic", data: { subject, topic, title: topic.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()), items: items.map((x) => ({ id: x.id, question: x.question, marks: x.marks, difficulty: x.difficulty })) } };
  const i = items.findIndex((x) => x.id === id);
  if (i < 0) throw new PlayError(404, "not_found", "That could not be found.");
  const it = items[i]!;
  const next = items[i + 1];
  return { v: 1, level: "question", data: { item: { id: it.id, subject: it.subject, topic: it.topic, marks: it.marks, difficulty: it.difficulty, question: it.question, plan: it.plan, blocks: blocks(it.answer), keyPoints: it.keyPoints, pitfalls: it.pitfalls ?? [] }, next: next ? { id: next.id, question: next.question } : null } };
}

/* ----------------------------------------------------------------- boards */

const NAMES = ["Sana K.", "Ananya M.", "Rohan S.", "Meera P.", "Karan D.", "Ishita R.", "Dev P.", "Fatima A.", "Arjun N.", "Neha G."];
export function board(id: string): C.Leaderboard {
  const label: Record<string, string> = { league: "League", quiz: "Games board", overall: "All time", rx: "Rx Detective", mse: "MSE Lab", comorbid: "Comorbid" };
  if (!label[id]) throw new PlayError(404, "not_found", "That could not be found.");
  const pts = NAMES.map((_, i) => 1900 - i * 137 - ((id.length * 31 + i * 17) % 90));
  const rows = NAMES.map((name, i) => ({ rank: i + 1, name, points: pts[i]!, me: name === "Ananya M.", title: null, extra: null }));
  return { v: 1, board: id, label: label[id]!, period: id === "overall" ? "All time" : "This week", explainer: id === "league" ? "Points from everything you practise. Monday to Sunday." : "Your best scores this week.", scope: "Your cohort only. First name and initial.", rows, me: { rank: 2, total: rows.length }, raw: {} };
}

let nameHidden = false;
export function hideName(hide: boolean): { hidden: boolean } {
  nameHidden = hide;
  return { hidden: hide };
}

/** The one leaderboard: a Wednesday, a student in the lower half, two teams. */
export function points(): C.PointsBoard {
  const part = (key: string, title: string, line: string, got: number, max: number) => ({ key, title, line, points: got, max });
  const day = (d: number, state: "done" | "rest" | "today" | "later") => ({ day: `2026-12-${d}`, state });
  return {
    v: 1,
    weekLine: "New week in 5 days",
    batch: "Cohort Two",
    me: {
      week: 34,
      weekMax: 100,
      allTime: 212,
      parts: [
        part("questions", "Right the first time", "Hard question 4, medium 2, easy 1. The daily case is 4.", 14, 35),
        part("days", "Coming regularly", "5 for each day you study or attend, up to 5 days.", 10, 25),
        part("cases", "OPD cases", "10 for each accepted case, up to 2.", 0, 20),
        part("attendance", "Attendance", "10 for each class or OPD day, up to 2.", 10, 20),
      ],
      hidden: nameHidden,
      canHide: true,
    },
    notes: ["Every week starts at zero on Monday.", "Easy questions stop at 10 points a week.", "Answering the same question again adds nothing."],
    streak: { days: 6, todayDone: false, restLeft: false, week: [day(21, "done"), day(22, "rest"), day(23, "today"), day(24, "later"), day(25, "later"), day(26, "later"), day(27, "later")] },
    boards: [
      { id: "week", name: "This week", about: "Points since Monday, out of 100.", rows: [{ rank: 1, name: "Diya P.", points: 82, me: false }, { rank: 2, name: "Kabir R.", points: 71, me: false }, { rank: 3, name: "A classmate", points: 64, me: false }, { rank: null, name: "Meera S.", points: 38, me: false, gap: true }, { rank: null, name: "Ananya M.", points: 34, me: true }, { rank: null, name: "Rohan D.", points: 30, me: false }], line: "4 points to the next place.", empty: "The board fills up as your batch earns points this week." },
      { id: "improved", name: "Most improved", about: "How far you moved from your own usual week towards 100. Everyone starts from their own level.", rows: [], line: "Your usual week is 40 points. 11 more points and you are on this board.", empty: "Nobody has passed their usual week yet. It is early." },
      { id: "teams", name: "OPD teams", about: "Average points a member this week, so team size does not matter.", rows: [{ rank: 1, name: "Team Cortex", points: 48.2, me: true }, { rank: 2, name: "Team Pons", points: 41, me: false }], line: null, empty: "Teams show here once their members earn points this week." },
    ],
    winners: [{ id: "week", label: "Most points", names: ["Kabir R."] }, { id: "teams", label: "Best OPD team", names: ["Team Pons"] }],
  };
}

const ADMIN_COHORTS = [
  { id: "c1", name: "Cohort One" },
  { id: "c2", name: "Cohort Two" },
];
const FIRST = ["Aarav", "Ananya", "Diya", "Ishaan", "Kabir", "Meera", "Neha", "Rohan", "Saanvi", "Vihaan", "Zara", "Arjun"];
const LAST = ["Mehta", "Shah", "Patel", "Iyer", "Rao", "Desai"];

/** The admin answer for league, quiz and overall: 72 students in two cohorts, a third of them on 0. Same query as the server. */
export function adminBoard(id: string, q: URLSearchParams): C.Leaderboard {
  const base = board(id);
  const all = Array.from({ length: 72 }, (_, i) => ({ name: `${FIRST[i % FIRST.length]} ${LAST[Math.floor(i / FIRST.length) % LAST.length]}`, cohort: ADMIN_COHORTS[i % 2]!, points: i % 3 === 2 ? 0 : 2000 - i * 23 }));
  const cohort = ADMIN_COHORTS.some((c) => c.id === q.get("cohort")) ? q.get("cohort") : null;
  const ranked = all.filter((s) => !cohort || s.cohort.id === cohort).sort((a, b) => b.points - a.points || a.name.localeCompare(b.name));
  let rank = 0;
  const withRank = ranked.map((s, i) => ({ ...s, rank: i > 0 && ranked[i - 1]!.points === s.points ? rank : (rank = i + 1) }));
  const needle = (q.get("q") ?? "").trim().toLowerCase();
  const sort = q.get("sort") === "name" ? "name" : q.get("sort") === "cohort" ? "cohort" : "rank";
  const found = withRank.filter((s) => !needle || s.name.toLowerCase().includes(needle)).sort((a, b) => (sort === "name" ? a.name.localeCompare(b.name) : sort === "cohort" ? a.cohort.name.localeCompare(b.cohort.name) || a.rank - b.rank : a.rank - b.rank));
  const size = 50;
  const pages = Math.max(1, Math.ceil(found.length / size));
  const page = Math.min(pages, Math.max(1, Number(q.get("page")) || 1));
  const rows = found.slice((page - 1) * size, page * size).map((s) => ({ rank: s.rank, name: s.name, points: s.points, me: false, title: s.cohort.name, extra: { now: s.points, last: 40, all: s.points + 40 } }));
  return { ...base, scope: `${cohort ? ADMIN_COHORTS.find((c) => c.id === cohort)!.name : "All cohorts"}. Every student, full names.`, rows, me: { rank: null, total: ranked.length }, admin: { page, pages, size, total: ranked.length, matched: found.length, q: needle, cohort, sort, dir: "asc", cohorts: ADMIN_COHORTS } };
}


/* ------------------------------------------------------------------- shop */
const LOOKS = [
  { id: "frame-blue", label: "Blue frame", kind: "frame" as const, cost: 150 },
  { id: "frame-lime", label: "Lime frame", kind: "frame" as const, cost: 150 },
  { id: "frame-ink", label: "Double ink frame", kind: "frame" as const, cost: 300 },
  { id: "title-blue", label: "Blue title", kind: "title" as const, cost: 200 },
  { id: "title-fill", label: "Title on a lime tag", kind: "title" as const, cost: 400 },
];
const ITEMS = [
  { id: "streak_repair", label: "Streak repair", cost: 60, text: "Brings back a streak you lost in the last 2 days. One a week.", ready: true },
  { id: "hints_3", label: "3 extra hints", cost: 30, text: "3 more hints for today. One buy a day.", ready: true },
  { id: "bonus_case", label: "Bonus challenge", cost: 80, text: "One extra hard case this week.", ready: false },
];
export const shopState = { balance: 420, owned: new Set<string>(["frame-blue"]), look: { frame: "frame-blue" as string | null, title: null as string | null }, hints: false };
export function resetShop() {
  shopState.balance = 420;
  shopState.owned = new Set(["frame-blue"]);
  shopState.look = { frame: "frame-blue", title: null };
  shopState.hints = false;
}
export function shop(): C.XpShop {
  return { v: 1, ready: true, balance: shopState.balance, streak: { count: 6, alive: true }, repair: { ok: false, text: "Your streak is still going." }, items: ITEMS, looks: LOOKS.map((l) => ({ ...l, owned: shopState.owned.has(l.id), worn: shopState.look[l.kind] === l.id })), note: "Spending XP never lowers your level or this week's league points." };
}
const lookStr = () => [shopState.look.frame, shopState.look.title].filter(Boolean).join("|") || null;
export const league = {
  buy(item: unknown): C.BuyResult {
    const id = String(item ?? "");
    if (id.startsWith("look:")) {
      const l = LOOKS.find((x) => x.id === id.slice(5));
      if (!l) return { error: "Unknown item." };
      if (shopState.owned.has(l.id)) return { error: "You already own this." };
      if (shopState.balance < l.cost) return { error: `You need ${l.cost - shopState.balance} more XP.` };
      shopState.balance -= l.cost;
      shopState.owned.add(l.id);
      shopState.look[l.kind] = l.id;
      return { error: null, balance: shopState.balance, look: lookStr() };
    }
    const it = ITEMS.find((x) => x.id === id);
    if (!it) return { error: "Unknown item." };
    if (!it.ready) return { error: "Coming soon." };
    if (id === "streak_repair") return { error: "Your streak is still going." };
    if (shopState.hints) return { error: "You've already bought today's hints." };
    if (shopState.balance < it.cost) return { error: `You need ${it.cost - shopState.balance} more XP.` };
    shopState.hints = true;
    shopState.balance -= it.cost;
    return { error: null, balance: shopState.balance };
  },
  wear(kind: unknown, id: unknown): { error: string | null; look?: string | null } {
    if (kind !== "frame" && kind !== "title") return { error: "Unknown item." };
    if (id && !shopState.owned.has(String(id))) return { error: "Buy it first." };
    shopState.look[kind] = id ? String(id) : null;
    return { error: null, look: lookStr() };
  },
  alias: (name: unknown) => ({ error: null, alias: name ? String(name) : null }),
};
