/**
 * Mock lesson quizzes and the daily goal (mock builds only), in the server's shapes. The keys live
 * here, never in a screen. Sample content written for the mock.
 */
import type { SmartAnswer, SmartItem, SmartPayout, SmartPlay, SmartQuizzes } from "@/api/contract";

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

const state = { stars: 0, goal: 20 };
export function resetSmart() {
  state.stars = 0;
  state.goal = 20;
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
export function smartFinish(receipts: unknown) {
  const list = Array.isArray(receipts) ? (receipts as string[]) : [];
  const seen = new Map<string, boolean>();
  for (const r of list) {
    const [, item, ok] = r.split(":");
    if (item && !seen.has(item)) seen.set(item, ok === "1");
  }
  const right = [...seen.values()].filter(Boolean).length;
  const p = payout(right, seen.size);
  state.stars = Math.max(state.stars, p.stars);
  return { payout: p };
}
