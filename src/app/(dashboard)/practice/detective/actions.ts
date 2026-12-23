"use server";

import { currentPlayer } from "@/lib/games/server";
import { sign, verify } from "@/lib/games/token";
import { loadHistory, record, requestRng } from "@/lib/history/server";
import { oncePerStep } from "@/lib/games-sims/server/run-steps";
import { cleanItem, mergeHistory, type HistoryRow } from "@/lib/history/order";
import { freshRound, arrangeCases, type CaseMark } from "@/lib/cases/fresh";
import { ownerTag } from "@/lib/cases/progress";
import { clinicOf, clueOf, deal, hintOf, itemOf, judge, poolFor, ROUNDS, type DealToken, type DealtRound, type Family } from "@/lib/learn/detective-deal";
import { conceptById } from "@/lib/learn/concepts";
import { FAMILIES, type ClinicReveal } from "@/lib/learn/detective-rules";
import { detectiveCase, detectiveMask as mask } from "@/lib/learn/detective-server";

/** Clinic detective on the server: the answer and the clues not yet opened never reach the browser early. */

const FAIL = "This did not load on our side. Try again in a minute.";

function newRun() {
  return `${Date.now().toString(36)}${Math.floor(Math.random() * 1e9).toString(36)}`;
}

async function caseFor(token: unknown, round: unknown) {
  const me = await currentPlayer({ path: "/practice" });
  return me ? detectiveCase(me.id, token, round) : null;
}

export type DealResult = { ok: true; token: string; run: string; rounds: DealtRound[]; marks: CaseMark[]; recycled: boolean } | { ok: false; error: string };

/**
 * A new run of cases (src/lib/cases/fresh.ts): only cases never done while
 * any are left (new this week first), so a run can be short; once every case
 * is done, the hardest come back (`recycled`). `seen` is this browser's copy
 * of the answer history, used alongside the server's.
 */
export async function dealDetective(family: Family, seen: unknown = []): Promise<DealResult> {
  const me = await currentPlayer({ path: "/practice" });
  if (!me) return { ok: false, error: "Please sign in again." };
  const f: Family = FAMILIES.some((x) => x.id === family) ? family : "mixed";
  const run = newRun();
  const ids = poolFor(f).map(itemOf);
  const book = await loadHistory(me.id, "detective", ids).catch(() => ({ ready: false, map: new Map<string, HistoryRow>() }));
  const now = Date.now();
  const local = new Map<string, HistoryRow>();
  for (const x of Array.isArray(seen) ? seen.slice(0, 200) : []) {
    const item = cleanItem(x);
    if (item) local.set(item, { item, seen: 1, ok: null, at: 0, due: null });
  }
  const history = mergeHistory(local, book.map);
  const opts = { history, now, student: ownerTag(me.id), rng: requestRng(me.id) };
  const picked = freshRound(ids, (x) => x, ROUNDS, opts);
  // One they missed comes back in third place, as in the other games.
  const missed = ids.filter((id) => history.get(id)?.ok === false && (history.get(id)?.due ?? 0) <= now);
  if (!picked.recycled && missed.length && picked.round.length > 3) picked.round[2] = missed[Math.floor(opts.rng() * missed.length)]!;
  const mark = new Map(arrangeCases(ids, (x) => x, opts).list.map((x) => [x.id, x.mark]));
  const { payload, rounds } = deal(me.id, run, picked.round, mask, requestRng(me.id));
  if (!rounds.length) return { ok: false, error: FAIL };
  return { ok: true, token: sign(payload), run, rounds, marks: picked.round.slice(0, rounds.length).map((id) => mark.get(id) ?? "new"), recycled: picked.recycled };
}

/** Open clue n (2 to 4) of a round. */
export async function detectiveClue(token: string, round: number, n: number): Promise<{ ok: true; clue: string } | { ok: false; error: string }> {
  const c = await caseFor(token, round);
  const clue = c ? clueOf(c, n) : null;
  return clue ? { ok: true, clue } : { ok: false, error: FAIL };
}

/** Guided hint n (1 to 3) of a round. The first is free; the browser takes 5 points for each later one. */
export async function detectiveHint(token: string, round: number, n: number): Promise<{ ok: true; hint: string } | { ok: false; error: string }> {
  const c = await caseFor(token, round);
  const hint = c ? hintOf(c, n) : null;
  return hint ? { ok: true, hint } : { ok: false, error: FAIL };
}

/** After a round ends: every clue, for "Show the other clues". */
export async function detectiveAllClues(token: string, round: number): Promise<{ ok: true; clues: string[] } | { ok: false; error: string }> {
  const c = await caseFor(token, round);
  return c ? { ok: true, clues: [...c.clues] } : { ok: false, error: FAIL };
}

export type GuessResult = { ok: true; right: boolean; answer: string | null; /** The case's id in the answer history, once it is over. */ item?: string; clinic?: ClinicReveal; /** After a wrong guess: what the picked one is, so it is clear why it does not fit. */ whyNot?: string; /** Once it is over: what the answer is, in plain words. */ why?: string } | { ok: false; error: string };

/**
 * Check a guess. The answer comes back only when right, or when the round is
 * over; then the case also goes into the answer history, right when the first
 * guess was.
 */
export async function detectiveGuess(token: string, round: number, guess: string, final: boolean): Promise<GuessResult> {
  const me = await currentPlayer({ path: "/practice" });
  const c = me ? detectiveCase(me.id, token, round) : null;
  if (!me || !c || typeof guess !== "string") return { ok: false, error: FAIL };
  const res = judge(c, guess, final === true);
  const run = verify<DealToken>(token)?.run ?? "";
  const { result: first } = await oncePerStep(me.id, "detective", run, `${round}`, () => ({ ok: res.right }));
  const not = res.right ? undefined : conceptById(guess)?.student;
  const whyNot = not ? { whyNot: not } : {};
  if (res.answer === null) return { ok: true, ...res, ...whyNot };
  await record(me.id, "detective", itemOf(c), first?.ok === true).catch(() => false);
  const clinic = clinicOf(c);
  const why = conceptById(res.answer)?.student ?? clinic?.lesson;
  return { ok: true, ...res, item: itemOf(c), ...(clinic ? { clinic } : {}), ...whyNot, ...(why ? { why } : {}) };
}
