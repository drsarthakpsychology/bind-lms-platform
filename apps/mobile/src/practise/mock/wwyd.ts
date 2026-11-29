/*
 * What would you do on the mock server (mock builds only): the website's
 * server actions (practice/scenarios/actions.ts) played from the sampled
 * cases. A round's cases go out without grades; each step is graded here,
 * the first answer to a step is kept, and the last step of a case pays XP.
 */
import type { WwydCase, WwydChoice, WwydDeal, WwydLearn, WwydReveal } from "../tools/wwyd-round";
import { held, keep, nextSeed, PlayError, perm, rng, swap } from "./kit";
import tools from "./tools.json";
import more from "./tools2.json";

type Full = Omit<WwydCase, "beats"> & { learn?: WwydLearn; beats: { says: string; context?: string; hints?: string[]; choices: WwydChoice[] }[] };
const T = tools as any;
const M = more as any;
const BANK: Full[] = [...T.wwyd, ...M.wwyd.scenarios.filter((s: { id: string }) => !T.wwyd.some((t: { id: string }) => t.id === s.id))];
const ROUND_SIZE = 5;
const XP_STEP = 10;
const ENDED = "This round has ended. Start a new one.";

type Round = { ids: string[]; seed: number; firsts: Record<string, { pick: number; mark: 0 | 1 | 2 }>; marks: Record<string, 0 | 1 | 2> };

let ended = false;
/** Tests: the next answer finds the round ended (as an expired token would). */
export function endWwydRound() {
  ended = true;
}
export function resetWwyd() {
  ended = false;
}

const byId = (id: string) => BANK.find((x) => x.id === id);
const order = (r: Round, id: string, bi: number, n: number) => perm(n, rng(r.seed + bi * 31 + id.length));

function view(r: Round, sc: Full): WwydCase {
  return {
    id: sc.id,
    topic: sc.topic,
    who: sc.who,
    ...(sc.opening ? { opening: sc.opening } : {}),
    ...(sc.facts ? { facts: sc.facts.map((f) => ({ kind: f.kind, text: f.text })) } : {}),
    beats: sc.beats.map((b, bi) => ({ says: b.says, ...(b.context ? { context: b.context } : {}), ...(b.hints ? { hints: b.hints } : {}), choices: order(r, sc.id, bi, b.choices.length).map((k) => ({ text: b.choices[k]!.text })) })),
  };
}

function dealt(r: Round, at: number): WwydDeal {
  return { ok: true, token: keep(r), deck: r.ids.map((id) => view(r, byId(id)!)), at, recycled: false };
}

export const WWYD = {
  deal: (): WwydDeal => dealt({ ids: BANK.slice(0, ROUND_SIZE).map((x) => x.id), seed: nextSeed(), firsts: {}, marks: {} }, 0),
  resume: (input: { token?: unknown; ids?: unknown; at?: unknown }): WwydDeal => {
    const ids = Array.isArray(input?.ids) ? input.ids.filter((x): x is string => typeof x === "string" && !!byId(x)) : [];
    const at = typeof input?.at === "number" ? input.at : -1;
    if (!ids.length || at < 0 || at >= ids.length) throw new PlayError(400, "bad_request", ENDED);
    let r: Round | null = null;
    try {
      r = held<Round>(input.token);
    } catch {
      r = null;
    }
    const same = r && r.ids.join() === ids.join();
    return dealt(same ? r! : { ids, seed: nextSeed(), firsts: {}, marks: {} }, at);
  },
  answer: (input: { token?: unknown; si?: unknown; bi?: unknown; pick?: unknown; hints?: unknown }): { ok: true; token: string; reveal: WwydReveal } => {
    if (ended) throw new PlayError(400, "bad_request", ENDED, { ended: true });
    const r = held<Round>(input?.token);
    const si = Number(input?.si);
    const bi = Number(input?.bi);
    const sc = byId(r.ids[si] ?? "");
    const beat = sc?.beats[bi];
    if (!sc || !beat) throw new PlayError(400, "bad_request", "That didn't load. Try again.");
    const o = order(r, sc.id, bi, beat.choices.length);
    const key = `${si}.${bi}`;
    const pick = Number(input?.pick);
    const c = beat.choices[o[pick] ?? -1];
    if (!c) throw new PlayError(400, "bad_request", "That didn't load. Try again.");
    const hints = typeof input?.hints === "number" ? input.hints : 0;
    const first = r.firsts[key] ?? { pick, mark: c.outcome === "best" ? (hints < 2 ? 2 : 1) : c.outcome === "ok" ? 1 : 0 };
    const next: Round = { ...r, firsts: { ...r.firsts, [key]: first }, marks: { ...r.marks, [key]: first.mark } };
    const last = bi === sc.beats.length - 1;
    const full = sc.beats.filter((_, k) => next.marks[`${si}.${k}`] === 2).length;
    const reveal: WwydReveal = {
      pick: first.pick,
      mark: first.mark,
      choices: o.map((k) => beat.choices[k]!),
      ...(last && sc.learn ? { learn: sc.learn } : {}),
      ...(last ? { done: { correct: full === sc.beats.length, xp: r.firsts[key] ? 0 : full * XP_STEP } } : {}),
    };
    return { ok: true, token: swap(input.token, next), reveal };
  },
};
