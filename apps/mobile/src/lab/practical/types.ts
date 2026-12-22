/**
 * Lab practicals as the server sends them (src/lib/app-api/lab-practical.ts).
 * Answers, reasons, hints and working arrive only once they are earned.
 */
export type RunMode = "timed" | "untimed" | "sample";
export type ShapeId = "circle" | "square" | "triangle" | "star";
export type Stim =
  | { t: "word"; text: string; ink: string; inkName: string }
  | { t: "shape"; text: string; shape: ShapeId }
  | { t: "lamp"; lit: number; of: number }
  | { t: "rings"; gaps: number[]; target: number }
  | { t: "list"; words: string[]; delayed: boolean; sums: { text: string; right: boolean }[] }
  | { t: "adjust"; standard: number; start: number; dir: "asc" | "desc" }
  /** Digit span: digits one at a time, each on for onMs then a blank for offMs. */
  | { t: "digits"; digits: number[]; backward: boolean; onMs: number; offMs: number }
  /** Change detection: squares in a 6 by 4 grid (cells 0 to 23, row by row); on a change trial the square at changeAt shows newColour in the test display. probe: only the square at changeAt comes back. */
  | { t: "squares"; probe?: true; cells: number[]; colours: string[]; names: string[]; changed: boolean; changeAt: number; newColour: string; newName: string; studyMs: number; blankMs: number };
export type Pad = { id: string; label: string; key: string; swatch?: string; shape?: ShapeId };
export type Planned = { c: string; b: number; p: boolean; stim: Stim; answer: string; pads: string[]; fore: number };
export type TrialRow = { c: string; b: number; p?: boolean; rt?: number; ok?: boolean; s?: string; r?: string; v?: number; miss?: boolean };
export type Cutoffs = { fastMs: number; slowMs: number; timeoutMs: number };
/** span and change are sent only to builds that ask with GET /lab?practicals=2 (this one). */
export type TaskKind = "choice" | "detect" | "recall" | "adjust" | "span" | "change";
export type ReportSection = "aim" | "method" | "results" | "discussion";
export type ReportText = Record<ReportSection, string>;
export type Table = { caption: string; head: string[]; rows: (string | number)[][]; note?: string };
export type Chart =
  | { kind: "bars"; label: string; unit: string; items: { label: string; value: number; highlight?: boolean }[] }
  | { kind: "line"; label: string; yLabel: string; xLabel: string; max?: number; labels: string[]; series: { name: string; values: number[]; dashed?: boolean }[] };
export type DataView = { tables: Table[]; chart: Chart | null; exclusions: string[]; reading: string };
export type ConditionSummary = { id: string; label: string; n: number; kept: number; errors: number; tooFast: number; tooSlow: number; mean: number; sd: number };
export type RunSummary = { mode: RunMode; variant?: string; conditions: ConditionSummary[]; measures: Record<string, number>; series?: Record<string, number[]>; diff: number | null; usable: boolean };

export type PracticalSpec = {
  id: string;
  title: string;
  kind: TaskKind;
  conditions: { id: string; label: string }[];
  variants: { id: string; label: string; note: string }[] | null;
  pads: Record<string, Pad>;
  cutoffs: Cutoffs | null;
  flashMs: number | null;
  intro: { task: string[]; size: string; untimed: string };
  plans: Record<string, { seed: number; plan: Planned[] }>;
  timing: { listLen: number; delayMs: number; wordMs: number; wordGapMs: number; mlMin: number; mlMax: number };
  stages: { id: string; label: string }[];
  design: {
    design: { q: string; options: string[] };
    iv: { q: string; options: string[]; title: string };
    dv: { q: string; options: string[] };
    controls: { q: string; options: string[] };
  };
  classSpec: { label: string; unit: string; dp: number; meaning: string };
  report: { guide: Record<ReportSection, string>; basis: string; sections: { id: ReportSection; title: string; minWords: number }[]; rubric: { id: string; group: string; label: string }[]; limits: string };
};

export type StepOut = { id: string; kind: "number" | "choice"; prompt: string; options: string[] | null; dp: number; unit: string | null; hintCount: number; hints: string[]; done: boolean; shown: boolean; missed: boolean; answer: string | null; working: string | null };
export type DesignPart = "design" | "iv" | "dv" | "controls" | "hypothesis";
export type DesignReveal =
  | { part: "design" | "iv" | "dv"; right: boolean; answer: number; why: string }
  | { part: "controls"; right: boolean; options: { ok: boolean; why: string }[] }
  | { part: "hypothesis"; right: boolean; missing: string[]; model: string; nullModel: string };

export type RunOut = {
  runId: string | null;
  mode: RunMode;
  variant: string | null;
  summary: RunSummary;
  stage: number;
  design: { right: number; total: number } | null;
  designDone: Partial<Record<DesignPart, DesignReveal>>;
  data: DataView;
  stats: { test: string; why: string; dataNote: string; tables: Table[]; steps: StepOut[]; score: { right: number; total: number; hints: number } | null };
  numbers: { label: string; value: number; dp: number }[];
  report: { met: number; total: number } | null;
};

export type LabRecordLite = { runs: number; check: { right: number; total: number } | null; reflected: boolean; stage?: number };
export type PracticalView = { v: 1; id: string; spec: PracticalSpec; record: LabRecordLite | null; run: RunOut | null };
export type ClassTotals = { n: number; mean: number; sd: number; p25: number; median: number; p75: number; shareAbove: number };
export type ClassOut = { v: 1; view: { source: "class" | "sample"; totals: ClassTotals }; place: { band: "below" | "middle" | "above"; text: string; counted: boolean } | null; min: number };
export type StepCheck = "right" | "wrong" | "sign" | "unreadable";
export type ReportGrade = { items: { id: string; group: string; label: string; met: boolean; feedback: string }[]; met: number; total: number };

/** A finished run on the phone, before the server has it. */
export type DoneRun = { id: string; mode: RunMode; variant: string | null; input: string; device: string; trials: TrialRow[] };
