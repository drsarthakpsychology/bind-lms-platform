import "server-only";
import { z } from "zod";
import { saveLearnState } from "@/app/(dashboard)/study/actions";
import { istToday, recordLabPractical, recordLabReflection, recordLabRun, type LabMarks, type LabPractical, type LabRecord, type LabStepMark, type LearnState } from "@/lib/learn/engine";
import { webExperimentById } from "@/lib/lab/experiments3";
import type { LabExperiment } from "@/lib/lab/experiments";
import { CLASS_MIN, classView, placeInClass, type ClassView, type Place } from "@/lib/lab/class";
import { STAGES, type ClassSpec, type Cutoffs, type DataView, type DesignSpec, type Pad, type Planned, type Practical, type ReportSection, type RunMode, type RunSummary, type StatStep, type Table, type TaskKind } from "@/lib/lab/practical";
import { practicalById, PRACTICALS } from "@/lib/lab/practicals";
import { CHANGE_WHOLE } from "@/lib/lab/practicals/change";
import { ML_MAX, ML_MIN } from "@/lib/lab/practicals/muller";
import { DELAY_MS, LIST_LEN, WORD_GAP_MS, WORD_MS } from "@/lib/lab/practicals/serial";
import { cleanRun, type CleanRun } from "@/lib/lab/runs-server";
import { EMPTY_REPORT, gradeReport, REPORT_LIMITS, RUBRIC, SECTIONS, mentions, type ReportGrade } from "@/lib/lab/report";
import { checkStep, walkScore, type StepCheck } from "@/lib/lab/walk";
import { ApiFail } from "./respond";
import { recordOut, type LabRecordOut } from "./lab";
import { myLearnState } from "./learn-state";

/**
 * Lab practicals for the app: the website's six stages (src/lib/lab), with
 * the marking kept here. The phone gets the task, the questions and its own
 * numbers; answer keys, reasons, model hypotheses, hints and the working of a
 * statistics step reach it only once that part has been answered (or the
 * hint asked for). First answers are recorded on the server, in the learn
 * state (LabPractical.marks), so a later try can never change a first-time
 * score. Runs are recorded with the website's recordLabRun and
 * recordLabPractical, so a run made on the phone shows on the website too.
 */

/* ------------------------------------------------------------------ */
/* What the phone may see                                              */
/* ------------------------------------------------------------------ */

export type DesignPart = "design" | "iv" | "dv" | "controls" | "hypothesis";
export const DESIGN_PARTS: readonly DesignPart[] = ["design", "iv", "dv", "controls", "hypothesis"];

export type PublicDesign = {
  design: { q: string; options: string[] };
  iv: { q: string; options: string[]; title: string };
  dv: { q: string; options: string[] };
  controls: { q: string; options: string[] };
};

/** One planned run of trials, for one version of the task. */
export type PlanOut = { seed: number; plan: Planned[] };

export type PracticalSpec = {
  id: string;
  title: string;
  kind: TaskKind;
  conditions: { id: string; label: string }[];
  variants: { id: string; label: string; note: string }[] | null;
  pads: Record<string, Pad>;
  cutoffs: Cutoffs | null;
  flashMs: number | null;
  intro: Practical["intro"];
  /** By version id ("default" when the task has one version). A fresh seed each time the spec is read. */
  plans: Record<string, PlanOut>;
  /** Recall and adjustment timings and limits, the website's numbers. */
  timing: { listLen: number; delayMs: number; wordMs: number; wordGapMs: number; mlMin: number; mlMax: number };
  stages: { id: string; label: string }[];
  design: PublicDesign;
  classSpec: Omit<ClassSpec, "sample">;
  report: { guide: Record<ReportSection, string>; basis: string; sections: typeof SECTIONS; rubric: typeof RUBRIC; limits: string };
};

/** A statistics step as the phone sees it. Answer, hints and working only once earned. */
export type StepOut = {
  id: string;
  kind: "number" | "choice";
  prompt: string;
  options: string[] | null;
  dp: number;
  unit: string | null;
  hintCount: number;
  /** The hints opened so far. */
  hints: string[];
  done: boolean;
  shown: boolean;
  missed: boolean;
  /** Once done: the answer as written, and the working. */
  answer: string | null;
  working: string | null;
};

export type StatsOut = { test: string; why: string; dataNote: string; tables: Table[]; steps: StepOut[]; score: { right: number; total: number; hints: number } | null };

/** What a design part's answer reveals: the right option and why, every control, or the model hypothesis. */
export type DesignReveal =
  | { part: "design" | "iv" | "dv"; right: boolean; answer: number; why: string }
  | { part: "controls"; right: boolean; options: { ok: boolean; why: string }[] }
  | { part: "hypothesis"; right: boolean; missing: string[]; model: string; nullModel: string };

export type RunOut = {
  runId: string | null;
  mode: RunMode;
  variant: string | null;
  summary: RunSummary;
  /** Furthest stage reached, 0 to 6 (1: ran, 2: design done, 3: data seen, 4: class seen, 5: statistics done, 6: report checked). */
  stage: number;
  design: { right: number; total: number } | null;
  /** By part: what the first answer revealed. */
  designDone: Partial<Record<DesignPart, DesignReveal>>;
  data: DataView;
  stats: StatsOut;
  /** The numbers the results section must give, from this run. */
  numbers: { label: string; value: number; dp: number }[];
  report: { met: number; total: number } | null;
};

export type PracticalView = { v: 1; id: string; spec: PracticalSpec; record: LabRecordOut | null; run: RunOut | null };
export type ClassOut = { v: 1; view: ClassView; place: Place | null; min: number };
export type DesignCheckOut = { v: 1; reveal: DesignReveal; run: RunOut };
export type StepCheckOut = { v: 1; result: StepCheck | null; run: RunOut };
export type ReportCheckOut = { v: 1; grade: ReportGrade; run: RunOut; record: LabRecordOut };
export type PracticalWrite = { v: 1; run: RunOut; record: LabRecordOut };

/* ------------------------------------------------------------------ */
/* Lookups                                                             */
/* ------------------------------------------------------------------ */

export function practicalOr404(id: string): { p: Practical; e: LabExperiment } {
  const p = practicalById(id);
  const e = webExperimentById(id);
  if (!p || !e) throw new ApiFail("not_found");
  return { p, e };
}

export const PRACTICAL_IDS: readonly string[] = PRACTICALS.map((p) => p.id);

const randomSeed = () => Math.floor(Math.random() * 1_000_000_000);

export function publicDesign(d: DesignSpec): PublicDesign {
  return {
    design: { q: d.design.q, options: d.design.options },
    iv: { q: d.iv.q, options: d.iv.options, title: d.ivTitle ?? "Independent variable" },
    dv: { q: d.dv.q, options: d.dv.options },
    controls: { q: d.controls.q, options: d.controls.options.map((o) => o.text) },
  };
}

export function practicalSpec(p: Practical, e: LabExperiment, seed: () => number = randomSeed): PracticalSpec {
  const versions = p.variants?.map((v) => v.id) ?? ["default"];
  const plans = Object.fromEntries(
    versions.map((v) => {
      const s = seed();
      return [v, { seed: s, plan: p.plan(s, v === "default" ? undefined : v) }];
    }),
  );
  const { sample: _sample, ...classSpec } = p.classSpec;
  void _sample;
  return {
    id: p.id,
    title: e.title,
    kind: p.kind,
    conditions: p.conditions,
    variants: p.variants ?? null,
    pads: p.pads,
    cutoffs: p.cutoffs,
    flashMs: p.flashMs ?? null,
    intro: p.intro,
    plans,
    timing: { listLen: LIST_LEN, delayMs: DELAY_MS, wordMs: WORD_MS, wordGapMs: WORD_GAP_MS, mlMin: ML_MIN, mlMax: ML_MAX },
    stages: STAGES.map((s) => ({ id: s.id, label: s.label })),
    design: publicDesign(p.design),
    classSpec,
    report: { guide: p.report.guide, basis: p.report.basis, sections: SECTIONS, rubric: RUBRIC, limits: REPORT_LIMITS },
  };
}

/* ------------------------------------------------------------------ */
/* Design marking                                                      */
/* ------------------------------------------------------------------ */

export type DesignAnswer = { part: "design" | "iv" | "dv"; pick: number } | { part: "controls"; picks: number[] } | { part: "hypothesis"; text: string };

export function markDesign(d: DesignSpec, a: DesignAnswer): DesignReveal {
  switch (a.part) {
    case "design":
    case "iv":
    case "dv": {
      const q = d[a.part];
      if (a.pick < 0 || a.pick >= q.options.length) throw new ApiFail("bad_request", "Pick one of the answers.");
      return { part: a.part, right: a.pick === q.answer, answer: q.answer, why: q.why };
    }
    case "controls": {
      const ok = d.controls.options.map((o, i) => (o.ok ? i : -1)).filter((i) => i >= 0);
      const picks = [...new Set(a.picks)];
      if (!picks.length || picks.some((i) => i < 0 || i >= d.controls.options.length)) throw new ApiFail("bad_request", "Pick at least one.");
      const right = picks.length === ok.length && ok.every((i) => picks.includes(i));
      return { part: "controls", right, options: d.controls.options.map((o) => ({ ok: o.ok, why: o.why })) };
    }
    case "hypothesis": {
      const missing = d.hypothesis.needs.filter((n) => !mentions(a.text, n.words)).map((n) => n.label);
      return { part: "hypothesis", right: missing.length === 0, missing, model: d.hypothesis.model, nullModel: d.hypothesis.nullModel };
    }
  }
}

/** The reveal for a part already answered (reopening the stage). The hypothesis's missing list is not kept, only whether it was right. */
function revealFor(d: DesignSpec, part: DesignPart, right: boolean): DesignReveal {
  switch (part) {
    case "controls":
      return { part, right, options: d.controls.options.map((o) => ({ ok: o.ok, why: o.why })) };
    case "hypothesis":
      return { part, right, missing: [], model: d.hypothesis.model, nullModel: d.hypothesis.nullModel };
    default:
      return { part, right, answer: d[part].answer, why: d[part].why };
  }
}

/* ------------------------------------------------------------------ */
/* Statistics marking                                                  */
/* ------------------------------------------------------------------ */

const showAnswer = (s: StatStep) => (s.kind === "number" ? `${s.answer.toFixed(s.dp)}${s.unit ?? ""}` : s.options[s.answer]);

export function stepOut(s: StatStep, m: LabStepMark | undefined): StepOut {
  const mark = m ?? { done: false, shown: false, hints: 0 };
  return {
    id: s.id,
    kind: s.kind,
    prompt: s.prompt,
    options: s.kind === "choice" ? s.options : null,
    dp: s.kind === "number" ? s.dp : 0,
    unit: s.kind === "number" ? (s.unit ?? null) : null,
    hintCount: s.hints.length,
    hints: s.hints.slice(0, mark.hints),
    done: mark.done,
    shown: mark.shown,
    missed: mark.missed === true,
    answer: mark.done ? showAnswer(s) : null,
    working: mark.done ? s.working : null,
  };
}

/** One step of the walk: a hint opened, or an answer checked. Only the first step not yet done can be worked on. */
export function markStep(steps: readonly StatStep[], walk: Record<string, LabStepMark>, stepId: string, act: { hint: true } | { answer: string | number }): { walk: Record<string, LabStepMark>; result: StepCheck | null } {
  const at = steps.findIndex((s) => !walk[s.id]?.done);
  const step = steps[at];
  if (!step) throw new ApiFail("conflict", "Every step is done.");
  if (step.id !== stepId) throw new ApiFail("conflict", "Work through the steps in order.");
  const mark: LabStepMark = { ...(walk[step.id] ?? { done: false, shown: false, hints: 0 }) };
  let result: StepCheck | null = null;
  if ("hint" in act) {
    if (mark.hints < step.hints.length) mark.hints += 1;
    mark.shown = mark.shown || mark.hints >= step.hints.length;
  } else {
    if (step.kind === "choice" && (typeof act.answer !== "number" || act.answer < 0 || act.answer >= step.options.length)) throw new ApiFail("bad_request", "Pick one of the answers.");
    if (step.kind === "number" && typeof act.answer !== "string") throw new ApiFail("bad_request", "Type a number.");
    result = checkStep(step, act.answer);
    if (result === "right") mark.done = true;
    // A wrong pick can be tried again, but only a first pick counts for the record.
    else if (step.kind === "choice") mark.missed = true;
  }
  return { walk: { ...walk, [step.id]: mark }, result };
}

/* ------------------------------------------------------------------ */
/* The run as the phone sees it                                        */
/* ------------------------------------------------------------------ */

export function runOut(p: Practical, rec: LabPractical): RunOut {
  const summary = rec as unknown as RunSummary;
  const plan = p.stats(summary);
  const walk = rec.marks?.walk ?? {};
  const designDone: Partial<Record<DesignPart, DesignReveal>> = {};
  for (const part of DESIGN_PARTS) {
    const right = rec.marks?.design?.[part];
    if (typeof right === "boolean") designDone[part] = revealFor(p.design, part, right);
  }
  return {
    runId: rec.runId ?? null,
    mode: rec.mode,
    variant: rec.variant ?? null,
    summary: { mode: rec.mode, variant: rec.variant, conditions: rec.conditions, measures: rec.measures, series: rec.series, diff: rec.diff, usable: rec.usable },
    stage: rec.stage ?? 1,
    design: rec.design ?? null,
    designDone,
    data: p.data(summary),
    stats: { test: plan.test, why: plan.why, dataNote: plan.dataNote, tables: plan.tables, steps: plan.steps.map((s) => stepOut(s, walk[s.id])), score: rec.stats ?? null },
    numbers: p.report.numbers(summary).map((n) => ({ label: n.label, value: n.value, dp: n.dp })),
    report: rec.report ?? null,
  };
}

/** `probe` (GET ?probe=1): the build can show one square at test. Builds up to 304 do not send it and get the version with all squares, scored for that. */
export function practicalView(p: Practical, e: LabExperiment, s: LearnState, opts: { probe?: boolean } = {}): PracticalView {
  const rec = s.lab[p.id];
  return { v: 1, id: p.id, spec: practicalSpec(p.id === CHANGE_WHOLE.id && !opts.probe ? CHANGE_WHOLE : p, e), record: rec ? recordOut(rec, { stage: true }) : null, run: rec?.practical ? runOut(p, rec.practical) : null };
}

/* ------------------------------------------------------------------ */
/* Changes to the learn state                                          */
/* ------------------------------------------------------------------ */

function needRun(s: LearnState, id: string): { rec: LabRecord; prac: LabPractical } {
  const rec = s.lab[id];
  if (!rec?.practical) throw new ApiFail("conflict", "Do the task first.");
  return { rec, prac: rec.practical };
}

const withMarks = (prac: LabPractical, marks: LabMarks): LabMarks => ({ ...(prac.marks ?? {}), ...marks });

/** A finished run: the summary worked out here from the trials, recorded and (unless it is sample data) paid as on the website. */
export function applyPracticalRun(s: LearnState, p: Practical, run: CleanRun, today: string): LearnState {
  // The same run sent again (a retry after a lost answer): nothing changes, later stages are kept.
  if (s.lab[p.id]?.practical?.runId === run.id) return s;
  const ran = recordLabRun(s, p.id, p.headline(run.summary), today, { paid: run.mode !== "sample" });
  return recordLabPractical(ran, p.id, { ...run.summary, variant: run.variant ?? undefined, input: run.input, device: run.device, runId: run.id, stage: 1 });
}

export function applyDesign(s: LearnState, p: Practical, a: DesignAnswer): { state: LearnState; reveal: DesignReveal } {
  const { prac } = needRun(s, p.id);
  const reveal = markDesign(p.design, a);
  const first = prac.marks?.design ?? {};
  if (a.part in first) return { state: s, reveal: { ...reveal, right: first[a.part] } as DesignReveal };
  const design = { ...first, [a.part]: reveal.right };
  const all = DESIGN_PARTS.every((k) => k in design);
  const patch: Partial<LabPractical> = { marks: withMarks(prac, { design }) };
  if (all) {
    patch.design = { right: DESIGN_PARTS.filter((k) => design[k]).length, total: DESIGN_PARTS.length };
    patch.stage = 2;
  }
  return { state: recordLabPractical(s, p.id, patch), reveal };
}

/** Moving on from Your data (3) and Class data (4). A run without enough clean trials stops at Your data, as on the website. */
export function applyStage(s: LearnState, p: Practical, stage: 3 | 4): LearnState {
  const { prac } = needRun(s, p.id);
  const at = prac.stage ?? 1;
  if (at < stage - 1) throw new ApiFail("conflict", "Finish the stage before this one first.");
  if (stage === 4 && !prac.usable) throw new ApiFail("conflict", "This run has too few clean trials. Run it again first.");
  return recordLabPractical(s, p.id, { stage });
}

export function applyStep(s: LearnState, p: Practical, stepId: string, act: { hint: true } | { answer: string | number }): { state: LearnState; result: StepCheck | null } {
  const { prac } = needRun(s, p.id);
  if ((prac.stage ?? 1) < 4 || !prac.usable) throw new ApiFail("conflict", "Look at the class data first.");
  const steps = p.stats(prac as unknown as RunSummary).steps;
  const { walk, result } = markStep(steps, prac.marks?.walk ?? {}, stepId, act);
  const patch: Partial<LabPractical> = { marks: withMarks(prac, { walk }) };
  if (steps.every((x) => walk[x.id]?.done)) {
    patch.stats = walkScore(steps, walk);
    patch.stage = 5;
  }
  return { state: recordLabPractical(s, p.id, patch), result };
}

/** The report, checked here. Points for it (once) only when the check found at least one real part. */
export function applyReport(s: LearnState, p: Practical, text: Record<ReportSection, string>, today: string): { state: LearnState; grade: ReportGrade } {
  const { prac } = needRun(s, p.id);
  if ((prac.stage ?? 1) < 5) throw new ApiFail("conflict", "Work through the statistics first.");
  const grade = gradeReport(text, p.report, prac as unknown as RunSummary);
  let next = recordLabPractical(s, p.id, { report: { met: grade.met, total: grade.total }, stage: 6 });
  if (grade.met > 0) next = recordLabReflection(next, p.id, today);
  return { state: next, grade };
}

export function classOut(p: Practical, s: LearnState, totals: Parameters<typeof classView>[1]): ClassOut {
  const prac = s.lab[p.id]?.practical;
  const view = classView(p.classSpec, totals);
  return { v: 1, view, place: prac ? placeInClass(prac as unknown as RunSummary, view, p.classSpec) : null, min: CLASS_MIN };
}

/* ------------------------------------------------------------------ */
/* Bodies the app sends                                                */
/* ------------------------------------------------------------------ */

const trialSchema = z
  .object({
    c: z.string().max(40),
    b: z.number().finite(),
    p: z.boolean().optional(),
    rt: z.number().finite().optional(),
    ok: z.boolean().optional(),
    s: z.string().max(60).optional(),
    r: z.string().max(40).optional(),
    v: z.number().finite().optional(),
    miss: z.boolean().optional(),
  })
  .strip();

export const practicalRunSchema = z.object({
  run: z.object({
    id: z.string().max(40),
    mode: z.enum(["timed", "untimed", "sample"]),
    variant: z.string().max(40).nullish(),
    input: z.string().max(20).optional(),
    device: z.string().max(20).optional(),
    trials: z.array(trialSchema).max(400).optional(),
  }),
});

/** Check a run the phone sent. Sample data is made here, never taken from the phone. */
export function cleanAppRun(p: Practical, raw: z.infer<typeof practicalRunSchema>["run"], seed: number = randomSeed()): CleanRun {
  const trials = raw.mode === "sample" ? p.sampleRows(seed) : (raw.trials ?? []);
  const run = cleanRun({ ...raw, exp: p.id, variant: raw.variant ?? undefined, input: raw.mode === "sample" ? "none" : raw.input, device: raw.device === "tablet" ? "tablet" : "phone", trials });
  if (!run) throw new ApiFail("bad_request", "That run could not be read.");
  return run;
}

export const designSchema = z.discriminatedUnion("part", [
  z.object({ part: z.enum(["design", "iv", "dv"]), pick: z.number().int().min(0).max(20) }),
  z.object({ part: z.literal("controls"), picks: z.array(z.number().int().min(0).max(20)).min(1).max(20) }),
  z.object({ part: z.literal("hypothesis"), text: z.string().trim().min(12).max(600) }),
]);

export const stageSchema = z.object({ stage: z.union([z.literal(3), z.literal(4)]) });

export const stepSchema = z.union([
  z.object({ step: z.string().min(1).max(24), hint: z.literal(true) }),
  z.object({ step: z.string().min(1).max(24), answer: z.union([z.string().max(40), z.number().int().min(0).max(20)]) }),
]);

const section = z.string().max(20_000);
export const reportSchema = z.object({ text: z.object({ aim: section, method: section, results: section, discussion: section }) });

export const EMPTY_TEXT = EMPTY_REPORT;

/* ------------------------------------------------------------------ */
/* Read, change, save                                                  */
/* ------------------------------------------------------------------ */

/** Read the stored state, apply one change, save it with the website's saveLearnState, then answer from what was stored. */
export async function writePractical<X>(p: Practical, change: (s: LearnState, today: string) => { state: LearnState; extra: X }): Promise<{ run: RunOut; record: LabRecordOut; extra: X }> {
  const today = istToday();
  const { state, extra } = change(await myLearnState(), today);
  const r = await saveLearnState(state);
  if (!r.ok) throw new ApiFail(r.retry === false ? "too_large" : "server_error", r.retry === false ? undefined : "Couldn't save. Try again.");
  const stored = (await myLearnState()).lab[p.id] ?? state.lab[p.id];
  if (!stored?.practical) throw new ApiFail("server_error", "Couldn't save. Try again.");
  return { run: runOut(p, stored.practical), record: recordOut(stored, { stage: true }), extra };
}
