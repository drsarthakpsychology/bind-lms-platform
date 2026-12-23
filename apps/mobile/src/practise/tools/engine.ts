/**
 * The practice tools whose whole case comes to the browser on the website
 * (What would you do, Say it clinically, Judgment calls, Ethics, Landmark,
 * OSCE, Two-minute clinic, Formulation, Out of depth, Weak spots, the MSE
 * trainer). GET /practise/tools/:tool sends the same data the website page
 * gives its game; this file turns that data into a case in steps and checks
 * each answer on the phone, exactly as the website checks it in the browser.
 * Points never come from here: answers go to the answer history, and the
 * records that score (Judgment calls) are scored again on the server.
 */
import appData from "../data/app-data.json";
import { diagnosisName } from "../data";
import type { CaseLibrary, CaseMark, PractiseRecordKind, PractiseTool, PractiseToolId } from "../contract";
import type { ProgressTool, ToolId, ToolReveal, ToolStep } from "../types";
import type { ContextBlock, Grade } from "../player/types";
import { diffNarratives, formatDomainKey, MSE_DOMAIN_ORDER, OSCE_COMPETENCY_KEYS, osceScores, scoreMseCode, missedExpert, mseLevel2Right, scoreMseLevel1Attempt, scoreMseLevel2Attempt, scoreObserve, scoreSort, splitTerms, summarizeMseScore } from "./mse";

/** App tool id to the server's tool id (GET /practise/tools/:tool). */
export const API_TOOL: Record<ToolId, PractiseToolId> = {
  wwyd: "wwyd",
  "say-it": "terms",
  judgment: "judgment",
  ethics: "ethics",
  landmark: "landmark",
  osce: "osce",
  "two-minute": "two-minute",
  formulation: "formulation",
  "out-of-depth": "out-of-depth",
  "weak-spots": "weak-spots",
  "mse-trainer": "mse",
};

/** The answer-history tool name the website uses for each (src/lib/history). */
export const HISTORY_TOOL: Record<ToolId, string> = {
  wwyd: "wwyd",
  "say-it": "say-it",
  judgment: "judgment",
  ethics: "ethics",
  landmark: "landmark",
  osce: "osce",
  "two-minute": "two-minute",
  formulation: "formulation",
  "out-of-depth": "out-of-depth",
  "weak-spots": "weak-spots",
  "mse-trainer": "mse",
};

/** Tools that keep a half-finished case on the website (src/lib/cases/progress.ts). */
export const PROGRESS_TOOL: Partial<Record<ToolId, ProgressTool>> = { wwyd: "wwyd", "two-minute": "two-minute", landmark: "landmark", osce: "osce", formulation: "formulation" };

export type Key = {
  pub: ToolStep;
  right: number[];
  /** Per option: best, ok or harm (What would you do). */
  verdicts?: ("best" | "ok" | "harm")[];
  /** Per option credit (0 to 1), when an answer can be part right. */
  credit?: number[];
  /** Checklist weights. */
  weights?: number[];
  why: string;
  notes?: (string | null)[];
  more?: string | null;
  /** The item id this step is about, for the answer history and records. */
  item?: string;
  /** Free text: not checked, compared with the model answer. */
  selfCheck?: boolean;
  /** Raw data a record needs (Judgment calls). */
  raw?: Record<string, unknown>;
  /** Up to three written hints (What would you do). */
  hints?: string[];
  /** Per option, the finer grade a deep case names (a weak choice scores like a harmful one). */
  grades?: (Grade | null)[];
  /** What to take away, shown with the last step's answer. */
  learn?: { concept: string; point: string; errors: string[]; debrief?: string };
  /** Two-minute clinic with a split payload: the expert side comes from the server after the answer (clinicKey). */
  later?: "clinic";
};
export type Def = {
  id: string;
  title: string;
  line: string | null;
  setting: string | null;
  intro: string;
  /** A deep case's file in labelled parts; shown in place of `intro` when there. */
  blocks?: ContextBlock[];
  steps: Key[];
  takeaway: string;
  /** The step to open on (the small things walk resumes where it was left). */ start?: number;
  /** OSCE with a split payload: the after-station steps come from the server at self-assessment (osceLaterSteps). */
  debriefLater?: OsceStation;
};

/* ---------------------------------------------------------------- helpers */

/** A small seeded shuffle: the same case shows the same order while it is open. */
function rng(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
export function shuffled<T>(xs: readonly T[], seed: string): T[] {
  const r = rng(seed);
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}
const pick = (n: number, ask: string, options: string[], right: number, why: string, extra: Partial<Key> = {}): Key => ({ pub: { n, kind: "pick", ask, options }, right: [right], why, ...extra });
const arr = <T>(x: unknown): T[] => (Array.isArray(x) ? (x as T[]) : []);
const chunks = <T>(xs: T[], n: number): T[][] => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));
const SCALE: [string, string, string, string, string] = ["Much less likely", "Less likely", "No change", "More likely", "Much more likely"];

/* ----------------------------------------------------------- per tool */

type Scenario = {
  id: string;
  who: string;
  topic: string;
  objective: string;
  /** Free starting picture (newer servers). */
  opening?: { setting: string; lines: string[] };
  /** The case file in labelled parts (deep cases, newer servers). */
  facts?: { kind: string; text: string }[];
  learn?: { concept: string; point: string; errors: string[]; debrief?: string };
  beats: { says: string; context?: string; hints?: string[]; choices: { text: string; outcome: "best" | "ok" | "harm"; consequence: string; grade?: string }[] }[];
};

/** The server's case-file parts as the player's blocks. Unknown kinds are left out, so a newer server cannot break this build. */
const FACT_BLOCK: Record<string, ContextBlock["kind"]> = { setting: "setting", present: "present", history: "history", collateral: "collateral", observed: "observation", culture: "culture" };
const GRADES = new Set<string>(["best", "acceptable", "poor", "harmful"]);
export function factBlocks(facts: unknown): ContextBlock[] {
  return arr<{ kind?: unknown; text?: unknown }>(facts).flatMap((f): ContextBlock[] => {
    const kind = typeof f?.kind === "string" ? FACT_BLOCK[f.kind] : undefined;
    if (!kind || typeof f.text !== "string" || !f.text) return [];
    return [{ kind, text: f.text } as ContextBlock];
  });
}
type SayIt = { id: string; phrase: string; language: string; meaning: string; term: string; note?: string; wrong: string[]; why: string; topic: string; difficulty: number };
type NoteTerm = { noteId: string; term: string; lay: string; topic: string; /** Written wrong options (newer servers). */ wrong?: string[] };
type Sct = { id: string; vignette: string; hypothesis: string; new_information: string; topic?: string; /** The written key from the server. An item without one is not asked. */ key?: { move: "more" | "less" | "same"; why: string } };
const SCT_RIGHT = { more: [3, 4], less: [0, 1], same: [2] };
type Dilemma = { id: string; tag: string; setting: string; vignette: string; options: { label: string; consequence: string; correct: boolean }[]; law: string };
type QuizItem = { id: string; prompt: string; options: string[]; correct: number; rationale: string };
type Ood = { id: string; vignette: string; options: { option: string; label: string }[]; correct: string; reasoning: string };
type Landmark = { id: string; title: string; domain: string; story: string; believedThen: string; understandNow: string; quiz: { question: string; options: string[]; correct: number; rationale: string }[] };
export type OsceStation = Osce;
/** The after-station part the server sends on play osce.debrief (src/lib/practice/osce-split.ts). */
export type OscePart = { id: string; role_brief?: string; cues?: { ask: string; says: string }[]; walk?: { step: string; say: string }[] };
type Osce = { id: string; title: string; task: string; duration_seconds: number; checklist: { item: string; weight: number }[]; global_rating?: { label: string; max: number }; role?: string; role_brief?: string; model_points?: string[]; setting?: string; cues?: { ask: string; says: string }[]; walk?: { step: string; say: string }[] };

/** After an OSCE station: the role player's side and a strong performance (newer servers send these; older ones do not). */
export function osceDebrief(s: Osce): { title: string; body: string }[] {
  const out: { title: string; body: string }[] = [];
  const side = [s.role_brief ?? "", ...(Array.isArray(s.cues) ? s.cues.map((c) => `When asked: ${c.ask}\n${c.says}`) : [])].filter(Boolean);
  if (side.length) out.push({ title: s.role === "relative" ? "The relative's side" : s.role === "colleague" ? "Your colleague's side" : s.role === "examiner" ? "What the examiner was looking for" : "The patient's side", body: side.join("\n\n") });
  const strong = [...(Array.isArray(s.walk) ? s.walk.map((w, i) => `${i + 1}. ${w.step}\n${w.say}`) : []), ...(Array.isArray(s.model_points) ? s.model_points : [])].filter(Boolean);
  if (strong.length) out.push({ title: "A strong station, step by step", body: strong.join("\n\n") });
  return out;
}
type Clinic = { id: string; topic: string; line: string; diagnosis: string; expertDifferential: string[]; expertNext: string; lesson: string; objective: string };
type Form = { id: string; title: string; prompt: string; hint?: string; modelNarrative: string; factors: { id: string; text: string; bucket: string }[] };
type Drill = { id: string; skill: string; scenario: string; weakLine: string; strongLine: string; why: string };
type Spot = { key: string; label: string };
type MseStim = { id: string; content: string; domain: string; expertTags: string[]; amberTags: string[]; why?: string };
type FullStim = { id: string; title: string; context: string; expert: Record<string, string[]>; amber: Record<string, string[]> };
type Small = { id: string; moment: string; read: string; move: string; skill: string };

const BUCKET_IDS = ["presenting", "predisposing", "precipitating", "perpetuating", "protective", "distractor"] as const;
const BUCKET_NAMES = ["Presenting", "Predisposing", "Precipitating", "Perpetuating", "Protective", "Leave out"];
const VOCAB = appData.MSE_VOCAB as Record<string, string[]>;
const DOMAIN_NAME: Record<string, string> = { appearance: "Appearance", behavior: "Behaviour", speech: "Speech", mood: "Mood", affect: "Affect", thought_content: "Thought content", thought_process: "Thought process", perception: "Perception", cognition: "Cognition", insight: "Insight", judgment: "Judgment" };

function wwyd(d: Record<string, unknown>): Def[] {
  return arr<Scenario>(d.scenarios).map((s) => ({
    id: s.id,
    title: s.who,
    line: s.topic,
    setting: s.topic,
    intro: s.opening ? [s.opening.setting, ...s.opening.lines].join("\n\n") : (s.beats[0]?.context ?? `${s.who}. ${s.objective}.`),
    ...(factBlocks(s.facts).length ? { blocks: factBlocks(s.facts) } : {}),
    steps: s.beats.map((b, n) => ({
      hints: Array.isArray(b.hints) ? b.hints.slice(0, 3) : [],
      ...(b.choices.some((c) => c.grade) ? { grades: b.choices.map((c) => (c.grade && GRADES.has(c.grade) ? (c.grade as Grade) : null)) } : {}),
      ...(s.learn && n === s.beats.length - 1 ? { learn: s.learn } : {}),
      pub: { n, kind: "pick" as const, ask: b.says, options: b.choices.map((c) => c.text) },
      right: [b.choices.findIndex((c) => c.outcome === "best")],
      verdicts: b.choices.map((c) => c.outcome),
      why: b.choices.find((c) => c.outcome === "best")?.consequence ?? "",
      notes: b.choices.map((c) => c.consequence),
      item: s.id,
    })),
    takeaway: s.objective,
  }));
}

/** Say it clinically: phrase cards, lowest level first, eight to a round (the website's TermsGame). */
function sayIt(d: Record<string, unknown>, seed: string): Def[] {
  const say = arr<SayIt>(d.sayIt).map((x) => ({ id: x.id, phrase: x.phrase, language: x.language as string | undefined, term: x.term, wrong: x.wrong, why: x.why, note: x.note, level: x.difficulty, topic: x.topic, meaning: x.meaning as string | undefined }));
  const notes = arr<NoteTerm>(d.terms).map((t) => ({ id: `note-${t.noteId}-${t.term}`, phrase: t.lay, language: undefined, term: t.term, wrong: t.wrong ?? [], why: `${t.topic}: “${t.lay}” is written as ${t.term}.`, note: undefined, level: 2, topic: t.topic, meaning: undefined }));
  const cards = [...say, ...notes];
  const names = [...new Set(cards.map((c) => c.term))];
  const card = (c: (typeof cards)[number], n: number): Key => {
    const wrong = c.wrong.length >= 3 ? c.wrong.slice(0, 3) : shuffled(names.filter((x) => x !== c.term), `${seed}:${c.id}`).slice(0, 3);
    const options = shuffled([c.term, ...wrong], `${seed}:o:${c.id}`);
    const why = [c.meaning, c.why, c.note].filter(Boolean).join("\n\n");
    return pick(n, `They say: “${c.phrase}”. You write:`, options, options.indexOf(c.term), why, { item: c.id, more: null });
  };
  const topics = [...new Set(say.map((c) => c.topic))];
  const mixed = shuffled(cards, `${seed}:mixed`).slice(0, 8).sort((a, b) => a.level - b.level);
  const out: Def[] = [{ id: "mixed", title: "A mixed round", line: "Phrases from every topic", setting: null, intro: "Turn what the patient or family says into the words a case sheet uses.", steps: mixed.map(card), takeaway: "Write what you observe in the shared words, so the next clinician reads the same picture." }];
  for (const t of topics) {
    const mine = shuffled(cards.filter((c) => c.topic === t), `${seed}:${t}`).slice(0, 8).sort((a, b) => a.level - b.level);
    if (mine.length < 2) continue;
    out.push({ id: `topic-${t}`, title: t, line: null, setting: null, intro: "Turn what the patient or family says into the words a case sheet uses.", steps: mine.map(card), takeaway: "Write what you observe in the shared words, so the next clinician reads the same picture." });
  }
  return out;
}

function judgment(d: Record<string, unknown>): Def[] {
  const items = arr<Sct>(d.calls).filter((it): it is Sct & { key: NonNullable<Sct["key"]> } => !!it.key && it.key.move in SCT_RIGHT);
  if (!items.length) return [];
  return [
    {
      id: "judgment",
      title: "Judgment calls",
      line: "New facts change the odds",
      setting: null,
      intro: "You have a working diagnosis. Then a new fact arrives. Say how it changes the odds.",
      steps: items.map((it, n) => {
        // Only the direction is marked: both strengths of the right direction are right.
        const right = SCT_RIGHT[it.key.move];
        return {
          pub: { n, kind: "scale" as const, ask: it.vignette, hypothesis: it.hypothesis, fact: it.new_information, labels: SCALE },
          right,
          credit: SCALE.map((_, i) => (right.includes(i) ? 1 : 0)),
          why: it.key.why,
          item: it.id,
          raw: { item_id: it.id, vignette: it.vignette, hypothesis: it.hypothesis, new_information: it.new_information },
        };
      }),
      takeaway: "A new fact moves a diagnosis up or down; it rarely settles it alone.",
    },
  ];
}

function ethics(d: Record<string, unknown>): Def[] {
  const out: Def[] = arr<Dilemma>(d.dilemmas).map((x) => ({
    id: x.id,
    title: x.tag,
    line: x.setting,
    setting: x.setting,
    intro: x.vignette,
    steps: [
      pick(
        0,
        "What do you do?",
        x.options.map((o) => o.label),
        x.options.findIndex((o) => o.correct),
        x.options.find((o) => o.correct)?.consequence ?? "",
        { notes: x.options.map((o) => o.consequence), more: x.law, item: x.id },
      ),
    ],
    takeaway: x.law,
  }));
  const quiz = arr<QuizItem>(d.quiz);
  if (quiz.length) out.push({ id: "ethics-quiz", title: "Quick check", line: "Law and referral", setting: null, intro: "A few quick questions on what the law asks of you.", steps: quiz.map((q, n) => pick(n, q.prompt, q.options, q.correct, q.rationale, { item: q.id })), takeaway: "When the law sets a duty, it comes before what anyone in the room wants." });
  return out;
}

function outOfDepth(d: Record<string, unknown>): Def[] {
  return arr<Ood>(d.scenarios).map((s, i) => ({
    id: s.id,
    title: `Case ${i + 1}`,
    line: s.vignette.length > 70 ? `${s.vignette.slice(0, 68).trimEnd()}...` : s.vignette,
    setting: null,
    intro: s.vignette,
    steps: [pick(0, "What is the right call?", s.options.map((o) => o.label), s.options.findIndex((o) => o.option === s.correct), s.reasoning, { item: s.id })],
    takeaway: "Know the signs that need someone else today, and the ones you can safely keep.",
  }));
}

function landmark(d: Record<string, unknown>): Def[] {
  return arr<Landmark>(d.cases).map((c) => ({
    id: c.id,
    title: c.title,
    line: c.domain,
    setting: c.domain,
    intro: c.story,
    steps: [{ pub: { n: 0, kind: "read" as const, title: "What was believed, and what held up", body: `Then: ${c.believedThen}\n\nNow: ${c.understandNow}` }, right: [], why: "" }, ...c.quiz.map((q, i) => pick(i + 1, q.question, q.options, q.correct, q.rationale, { item: c.id }))],
    takeaway: c.understandNow,
  }));
}

/** The read steps after an OSCE station, numbered from `from`. */
function osceReadSteps(s: Osce, from: number): Key[] {
  return osceDebrief(s).map((r, i, all) => ({ pub: { n: from + i, kind: "read" as const, title: r.title, body: r.body, cta: i + 1 < all.length ? "Next" : "Finish the station" }, right: [], why: "" }));
}

/**
 * The after-station steps of a split station, once the server sent its part
 * (role brief, cues, walk-through). A part for another station, or none,
 * leaves only what the start payload had (model points). Pure.
 */
export function osceLaterSteps(def: Def, part: OscePart | null): Key[] {
  const s = def.debriefLater;
  if (!s) return [];
  const got = part && part.id === s.id ? part : null;
  const whole: Osce = { ...s, ...(got?.role_brief ? { role_brief: got.role_brief } : {}), ...(Array.isArray(got?.cues) ? { cues: got.cues } : {}), ...(Array.isArray(got?.walk) ? { walk: got.walk } : {}) };
  return osceReadSteps(whole, def.steps.length);
}

function osce(d: Record<string, unknown>): Def[] {
  // Newer servers send stations without the after-part when the app asks (?split=1); older ones send whole stations.
  const later = d.debriefLater === true;
  return arr<Osce>(d.stations).map((s) => ({
    id: s.id,
    title: s.title,
    line: `${Math.round(s.duration_seconds / 60)} minutes`,
    setting: "OSCE station",
    intro: s.setting ? `${s.setting}\n\n${s.task}` : s.task,
    steps: [
      { pub: { n: 0, kind: "checklist" as const, ask: "Say it out loud as if the patient is in front of you. Then tick what you covered.", items: s.checklist.map((c) => c.item), seconds: s.duration_seconds }, right: s.checklist.map((_, i) => i), weights: s.checklist.map((c) => c.weight), why: "Examiners give the most marks for the items worth two.", item: s.id },
      { pub: { n: 1, kind: "rate" as const, ask: "Now your overall call on how it went.", label: s.global_rating?.label ?? "Overall competence", max: s.global_rating?.max ?? 5 }, right: [], why: "", item: s.id, selfCheck: true, raw: { title: s.title, checklist: s.checklist } },
      ...(later ? [] : osceReadSteps(s, 2)),
    ],
    takeaway: "Ask the hard questions plainly, then make a plan you can act on today.",
    ...(later ? { debriefLater: s } : {}),
  }));
}

/** One Two-minute clinic case's expert side, sent by play clinic.expert after the answer (src/lib/practice/clinic-split.ts). */
export type ClinicPart = { id: string; topic?: string; objective?: string; expertDifferential: string[]; expertNext: string; lesson: string };

function clinicExpertFields(c: Pick<Clinic, "expertDifferential" | "expertNext" | "lesson">): Pick<Key, "why" | "more"> {
  return { why: `The expert's list: ${c.expertDifferential.join("; ")}.`, more: `Ask next: ${c.expertNext}\n\n${c.lesson}` };
}

/**
 * Newer servers (?split=1) send each case as its one-liner only (the topic
 * and objective often name the diagnosis): the case is "Case 12" until the
 * answer, the step is marked `later` and clinicKey fills it, with the topic,
 * once the expert side comes. Older servers send whole cases, used as they are.
 */
function twoMinute(d: Record<string, unknown>): Def[] {
  return arr<Clinic>(d.clinics).map((c, i) => {
    const whole = Array.isArray(c.expertDifferential);
    return {
      id: c.id,
      title: whole ? c.topic : `Case ${i + 1}`,
      line: whole ? c.objective : null,
      setting: "Two minutes",
      intro: c.line,
      steps: [
        {
          pub: { n: 0, kind: "write" as const, ask: "Your top diagnoses, and the one question you would ask next.", fields: ["Your top diagnoses", "The question you would ask next"], seconds: 120 },
          right: [],
          ...(whole ? clinicExpertFields(c) : { why: "", later: "clinic" as const }),
          selfCheck: true,
          item: c.id,
          raw: whole ? { diagnosis: c.diagnosis, expert: c.expertDifferential } : {},
        },
      ],
      takeaway: whole ? c.lesson : "",
    };
  });
}

/** A split Two-minute clinic step filled with the expert side (or, when it did not load, a plain line so the case can still finish). Pure. */
export function clinicKey(k: Key, part: ClinicPart | null): { key: Key; takeaway: string | null; title: string | null } {
  if (k.later !== "clinic") return { key: k, takeaway: null, title: null };
  const rest: Key = { ...k };
  delete rest.later;
  if (!part) return { key: { ...rest, why: "The expert answer did not load. Open this case again to see it.", more: null }, takeaway: null, title: null };
  return { key: { ...rest, ...clinicExpertFields(part), raw: { expert: part.expertDifferential } }, takeaway: part.lesson, title: typeof part.topic === "string" && part.topic ? part.topic : null };
}

function formulation(d: Record<string, unknown>): Def[] {
  return arr<Form>(d.cases).map((f) => ({
    id: f.id,
    title: f.title,
    line: f.hint ?? null,
    setting: null,
    intro: f.prompt,
    steps: [
      { pub: { n: 0, kind: "buckets" as const, ask: "Put each factor where it belongs.", buckets: BUCKET_NAMES, items: f.factors.map((x) => x.text) }, right: f.factors.map((x) => Math.max(0, BUCKET_IDS.indexOf(x.bucket as (typeof BUCKET_IDS)[number]))), why: "Each P is one part of the story: why now, why this person, what keeps it going, what helps.", item: f.id },
      { pub: { n: 1, kind: "write" as const, ask: "Write a 3 to 6 sentence formulation linking the factors you sorted.", fields: ["Your formulation"], min: 40, placeholder: "They present with..." }, right: [], why: f.modelNarrative, item: f.id, selfCheck: true, raw: { model: f.modelNarrative, title: f.title, factors: f.factors.map((x) => ({ id: x.id, bucket: x.bucket })) } },
    ],
    takeaway: f.modelNarrative,
  }));
}

function weakSpots(d: Record<string, unknown>, seed: string): Def[] {
  const drill = arr<Drill>(d.drill);
  const spots = arr<Spot>(d.spots);
  if (!drill.length) return [];
  return [
    {
      id: "drill",
      title: "Your drill",
      line: spots.length ? spots.slice(0, 3).map((s) => s.label).join(", ") : null,
      setting: null,
      intro: "Moments from your practice interviews. Pick the stronger thing to say.",
      steps: drill.map((x, n) => {
        const options = shuffled([x.strongLine, x.weakLine], `${seed}:${x.id}`);
        return pick(n, x.scenario, options, options.indexOf(x.strongLine), x.why, { item: x.id });
      }),
      takeaway: "Come back after your next interview: the drill follows what you miss.",
    },
  ];
}

/** The MSE trainer: describe first (Observe), then tag the domain words (Domains). */
function mseTrainer(d: Record<string, unknown>, seed: string): Def[] {
  const content = (d.content ?? {}) as { observe?: { id: string; content: string; why?: string }[]; domain?: MseStim[]; fullMse?: FullStim[]; small?: { order: string[]; start: number; fresh: number } };
  const out: Def[] = [];
  chunks(content.observe ?? [], 3).forEach((group, k) =>
    out.push({
      id: `observe-${k + 1}`,
      title: `Describe what you see, round ${k + 1}`,
      line: "Level 1: observe, not conclude",
      setting: "Level 1",
      intro: "Write what you can see and hear, not what you conclude.",
      steps: group.map((o, n) => ({ pub: { n, kind: "write" as const, ask: o.content, fields: ["What you see and hear"], seconds: 180 }, right: [], why: o.why ?? "Describe the behaviour itself: what someone else in the room would also see.", selfCheck: true, item: o.id, raw: { level: "1" } })),
      takeaway: "Describe first, label second.",
    }),
  );
  chunks(content.domain ?? [], 4).forEach((group, k) =>
    out.push({
      id: `domain-${k + 1}`,
      title: `Tag the words, round ${k + 1}`,
      line: "Level 2: the right words",
      setting: "Level 2",
      intro: "Pick every word that describes what you read.",
      steps: group.map((s, n) => {
        const vocab = VOCAB[s.domain] ?? [];
        const others = shuffled(vocab.filter((v) => !s.expertTags.includes(v) && !s.amberTags.includes(v)), `${seed}:${s.id}`).slice(0, Math.max(2, 6 - s.expertTags.length - s.amberTags.length));
        const options = shuffled([...s.expertTags, ...s.amberTags, ...others], `${seed}:o:${s.id}`);
        return {
          pub: { n, kind: "multi" as const, ask: `${DOMAIN_NAME[s.domain] ?? s.domain}: ${s.content}`, options },
          right: options.map((o, i) => (s.expertTags.includes(o) ? i : -1)).filter((i) => i >= 0),
          credit: options.map((o) => (s.expertTags.includes(o) ? 1 : s.amberTags.includes(o) ? 0.5 : 0)),
          notes: options.map((o) => (s.amberTags.includes(o) ? "Also fair" : null)),
          why: s.why ?? `The expert words: ${s.expertTags.join(", ")}.`,
          item: s.id,
          raw: { level: "2", domain: s.domain, expert: s.expertTags, amber: s.amberTags },
        };
      }),
      takeaway: "Use the shared words, so the next clinician reads the same picture.",
    }),
  );
  for (const f of content.fullMse ?? []) {
    out.push({
      id: f.id,
      title: f.title,
      line: "Level 4: the full MSE in ten minutes",
      setting: "Level 4",
      intro: "Write the full MSE: one line per domain, terms split by commas.",
      steps: [{ pub: { n: 0, kind: "fullmse", ask: f.title, context: f.context, domains: [...MSE_DOMAIN_ORDER], seconds: 600 }, right: [], why: "Green is what the expert coded. Amber is defensible: real clinical judgment, not a miss. Red is where the patient showed something and you did not describe it. If you did not see it, say so: describing the absence is still an observation.", item: f.id, raw: { level: "4", expert: f.expert, amber: f.amber } }],
      takeaway: "The MSE is a description of what you saw, domain by domain.",
    });
  }
  const small = arr<Small>(d.smallThings);
  if (small.length) {
    const by = new Map(small.map((x) => [x.id, x]));
    const ordered = (content.small?.order ?? []).map((id) => by.get(id)).filter((x): x is Small => !!x);
    const list = ordered.length === small.length ? ordered : small;
    out.push({
      id: "small-things",
      title: "The small things novices miss",
      line: "The pause, the look, the past tense",
      setting: "The small things",
      intro: "A moment from an interview. Take a beat: what did you actually just see?",
      steps: list.map((x, n) => ({ pub: { n, kind: "moment", skill: x.skill, moment: x.moment }, right: [], why: x.read, more: x.move, selfCheck: true, item: `small:${x.id}`, raw: { walk: x.id } })),
      takeaway: "Every small thing you notice is a second channel of the MSE: the past tense, the pause, the look at the family member.",
      start: Math.max(0, Math.min(list.length - 1, content.small?.start ?? 0)),
    });
  }
  return out;
}

/** Every tool's cases from the server's data. `seed` keeps shuffles stable for a session. */
export function buildDefs(tool: ToolId, data: Record<string, unknown>, seed = "s"): Def[] {
  switch (tool) {
    case "wwyd":
      return wwyd(data);
    case "say-it":
      return sayIt(data, seed);
    case "judgment":
      return judgment(data);
    case "ethics":
      return ethics(data);
    case "out-of-depth":
      return outOfDepth(data);
    case "landmark":
      return landmark(data);
    case "osce":
      return osce(data);
    case "two-minute":
      return twoMinute(data);
    case "formulation":
      return formulation(data);
    case "weak-spots":
      return weakSpots(data, seed);
    case "mse-trainer":
      return mseTrainer(data, seed);
  }
}

/** Cases in the server's order (best next first) with its marks; the rest after, unmarked. */
export function arrange(defs: Def[], cases: CaseLibrary | null): { def: Def; mark: CaseMark | null }[] {
  if (!cases) return defs.map((def) => ({ def, mark: null }));
  const by = new Map(defs.map((d) => [d.id, d]));
  const started = new Set(cases.progress.filter((p) => p.state != null).map((p) => p.item));
  const out: { def: Def; mark: CaseMark | null }[] = [];
  for (const it of cases.items) {
    const def = by.get(it.id);
    if (!def) continue;
    by.delete(it.id);
    out.push({ def, mark: started.has(it.id) && it.mark !== "done" ? "started" : it.mark });
  }
  for (const def of by.values()) out.push({ def, mark: null });
  return out;
}

/* ---------------------------------------------------------------- grading */

/** Check one answer, the same rules as each website tool. */
export function grade(k: Key, answer: unknown): ToolReveal {
  const s = k.pub;
  const base = { right: k.right, why: k.why, notes: k.notes ?? null, more: k.more ?? null };
  if (s.kind === "read") return { ...base, score: 1, verdict: null };
  if (s.kind === "moment") return { ...base, score: 1, verdict: null, selfCheck: true };
  if (s.kind === "rate") {
    const n = Number(answer) || 0;
    return { ...base, why: `Your overall call: ${n} of ${s.max}.`, score: s.max ? n / s.max : 0, verdict: null, selfCheck: true };
  }
  if (s.kind === "fullmse") {
    const text = (answer ?? {}) as Record<string, string>;
    const fields = Object.fromEntries(Object.entries(text).map(([k, v]) => [k, splitTerms(String(v ?? ""))]));
    const expert = (k.raw?.expert ?? {}) as Record<string, string[]>;
    const lights = scoreMseCode(expert, fields, (k.raw?.amber ?? {}) as Record<string, string[]>);
    const sum = summarizeMseScore(lights);
    return { ...base, score: sum.max ? sum.score / sum.max : 0, verdict: null, domains: MSE_DOMAIN_ORDER.map((d) => ({ domain: formatDomainKey(d), light: lights[d] ?? "red", you: fields[d] ?? [], expert: expert[d] ?? [] })) };
  }
  if (s.kind === "write") {
    const text = Array.isArray(answer) ? (answer as string[]).join("\n") : String(answer ?? "");
    if (typeof k.raw?.model === "string") return { ...base, score: 1, verdict: null, selfCheck: true, diff: diffNarratives(text, k.raw.model) };
    if (k.raw?.level === "1") {
      const o = scoreObserve(text);
      return { ...base, score: 1, verdict: null, selfCheck: true, observe: o };
    }
    return { ...base, score: 1, verdict: null, selfCheck: true };
  }
  if (s.kind === "pick") {
    const a = Number(answer);
    const v = k.verdicts?.[a] ?? (a === k.right[0] ? "best" : "harm");
    return { ...base, score: v === "best" ? 1 : v === "ok" ? 0.5 : 0, verdict: k.verdicts ? v : null };
  }
  if (s.kind === "scale") {
    const a = Number(answer);
    return { ...base, score: k.credit?.[a] ?? (a === k.right[0] ? 1 : 0), verdict: null };
  }
  const ticked = Array.isArray(answer) ? (answer as number[]) : [];
  if (s.kind === "checklist") {
    const w = k.weights ?? k.right.map(() => 1);
    const total = w.reduce((a, x) => a + x, 0);
    const got = ticked.reduce((a, i) => a + (w[i] ?? 0), 0);
    return { ...base, score: total ? got / total : 0, verdict: null };
  }
  if (s.kind === "multi") {
    const credit = k.credit ?? s.options.map((_, i) => (k.right.includes(i) ? 1 : 0));
    const want = credit.filter((c) => c >= 1).length || 1;
    // The MSE words score as on the website: either name for the same finding, or a more exact word, is right.
    if (k.raw?.level === "2") {
      const expert = (k.raw.expert ?? []) as string[];
      const amber = (k.raw.amber ?? []) as string[];
      const picked = ticked.map((i) => s.options[i] ?? "");
      const missed = new Set(missedExpert(picked, expert, amber));
      // An expert word already covered by another right word is not shown as missed.
      const right = k.right.filter((i) => ticked.includes(i) || missed.has(s.options[i] ?? ""));
      return { ...base, right, score: scoreMseLevel2Attempt(picked, expert, amber), verdict: null, counts: mseLevel2Right(picked, expert, amber) };
    }
    const got = ticked.reduce((a, i) => a + ((credit[i] ?? 0) > 0 ? credit[i]! : -0.5), 0);
    return { ...base, score: Math.max(0, Math.min(1, got / want)), verdict: null };
  }
  const placed = Array.isArray(answer) ? (answer as number[]) : [];
  const ok = k.right.filter((b, i) => placed[i] === b).length;
  return { ...base, score: k.right.length ? ok / k.right.length : 0, verdict: null };
}

/** A pick, scale or multi answer counts as right for the answer history at 75% and above. */
export function countsRight(r: ToolReveal): boolean | null {
  if (r.observe) return r.observe.labels.length === 0 && r.observe.words >= 80;
  if (r.domains) return r.score >= 0.6;
  if (r.counts !== undefined) return r.counts;
  return r.selfCheck ? null : r.score >= 0.75;
}

/**
 * The records a finished case sends (POST /practise/records/:kind), in the
 * website routes' own JSON: Judgment calls (scored again on the server), the
 * Two-minute clinic streak, and the self-checks the website stores for the
 * student's history (OSCE, MSE, formulation; they never pay XP). `now` is
 * when the case finished; each answer's `ms` dates its start.
 */
export function recordsFor(tool: ToolId, def: Def, answers: { step: number; answer: unknown; ms: number }[], served: PractiseRecordKind[], now = Date.now()): { kind: PractiseRecordKind; body: Record<string, unknown> }[] {
  const out: { kind: PractiseRecordKind; body: Record<string, unknown> }[] = [];
  const iso = (t: number) => new Date(t).toISOString();
  const total = answers.reduce((a, x) => a + Math.max(0, x.ms), 0);
  if (tool === "judgment" && served.includes("judgment")) {
    for (const a of answers) {
      const k = def.steps[a.step];
      if (!k?.raw) continue;
      out.push({ kind: "judgment", body: { ...k.raw, response: Number(a.answer) - 2, seconds_spent: Math.max(0, Math.round(a.ms / 1000)) } });
    }
  }
  if (tool === "two-minute" && served.includes("clinic")) out.push({ kind: "clinic", body: {} });
  if (tool === "osce") {
    const ticks = answers.find((a) => def.steps[a.step]?.pub.kind === "checklist");
    const rate = answers.find((a) => def.steps[a.step]?.pub.kind === "rate");
    const k = def.steps.find((x) => x.pub.kind === "rate");
    const list = (k?.raw?.checklist ?? []) as { item: string; weight: number }[];
    const max = k?.pub.kind === "rate" ? k.pub.max : 5;
    if (ticks && list.length) {
      const on = new Set((ticks.answer as number[]) ?? []);
      const done = list.map((_, i) => on.has(i));
      const sc = osceScores(list.map((c) => c.weight), done, Number(rate?.answer) || 0, max);
      const rating = Number(rate?.answer) || Math.round(sc.checklist * 5);
      if (served.includes("osce")) out.push({ kind: "osce", body: { slug: def.id, mode: "text", started_at: iso(now - total), completed_at: iso(now), checklist: list.map((c, i) => ({ item: c.item, weight: c.weight, done: done[i] })), global_rating: rating, scores: { checklist_fraction: sc.checklist, global_rating: max ? rating / max : 0, composite: Math.round((sc.checklist * 0.6 + (max ? rating / max : 0) * 0.4) * 100) / 100 } } });
      if (served.includes("competency")) out.push({ kind: "competency", body: { tool: "osce", keys: OSCE_COMPETENCY_KEYS[def.id] ?? ["clinical_interviewing"], score: Math.min(5, rating), detail: `OSCE: ${String(k?.raw?.title ?? def.title)}`.slice(0, 300) } });
    }
  }
  if (tool === "formulation" && served.includes("formulation")) {
    const sortA = answers.find((a) => def.steps[a.step]?.pub.kind === "buckets");
    const writeA = answers.find((a) => def.steps[a.step]?.pub.kind === "write");
    const k = def.steps.find((x) => x.pub.kind === "write");
    const factors = (k?.raw?.factors ?? []) as { id: string; bucket: string }[];
    if (sortA && writeA && factors.length) {
      const placed = ((sortA.answer as (number | null)[]) ?? []).map((b) => (b === null || b === undefined ? null : (BUCKET_IDS[b] ?? null)));
      const narrative = (Array.isArray(writeA.answer) ? (writeA.answer as string[]).join("\n") : String(writeA.answer ?? "")).trim();
      out.push({ kind: "formulation", body: { case_id: def.id, case_title: String(k?.raw?.title ?? def.title), sorted_factors: factors.map((f, i) => ({ factorId: f.id, bucket: placed[i] ?? null })), narrative, diff: diffNarratives(narrative, String(k?.raw?.model ?? "")), score: Math.round(scoreSort(placed, factors.map((f) => f.bucket)) * 100) / 100, started_at: iso(now - total), completed_at: iso(now) } });
    }
  }
  if (tool === "mse-trainer" && served.includes("mse")) {
    let t = now - total;
    for (const a of answers) {
      const k = def.steps[a.step];
      const started = t;
      t += Math.max(0, a.ms);
      const level = k?.raw?.level;
      if (!k || !level) continue;
      const window = { started_at: iso(started), completed_at: iso(t) };
      if (level === "1") {
        const text = Array.isArray(a.answer) ? (a.answer as string[]).join("\n") : String(a.answer ?? "");
        const o = scoreObserve(text);
        out.push({ kind: "mse", body: { stimulus_id: k.item, level: "1", ...window, score: scoreMseLevel1Attempt(o.observations, o.labels, o.words), labels: o.labels, observations: o.observations, word_count: o.words } });
      } else if (level === "2" && k.pub.kind === "multi") {
        const opts = k.pub.options;
        const picked = ((a.answer as number[]) ?? []).map((i) => opts[i]).filter((x): x is string => !!x);
        const expert = (k.raw?.expert ?? []) as string[];
        const amber = (k.raw?.amber ?? []) as string[];
        out.push({ kind: "mse", body: { stimulus_id: k.item, level: "2", domain: k.raw?.domain, ...window, score: scoreMseLevel2Attempt(picked, expert, amber), picked, expert, amber } });
      } else if (level === "4") {
        const r = grade(k, a.answer);
        out.push({ kind: "mse", body: { stimulus_id: k.item, level: "4", ...window, score: Math.round(r.score * 100) / 100, labels: MSE_DOMAIN_ORDER.filter((d) => splitTerms(String((a.answer as Record<string, string> | null)?.[d] ?? "")).length > 0) } });
      }
    }
  }
  return out;
}

export const dxLabel = diagnosisName;
export type { PractiseTool };
