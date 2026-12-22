/**
 * Mock Smart practice (mock builds only): the coach, the quiz path, a lesson,
 * the review and the revise list, in the server's shapes. The keys live
 * here, never in a screen. Sample content written for the mock.
 */
import type { SmartAnswer, SmartCoach, SmartCoachCheck, SmartCoachStep, SmartItem, SmartMore, SmartPayout, SmartPlay, SmartQuizzes, SmartRevise } from "@/api/contract";

type Key = { item: SmartItem; groups?: Record<string, 0 | 1>; right: (a: SmartAnswer) => boolean; answer: string; student: string; clinician: string };

const ITEMS: Key[] = [
  {
    item: { id: "m1", kind: "mcq", prompt: "Loss of pleasure in things once enjoyed is called", options: [{ id: 0, text: "Alogia" }, { id: 1, text: "Anhedonia" }, { id: 2, text: "Avolition" }, { id: 3, text: "Apathy" }] },
    right: (a) => a.kind === "mcq" && a.option === 1,
    answer: "Anhedonia",
    student: "Anhedonia means no pleasure from things that used to feel good.",
    clinician: "A core feature of a depressive episode; ask about hobbies, food and company.",
  },
  {
    item: { id: "t1", kind: "tf", statement: "A delusion is a fixed false belief that does not fit the person's culture." },
    right: (a) => a.kind === "tf" && a.value === true,
    answer: "True",
    student: "Yes. Fixed, false, and not shared by their culture.",
    clinician: "Check the belief against the person's cultural and religious setting first.",
  },
  {
    item: { id: "x1", kind: "match", prompt: "Match the term to its meaning", left: [{ id: 0, text: "Insomnia" }, { id: 1, text: "Hypersomnia" }], right: [{ id: 0, text: "Sleeping too much" }, { id: 1, text: "Trouble sleeping" }] },
    right: (a) => a.kind === "match" && a.pairs["0"] === 1 && a.pairs["1"] === 0,
    answer: "Insomnia → Trouble sleeping · Hypersomnia → Sleeping too much",
    student: "In is trouble getting or staying asleep; hyper is too much sleep.",
    clinician: "Both can be part of a mood episode; ask about the pattern across the week.",
  },
  {
    item: { id: "o1", kind: "order", prompt: "Put the interview in order", steps: [{ id: 0, text: "Ask about risk" }, { id: 1, text: "Greet and explain" }, { id: 2, text: "Ask what brings them" }] },
    right: (a) => a.kind === "order" && a.order.join(",") === "1,2,0",
    answer: "1. Greet and explain  2. Ask what brings them  3. Ask about risk",
    student: "Start with a welcome, then their story, then the harder questions.",
    clinician: "Rapport first makes risk questions easier to answer honestly.",
  },
  {
    item: { id: "s1", kind: "sort", prompt: "Positive or negative symptom?", buckets: ["Positive", "Negative"], items: [{ id: 0, text: "Hallucinations" }, { id: 1, text: "Flat affect" }] },
    right: (a) => a.kind === "sort" && a.placed["0"] === 0 && a.placed["1"] === 1,
    groups: { "0": 0, "1": 1 },
    answer: "Positive: Hallucinations · Negative: Flat affect",
    student: "Positive means something added; negative means something missing.",
    clinician: "Negative symptoms often change daily life the most.",
  },
];

const state = { stars: 0, goal: 20, coachRight: 0 };
export function resetSmart() {
  state.stars = 0;
  state.goal = 20;
  state.coachRight = 0;
}

const payout = (right: number, total: number): SmartPayout => ({
  stars: right === total ? 3 : right >= total - 1 ? 2 : right ? 1 : 0,
  xp: right * 10 + 15,
  lines: [{ label: `${right} correct`, xp: right * 10 }, { label: "Lesson done", xp: 15 }],
  chest: false,
  levelUp: null,
  newBadges: right === total ? [{ id: "perfect", title: "Perfect", icon: "⭐" }] : [],
  streak: { count: 3, usedFreeze: false },
  goalHit: false,
  level: { level: 2, title: "Observer", toNext: 120, nextTitle: "Note taker" },
});

export const smartMore = (): SmartMore => ({ v: 1, revise: 2, coachPct: 12, nextLesson: state.stars ? null : { id: "signs-1", title: "Words for what you see" } });

export const smartQuizzes = (): SmartQuizzes => ({
  v: 1,
  units: [{ id: "signs", title: "Signs and symptoms", tone: "blue", stars: state.stars, max: 6, lessons: [{ id: "signs-1", title: "Words for what you see", stars: state.stars }, { id: "signs-2", title: "Mood words", stars: 0 }] }],
  next: state.stars ? "signs-2" : "signs-1",
  badges: [{ id: "perfect", title: "Perfect", text: "Every answer right in a lesson", icon: "⭐", has: state.stars === 3 }],
  dailyGoal: state.goal,
  goals: [20, 40, 60],
});
export const setGoal = (g: unknown) => {
  if (g === 20 || g === 40 || g === 60) state.goal = g;
  return smartQuizzes();
};

export function smartPlay(id: string): SmartPlay | null {
  if (id === "review") return { v: 1, id, title: "Review", mode: "review", items: [ITEMS[0]!.item], run: "mock-run-review" };
  if (id !== "signs-1" && id !== "signs-2") return null;
  return { v: 1, id, title: id === "signs-1" ? "Words for what you see" : "Mood words", mode: "lesson", items: ITEMS.map((k) => k.item), run: `mock-run-${id}` };
}

let n = 0;
export function smartCheck(item: string, answer: SmartAnswer) {
  const k = ITEMS.find((x) => x.item.id === item);
  if (!k) return null;
  const correct = k.right(answer);
  return { correct, answer: k.answer, ...(k.groups ? { groups: k.groups } : {}), student: k.student, clinician: k.clinician, receipt: `r${++n}:${item}:${correct ? 1 : 0}` };
}
export function smartFinish(id: string, receipts: unknown) {
  const list = Array.isArray(receipts) ? (receipts as string[]) : [];
  const seen = new Map<string, boolean>();
  for (const r of list) {
    const [, item, ok] = r.split(":");
    if (item && !seen.has(item)) seen.set(item, ok === "1");
  }
  const right = [...seen.values()].filter(Boolean).length;
  const p = payout(right, seen.size);
  if (id !== "review") state.stars = Math.max(state.stars, p.stars);
  return { payout: p };
}

const COACH: { id: string; term: string; meaning: string }[] = [
  { id: "c1", term: "Anhedonia", meaning: "No pleasure from things that used to feel good" },
  { id: "c2", term: "Avolition", meaning: "Hard to start or keep going with tasks" },
];
const ask = (c: (typeof COACH)[number], reason: string, again = false): SmartCoachStep => ({
  kind: "ask",
  reason,
  format: "pick-term",
  prompt: "Which term is this?",
  question: `"${c.meaning}"`,
  options: COACH.map((x, k) => ({ id: String(k), text: x.term })),
  ticket: `t:${c.id}:${again ? 1 : 0}`,
});
const teach = (c: (typeof COACH)[number], reason: string): SmartCoachStep => ({ kind: "teach", reason, domain: "Signs and symptoms", term: c.term, meaning: c.meaning, clinician: `${c.term}: ask how a usual week looks.`, hook: null, mixed: false, near: [] });

export function smartCoach(domain: string | null): SmartCoach {
  const d = domain || "all";
  return {
    v: 1,
    domain: d,
    title: d === "all" ? "Mixed coaching" : "Signs and symptoms",
    domains: [{ id: "psychopathology", title: "Signs and symptoms" }],
    mastery: { pct: 12, seen: 4, total: 40, mastered: 1 },
    mixups: [{ a: "Anhedonia", b: "Avolition", times: 2 }],
    steps: [teach(COACH[0]!, "New concept"), ask(COACH[0]!, "New concept"), ask(COACH[1]!, "Due for review")],
    run: "mock-coach-run",
  };
}
export function smartCoachCheck(ticket: string, pick: string | null): SmartCoachCheck {
  const [, id, again] = ticket.split(":");
  const c = COACH.find((x) => x.id === id) ?? COACH[0]!;
  const chosen = COACH[Number(pick)];
  const correct = chosen?.id === c.id;
  return {
    correct,
    term: c.term,
    meaning: c.meaning,
    clinician: `${c.term}: ask how a usual week looks.`,
    level: correct ? 2 : 0,
    picked: correct || !chosen ? null : { term: chosen.term, meaning: chosen.meaning },
    again: correct || again === "1" ? [] : [teach(c, "Let's lock this one in"), ask(c, "Second chance", true)],
    receipt: `k:${c.id}:${correct ? 1 : 0}`,
  };
}
export function smartCoachFinish(receipts: unknown) {
  const list = Array.isArray(receipts) ? (receipts as string[]) : [];
  const seen = new Map<string, boolean>();
  for (const r of list) {
    const [, id, ok] = r.split(":");
    if (id && !seen.has(id)) seen.set(id, ok === "1");
  }
  const right = [...seen.values()].filter(Boolean).length;
  return { payout: { ...payout(right, seen.size), stars: 0 as const }, changed: [...seen.entries()].map(([id, ok]) => ({ term: COACH.find((x) => x.id === id)?.term ?? id, before: 1, after: ok ? 2 : 0 })) };
}

export const smartRevise = (): SmartRevise => ({
  v: 1,
  status: "ready",
  minutes: 8,
  today: [
    { id: "review", kind: "review", title: "Review questions you missed", why: "They are due today", minutes: 3, open: { screen: "review" } },
    { id: "coach-psychopathology", kind: "coach", title: "Coach: Signs and symptoms", why: "Terms you mixed up", minutes: 5, open: { screen: "coach", domain: "psychopathology" } },
  ],
  later: [{ id: "refresh-m1", kind: "refresh", title: "Look again at Mood disorders", why: "Last read two weeks ago", minutes: 6, when: "Tomorrow", open: { screen: "target", target: { screen: "study", web: "/study" } } }],
  week: { days: ["2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-14", "2026-12-15"].map((day, i) => ({ day, active: i % 2 === 0 })), modules: 2 },
});
