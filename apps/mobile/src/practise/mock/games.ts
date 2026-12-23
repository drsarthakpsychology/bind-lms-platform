/* The games' server side, for mock builds. Each answers what the website's action answers. */
import { replay } from "./comorbid-rules";
import dict from "../data/dictionaries.json";
import type * as P from "../types";
import { BLITZ_MS, COMBO_STEPS, ESC_PENALTY_S, multiplier, SORT_MAX_TRIES } from "../types";
import { CONTENT, FAIL, held, keep, nextSeed, perm, PlayError, rng, shuffled, swap } from "./kit";

type Terms = Record<string, { label: string; domain: string; def: string }>;
const TERMS = dict.MSE_TERMS as Terms;
const DOMAIN_LABEL = Object.fromEntries((dict.MSE_DOMAINS as { id: string; label: string }[]).map((d) => [d.id, d.label]));

/* ------------------------------------------------------------------ blitz */
type BQ = { kind: "tf" | "pick"; prompt: string; options: string[]; answer: number; why: string; learn: string };
function blitzBank(seed: number): BQ[] {
  const r = rng(seed);
  const ids = shuffled(Object.keys(TERMS), r);
  const out: BQ[] = [];
  ids.forEach((id, i) => {
    const t = TERMS[id]!;
    if (i % 2 === 0) {
      const wrong = TERMS[ids[(i + 7) % ids.length]!]!;
      const truthy = r() < 0.5;
      out.push({ kind: "tf", prompt: `${t.label}: ${truthy ? t.def : wrong.def}`, options: ["True", "False"], answer: truthy ? 0 : 1, why: `${t.label}: ${t.def}`, learn: DOMAIN_LABEL[t.domain] ?? "Mental state" });
    } else {
      const others = shuffled(ids.filter((x) => x !== id), r).slice(0, 3);
      const opts = shuffled([id, ...others], r);
      out.push({ kind: "pick", prompt: `Which word fits: ${t.def}`, options: opts.map((o) => TERMS[o]!.label), answer: opts.indexOf(id), why: `${t.label}: ${t.def}`, learn: DOMAIN_LABEL[t.domain] ?? "Mental state" });
    }
  });
  return out;
}
type BlitzRun = { bank: BQ[]; start: number; state: P.BlitzRun; done: boolean };
const prompt = (q: BQ, n: number): P.BlitzPrompt => ({ n, kind: q.kind, prompt: q.prompt, options: q.options });
let blitzBest = 240;

const blitz = {
  start(): P.BlitzStart {
    const run: BlitzRun = { bank: blitzBank(nextSeed()), start: Date.now(), state: { answered: 0, correct: 0, score: 0, combo: 0, best: 0 }, done: false };
    return { ok: true, token: keep(run), question: prompt(run.bank[0]!, 0), msLeft: BLITZ_MS };
  },
  answer(token: unknown, n: unknown, choice: unknown): P.BlitzAnswer {
    const run = held<BlitzRun>(token);
    const left = BLITZ_MS - (Date.now() - run.start);
    if (run.done || left < -1500) throw new PlayError(400, "bad_request", "Time is up.");
    const q = run.bank[run.state.answered];
    if (!q || n !== run.state.answered) throw FAIL();
    const right = choice === q.answer;
    const s = run.state;
    const combo = right ? s.combo + 1 : 0;
    const gained = right ? 10 * multiplier(combo) : 0;
    const next = { answered: s.answered + 1, correct: s.correct + (right ? 1 : 0), score: s.score + gained, combo, best: Math.max(s.best, combo) };
    const levelUp = right && (COMBO_STEPS as readonly number[]).includes(combo);
    const nq = run.bank[next.answered];
    const t = swap(token, { ...run, state: next });
    return { ok: true, token: t, right, answer: q.answer, why: q.why, learn: { label: q.learn, href: "/study" }, gained, levelUp, state: next, next: nq && left > 0 ? prompt(nq, next.answered) : null, msLeft: Math.max(0, left) };
  },
  finish(token: unknown): P.BlitzFinish {
    const run = held<BlitzRun>(token);
    run.done = true;
    const before = blitzBest;
    blitzBest = Math.max(blitzBest, run.state.score);
    return { ok: true, state: run.state, xp: Math.min(30, 5 + run.state.correct), xpSaved: true, newBest: run.state.score > before, bests: { mine: before, cohort: { score: 410, name: "Sana K.", you: false, scope: "batch" }, stored: true } };
  },
};

/* ------------------------------------------------------------------- sort */
type Board = { id: string; title: string; difficulty: number; thresholds: string[] | null; module: string; topic: string; groupNames: string[]; groups: { dx: string; items: { id: string; text: string; why: string }[]; threshold: string | null }[] };
type SortRun = { board: Board; perm: number[]; tries: number; tier: P.SortTier; mode: "daily" | "practice"; done: P.SortReveal | null };
const sortRuns = new Map<string, SortRun>();
const BOARDS = CONTENT.BOARDS as Board[];
function sortReveal(r: SortRun, solved: boolean, score: number): P.SortReveal {
  return { solved, score, tiles: r.perm.map((idx) => ({ text: r.board.groups[Math.floor(idx / 4)]!.items[idx % 4]!.text, group: Math.floor(idx / 4), why: r.board.groups[Math.floor(idx / 4)]!.items[idx % 4]!.why })), thresholds: r.board.groups.map((g) => g.threshold), module: r.board.module, topic: r.board.topic };
}
const sort = {
  load(input: { mode?: string; tier?: string; boardId?: string }): P.SortLoad {
    const mode = input?.mode === "practice" ? "practice" : "daily";
    const tier: P.SortTier = input?.tier === "advanced" ? "advanced" : "basic";
    const pool = tier === "advanced" ? BOARDS.filter((b) => b.thresholds) : BOARDS;
    const board = input?.boardId ? BOARDS.find((b) => b.id === input.boardId) : mode === "daily" ? pool[0] : pool[1 + (nextSeed() % Math.max(1, pool.length - 1))];
    if (!board) throw new PlayError(400, "bad_request", "That board isn't available.");
    const key = `${mode}:${tier}:${board.id}`;
    const run = sortRuns.get(key) ?? { board, perm: perm(16, rng(board.id.length * 31 + (mode === "daily" ? 1 : nextSeed()))), tries: 0, tier, mode, done: null };
    sortRuns.set(key, run);
    return { ok: true, view: { mode, tier, boardId: board.id, title: board.title, difficulty: board.difficulty, groups: board.groupNames, tiles: run.perm.map((idx) => board.groups[Math.floor(idx / 4)]!.items[idx % 4]!.text), thresholds: tier === "advanced" ? board.thresholds : null, triesUsed: run.tries, done: run.done, cohort: mode === "daily" ? { played: 14, solvedPct: 64, scope: "batch" } : null, stored: true } };
  },
  check(input: { mode?: string; tier?: string; boardId?: string; placement?: unknown; picks?: unknown }): P.SortCheck {
    const mode = input?.mode === "practice" ? "practice" : "daily";
    const tier: P.SortTier = input?.tier === "advanced" ? "advanced" : "basic";
    const run = sortRuns.get(`${mode}:${tier}:${input?.boardId}`);
    if (!run) throw FAIL();
    if (run.done) throw new PlayError(400, "bad_request", "You've already finished this board.");
    const placement = Array.isArray(input.placement) ? (input.placement as unknown[]) : [];
    if (placement.length !== 16 || placement.some((p) => typeof p !== "number" || p < 0 || p > 3)) throw new PlayError(400, "bad_request", "Place all 16 tiles first.");
    const picks = Array.isArray(input.picks) ? (input.picks as (string | null)[]) : [];
    run.tries += 1;
    const ok = run.perm.map((idx, i) => Math.floor(idx / 4) === placement[i]);
    const per = [0, 1, 2, 3].map((g) => run.perm.filter((idx, i) => Math.floor(idx / 4) === g && ok[i]).length);
    const thresholdWrong = tier === "advanced" ? [0, 1, 2, 3].filter((g) => picks[g] !== run.board.groups[g]!.threshold) : [];
    const groupsDone = per.map((x, g) => x === 4 && !thresholdWrong.includes(g));
    const solved = groupsDone.every(Boolean);
    const over = solved || run.tries >= SORT_MAX_TRIES;
    const score = over ? (solved ? Math.max(25, 100 - (run.tries - 1) * 25) : 0) : 0;
    if (over) run.done = sortReveal(run, solved, score);
    return { ok: true, groupsDone, oneAway: per.map((x, g) => (x === 3 ? g : -1)).filter((g) => g >= 0), thresholdWrong, triesUsed: run.tries, done: run.done, xp: over ? Math.round(score / 5) : 0, xpSaved: true, cohort: null };
  },
};

/* --------------------------------------------------------------------- rx */
type RxKey = { pub: P.RxCase; correct: string[]; reveal: P.RxReveal; page: { id: string; name: string } };
const RX: RxKey[] = [
  {
    pub: { title: "Name the chain", kind: "chain", name: "Lithium", brands: ["Licab", "Lithosun"], steps: [["Mood stabiliser", "SSRI", "Antipsychotic", "Benzodiazepine"], ["Calms overactive signalling inside the cell", "Blocks serotonin reuptake", "Blocks D2 receptors", "Opens GABA-A channels"], ["Tremor and toxicity when levels rise", "Weight loss", "Tardive dyskinesia", "Dependence"], ["Blood level, kidneys and thyroid", "Liver only", "Blood count only", "Nothing routine"]] },
    correct: ["Mood stabiliser", "Calms overactive signalling inside the cell", "Tremor and toxicity when levels rise", "Blood level, kidneys and thyroid"],
    reveal: { kind: "chain", name: "Lithium", values: ["Mood stabiliser", "Calms overactive signalling inside the cell", "Tremor and toxicity when levels rise", "Blood level, kidneys and thyroid"], dose: "By blood level: usually 0.6 to 0.8 mmol/L", receptor: "Inside the cell (GSK-3, inositol)", line: "A narrow safe window: dehydration, ibuprofen and some blood pressure medicines push the level up." },
    page: { id: "lithium", name: "Lithium" },
  },
  {
    pub: { title: "Mystery: Aripiprazole", kind: "mystery", who: "Priya, 29", story: "Started a new medicine for schizophrenia two weeks ago. Now restless, can't sit still, paces the ward.", clues: ["A dopamine partial agonist", "Low risk of weight gain"], drug: "Aripiprazole", brand: "Arip MT", options: [{ id: "h1", label: "Histamine H1 block" }, { id: "d2ns", label: "D2 action in the movement pathway" }, { id: "m1", label: "Muscarinic M1 block" }, { id: "gaba", label: "GABA-A boost" }] },
    correct: ["d2ns"],
    reveal: { kind: "mystery", label: "D2 action in the movement pathway", why: "Aripiprazole is a partial agonist at D2, with restlessness (akathisia) as its common early side effect.", not: "Histamine block would make her sleepy, not restless.", receptor: "D2 partial agonist", drug: "aripiprazole" },
    page: { id: "aripiprazole", name: "Aripiprazole" },
  },
  {
    pub: { title: "Risky mix", kind: "puzzle", a: "Sertraline", b: "Tramadol", aBrands: ["Serta"], bBrands: ["Ultracet"], story: "A woman on sertraline is given tramadol for back pain. A day later she is sweating, shaky, with jerking muscles and a fast heart.", options: [{ id: "ss", label: "Serotonin syndrome" }, { id: "nms", label: "Neuroleptic malignant syndrome" }, { id: "withdrawal", label: "Alcohol withdrawal" }, { id: "allergy", label: "An allergic reaction" }] },
    correct: ["ss"],
    reveal: { kind: "puzzle", label: "Serotonin syndrome", why: "Tramadol adds serotonin on top of an SSRI. Clonus, sweating and a fast heart within a day point to serotonin toxicity.", not: "NMS builds over days with rigidity, after dopamine blockers.", journey: null, receptor: null, qt: false },
    page: { id: "sertraline", name: "Sertraline" },
  },
  {
    pub: { title: "Check the prescription", kind: "review", who: "Mr Rao, 70", story: "Low mood after his wife's death. His new prescription is below. What is the main problem?", rx: ["Amitriptyline 75 mg at night", "Tamsulosin 0.4 mg", "Aspirin 75 mg"], options: [{ id: "tca", label: "Amitriptyline: falls, confusion and urine retention at his age" }, { id: "asp", label: "Aspirin should be stopped" }, { id: "dose", label: "The amitriptyline dose is too low" }, { id: "none", label: "Nothing, it is safe" }] },
    correct: ["tca"],
    reveal: { kind: "review", answer: "Amitriptyline is a poor choice at 70 with an enlarged prostate", why: "Its anticholinergic effects cause confusion, falls and urine retention; an SSRI such as sertraline is safer.", not: "Low-dose aspirin is fine here." },
    page: { id: "sertraline", name: "Sertraline" },
  },
];
type RxRun = { order: number[]; i: number; picks: string[]; scores: number[] };
const rx = {
  deal(_mode: unknown): P.RxDeal {
    const order = perm(RX.length, rng(nextSeed()));
    return { ok: true, token: keep<RxRun>({ order, i: 0, picks: [], scores: [] }), run: "mock", cases: order.map((k) => RX[k]!.pub) };
  },
  pick(input: { token?: string; value?: string }): P.RxPick {
    const run = held<RxRun>(input?.token);
    const key = RX[run.order[run.i]!];
    if (!key) throw FAIL();
    const picks = [...run.picks, String(input.value ?? "")];
    if (key.pub.kind === "chain" && picks.length < key.correct.length) {
      const k = picks.length - 1;
      return { ok: true, token: swap(input.token, { ...run, picks }), step: { right: picks[k] === key.correct[k], correct: key.correct[k]! } };
    }
    // As the real server does: `answer` is an option id, the graded parts carry labels.
    const pub = key.pub;
    const label = (id: string | undefined) => (pub.kind === "chain" ? id : (pub.options.find((o) => o.id === id)?.label ?? id)) ?? null;
    const parts = key.correct.map((c, k) => ({ ok: picks[k] === c, chosen: label(picks[k]), correct: label(c) ?? c }));
    const score = parts.filter((p) => p.ok).length / parts.length;
    const answered: P.RxAnswered = { graded: { score, parts }, answer: key.correct[key.correct.length - 1]!, reveal: key.reveal, learn: [{ id: key.page.id, name: key.page.name }], pages: [key.page] };
    return { ok: true, token: swap(input.token, { ...run, i: run.i + 1, picks: [], scores: [...run.scores, score] }), answered };
  },
  finish(token: unknown): { ok: true; xp: number } {
    const run = held<RxRun>(token);
    return { ok: true, xp: Math.min(40, 5 + Math.round(run.scores.reduce((a, s) => a + s, 0) * 2)) };
  },
};

/* -------------------------------------------------------------------- mse */
type Finding = { q: string; a: string; o: string[]; close?: string[]; also?: string[]; why: string };
type Excerpt = { id: string; level: number; who: string; place: string; lines: ["D" | "P" | "R", string][]; note: string; findings: Finding[] };
type MseRun = { queue: Excerpt[]; e: number; f: number; options: string[][]; scores: number[] };
const EXCERPTS = CONTENT.EXCERPTS as Excerpt[];
function pubExcerpt(e: Excerpt, options: string[][]): P.MseExcerpt {
  return { level: e.level as P.MseLevel, again: false, who: e.who, place: e.place, lines: e.lines, note: e.note, quotes: e.findings.map((f) => f.q), options };
}
const optionsFor = (e: Excerpt, r: () => number) => e.findings.map((f) => shuffled([f.a, ...f.o], r));
const mse = {
  deal(level: unknown): P.MseDeal {
    const lv = level === 2 || level === 3 ? level : 1;
    const r = rng(nextSeed());
    const queue = [...EXCERPTS.filter((e) => e.level === lv), ...EXCERPTS.filter((e) => e.level !== lv)].slice(0, 3);
    const options = optionsFor(queue[0]!, r);
    return { ok: true, token: keep<MseRun>({ queue, e: 0, f: 0, options, scores: [] }), run: "mock", excerpt: pubExcerpt(queue[0]!, options) };
  },
  tag(input: { token?: string; domain?: string; term?: string }): P.MseTag {
    const run = held<MseRun>(input?.token);
    const ex = run.queue[run.e]!;
    const f = ex.findings[run.f];
    if (!f) throw FAIL();
    const answerDomain = TERMS[f.a]?.domain ?? "appearance";
    const domainOk = input.domain === answerDomain || (f.also ?? []).includes(String(input.domain));
    const termOk = input.term === f.a;
    const close = !termOk && (f.close ?? []).includes(String(input.term));
    const score = termOk ? (domainOk ? 1 : 0.75) : close ? 0.5 : domainOk ? 0.25 : 0;
    const picked = TERMS[String(input.term)];
    const reveal: P.MseReveal = { score, domainOk, termOk, close, answer: TERMS[f.a]?.label ?? f.a, answerDomain, why: f.why, whyNot: !termOk && picked ? `${picked.label}: ${picked.def}` : null };
    const scores = [...run.scores, score];
    if (run.f + 1 < ex.findings.length) return { ok: true, token: swap(input.token, { ...run, f: run.f + 1, scores }), reveal };
    const excerptScore = scores.slice(-ex.findings.length).reduce((a, s) => a + s, 0) / ex.findings.length;
    const nextEx = run.queue[run.e + 1];
    const options = nextEx ? optionsFor(nextEx, rng(nextSeed())) : [];
    return { ok: true, token: swap(input.token, { ...run, e: run.e + 1, f: 0, options, scores }), reveal, excerptScore, next: nextEx ? pubExcerpt(nextEx, options) : null };
  },
};

/* ------------------------------------------------------------------- ward */
type Vars = P.WardVars;
type Cond = { flag?: string; notFlag?: string; v?: keyof Vars; gte?: number; lte?: number };
type WOpt = { id: string; text: string; q: P.WardQuality; fx?: Partial<Vars>; set?: string[]; why: string };
type Decision = { id: string; kind: P.WardKind; prompt: string; when?: Cond; skill: string; options: WOpt[] };
type Campaign = { id: string; title: string; patient: string; place: string; blurb: string; note?: string; start: Vars; tags?: { level?: number }; chapters: { id: string; title: string; beats: { text: string; when?: Cond }[]; decisions: Decision[] }[]; endings: { min: number; title: string; text: string }[] };
type WState = { chapter: number; queue: string[]; vars: Vars; flags: string[]; log: { chapter: number; decision: string; option: string; q: P.WardQuality }[]; done: boolean };
const CAMPAIGNS = CONTENT.CAMPAIGNS as Campaign[];
const clamp = (x: number) => Math.max(0, Math.min(100, Math.round(x)));
const holds = (c: Cond | undefined, st: Pick<WState, "vars" | "flags">) => !c || ((!c.flag || st.flags.includes(c.flag)) && (!c.notFlag || !st.flags.includes(c.notFlag)) && (!c.v || ((c.gte === undefined || st.vars[c.v] >= c.gte) && (c.lte === undefined || st.vars[c.v] <= c.lte))));
function dropBlocked(c: Campaign, ch: number, ids: string[], st: Pick<WState, "vars" | "flags">) {
  let i = 0;
  while (i < ids.length && !holds(c.chapters[ch]?.decisions.find((d) => d.id === ids[i])?.when, st)) i++;
  return ids.slice(i);
}
const queueFor = (c: Campaign, ch: number, st: Pick<WState, "vars" | "flags">) => (c.chapters[ch] ? dropBlocked(c, ch, c.chapters[ch]!.decisions.map((d) => d.id), st) : []);
const decisionOf = (c: Campaign, st: WState) => (st.done ? null : (c.chapters[st.chapter]?.decisions.find((d) => d.id === st.queue[0]) ?? null));
const beatsOf = (c: Campaign, st: WState, ch = st.chapter) => (c.chapters[ch]?.beats ?? []).filter((b) => holds(b.when, st)).map((b) => b.text);
function choose(c: Campaign, st: WState, optionId: string): WState {
  const d = decisionOf(c, st);
  const o = d?.options.find((x) => x.id === optionId);
  if (!d || !o) return st;
  const vars = { ...st.vars };
  for (const [k, v] of Object.entries(o.fx ?? {}) as [keyof Vars, number][]) vars[k] = clamp(vars[k] + v);
  const flags = [...new Set([...st.flags, ...(o.set ?? [])])];
  const log = [...st.log, { chapter: st.chapter, decision: d.id, option: o.id, q: o.q }];
  let chapter = st.chapter;
  let queue = dropBlocked(c, chapter, st.queue.slice(1), { vars, flags });
  let done = false;
  while (!queue.length && !done) {
    chapter += 1;
    if (chapter >= c.chapters.length) {
      done = true;
      chapter = c.chapters.length - 1;
      break;
    }
    queue = queueFor(c, chapter, { vars, flags });
  }
  return { chapter, queue, vars, flags, log, done };
}
const Q_OUT: Record<P.WardQuality, number> = { best: 1, ok: 0.6, poor: 0.25, harm: 0 };
function outcome(st: WState) {
  const v = st.vars;
  const dials = (100 - v.risk) * 0.3 + v.trust * 0.2 + v.insight * 0.15 + v.family * 0.15 + v.adherence * 0.2;
  const q = st.log.length ? st.log.reduce((a, l) => a + Q_OUT[l.q], 0) / st.log.length : 0;
  return Math.round(dials * 0.6 + q * 100 * 0.4);
}
function scene(c: Campaign, st: WState): P.WardScene {
  const d = decisionOf(c, st);
  return { title: c.title, patient: c.patient, note: c.note ?? null, sessions: c.chapters.length, chapter: st.chapter, chapterTitle: c.chapters[st.chapter]?.title ?? "", beats: beatsOf(c, st), decision: d ? { kind: d.kind, prompt: d.prompt, options: d.options.map((o) => ({ id: o.id, text: o.text })) } : null, vars: { ...st.vars }, step: st.log.length, done: st.done };
}
function endOf(c: Campaign, st: WState): P.WardEnd {
  const s = outcome(st);
  const e = [...c.endings].sort((a, b) => b.min - a.min).find((x) => s >= x.min) ?? c.endings[c.endings.length - 1]!;
  const best = (d: Decision) => (d.options.find((o) => o.q === "best") ?? d.options[0]!).text;
  return {
    title: e.title,
    text: e.text,
    score: s,
    vars: { ...st.vars },
    log: st.log.flatMap((l) => {
      const d = c.chapters[l.chapter]?.decisions.find((x) => x.id === l.decision);
      const o = d?.options.find((x) => x.id === l.option);
      return d && o ? [{ chapter: l.chapter, kind: d.kind, prompt: d.prompt, text: o.text, q: l.q, best: l.q === "best" ? null : best(d) }] : [];
    }),
  };
}
type WardRun = { c: string; st: WState };
const saved = new Map<string, string>();
export const wardCampaigns = (): P.WardCampaign[] => CAMPAIGNS.map((c) => ({ id: c.id, title: c.title, patient: c.patient, place: c.place, blurb: c.blurb, sessions: c.chapters.length, level: c.tags?.level ?? 0 }));
const ward = {
  start(campaign: unknown): P.WardSolo {
    const c = CAMPAIGNS.find((x) => x.id === campaign);
    if (!c) throw FAIL();
    const base = { vars: { ...c.start }, flags: [] as string[] };
    const st: WState = { chapter: 0, queue: queueFor(c, 0, base), ...base, log: [], done: false };
    const token = keep<WardRun>({ c: c.id, st });
    saved.set(c.id, token);
    return { ok: true, token, scene: scene(c, st) };
  },
  resume(input: { token?: string; campaign?: string }): P.WardSolo {
    const token = input?.token ?? (input?.campaign ? saved.get(input.campaign) : undefined);
    const run = held<WardRun>(token);
    const c = CAMPAIGNS.find((x) => x.id === run.c)!;
    return { ok: true, token: token!, scene: scene(c, run.st), end: run.st.done ? endOf(c, run.st) : null };
  },
  pick(input: { token?: string; option?: string }): P.WardSolo {
    const run = held<WardRun>(input?.token);
    const c = CAMPAIGNS.find((x) => x.id === run.c)!;
    const before = run.st;
    const d = decisionOf(c, before);
    const o = d?.options.find((x) => x.id === input.option);
    if (!d || !o) throw FAIL();
    const after = choose(c, before, o.id);
    const best = d.options.find((x) => x.q === "best") ?? d.options[0]!;
    const reveal: P.WardReveal = { chapter: before.chapter, chapterTitle: c.chapters[before.chapter]?.title ?? "", beats: beatsOf(c, before), kind: d.kind, skill: d.skill, letter: "ABCDEF"[d.options.indexOf(o)] ?? "A", text: o.text, q: o.q, why: o.why, best: o.q === "best" ? null : { text: best.text, why: best.why }, before: { ...before.vars }, after: { ...after.vars }, voters: null };
    const token = swap(input.token, { c: c.id, st: after });
    if (after.done) saved.delete(c.id);
    else saved.set(c.id, token);
    const end = after.done ? endOf(c, after) : null;
    return { ok: true, token, scene: scene(c, after), reveal, end, ...(end ? { xp: 10 + Math.round(end.score / 5), saved: true } : {}) };
  },
};
/** Each started campaign with its real token (a made-up token here made Carry on fail in the mock build). */
export const wardSaved = () => [...saved.entries()];

/* ------------------------------------------------- teams (ward, escape) */
type Team = { id: string; code: string; name: string; game: "ward" | "escape"; scenario: string; status: "lobby" | "playing" | "done"; members: string[]; version: number; ward?: WState; votes?: Map<number, Map<string, string>>; reveals?: P.WardReveal[]; esc?: EscRun; startedAt: string | null; finishedAt: string | null };
const TEAMS = new Map<string, Team>();
let teamN = 0;
const ME = "Ananya M.";
const MATE = "Ravi K.";
export const teamsOf = (game: "ward" | "escape") => [...TEAMS.values()].filter((t) => t.game === game).map((t) => ({ id: t.id, name: t.name, status: t.status, code: t.code, campaign: t.scenario, room: t.scenario, title: t.game === "escape" ? ROOMS.find((r) => r.id === t.scenario)?.title : CAMPAIGNS.find((c) => c.id === t.scenario)?.title }));
function newTeam(game: "ward" | "escape", scenario: string): Team {
  const id = `team-${++teamN}`;
  const t: Team = { id, code: `K7RQ${teamN}`, name: `Team ${["Lime", "Blue", "Ink"][teamN % 3]}`, game, scenario, status: game === "ward" ? "playing" : "lobby", members: [ME], version: 0, startedAt: null, finishedAt: null };
  TEAMS.set(id, t);
  return t;
}
function joinTeam(game: "ward" | "escape", code: unknown): P.TeamJoin {
  const t = [...TEAMS.values()].find((x) => x.game === game && x.code === String(code ?? "").toUpperCase().trim());
  if (!t) return { ok: false, reason: "No team with that code." };
  if (t.status === "done") return { ok: false, reason: "That game has finished." };
  return { ok: true, teamId: t.id };
}
function wardTeamView(teamId: unknown): P.WardTeamView | null {
  const t = TEAMS.get(String(teamId));
  if (!t || !t.ward) return null;
  const c = CAMPAIGNS.find((x) => x.id === t.scenario)!;
  const step = t.ward.log.length;
  const v = t.votes!.get(step) ?? new Map<string, string>();
  return { teamId: t.id, code: t.code, name: t.name, campaign: c.id, scene: scene(c, t.ward), reveals: t.reveals!, end: t.ward.done ? endOf(c, t.ward) : null, members: t.members.map((m) => ({ name: m, me: m === ME, voted: v.has(m) })), myVote: v.get(ME) ?? null, votes: v.size, version: t.version, xp: t.ward.done ? 10 + Math.round(endOf(c, t.ward).score / 5) : 0 };
}
const wardTeam = {
  createTeam(campaign: unknown) {
    const c = CAMPAIGNS.find((x) => x.id === campaign);
    if (!c) return { ok: false, reason: "Sign in again, then try." };
    const t = newTeam("ward", c.id);
    const base = { vars: { ...c.start }, flags: [] as string[] };
    t.ward = { chapter: 0, queue: queueFor(c, 0, base), ...base, log: [], done: false };
    t.votes = new Map();
    t.reveals = [];
    // A classmate joins straight away in the mock, so a vote can settle.
    t.members.push(MATE);
    return { ok: true, teamId: t.id };
  },
  joinTeam: (code: unknown) => joinTeam("ward", code),
  teamView: wardTeamView,
  vote(input: { teamId?: string; step?: number; choice?: string }) {
    const t = TEAMS.get(String(input?.teamId));
    if (!t?.ward || t.ward.done || input.step !== t.ward.log.length) return wardTeamView(input?.teamId);
    const c = CAMPAIGNS.find((x) => x.id === t.scenario)!;
    const d = decisionOf(c, t.ward);
    const o = d?.options.find((x) => x.id === input.choice);
    if (!d || !o) return wardTeamView(t.id);
    const v = t.votes!.get(input.step) ?? new Map<string, string>();
    v.set(ME, o.id);
    v.set(MATE, o.id);
    t.votes!.set(input.step, v);
    const before = t.ward;
    const after = choose(c, before, o.id);
    const best = d.options.find((x) => x.q === "best") ?? d.options[0]!;
    t.reveals!.push({ chapter: before.chapter, chapterTitle: c.chapters[before.chapter]?.title ?? "", beats: beatsOf(c, before), kind: d.kind, skill: d.skill, letter: "ABCDEF"[d.options.indexOf(o)] ?? "A", text: o.text, q: o.q, why: o.why, best: o.q === "best" ? null : { text: best.text, why: best.why }, before: { ...before.vars }, after: { ...after.vars }, voters: v.size });
    t.ward = after;
    t.version += 1;
    if (after.done) t.status = "done";
    return wardTeamView(t.id);
  },
};

/* ----------------------------------------------------------------- escape */
type Puzzle = { id: string; stage: P.EscStage; kind: "pick" | "multi" | "order" | "number"; prompt: string; options?: string[]; items?: string[]; min?: number; max?: number; unit?: string; answer?: number | number[]; hint: string; why: string; unlock: string; skill: string };
type Room = { id: string; title: string; place: string; patient: string; intro: string; outro: string; puzzles: Puzzle[] };
type EscRun = { room: Room; st: P.EscState; start: number; orders: number[][] };
const ROOMS = CONTENT.ROOMS as Room[];
export const escapeRooms = (): P.EscRoomCard[] => ROOMS.map((r) => ({ id: r.id, title: r.title, place: r.place, patient: r.patient, intro: r.intro, doors: r.puzzles.length }));
function escView(run: EscRun): P.EscView {
  const r = run.room;
  const p = run.st.done ? null : r.puzzles[run.st.stage];
  let door: P.EscDoor | null = null;
  if (p) {
    if (p.kind === "order") door = { id: p.id, stage: p.stage, kind: "order", prompt: p.prompt, items: run.orders[run.st.stage]!.map((i) => p.items![i]!) };
    else if (p.kind === "number") door = { id: p.id, stage: p.stage, kind: "number", prompt: p.prompt, min: p.min ?? 0, max: p.max ?? 100, unit: p.unit };
    else door = { id: p.id, stage: p.stage, kind: p.kind, prompt: p.prompt, options: p.options! };
  }
  return { id: r.id, title: r.title, place: r.place, patient: r.patient, intro: r.intro, doors: r.puzzles.length, stages: r.puzzles.map((x) => x.stage), door, hint: p && (run.st.tries[run.st.stage] ?? 0) >= 2 ? p.hint : null, opened: r.puzzles.slice(0, run.st.stage).map((x) => ({ stage: x.stage, why: x.why, unlock: x.unlock, skill: x.skill })), outro: run.st.done ? r.outro : null };
}
function escRight(p: Puzzle, raw: string, order: number[] | undefined): boolean {
  const nums = raw.split(",").map((x) => Number(x.trim()));
  if (p.kind === "pick") return nums[0] === p.answer;
  if (p.kind === "multi") return [...nums].sort((a, b) => a - b).join(",") === [...(p.answer as number[])].sort((a, b) => a - b).join(",");
  if (p.kind === "order") return nums.length === p.items!.length && nums.every((pos, k) => order![pos] === k);
  const a = p.answer as number[];
  return nums[0]! >= a[0]! && nums[0]! <= (a[1] ?? a[0]!);
}
const escSaved = new Map<string, string>();
const escape = {
  start(room: unknown): P.EscResult {
    const r = ROOMS.find((x) => x.id === room);
    if (!r) throw FAIL();
    const rr = rng(nextSeed());
    const run: EscRun = { room: r, st: { room: r.id, stage: 0, wrong: 0, tries: r.puzzles.map(() => 0), log: [], done: false }, start: Date.now(), orders: r.puzzles.map((p) => (p.kind === "order" ? perm(p.items!.length, rr) : [])) };
    const token = keep(run);
    escSaved.set(r.id, token);
    return { ok: true, token, view: escView(run), state: run.st, now: Date.now() };
  },
  resume(token: unknown): P.EscResult {
    const run = held<EscRun>(token);
    return { ok: true, token: String(token), view: escView(run), state: run.st, now: Date.now() };
  },
  answer(input: { token?: string; stage?: number; answer?: string }): P.EscResult {
    const run = held<EscRun>(input?.token);
    if (run.st.done || input.stage !== run.st.stage) throw FAIL();
    const p = run.room.puzzles[run.st.stage]!;
    const right = escRight(p, String(input.answer ?? ""), run.orders[run.st.stage]);
    const tries = [...run.st.tries];
    tries[run.st.stage] = (tries[run.st.stage] ?? 0) + 1;
    const stage = right ? run.st.stage + 1 : run.st.stage;
    const done = stage >= run.room.puzzles.length;
    const st: P.EscState = { ...run.st, stage: done ? run.room.puzzles.length : stage, wrong: run.st.wrong + (right ? 0 : 1), tries, log: [...run.st.log, { stage: run.st.stage, name: "You", ok: right, at: new Date().toISOString() }], done };
    const next = { ...run, st };
    const token = swap(input.token, next);
    if (done) escSaved.delete(run.room.id);
    else escSaved.set(run.room.id, token);
    const ms = Date.now() - run.start + st.wrong * ESC_PENALTY_S * 1000;
    return { ok: true, token, view: escView(next), state: st, now: Date.now(), right, ...(done ? { ms, xp: Math.max(10, 40 - st.wrong * 3), elapsed: ms } : {}) };
  },
};
export const escapeSaved = () => [...escSaved.entries()];

function escTeamView(teamId: unknown): P.EscTeamView | null {
  const t = TEAMS.get(String(teamId));
  if (!t?.esc) return null;
  const now = Date.now();
  const ms = t.startedAt ? (t.finishedAt ? Date.parse(t.finishedAt) : now) - Date.parse(t.startedAt) + t.esc.st.wrong * ESC_PENALTY_S * 1000 : 0;
  const race: P.RaceRow[] = [
    { id: "rival-1", name: "Team Kite", stage: t.esc.room.puzzles.length, done: true, ms: 9 * 60_000, me: false },
    ...(t.status !== "lobby" ? [{ id: t.id, name: t.name, stage: t.esc.st.stage, done: t.esc.st.done, ms, me: true }] : []),
    { id: "rival-2", name: "Team Fern", stage: 1, done: false, ms: 4 * 60_000, me: false },
  ];
  return { teamId: t.id, code: t.code, name: t.name, room: t.scenario, view: escView(t.esc), status: t.status, state: t.esc.st, members: t.members.map((m) => ({ name: m, me: m === ME })), startedAt: t.startedAt, finishedAt: t.finishedAt, now, race, xp: t.esc.st.done ? Math.max(10, 40 - t.esc.st.wrong * 3) : 0 };
}
const escTeam = {
  createTeam(room: unknown) {
    const r = ROOMS.find((x) => x.id === room);
    if (!r) return { ok: false, reason: "Sign in again, then try." };
    const t = newTeam("escape", r.id);
    const rr = rng(nextSeed());
    t.esc = { room: r, st: { room: r.id, stage: 0, wrong: 0, tries: r.puzzles.map(() => 0), log: [], done: false }, start: 0, orders: r.puzzles.map((p) => (p.kind === "order" ? perm(p.items!.length, rr) : [])) };
    t.members.push(MATE);
    return { ok: true, teamId: t.id };
  },
  joinTeam: (code: unknown) => joinTeam("escape", code),
  view: escTeamView,
  startTeam(teamId: unknown) {
    const t = TEAMS.get(String(teamId));
    if (t?.esc && t.status === "lobby" && t.members.length >= 2) {
      t.status = "playing";
      t.startedAt = new Date().toISOString();
    }
    return escTeamView(teamId);
  },
  answerTeam(input: { teamId?: string; stage?: number; answer?: string }) {
    const t = TEAMS.get(String(input?.teamId));
    if (!t?.esc || t.status !== "playing" || input.stage !== t.esc.st.stage) return { view: escTeamView(input?.teamId), ok: false };
    const run = t.esc;
    const p = run.room.puzzles[run.st.stage]!;
    const right = escRight(p, String(input.answer ?? ""), run.orders[run.st.stage]);
    const tries = [...run.st.tries];
    tries[run.st.stage] = (tries[run.st.stage] ?? 0) + 1;
    const stage = right ? run.st.stage + 1 : run.st.stage;
    const done = stage >= run.room.puzzles.length;
    t.esc = { ...run, st: { ...run.st, stage, wrong: run.st.wrong + (right ? 0 : 1), tries, log: [...run.st.log, { stage: run.st.stage, name: ME, ok: right, at: new Date().toISOString() }], done } };
    if (done) {
      t.status = "done";
      t.finishedAt = new Date().toISOString();
    }
    return { view: escTeamView(t.id), ok: right };
  },
};

/* --------------------------------------------------------------- comorbid */
type CoInput = { seed: string; mode: "bot" | "pass"; level: 1 | 2 | 3; prefer?: string; moves: { uid: string; action: "play" | "swap" }[] };
const comorbid = {
  /** The website's rules replayed from the seed and the moves (as comorbidState on the server). */
  state(input: CoInput) {
    if (!input || typeof input.seed !== "string" || input.seed.length < 4) return { ok: false, error: "That game can't be read." };
    const setup = { seed: input.seed, mode: input.mode, level: input.level, names: ["Player 1", "Player 2"] };
    return { ok: true, game: replay(setup, input.moves ?? []).game };
  },
  finish(input: CoInput) {
    const r = comorbid.state(input) as { ok: boolean; game?: { winner: unknown } };
    if (!r.game || r.game.winner === null) return { ok: false, xp: 0 };
    return { ok: true, xp: r.game.winner === 0 ? 20 : 5 };
  },
};

export function resetGames() {
  sortRuns.clear();
  saved.clear();
  escSaved.clear();
  TEAMS.clear();
  teamN = 0;
  blitzBest = 240;
}

/** game -> action -> handler(args) */
export const GAMES: Record<string, Record<string, (...args: never[]) => unknown>> = {
  blitz: { start: blitz.start, answer: blitz.answer, finish: blitz.finish },
  sort: { load: sort.load, check: sort.check },
  rx: { deal: rx.deal, pick: rx.pick, finish: rx.finish },
  mse: { deal: mse.deal, tag: mse.tag },
  ward: { start: ward.start, resume: ward.resume, pick: ward.pick, ...wardTeam },
  escape: { start: escape.start, resume: escape.resume, answer: escape.answer, ...escTeam },
  comorbid: { state: comorbid.state, finish: comorbid.finish },
};
