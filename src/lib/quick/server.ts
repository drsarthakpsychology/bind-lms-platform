import "server-only";
/**
 * Quick quiz and Revise today on the server: one round of ten in a signed
 * token (who, the questions' ids, the seed for the options, the marks so
 * far). The browser and the app get one question at a time and learn the
 * answer only after picking. A question's first answer is final.
 */
import { secretSeed, sign, verify } from "@/lib/games/token";
import { loadHistory, record, requestRng } from "@/lib/history/server";
import { normalise, type LearnState } from "@/lib/learn/engine";
import { adminDb, gradeAnswers, payXp, saveResult } from "@/lib/games-sims/server/results";
import { oncePerStep } from "@/lib/games-sims/server/run-steps";
import { rxXp } from "@/lib/games-sims/rx/rules";
import { allCards, shownOptions, whyNotOf, type Card } from "./cards";
import { dueCards, dueList, findCard, saveToLearnState } from "./due";
import { pastRounds } from "./level";
import { pickCards, stageFrom, startStage, type Books } from "./pick";
import { studyChoices, studyRound } from "./study-topic";
import { isQuizTopic, isStudyTopic, ROUND, topicLabel, type QuizAnswer, type QuizDeal, type QuizMode, type QuizReveal, type QuizTopic, type QuizView, type Stage, type StudyTopicId } from "./types";

type User = { id: string; role: string };
/** `q`: "tool|item" of each question. `g`: which were missed before. `a`: one mark per answered question. */
type Round = { v: 1; u: string; r: string; m: QuizMode; t: QuizTopic | StudyTopicId; l: Stage; q: string[]; g: number[]; s: number; a: string; at: number };

const LIFE_MS = 6 * 3600_000;
const FAIL = "This did not load on our side. Try again in a minute.";
const ENDED = "This round has ended. Start a new one.";

const QUIZ_TOOLS = ["blitz", "say-it", "duel", "rx", "sort", "mse-trainer", "landmark", "quick", "coach", "learn"] as const;

const split = (key: string): [string, string] => {
  const i = key.indexOf("|");
  return [key.slice(0, i), key.slice(i + 1)];
};
const seedOf = (round: Round) => secretSeed("quick", round.r, round.s);

function view(card: Card, round: Round, n: number): QuizView {
  return {
    n,
    topic: round.m === "revise" && card.tool === "prep" ? "Exam question" : topicLabel(card.topic),
    ...(card.case ? { case: card.case } : {}),
    ...(card.lines ? { lines: card.lines } : {}),
    prompt: card.prompt,
    options: shownOptions(card, seedOf(round)).options,
    ...(card.exam ? { exam: card.exam } : {}),
    ...(round.g.includes(n) ? { again: true as const } : {}),
  };
}

const cardAt = async (round: Round, n: number): Promise<Card | undefined> => {
  const key = round.q[n];
  return key ? findCard(...split(key)) : undefined;
};

async function loadState(userId: string): Promise<LearnState | null> {
  try {
    const { data, error } = (await adminDb()?.from("learn_progress").select("state").eq("user_id", userId).maybeSingle()) ?? { data: null, error: true };
    return error ? null : normalise((data as { state?: LearnState } | null)?.state ?? null);
  } catch {
    return null;
  }
}

export async function dealRound(user: User, input: { mode?: unknown; topic?: unknown; more?: unknown }): Promise<QuizDeal> {
  const mode: QuizMode = input?.mode === "revise" ? "revise" : "quiz";
  const topic: QuizTopic = mode === "quiz" && isQuizTopic(input?.topic) ? input.topic : "all";
  const now = Date.now();
  const rng = requestRng(user.id, now);
  const one = mode === "revise" && isStudyTopic(input?.topic) ? input.topic : null;
  // The topics a student can ask for instead of what is due. A failed list only hides the button.
  const study = mode === "revise" ? await studyChoices().catch(() => []) : [];
  let cards: Card[];
  let again: (c: Card) => boolean;
  let stage: Stage = 1;

  if (one && study.some((c) => c.id === one)) {
    const r = await studyRound(user.id, one, ROUND, rng);
    cards = r.cards;
    again = r.missed;
  } else if (mode === "revise") {
    const state = await loadState(user.id);
    cards = await dueCards(await dueList(user.id, state, now), ROUND, rng);
    again = () => true;
    if (!cards.length && input?.more === true) {
      // Nothing due: new exam questions from the weakest topics (the old Smart practice).
      const { loadSmart } = await import("@/lib/prep/path");
      const { ids } = await loadSmart(user.id);
      cards = (await Promise.all(ids.slice(0, ROUND).map((id) => findCard("prep", id)))).filter((c): c is Card => !!c);
      again = () => false;
    }
    if (!cards.length) return input?.more === true ? { ok: false, error: FAIL } : { ok: true, empty: true, study };
  } else {
    const [past, ...loaded] = await Promise.all([pastRounds(user.id, "quiz"), ...QUIZ_TOOLS.map((t) => loadHistory(user.id, t).catch(() => ({ ready: false, map: new Map() })))]);
    const books: Books = new Map(QUIZ_TOOLS.map((t, i) => [t, loaded[i]!.map]));
    stage = past.length ? stageFrom(past) : startStage(allCards(), books);
    cards = pickCards(allCards(), { topic, stage, books, now, rng });
    again = (c) => (books.get(c.tool)?.get(c.item) ?? (c.parent ? books.get(c.tool)?.get(c.parent) : undefined))?.ok === false;
  }
  if (!cards.length) return { ok: false, error: FAIL };
  const run = `${now.toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`;
  const round: Round = { v: 1, u: user.id, r: run, m: mode, t: one ?? topic, l: stage, q: cards.map((c) => `${c.tool}|${c.item}`), g: cards.flatMap((c, i) => (again(c) ? [i] : [])), s: Math.floor(rng() * 2 ** 31), a: "", at: now };
  return { ok: true, token: sign(round), total: cards.length, topic: one ?? topic, question: view(cards[0]!, round, 0), ...(study.length ? { study } : {}) };
}

/** Save one marked answer where that question's own record is kept. */
async function save(user: User, card: Card, correct: boolean, picked: string): Promise<void> {
  const learner = user.role === "student" || user.role === "alumni";
  if (card.tool === "prep") {
    if (!learner) return;
    const [{ KEY }, { saveAnswer }, { recordPrep }] = await Promise.all([import("@/lib/prep/bank"), import("@/lib/prep/answers"), import("@/lib/prep/server")]);
    const q = KEY.get(card.item);
    if (!q) return;
    // Exam questions keep the option by its place in the bank, not as shown here.
    await Promise.all([saveAnswer(user.id, card.item, q.options.indexOf(picked), correct), recordPrep(user.id, [{ q, outcome: correct ? 1 : 0 }])]);
    return;
  }
  await Promise.all([
    record(user.id, card.tool, card.item, correct),
    // An old whole-set miss is settled by getting a part right, so it stops coming back.
    correct && card.parent ? settleParent(user.id, card) : null,
    card.tool === "learn" || card.tool === "coach" ? saveToLearnState(user.id, card, correct, picked).catch(() => false) : null,
    card.attempt ? gradeAnswers(user, [card.attempt(picked, correct)]) : null,
  ]);
}

async function settleParent(userId: string, card: Card): Promise<void> {
  const had = await loadHistory(userId, card.tool, [card.parent!]);
  if (had.map.get(card.parent!)?.ok === false) await record(userId, card.tool, card.parent!, true);
}

type Stored = { pick: number; ok: boolean };

export async function answerRound(user: User, input: { token?: unknown; n?: unknown; pick?: unknown }): Promise<QuizAnswer> {
  const round = typeof input?.token === "string" ? verify<Round>(input.token) : null;
  if (!round || round.v !== 1 || round.u !== user.id || !Array.isArray(round.q) || typeof round.a !== "string" || Date.now() - round.at > LIFE_MS) return { ok: false, error: ENDED, ended: true };
  const n = round.a.length;
  if (input.n !== n || n >= round.q.length) return { ok: false, error: ENDED, ended: true };
  const card = await cardAt(round, n);
  if (!card) return { ok: false, error: FAIL };
  const { options, answer } = shownOptions(card, seedOf(round));
  const pick = input.pick;
  if (typeof pick !== "number" || !Number.isInteger(pick) || pick < 0 || pick >= options.length) return { ok: false, error: "Pick one of the answers." };
  if (card.tool === "prep") {
    // A question that is also in a mock test they are sitting now stays closed.
    const { liveMockHolds } = await import("@/lib/prep/server");
    if (await liveMockHolds(user.id, card.item)) return { ok: false, error: "This question is in your mock test. Finish the mock test first." };
  }

  const { result, fresh } = await oncePerStep(user.id, "quiz", round.r, String(n), (): Stored => ({ pick, ok: pick === answer }));
  const picked = Number.isInteger(result?.pick) && options[result.pick] !== undefined ? result.pick : pick;
  const correct = picked === answer;
  if (fresh) await save(user, card, correct, options[picked]!).catch((e) => console.error("quick quiz: answer not saved:", e instanceof Error ? e.message : e));

  const next: Round = { ...round, a: round.a + (correct ? "1" : "0") };
  const no = correct ? null : whyNotOf(card, options[picked]!);
  const reveal: QuizReveal = { picked, correct, answer, why: card.why, ...(no ? { whyNot: no } : {}), ...(card.learn ? { learn: card.learn } : {}) };
  const following = await cardAt(next, n + 1);
  if (n + 1 < round.q.length && following) return { ok: true, token: sign(next), reveal, next: view(following, next, n + 1) };

  // The round is over: points once, one result for the level.
  const right = [...next.a].filter((x) => x === "1").length;
  const total = next.a.length;
  const { result: paid } = await oncePerStep(user.id, "quiz", round.r, "finish", async () => {
    const [, xp] = await Promise.all([
      round.m === "quiz" ? saveResult(user.id, { game: "quiz", item: round.t, score: right / total, right, total, meta: { stage: round.l } }) : true,
      payXp(user.id, "quiz", rxXp([...next.a].map(Number)), round.r),
    ]);
    return { xp };
  });
  const missed = (await Promise.all([...next.a].map(async (x, i) => (x === "0" ? cardAt(next, i) : undefined)))).flatMap((c) => {
    if (!c) return [];
    const o = shownOptions(c, seedOf(round));
    return [{ prompt: c.case && c.tool !== "landmark" ? c.case : c.prompt, answer: o.options[o.answer]! }];
  });
  return { ok: true, token: sign(next), reveal, next: null, end: { right, total, xp: Number(paid?.xp) || 0, missed } };
}

/** How many questions are due now (for the Practise page). */
export async function dueCount(userId: string): Promise<number> {
  return (await dueList(userId, loadState(userId), Date.now())).length;
}

/** Old links to one note or one subject open its topic. */
export const topicParam = (x: unknown): QuizTopic => (isQuizTopic(x) ? x : "all");
