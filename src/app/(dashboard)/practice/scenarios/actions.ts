"use server";

import { sign, verify } from "@/lib/games/token";
import { loadHistory, record, requestRng } from "@/lib/history/server";
import { fromRows, toRows, type HistoryRow } from "@/lib/history/order";
import { ownerTag } from "@/lib/cases/progress";
import { istToday } from "@/lib/learn/engine";
import { savedRound, scenarioHistory } from "@/lib/learn/scenarios";
import { DECISION_HISTORY_IDS, decisionById, decisionPool, decisionRound } from "@/lib/learn/decisions";
import { isDecisionTopic } from "@/lib/learn/decision-topics";
import { caseResult, revealBeat, ROUND_SIZE, scenarioView, whole, withMark } from "@/lib/learn/scenario-play";
import type { ScenarioAnswer, ScenarioDeal } from "@/lib/learn/scenario-view";
import { currentUser, payXpOnce } from "@/lib/games-sims/server/results";
import { oncePerStep } from "@/lib/games-sims/server/run-steps";

/**
 * Patient decisions ("What would you do?", law and ethics, when to refer) on
 * the server, the way case files work. A round is a
 * signed token (who, the run, the case ids, the seed for the choice order,
 * when, and each step's mark so far); the browser gets the cases without
 * grades, and each answer is graded here. A step's first answer is final
 * (games2_run_steps). On a case's last step the answer history is written
 * here and XP is paid into the ledger, once per case per India day.
 */

type Round = { u: string; r: string; ids: string[]; s: number; t: number; a: string[] };

/** A round can be carried on for a week (saved rounds keep their token). */
const ROUND_LIFE_MS = 7 * 24 * 3600_000;
const FAIL = "This did not load on our side. Try again in a minute.";
const SIGN_IN = "Please sign in again.";
const ENDED = "This round has ended. Start a new one.";

async function who(): Promise<string | null> {
  const me = await currentUser({ path: "/practice/scenarios", flag: "learn" });
  return me?.id ?? null;
}

/** Law and refer cases follow the ethics switch, as their old pages did (People, Access included). */
async function lawOpen(): Promise<boolean> {
  return !!(await currentUser({ path: "/practice/ethics", flag: "ethics" }));
}

function newRun() {
  return `${Date.now().toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`;
}

function open(token: unknown, uid: string, now = Date.now()): Round | null {
  if (typeof token !== "string") return null;
  const t = verify<Round>(token);
  if (!t || t.u !== uid || typeof t.r !== "string" || !Array.isArray(t.ids) || !Array.isArray(t.a) || typeof t.s !== "number" || typeof t.t !== "number") return null;
  return now - t.t > ROUND_LIFE_MS ? null : t;
}

function dealt(round: Round, at: number, recycled: boolean): ScenarioDeal {
  const deck = round.ids.map((id) => decisionById(id));
  if (!deck.length || deck.some((x) => !x)) return { ok: false, error: FAIL };
  return { ok: true, token: sign(round), deck: deck.map((x) => scenarioView(x!, round.s)), at, recycled };
}

/** A new round: never-played cases first (fresh cases), merged-away ids folded in. `seen` is this browser's copy of the history. */
export async function dealScenarioRound(input: { noteId?: string; topic?: string; item?: string; seen?: unknown } = {}): Promise<ScenarioDeal> {
  const uid = await who();
  if (!uid) return { ok: false, error: SIGN_IN };
  const noteId = typeof input?.noteId === "string" && input.noteId.length <= 200 ? input.noteId : undefined;
  const topic = !noteId && isDecisionTopic(input?.topic) ? input.topic : "all";
  const now = Date.now();
  const [law, book] = await Promise.all([lawOpen(), loadHistory(uid, "wwyd", DECISION_HISTORY_IDS).catch(() => ({ ready: false, map: new Map<string, HistoryRow>() }))]);
  const local = Array.isArray(input?.seen) ? input.seen.slice(0, 1000) : [];
  const history = scenarioHistory(toRows(book.map), fromRows(local));
  const asked = decisionPool({ topic, noteId, law, history });
  // Nothing left to try again, or a topic that is closed: the mix.
  const pool = asked.length ? asked : decisionPool({ law });
  const rng = requestRng(uid, now);
  const r = decisionRound(pool, { topic: asked.length ? topic : "all", history, now, student: ownerTag(uid), rng, size: ROUND_SIZE });
  // A patient found in search comes first.
  const found = typeof input?.item === "string" ? decisionById(input.item) : undefined;
  const list = found && pool.includes(found) ? [found, ...r.round.filter((x) => x !== found)].slice(0, ROUND_SIZE) : r.round;
  const round: Round = { u: uid, r: newRun(), ids: list.map((x) => x.id), s: Math.floor(rng() * 2 ** 31), t: now, a: [] };
  return dealt(round, 0, r.recycled);
}

/**
 * Carry on a saved round. Ids follow merges (savedRound). The saved token
 * keeps the run and the marks so far when it is still good and holds the
 * same cases; otherwise the same cases start a new run.
 */
export async function resumeScenarioRound(input: { token?: string; ids: unknown; at: number }): Promise<ScenarioDeal> {
  const uid = await who();
  if (!uid) return { ok: false, error: SIGN_IN };
  const ids = Array.isArray(input?.ids) ? input.ids.slice(0, ROUND_SIZE * 2) : null;
  const back = savedRound(ids, whole(input?.at, ROUND_SIZE * 2) ?? -1, decisionById);
  if (!back) return { ok: false, error: ENDED };
  const now = Date.now();
  const kept = open(input?.token, uid, now);
  const same = kept && kept.ids.length === back.deck.length && kept.ids.every((id, i) => id === back.deck[i]!.id);
  const round: Round = same ? kept : { u: uid, r: newRun(), ids: back.deck.map((x) => x.id), s: Math.floor(requestRng(uid, now)() * 2 ** 31), t: now, a: [] };
  return dealt(round, back.at, false);
}

type Stored = { pick: number; mark: 0 | 1 | 2; done?: { correct: boolean; xp: number } };

/** Grade one step. A second answer to the same step gets the first one back. */
export async function answerScenarioBeat(input: { token: string; si: number; bi: number; pick: number; hints: number }): Promise<ScenarioAnswer> {
  const uid = await who();
  if (!uid) return { ok: false, error: SIGN_IN };
  const round = open(input?.token, uid);
  if (!round) return { ok: false, error: ENDED, ended: true };
  const si = whole(input.si, round.ids.length - 1);
  const sc = si === null ? undefined : decisionById(round.ids[si]!);
  const bi = sc ? whole(input.bi, sc.beats.length - 1) : null;
  const pick = whole(input.pick, 10);
  const hints = whole(input.hints, 3) ?? 0;
  if (si === null || !sc || bi === null || pick === null) return { ok: false, error: FAIL };
  const first = revealBeat(sc, bi, round.s, pick, hints);
  if (!first) return { ok: false, error: FAIL };
  const last = bi === sc.beats.length - 1;

  const { result } = await oncePerStep(uid, "wwyd", round.r, `${si}.${bi}`, async (): Promise<Stored> => {
    if (!last) return { pick, mark: first.mark };
    // The case is done: answer history and XP once, here.
    const res = caseResult(sc, si, withMark(round.a, si, bi, first.mark));
    const [xp] = await Promise.all([payXpOnce(uid, "wwyd", res.xp, `${sc.id}:${istToday()}`).catch(() => 0), record(uid, "wwyd", sc.id, res.correct).catch(() => false)]);
    return { pick, mark: first.mark, done: { correct: res.correct, xp } };
  });
  const stored = whole(result?.pick, 10) !== null ? result : { pick, mark: first.mark };
  const reveal = revealBeat(sc, bi, round.s, stored.pick, hints, stored.mark);
  if (!reveal) return { ok: false, error: FAIL };
  const next: Round = { ...round, a: withMark(round.a, si, bi, stored.mark) };
  return { ok: true, token: sign(next), reveal: { ...reveal, ...(last ? { done: stored.done ?? { correct: caseResult(sc, si, next.a).correct, xp: 0 } } : {}) } };
}
