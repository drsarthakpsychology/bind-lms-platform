/**
 * SAMPLE "Investigate any case" for the browser build: POST /play/daily/investigate
 * (the case list) and POST /play/daily/move with mode "replay" (the staged
 * work-up, replayed from the log the phone keeps). Mock builds only: this
 * folder is required by src/api/mock/server.ts only when EXPO_PUBLIC_API_MODE
 * is "mock".
 *
 * Everything here is invented for screenshots and tests. It is one made-up
 * patient, listed three times at different levels. It holds no case from the
 * website and no answer key from it. The answers live here, never in a
 * screen, and reach the phone only once earned, as on the server
 * (src/lib/games/daily/workup).
 */
import type * as P from "../types";

type Act = P.WorkupAction;

const SAMPLE = "Sample case";
const ITEMS: P.InvestigateItem[] = [
  { id: "sample-low-mood", who: `${SAMPLE}: Anil, 45, shopkeeper`, setting: "Sample clinic, medicine OPD", difficulty: 1, guided: true },
  { id: "sample-low-mood-2", who: `${SAMPLE}: Anil, 45, shopkeeper (harder)`, setting: "Sample clinic, referral from a physician", difficulty: 2, guided: true },
  { id: "sample-low-mood-3", who: `${SAMPLE}: Anil, 45, shopkeeper (no consultant path)`, setting: "Sample clinic, walk in", difficulty: 3, guided: false },
];

const STAGES = ["referral", "history", "mse", "risk", "tests", "ddx", "formulation", "plan", "debrief"];
const STAGE_LABEL: Record<string, string> = { referral: "Referral", history: "History", mse: "Mental state", risk: "Risk", tests: "Tests", ddx: "Differential", formulation: "Formulation", plan: "Plan", debrief: "Debrief" };

const HISTORY = [
  { id: "complaint", label: "What is troubling him and since when", cost: 6, text: "\"I just feel flat. It started about two months ago, after the shop slowed down.\"", follow: [{ id: "complaint.1", ask: "What is a usual day like now?", cost: 2, text: "He opens the shop late, sits at the counter and watches the street.", flag: true }] },
  { id: "sleep", label: "Sleep and appetite", cost: 4, text: "Wakes at four in the morning and cannot go back to sleep. Eating less, has lost some weight.", follow: [{ id: "sleep.1", ask: "Any change in energy?", cost: 2, text: "Tired all day, even after doing very little.", flag: true }] },
  { id: "interest", label: "Interest and enjoyment", cost: 4, text: "Stopped going to the evening cricket group. \"Nothing feels worth the effort.\"", follow: [] },
  { id: "stress", label: "Work, money and family", cost: 4, text: "Sales are down and he has a loan. His wife is worried and he has stopped talking about it.", follow: [] },
  { id: "past", label: "Past illness and substances", cost: 3, text: "No earlier episodes. No alcohol. One cup of tea after each meal. No medicines.", follow: [] },
];

const MSE = [
  { id: "appearance", label: "Appearance", finding: "Tidy, but looks tired.", abnormal: false },
  { id: "behaviour", label: "Behaviour and rapport", finding: "Slow, speaks little, polite. Eye contact fades.", abnormal: true },
  { id: "speech", label: "Speech", finding: "Quiet, slow, answers are short.", abnormal: true },
  { id: "mood", label: "Mood (in their words)", finding: "\"Heavy. Flat.\"", abnormal: true },
  { id: "affect", label: "Affect", finding: "Low and restricted, brightens little.", abnormal: true },
  { id: "thought", label: "Thought", finding: "No delusions. Preoccupied with letting his family down.", abnormal: true },
];

const RISK_Q = [
  { id: "suicide", label: "Thoughts of suicide or self-harm", answer: "Some passing thoughts that his family would manage without him. No plan, no wish to act." },
  { id: "others", label: "Harm to others", answer: "None." },
  { id: "neglect", label: "Self-neglect", answer: "Eating less. Still washes and dresses." },
];
const RISK_ACTIONS = [
  { i: 0, text: "Ask directly and often, involve his wife with his consent, and review soon", grade: "best" as const, why: "Passing thoughts without a plan call for direct questions, family support and a short review." },
  { i: 1, text: "Record low risk and move on", grade: "ok" as const, why: "Passing thoughts are worth watching, not filing away." },
  { i: 2, text: "Do not ask about suicide in case it puts the idea in his head", grade: "unsafe" as const, why: "Asking directly does not cause suicidal thoughts and is how risk is found." },
];

const TESTS = [
  { id: "t1", kind: "lab", label: "Thyroid function (TSH)", result: "In the normal range.", need: 2 as const, why: "A physical cause of low mood is worth ruling out once.", cost: { rs: 300, days: 1 }, yield: 2 as const, unsafe: null },
  { id: "t2", kind: "lab", label: "Full blood count", result: "Normal.", need: 1 as const, why: "Reasonable, but it rarely changes the plan here.", cost: { rs: 250, days: 1 }, yield: 1 as const, unsafe: null },
  { id: "t3", kind: "scale", label: "A depression rating scale", result: "A moderate score.", need: 2 as const, why: "Gives a baseline to compare with later.", cost: { rs: 0, days: 0 }, yield: 2 as const, unsafe: null },
  { id: "t4", kind: "scan", label: "CT scan of the head", result: "Normal.", need: 0 as const, why: "Nothing in the story points to a brain cause. It adds cost and worry.", cost: { rs: 4500, days: 3 }, yield: 0 as const, unsafe: "Not needed here." },
];

const POOL = [
  { id: "dep", name: "Depressive episode" },
  { id: "adj", name: "Adjustment disorder" },
  { id: "hypo", name: "Low mood from an underactive thyroid" },
  { id: "grief", name: "Grief reaction" },
  { id: "anx", name: "Generalised anxiety" },
];
const ANSWER = { id: "dep", name: "Depressive episode", chapter: "Mood disorders" };
const WHY: Record<string, string> = {
  dep: "Low mood and lost interest for over two weeks, with early waking, low energy, weight loss and guilt. That fits a depressive episode.",
  adj: "Stress started it, but the picture is fuller than an adjustment disorder.",
  hypo: "Worth ruling out with a blood test, which was normal.",
  grief: "There has been no death or loss of that kind.",
  anx: "Worry is not the main picture.",
};

const FACTORS: { id: string; text: string; truth: P.FiveP }[] = [
  { id: "f1", text: "Two months of low mood, early waking and lost interest", truth: "presenting" },
  { id: "f2", text: "A close relative had a similar low period", truth: "predisposing" },
  { id: "f3", text: "The shop slowed down and the loan grew", truth: "precipitating" },
  { id: "f4", text: "He has stopped talking about it and sees friends less", truth: "perpetuating" },
  { id: "f5", text: "A supportive wife and no alcohol use", truth: "protective" },
];
const FIVE_P: { id: P.FiveP; label: string }[] = [
  { id: "presenting", label: "Presenting" },
  { id: "predisposing", label: "Predisposing" },
  { id: "precipitating", label: "Precipitating" },
  { id: "perpetuating", label: "Perpetuating" },
  { id: "protective", label: "Protective" },
];
const PLAN = [
  { id: "p1", text: "Explain the diagnosis, and raise treatment choices with the psychiatrist", grade: "core" as const, why: "Medicine choices sit with the psychiatrist." },
  { id: "p2", text: "Start talking therapy that adds back daily activity", grade: "core" as const, why: "Planned activity is a first step in treating low mood." },
  { id: "p3", text: "Meet his wife, with his consent, about how to help", grade: "ok" as const, why: "Family support helps." },
  { id: "p4", text: "Tell him to cheer up and take a holiday", grade: "avoid" as const, why: "It dismisses a treatable illness." },
];

/* ------------------------------------------------------------------ state */

type Snap = { at: "h" | "m"; ids: string[]; c: number[] };
type St = {
  inv: boolean;
  stage: number;
  asked: Set<string>;
  coll: Set<string>;
  examined: Set<string>;
  mseMarked: string[] | null;
  rq: Set<string>;
  risk: { lv: string; i: number } | null;
  tests: Set<string>;
  ddx: string[] | null;
  ddxC: number[];
  snaps: Snap[];
  form: Record<string, string> | null;
  plan: string[] | null;
  hints: number;
  over: "solved" | "lost" | null;
};
const start = (): St => ({ inv: false, stage: 0, asked: new Set(), coll: new Set(), examined: new Set(), mseMarked: null, rq: new Set(), risk: null, tests: new Set(), ddx: null, ddxC: [], snaps: [], form: null, plan: null, hints: 0, over: null });

const HIST_BUDGET = 24;
const COLL_BUDGET = 12;
const TEST_MAX = 3;
const COLL = [
  { id: "c1", kind: "person" as const, who: "His wife", label: "Speak to his wife, with his consent", cost: 6, text: "\"He has gone quiet. He sits up at night. He was never like this.\"", yield: 2 as const, why: "A close view of the change from his usual self." },
  { id: "c2", kind: "doc" as const, who: "The physician's note", label: "Read the physician's note", cost: 4, text: "No chest or stomach cause found. Bloods advised.", yield: 1 as const, why: "Useful, but it adds little to the history." },
  { id: "c3", kind: "doc" as const, who: "His shop sales book", label: "Read his sales book", cost: 4, text: "Sales halved over three months.", yield: 0 as const, why: "Explains the stress, not the diagnosis." },
];

const cost = (st: St) => HISTORY.reduce((n, a) => n + (st.asked.has(a.id) ? a.cost : 0) + a.follow.reduce((m, f) => m + (st.asked.has(f.id) ? f.cost : 0), 0), 0);
const collUsed = (st: St) => COLL.reduce((n, c) => n + (st.coll.has(c.id) ? c.cost : 0), 0);

/** Applies one move. A move that does not fit the stage changes nothing, as on the server. */
function apply(st: St, a: Act): St {
  if (st.over) return st;
  const n: St = { ...st, asked: new Set(st.asked), coll: new Set(st.coll), examined: new Set(st.examined), rq: new Set(st.rq), tests: new Set(st.tests), snaps: [...st.snaps] };
  const snapDue = st.inv && ((st.stage === 2 && !st.snaps.some((s) => s.at === "h")) || (st.stage === 3 && !st.snaps.some((s) => s.at === "m")));
  switch (a.t) {
    case "hint":
      if (n.hints < 3 && n.stage <= 5) n.hints += 1;
      return n;
    case "giveup":
      n.over = "lost";
      n.stage = 8;
      return n;
    case "w":
      break;
    default:
      return st;
  }
  if (a.k === "ddx-snap") {
    if (snapDue && a.at === (st.stage === 2 ? "h" : "m") && a.ids.length === 3 && a.ids.every((id) => POOL.some((p) => p.id === id))) n.snaps.push({ at: a.at, ids: a.ids, c: a.c });
    return n;
  }
  if (snapDue) return st;
  switch (a.k) {
    case "next":
      if (st.stage === 0) {
        n.stage = 1;
        n.inv = a.inv === true;
      } else if (st.stage === 1 || st.stage === 4) n.stage = st.stage + 1;
      return n;
    case "ask": {
      if (st.stage !== 1) return st;
      const area = HISTORY.find((h) => h.id === a.id);
      const f = HISTORY.flatMap((h) => h.follow).find((x) => x.id === a.id);
      const c = area?.cost ?? f?.cost;
      if (c === undefined || n.asked.has(a.id) || cost(st) + c > HIST_BUDGET) return st;
      n.asked.add(a.id);
      return n;
    }
    case "coll": {
      const s = COLL.find((x) => x.id === a.id);
      if (!st.inv || st.stage !== 1 || !s || n.coll.has(s.id) || collUsed(st) + s.cost > COLL_BUDGET) return st;
      n.coll.add(s.id);
      return n;
    }
    case "exam":
      if (st.stage === 2 && MSE.some((d) => d.id === a.id)) n.examined.add(a.id);
      return n;
    case "mse":
      if (st.stage !== 2 || st.mseMarked) return st;
      n.mseMarked = a.ids.filter((id) => st.examined.has(id));
      n.stage = 3;
      return n;
    case "rq":
      if (st.stage === 3 && RISK_Q.some((q) => q.id === a.id)) n.rq.add(a.id);
      return n;
    case "risk":
      if (st.stage !== 3 || st.risk || !RISK_ACTIONS.some((x) => x.i === a.i)) return st;
      n.risk = { lv: a.lv, i: a.i };
      n.stage = 4;
      return n;
    case "test":
      if (st.stage === 4 && TESTS.some((t) => t.id === a.id) && !n.tests.has(a.id) && n.tests.size < TEST_MAX) n.tests.add(a.id);
      return n;
    case "ddx":
      if (st.stage !== 5 || a.ids.length !== 3 || !a.ids.every((id) => POOL.some((p) => p.id === id))) return st;
      n.ddx = a.ids;
      n.ddxC = a.c ?? [];
      n.stage = 6;
      return n;
    case "form":
      if (st.stage !== 6 || Object.keys(a.m).length !== FACTORS.length) return st;
      n.form = a.m;
      n.stage = 7;
      return n;
    case "plan":
      if (st.stage !== 7 || !a.ids.length) return st;
      n.plan = a.ids;
      n.stage = 8;
      n.over = n.ddx?.[0] === ANSWER.id ? "solved" : "lost";
      return n;
    default:
      return st;
  }
}

/** The state after a log of moves, replayed from the start. */
function replay(log: unknown[]): { st: St; log: Act[] } {
  let st = start();
  const kept: Act[] = [];
  for (const a of log.slice(0, 160)) {
    if (!a || typeof a !== "object") continue;
    const next = apply(st, a as Act);
    if (next !== st) kept.push(a as Act);
    st = next;
  }
  return { st, log: kept };
}

/* ------------------------------------------------------------------- view */

const names = (ids: string[]) => ids.map((id) => POOL.find((p) => p.id === id)?.name ?? id);

function scoreOf(st: St) {
  const parts = [
    { id: "history", label: "History", max: 15, got: Math.min(15, st.asked.size * 3), done: st.stage > 1 },
    { id: "mse", label: "Mental state", max: 10, got: st.mseMarked ? Math.round((10 * st.mseMarked.filter((id) => MSE.find((d) => d.id === id)?.abnormal).length) / Math.max(1, st.mseMarked.length || 1)) : 0, done: st.mseMarked !== null },
    { id: "risk", label: "Risk", max: 10, got: st.risk ? ({ 0: 10, 1: 5, 2: 0 } as Record<number, number>)[st.risk.i] ?? 0 : 0, done: st.risk !== null },
    { id: "tests", label: "Tests", max: 15, got: [...st.tests].reduce((n, id) => n + (TESTS.find((t) => t.id === id)?.need ?? 0) * 3, 0), done: st.stage > 4 },
    { id: "ddx", label: "Differential", max: 20, got: st.ddx ? (st.ddx[0] === ANSWER.id ? 20 : st.ddx.includes(ANSWER.id) ? 10 : 0) : 0, done: st.ddx !== null },
    { id: "formulation", label: "Formulation", max: 10, got: st.form ? FACTORS.filter((f) => st.form![f.id] === f.truth).length * 2 : 0, done: st.form !== null },
    { id: "plan", label: "Plan", max: 10, got: st.plan ? Math.min(10, st.plan.reduce((n, id) => n + ({ core: 5, ok: 2, avoid: -5 }[PLAN.find((p) => p.id === id)?.grade ?? "ok"] ?? 0), 0)) : 0, done: st.plan !== null },
  ].map((p) => ({ ...p, got: Math.max(0, p.got), notes: [] as string[] }));
  const hintLoss = [0, 0, 3, 6][Math.min(3, st.hints)]!;
  const reasoning = st.inv ? { got: st.ddx ? (st.ddx[0] === ANSWER.id ? 10 : 4) : 0, max: 10, done: st.ddx !== null, notes: [] as string[] } : null;
  const total = Math.max(0, parts.reduce((n, p) => n + p.got, 0) + (reasoning?.got ?? 0) - hintLoss);
  return { parts, hintLoss, total, ...(reasoning ? { reasoning } : {}) };
}

function view(id: string, st: St, item: P.InvestigateItem): P.WorkupView {
  const hist = st.stage >= 1;
  const snapAt: "h" | "m" | null = st.inv ? (st.stage === 2 && !st.snaps.some((s) => s.at === "h") ? "h" : st.stage === 3 && !st.snaps.some((s) => s.at === "m") ? "m" : null) : null;
  const done = st.over !== null;
  const HINTS = ["Think about how long the low mood has lasted.", "Sleep, appetite and energy all changed.", "Rule out a physical cause once, then treat."];
  const score = scoreOf(st);
  const mseDone = st.mseMarked !== null;
  const investigation: P.InvestigationView | null = st.inv
    ? {
        snapNow: snapAt,
        pool: st.stage >= 2 ? POOL : null,
        snaps: st.snaps.map((s) => ({ at: s.at, label: s.at === "h" ? "After the history" : "After the mental state", items: s.ids.map((x, i) => ({ id: x, name: names([x])[0]!, c: s.c[i] ?? 1 })) })),
        collateral: st.stage >= 1 ? { budget: COLL_BUDGET, used: collUsed(st), sources: COLL.map((c) => ({ id: c.id, kind: c.kind, who: c.who, label: c.label, cost: c.cost, opened: st.coll.has(c.id), text: st.coll.has(c.id) ? c.text : null, yield: done && st.coll.has(c.id) ? c.yield : null, why: done && st.coll.has(c.id) ? c.why : null })) } : null,
        debrief: done
          ? {
              steps: st.snaps.map((s, i) => ({ from: i === 0 ? "start" : "h", to: s.at, move: s.ids[0] === ANSWER.id ? ("toward" as const) : ("flat" as const), label: s.at === "h" ? "History" : "Mental state", before: i === 0 ? 0 : 50, after: s.ids[0] === ANSWER.id ? 80 : 30 })),
              fit: st.snaps.map((s) => ({ at: s.at, label: s.at === "h" ? "After the history" : "After the mental state", fit: s.ids.includes(ANSWER.id) ? 80 : 20 })),
              parts: { order: 70, ddx: score.reasoning?.got ? score.reasoning.got * 10 : 0, invest: 60, safety: st.risk?.i === 0 ? 100 : 40 },
              path: {
                ask: { ideal: HISTORY.map((h) => ({ label: h.label, why: "Sample consultant path.", done: st.asked.has(h.id) })), yours: HISTORY.filter((h) => st.asked.has(h.id)).map((h) => h.label) },
                mse: { ideal: MSE.filter((d) => d.abnormal).map((d) => ({ label: d.label, why: "Sample consultant path.", done: st.examined.has(d.id) })), yours: MSE.filter((d) => st.examined.has(d.id)).map((d) => d.label) },
                tests: { ideal: TESTS.filter((t) => t.need === 2).map((t) => ({ label: t.label, why: t.why, done: st.tests.has(t.id) })), yours: TESTS.filter((t) => st.tests.has(t.id)).map((t) => t.label) },
                ddx: [{ at: "h" as const, label: "After the history", ideal: [{ name: "Depressive episode", c: 6 }, { name: "Adjustment disorder", c: 3 }, { name: "Low mood from an underactive thyroid", c: 1 }], why: "Sample consultant path.", yours: st.snaps.find((s) => s.at === "h") ? st.snaps.find((s) => s.at === "h")!.ids.map((x, i) => ({ name: names([x])[0]!, c: st.snaps.find((s) => s.at === "h")!.c[i] ?? 1 })) : null }],
              },
            }
          : null,
      }
    : null;

  return {
    caseId: id,
    stage: st.stage,
    stages: STAGES.map((s, i) => ({ id: s, label: STAGE_LABEL[s]!, done: i < st.stage })),
    status: st.over ?? "playing",
    setting: item.setting,
    difficulty: item.difficulty,
    opening: { who: "Anil, 45, a shopkeeper", says: "I just feel flat and tired.", since: "About two months", seen: ["Saw a physician for tiredness", "No cause found on examination"] },
    referral: { from: "Sample physician, medicine OPD", reason: "\"Two months of tiredness, poor sleep and weight loss. Examination normal. Please assess his mood.\"", whyNow: "His wife asked for a mental health opinion this week.", arrive: ["Anil arrives with his wife and sits quietly", "He answers in short sentences"] },
    history: hist ? { budget: HIST_BUDGET, used: cost(st), areas: HISTORY.map((h) => ({ id: h.id, label: h.label, cost: h.cost, asked: st.asked.has(h.id), text: st.asked.has(h.id) ? h.text : null, follow: h.follow.map((f) => ({ id: f.id, ask: f.ask, cost: f.cost, asked: st.asked.has(f.id), text: st.asked.has(f.id) ? f.text : null, flag: st.asked.has(f.id) ? f.flag : null })) })) } : null,
    mse: st.stage >= 2 ? { max: 6, submitted: mseDone, domains: MSE.map((d) => ({ id: d.id, label: d.label, examined: st.examined.has(d.id), finding: st.examined.has(d.id) ? d.finding : null, abnormal: mseDone && st.examined.has(d.id) ? d.abnormal : null, marked: mseDone ? st.mseMarked!.includes(d.id) : null })) } : null,
    risk: st.stage >= 3 ? { questions: RISK_Q.map((q) => ({ id: q.id, label: q.label, asked: st.rq.has(q.id), answer: st.rq.has(q.id) ? q.answer : null })), levels: ["low", "moderate", "high"], actions: RISK_ACTIONS.map((x) => ({ i: x.i, text: x.text, grade: st.risk ? x.grade : null, why: st.risk ? x.why : null })), picked: st.risk ? { level: st.risk.lv, act: st.risk.i } : null, truth: st.risk ? { level: "moderate", why: "Passing thoughts without a plan, with low mood and money worries." } : null } : null,
    tests: st.stage >= 4 ? { max: TEST_MAX, items: TESTS.map((t) => ({ id: t.id, kind: t.kind, label: t.label, ordered: st.tests.has(t.id), result: st.tests.has(t.id) ? t.result : null, need: done || st.stage > 4 ? t.need : null, why: done || st.stage > 4 ? t.why : null, cost: t.cost, yield: done || st.stage > 4 ? t.yield : null, unsafe: done ? t.unsafe : null })), budget: 5000, spent: [...st.tests].reduce((s, id) => ({ rs: s.rs + (TESTS.find((t) => t.id === id)?.cost.rs ?? 0), days: Math.max(s.days, TESTS.find((t) => t.id === id)?.cost.days ?? 0) }), { rs: 0, days: 0 }) } : null,
    ddx: st.stage >= 5 ? { pool: POOL, ranked: st.ddx, answer: st.ddx ? ANSWER : null, why: st.ddx ? POOL.map((p) => ({ id: p.id, name: p.name, text: WHY[p.id]!, correct: p.id === ANSWER.id, key: p.id === ANSWER.id })) : null } : null,
    formulation: st.stage >= 6 ? { ps: FIVE_P, factors: FACTORS.map((f) => ({ id: f.id, text: f.text, placed: (st.form?.[f.id] as P.FiveP | undefined) ?? null, truth: st.form ? f.truth : null })) } : null,
    plan: st.stage >= 7 ? { submitted: st.plan !== null, items: PLAN.map((p) => ({ id: p.id, text: p.text, picked: st.plan?.includes(p.id) ?? false, grade: st.plan ? p.grade : null, why: st.plan ? p.why : null })) } : null,
    debrief: done
      ? {
          overview: "Sample debrief. A depressive episode needs low mood or lost interest for at least two weeks, with other changes such as sleep, appetite, energy and guilt. Rule out a physical cause once, ask about risk directly, then treat.",
          walk: ["Two months of flat mood, early waking, weight loss and lost interest fit a depressive episode.", "The blood test was normal, so a thyroid cause is unlikely.", "Passing thoughts of being a burden call for direct questions and family support."],
          errors: ["Ordering a head scan with no sign of a brain cause.", "Not asking about suicide directly."],
          learn: ["Ask directly about suicide.", "Rule out a physical cause once, then treat."],
          missed: HISTORY.filter((h) => !st.asked.has(h.id)).map((h) => h.label),
          timeline: [{ when: "Two months ago", what: "Sales fall and mood drops" }, { when: "Last month", what: "Early waking and weight loss" }, { when: "This week", what: "Referred by the physician" }],
          genogram: { people: [{ id: "a", label: "Anil", sex: "m", gen: 1, patient: true }, { id: "w", label: "Wife", sex: "f", gen: 1 }, { id: "k", label: "Son", sex: "m", gen: 2 }], links: [{ couple: ["a", "w"], kids: ["k"] }] },
          file: HISTORY.map((h) => ({ area: h.label, text: h.text, asked: st.asked.has(h.id) })),
          module: "mood-disorders",
          lookAlikes: POOL.filter((p) => p.id !== ANSWER.id).slice(0, 3).map((p) => ({ name: p.name, whyNot: WHY[p.id]! })),
        }
      : null,
    score,
    hints: { used: st.hints, steps: HINTS.slice(0, st.hints), max: 3, next: !done && st.hints < 3 && st.stage <= 5 ? { n: st.hints + 1, points: [0, 3, 3][st.hints]!, usesHint: st.hints >= 1 } : null },
    investigation,
  };
}

/* ----------------------------------------------------------------- routes */

export const investigate = {
  /** POST /play/daily/investigate: who and where, never the diagnosis. */
  investigate(): { ok: true; cases: P.InvestigateItem[] } {
    return { ok: true, cases: ITEMS };
  },
  /** POST /play/daily/move with mode "replay": replay the phone's log, apply one move, answer with the staged work-up. */
  move(input: { caseId?: string; action?: Act; log?: unknown[] }, make: (view: P.WorkupView, log: Act[], st: { justFinished: boolean }) => P.DailyMove): P.DailyMove | null {
    const item = ITEMS.find((i) => i.id === input?.caseId);
    if (!item) return null;
    const before = replay(Array.isArray(input.log) ? input.log : []);
    const after = input.action ? apply(before.st, input.action) : before.st;
    const log = after !== before.st && input.action ? [...before.log, input.action] : before.log;
    return make(view(item.id, after, item), log, { justFinished: before.st.over === null && after.over !== null });
  },
};
