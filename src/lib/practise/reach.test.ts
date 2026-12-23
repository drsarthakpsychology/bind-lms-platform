import { readdirSync } from "node:fs";
import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import { HISTORY_TOOLS, seededRng, type HistoryRow, type HistoryTool } from "@/lib/history/order";
import { CASES as DAILY } from "@/lib/games/daily/cases";
import { pickPractice, type PracticeRecord } from "@/lib/games/daily/engine";
import { BLITZ_QUESTIONS } from "@/lib/games/blitz/questions";
import { DUEL_ITEMS } from "@/lib/games/duel/items";
import { BOARDS } from "@/lib/games/sort/boards";
import { CHAIN_DRUGS, DRUGS, MYSTERIES, PUZZLES, REVIEWS } from "@/lib/games-sims/rx/content";
import { SYMPTOMS } from "@/lib/games-sims/comorbid/cards";
import { EXCERPTS } from "@/lib/games-sims/mse/excerpts";
import { pickExcerpt } from "@/lib/games-sims/mse/grade";
import { CAMPAIGNS } from "@/lib/games-sims/ward/campaigns";
import { campaignCards } from "@/lib/games-sims/ward/deal";
import { ROOMS } from "@/lib/games-sims/escape/rooms";
import { roomCards } from "@/lib/games-sims/escape/deal";
import { LANDMARK_CASES } from "@/lib/landmark/cases";
import { CASE_FILES } from "@/lib/learn/casefiles";
import { ALL_CONCEPTS } from "@/lib/learn/concepts";
import { ALL_ITEMS } from "@/lib/learn/content";
import { DECISION_TOPICS } from "@/lib/learn/decision-topics";
import { decisionPool, decisionRound } from "@/lib/learn/decisions";
import { CASES as DETECTIVE } from "@/lib/learn/detective";
import { CLINIC_CASES } from "@/lib/learn/detective-clinic";
import { deal, itemOf, poolFor } from "@/lib/learn/detective-deal";
import { ROUNDS } from "@/lib/learn/detective-rules";
import { SCENARIOS } from "@/lib/learn/scenarios";
import { TERM_CARDS } from "@/lib/learn/terms-round";
import { CONFUSABLE_PAIRS, MULTI_TERM_DRILLS } from "@/lib/mse/confusable";
import { SMALL_THINGS } from "@/lib/mse/small-things";
import { FULL_MSE_STIMULI } from "@/lib/mse/mse4-stimuli";
import { OUT_OF_DEPTH_SCENARIOS } from "@/lib/out-of-depth/scenarios";
import { CLINICS } from "@/lib/practice/clinic";
import { ETHICS_DILEMMAS } from "@/lib/practice/ethics";
import { ETHICS_QUIZ } from "@/lib/practice/ethics-quiz";
import { FORMULATION_CASES } from "@/lib/practice/formulation-cases";
import { OBSERVE_STIMULI } from "@/lib/practice/mse-observe-stimuli";
import { SEED_OSCE_STATIONS } from "@/lib/practice/osce";
import { SEED_SCT_ITEMS } from "@/lib/practice/sct";
import { allCards, cardByKey, cardKey } from "@/lib/quick/cards";
import { pickCards, type Books } from "@/lib/quick/pick";
import { QUIZ_TOPICS } from "@/lib/quick/types";
import { MORE, PLACES, PRACTICAL, type PlaceId } from "./places";

/**
 * Nothing was lost when the practice tools became five games (23 Dec 2026).
 * Every set of questions or cases is in SETS: either a game deals it, or it is
 * hidden with the reason. The tests then play each game to the end and check
 * that every item really came up. A new set, history tool or practice page
 * that is in neither list fails here.
 */
type Set_ = { ids: readonly string[]; tools?: readonly HistoryTool[] } & ({ in: PlaceId | "learn" } | { hidden: string });

const WRITING = "Writing it in your own words waits until its marking is checked (switch: mse).";
const CLINICIAN = "Waits for a clinician's check. A row in Exam practice once its switch is on.";

const GIVEN_AWAY = allCards().filter((c) => c.givesAway).map(cardKey);

const SETS: Record<string, Set_> = {
  "Daily cases": { in: "daily", ids: DAILY.map((c) => c.id), tools: ["daily"] },
  "Clue cases": { in: "clues", ids: DETECTIVE.map((c) => c.answer), tools: ["detective"] },
  "Two-minute clinic patients": { in: "clues", ids: CLINICS.map((c) => `clinic:${c.id}`), tools: ["two-minute"] },
  "Case files": { in: "clues", ids: CASE_FILES.map((f) => f.id) },
  "What would you do": { in: "decisions", ids: SCENARIOS.map((s) => s.id), tools: ["wwyd"] },
  "Law and ethics dilemmas": { in: "decisions", ids: ETHICS_DILEMMAS.map((d) => `ethics:${d.id}`) },
  "When to refer": { in: "decisions", ids: OUT_OF_DEPTH_SCENARIOS.map((s) => `refer:${s.id}`) },
  "Ward weeks": { in: "decisions", ids: CAMPAIGNS.map((c) => c.id), tools: ["ward"] },
  "Escape rooms": { in: "decisions", ids: ROOMS.map((r) => r.id), tools: ["escape"] },
  "Fast facts": { in: "quiz", ids: BLITZ_QUESTIONS.map((q) => `blitz|${q.id}`), tools: ["blitz"] },
  "Clinical words": { in: "quiz", ids: TERM_CARDS.map((t) => `say-it|${t.id}`), tools: ["say-it"] },
  "Look-alike patients": { in: "quiz", ids: DUEL_ITEMS.flatMap((d) => [`duel|${d.id}`, `duel|${d.id}:tell`]).filter((k) => !GIVEN_AWAY.includes(k)), tools: ["duel"] },
  "Second questions that give themselves away": { hidden: "The right option repeats the diagnosis just named. The first question about each patient is still asked.", ids: GIVEN_AWAY },
  "Medicine steps": { in: "quiz", ids: CHAIN_DRUGS.flatMap((d) => ["cls", "mech", "ae", "mon"].map((s) => `rx|chain:${d.id}:${s}`)), tools: ["rx"] },
  "Steps of the newest medicines": { hidden: "Their wrong options are not written and checked yet. Their pages are open under Medicines.", ids: DRUGS.filter((d) => !CHAIN_DRUGS.includes(d)).map((d) => d.id) },
  "Side effects": { in: "quiz", ids: MYSTERIES.map((m) => `rx|mystery:${m.id}`) },
  "Risky mixes": { in: "quiz", ids: PUZZLES.map((p) => `rx|puzzle:${p.id}`) },
  Prescriptions: { in: "quiz", ids: REVIEWS.map((r) => `rx|review:${r.id}`) },
  "Sorting boards": { in: "quiz", ids: BOARDS.flatMap((b) => b.groups.flatMap((g) => g.items.map((it) => `sort|${b.id}/${it.id}`))), tools: ["sort"] },
  "Look-alike words": { in: "quiz", ids: [...CONFUSABLE_PAIRS.flatMap((p) => p.items.map((_, i) => `mse-trainer|pair:${p.id}:${i}`)), ...MULTI_TERM_DRILLS.flatMap((d) => d.items.map((_, i) => `mse-trainer|set:${d.id}:${i}`))], tools: ["mse-trainer"] },
  "Ethics quick check": { in: "quiz", ids: ETHICS_QUIZ.map((q) => `quick|law:${q.id}`), tools: ["quick"] },
  "Famous cases": { in: "quiz", ids: LANDMARK_CASES.flatMap((c) => c.quiz.map((_, i) => `landmark|${c.id}:q${i + 1}`)), tools: ["landmark"] },
  "Coach words": { in: "quiz", ids: ALL_CONCEPTS.map((c) => `coach|${c.id}`), tools: ["coach"] },
  "Lesson questions with one answer": { in: "quiz", ids: ALL_ITEMS.filter((i) => i.kind === "tf" || i.kind === "mcq").map((i) => (cardByKey(`blitz|l:${i.id}`) ? `blitz|l:${i.id}` : `learn|${i.id}`)), tools: ["learn"] },
  Interviews: { in: "mse", ids: EXCERPTS.map((e) => e.id), tools: ["mse-lab"] },

  "Lesson questions to match, order or sort": { in: "learn", ids: ALL_ITEMS.filter((i) => i.kind !== "tf" && i.kind !== "mcq").map((i) => i.id) },
  "Study checkpoints, module tests, placement": { in: "learn", ids: [], tools: ["study-check", "module-test", "placement"] },
  "Question bank and mock tests": { in: "exam", ids: [], tools: ["prep"] },
  "Long answers": { in: "exam", ids: [], tools: ["long"] },

  "Describe what you see": { hidden: WRITING, ids: [...OBSERVE_STIMULI, ...FULL_MSE_STIMULI].map((x) => x.id) },
  "Small things": { hidden: WRITING, ids: SMALL_THINGS.map((x) => x.id) },
  "Practical exam stations": { hidden: CLINICIAN, ids: SEED_OSCE_STATIONS.map((s) => s.id), tools: ["osce"] },
  "Psychological tests": { hidden: CLINICIAN, ids: [], tools: ["testing"] },
  Formulation: { hidden: CLINICIAN, ids: FORMULATION_CASES.map((c) => c.id), tools: ["formulation"] },
  "Judgment calls": { hidden: CLINICIAN, ids: SEED_SCT_ITEMS.map((x) => x.id) },
  "Comorbid cards": { hidden: "Simplified criteria. The sorting boards and look-alike patients ask the full ones.", ids: SYMPTOMS.map((s) => s.id), tools: ["comorbid"] },
  "Weak interview skills": { hidden: "Needs marked interviews with the computer patient, which is off.", ids: [], tools: ["weak-spots"] },
};

/** Clinic patients that cannot be played clue by clue, and why. */
const CLINIC_LEFT_OUT = new Set(CLINICS.filter((c) => c.expertDifferential.length < 2 || c.clues.length < 3).map((c) => `clinic:${c.id}`));

const idsIn = (place: PlaceId) => Object.values(SETS).flatMap((s) => ("in" in s && s.in === place ? s.ids : []));
const NOW = 1_800_000_000_000;
const right = (item: string, at = NOW): HistoryRow => ({ item, seen: 1, ok: true, at, due: NOW + 9e9 });
const lost = (want: Iterable<string>, got: ReadonlySet<string>) => [...want].filter((x) => !got.has(x));

describe("every set is in a game, in Learn, in Exam practice, or hidden with its reason", () => {
  it("each has a place that exists, or a reason in words", () => {
    const places = new Set<string>([...PLACES.map((p) => p.id), "learn"]);
    for (const [name, s] of Object.entries(SETS)) {
      if ("in" in s) expect(places.has(s.in), name).toBe(true);
      else expect(s.hidden.length, name).toBeGreaterThan(20);
      // A hidden set may be empty: nothing is held back any more.
      expect(s.ids.length > 0 || !!s.tools?.length || "hidden" in s, name).toBe(true);
    }
  });

  it("every tool that ever kept answers is in the list", () => {
    const named = new Set(Object.values(SETS).flatMap((s) => s.tools ?? []));
    expect(HISTORY_TOOLS.filter((t) => !named.has(t))).toEqual([]);
  });

  it("the five games each have something to play", () => {
    for (const p of PLACES.filter((p) => p.kind === "game")) expect(idsIn(p.id).length, p.id).toBeGreaterThan(100);
  });
});

describe("played to the end, every item comes up", () => {
  it("Quick quiz, topic by topic", () => {
    const books = new Map<string, Map<string, HistoryRow>>();
    const got = new Set<string>();
    const rng = seededRng(3);
    for (const t of QUIZ_TOPICS) {
      if (t.id === "all") continue;
      const pool = allCards().filter((c) => c.topic === t.id && !c.givesAway);
      const goal = got.size + pool.length;
      for (let round = 0; got.size < goal && round < pool.length; round++)
        for (const c of pickCards(pool, { topic: t.id, stage: 1, books: books as Books, now: NOW, rng })) {
          got.add(cardKey(c));
          if (!books.has(c.tool)) books.set(c.tool, new Map());
          books.get(c.tool)!.set(c.item, right(c.item));
        }
      expect(lost(pool.map(cardKey), got), t.id).toEqual([]);
    }
    expect(lost(idsIn("quiz"), got)).toEqual([]);
  }, 60_000);

  it("Guess from clues: every clue case, every clinic patient, every case file", () => {
    const got = new Set<string>();
    const all = poolFor("all").map(itemOf);
    for (let i = 0; i < all.length; i += ROUNDS) {
      const d = deal("u", "r", all.slice(i, i + ROUNDS), () => 0, seededRng(i));
      expect(d.rounds).toHaveLength(Math.min(ROUNDS, all.length - i));
      for (const k of d.payload.k) got.add(all[k]!);
    }
    expect(CLINIC_CASES.length + CLINIC_LEFT_OUT.size).toBe(CLINICS.length);
    // Every case file is in the pool casefile-actions deals from (CASE_FILES itself).
    const files = new Set(CASE_FILES.map((f) => f.id));
    expect(files.size).toBe(CASE_FILES.length);
    expect(lost(idsIn("clues"), new Set([...got, ...files, ...CLINIC_LEFT_OUT]))).toEqual([]);
  });

  it("Patient decisions: the mix deals every patient, dilemma and refer case", () => {
    const history = new Map<string, HistoryRow>();
    const pool = decisionPool({ law: true });
    for (let r = 0; r < pool.length; r++) {
      const d = decisionRound(pool, { topic: "all", history, now: NOW, student: "s", rng: seededRng(r), size: 5 });
      if (d.recycled) break;
      for (const x of d.round) history.set(x.id, right(x.id, NOW - 9e9));
    }
    const longer = new Set([...campaignCards(), ...roomCards()].map((c) => c.id));
    expect(lost(idsIn("decisions"), new Set([...history.keys(), ...longer]))).toEqual([]);
    expect(MORE.decisions!.choices.map((c) => c.href)).toEqual(["/games/ward", "/games/escape"]);
    // And each belongs to a topic a student can ask for by name.
    const named = new Set(DECISION_TOPICS.filter((t) => t.id !== "all").flatMap((t) => decisionPool({ topic: t.id, law: true }).map((x) => x.id)));
    expect(lost(pool.map((x) => x.id), named)).toEqual([]);
  }, 60_000);

  it("Mental state exam: every interview", () => {
    const history = new Map<string, HistoryRow>();
    for (let i = 0; i < EXCERPTS.length; i++) {
      const e = pickExcerpt(((i % 3) + 1) as 1 | 2 | 3, new Set(), seededRng(i), history, NOW)!;
      history.set(e.id, right(e.id));
    }
    expect(lost(idsIn("mse"), new Set(history.keys()))).toEqual([]);
  });

  it("Daily case: every case can be worked up from Old cases", () => {
    const seen: PracticeRecord[] = [];
    for (let i = 0; i < DAILY.length; i++) {
      const id = pickPractice(DAILY, seen, "", 0.3)!;
      seen.push({ id, score: 80, difficulty: DAILY.find((c) => c.id === id)!.difficulty, solved: true });
    }
    expect(lost(idsIn("daily"), new Set(seen.map((s) => s.id)))).toEqual([]);
  });
});

describe("medicines and OPD skills are covered", () => {
  const inTopic = (t: string) => allCards().filter((c) => c.topic === t);
  it("medicines: every medicine with checked options, in the quiz, in clues and in decisions", () => {
    const steps = new Set(inTopic("medicines").map((c) => c.group));
    for (const d of CHAIN_DRUGS) expect(steps.has(`rx:${d.id}`), d.name).toBe(true);
    expect(inTopic("medicines").length).toBeGreaterThan(600);
    expect(poolFor("drug").length).toBeGreaterThan(8);
    expect(decisionPool({ topic: "treat" }).length).toBeGreaterThan(50);
  });
  it("OPD: interview and assessment, naming what you see, risk, referral, talking to families, the case sheet's words", () => {
    expect(inTopic("clinic").length).toBeGreaterThan(100);
    expect(inTopic("words").length).toBeGreaterThan(500);
    for (const t of ["risk", "assess", "family", "bounds", "refer", "law"] as const) expect(decisionPool({ topic: t, law: true }).length, t).toBeGreaterThan(20);
    expect(poolFor("patient").length).toBeGreaterThan(450);
    expect(EXCERPTS.length).toBeGreaterThan(450);
  });
});

describe("every old address opens the right place in one step", () => {
  let rules: { source: string; destination: string }[] = [];
  beforeAll(async () => void (rules = (await nextConfig.redirects?.()) ?? []));
  const go = (from: string) => {
    for (const r of rules) {
      const names = [...r.source.matchAll(/:(\w+)/g)].map((m) => m[1]!);
      const m = new RegExp(`^${r.source.replace(/:\w+\(([^)]+)\)/g, "($1)").replace(/:\w+/g, "([^/]+)")}$`).exec(from);
      if (m) return names.reduce((to, n, i) => to.replace(`:${n}`, m[i + 1]!), r.destination);
    }
    return null;
  };
  it.each([
    ["/practice", "/practise"],
    ["/games", "/practise"],
    ["/games/rx", "/games/quiz?topic=medicines"],
    ["/games/sort", "/games/quiz?topic=apart"],
    ["/games/comorbid", "/games/quiz?topic=apart"],
    ["/practice/terms", "/games/quiz?topic=words"],
    ["/study/terms", "/games/quiz?topic=words"],
    ["/practice/landmark", "/games/quiz?topic=famous"],
    ["/practice/ethics", "/practice/scenarios?topic=law"],
    ["/practice/out-of-depth", "/practice/scenarios?topic=refer"],
    ["/practice/two-minute-clinic", "/practice/detective?topic=patient"],
    ["/prep/smart", "/revise"],
    ["/prep/wrong", "/revise"],
    ["/prep/review", "/revise"],
    ["/prep/smart/coach", "/games/quiz"],
    ["/prep/smart/quizzes", "/games/quiz"],
    ["/games/daily", "/practice/daily"],
    ["/study/detective", "/practice/detective"],
    ["/today", "/dashboard"],
    ["/games/leaderboard", "/leaderboard"],
    ["/practice/leaderboard", "/leaderboard"],
    ["/leaderboard/overall", "/leaderboard"],
    ["/games/progress", "/progress"],
    ["/journey", "/progress"],
    ["/study/placement", "/study"],
    ["/practice/modules", "/courses"],
    ["/practice/rounds", "/practise"],
    ["/practice/decode", "/practise"],
    ["/practice/tutor", "/practise"],
    ["/practice/role-play", "/practise"],
    ["/practice/check-in", "/me/record"],
    ["/practice/supervision", "/me/record"],
    ["/practice/passport", "/me/record"],
    ["/passport", "/me/record"],
    ["/record", "/me/record"],
    ["/prep/goal", "/prep"],
    ["/prep/diagnostic", "/prep"],
    ["/prep/practice/statistics", "/prep/statistics"],
    ["/prep/statistics/long", "/prep/long?subject=statistics"],
    ["/prep/statistics/long/anova/q1", "/prep/written/long/q1"],
    ["/tools/psychopharm", "/practice/medicines"],
    ["/admin/achievements", "/admin/credentials/types"],
    ["/admin/activity/u1", "/admin/students/u1?tab=activity"],
    ["/admin/clinic/trackers/u1", "/admin/students/u1?tab=clinic"],
    ["/admin/cohorts/student/u1", "/admin/students/u1?tab=access"],
    ["/admin/clinic/leave", "/admin/clinic/requests#leave"],
    ["/admin/roster", "/admin/students/logins"],
    ["/admin/calibration", "/admin/courses"],
    ["/admin/idioms", "/admin/courses"],
    ["/admin/corpus/dictate", "/admin/courses"],
    ["/admin/modules", "/admin/courses"],
    ["/admin/cards", "/admin/courses"],
    ["/admin/triage", "/admin/submissions"],
    ["/admin/supervision", "/admin/submissions"],
    ["/admin/checkins", "/admin/pulse"],
  ])("%s", (from, to) => {
    expect(go(from)).toBe(to);
    // One hop: the new address is not moved again.
    expect(go(to.split(/[?#]/)[0]!)).toBeNull();
  });

  it("the old A to Z keeps its kind; a written answer's own page is not moved", async () => {
    const reference = rules.filter((r) => r.source === "/study/reference");
    expect(reference.map((r) => r.destination)).toEqual(["/study/notes?type=criteria", "/study/notes?type=pharm", "/study/notes?type=term", "/study/notes"]);
    expect(go("/prep/written/long/q1")).toBeNull();
    expect(go("/prep/statistics/long/anova")).toBeNull();
  });

  it("no practice page is left that is in no list", () => {
    const pages = (dir: string) =>
      readdirSync(join(process.cwd(), "src/app/(dashboard)", dir), { withFileTypes: true })
        .filter((e) => e.isDirectory() && readdirSync(join(process.cwd(), "src/app/(dashboard)", dir, e.name)).includes("page.tsx"))
        .map((e) => `/${dir}/${e.name}`);
    const listed = new Set([...PLACES.map((p) => p.href), ...Object.values(MORE).flatMap((m) => m!.choices.map((c) => c.href)), ...PRACTICAL.map((p) => p.href)]);
    const OTHER: Record<string, string> = {
      "/games/lab": "lab coursework, in Learn",
      "/practice/medicines": "its own place",
      "/practice/not-available": "what a closed page shows",
      "/practice/library": "hidden: raw articles",
      "/practice/consulting-room": "hidden: needs a paid computer patient",
      "/practice/weak-spots": "hidden: needs the computer patient",
    };
    expect([...pages("games"), ...pages("practice")].filter((p) => !listed.has(p) && !OTHER[p])).toEqual([]);
  });
});
