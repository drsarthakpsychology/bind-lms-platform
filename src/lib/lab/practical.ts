/**
 * Lab practicals: the shapes shared by every practical. A practical is an
 * experiment run the way a university psychology lab runs it, in six stages:
 * participant, experimenter (design), your data, class data, statistics and
 * the lab report. Each practical (src/lib/lab/practicals) fills in this shape;
 * the screens (src/components/lab/practical) only draw it.
 */

/* ------------------------------------------------------------------ */
/* Running                                                             */
/* ------------------------------------------------------------------ */

/**
 * timed: the real thing. untimed: no clock pressure, at your own pace.
 * sample: a made-up data set for a student who cannot do the task.
 * Only timed runs count towards class totals.
 */
export type RunMode = "timed" | "untimed" | "sample";
export type InputType = "touch" | "mouse" | "pen" | "keyboard" | "mixed" | "none";
export type DeviceType = "phone" | "tablet" | "desktop";

export type ShapeId = "circle" | "square" | "triangle" | "star";

/** What is on screen for one trial. */
export type Stim =
  | { t: "word"; text: string; ink: string; inkName: string }
  | { t: "shape"; text: string; shape: ShapeId }
  | { t: "lamp"; lit: number; of: number }
  | { t: "rings"; gaps: number[]; target: number }
  | { t: "list"; words: string[]; delayed: boolean; sums: { text: string; right: boolean }[] }
  | { t: "adjust"; standard: number; start: number; dir: "asc" | "desc" }
  /** Digit span: the digits, shown one at a time (each on for onMs, then a blank for offMs). */
  | { t: "digits"; digits: number[]; backward: boolean; onMs: number; offMs: number }
  /**
   * Change detection: coloured squares in a 6 by 4 grid (cells 0 to 23, row by row), up for
   * studyMs, then a blank for blankMs, then the test display. On a change trial the square at
   * changeAt shows newColour in the test display. Colours come with their names (for screen readers).
   * probe: only the square at changeAt comes back at test (on same trials too, in its old colour).
   */
  | { t: "squares"; probe?: true; cells: number[]; colours: string[]; names: string[]; changed: boolean; changeAt: number; newColour: string; newName: string; studyMs: number; blankMs: number };

/** One answer button. */
export type Pad = { id: string; label: string; key: string; swatch?: string; shape?: ShapeId };

/** One planned trial. */
export type Planned = {
  /** Condition id. */
  c: string;
  /** Block (or list, or run) number, from 0. */
  b: number;
  /** A practice trial: shown, never scored. */
  p: boolean;
  stim: Stim;
  /** The right pad id (choice and detect tasks). */
  answer: string;
  /** Pad ids offered on this trial. */
  pads: string[];
  /** Wait before the stimulus, in ms. */
  fore: number;
};

/** One finished trial, kept small: this is what is stored. */
export type TrialRow = {
  c: string;
  b: number;
  p?: boolean;
  /** Reaction time in ms, from the stimulus being on screen to the press. */
  rt?: number;
  ok?: boolean;
  /** What was shown, and what was answered (short labels). */
  s?: string;
  r?: string;
  /** A number: a setting (adjustment) or words recalled (recall). */
  v?: number;
  /** No answer before the time limit. */
  miss?: boolean;
};

/** Reaction-time limits. Outside them a trial is left out of the means. */
export type Cutoffs = { fastMs: number; slowMs: number; timeoutMs: number };

export type ConditionSummary = {
  id: string;
  label: string;
  /** Scored trials (practice left out). */
  n: number;
  /** Trials that went into the mean. */
  kept: number;
  errors: number;
  tooFast: number;
  tooSlow: number;
  mean: number;
  sd: number;
};

/** Everything the later stages need. Small enough to live in the student's saved record. */
export type RunSummary = {
  mode: RunMode;
  variant?: string;
  conditions: ConditionSummary[];
  /** Named numbers: the headline, and what the statistics stage starts from. */
  measures: Record<string, number>;
  /** Short lists (a recall curve, the settings of each run). */
  series?: Record<string, number[]>;
  /** The within-student difference score that is compared across the class. */
  diff: number | null;
  /** Enough clean trials to trust the means. */
  usable: boolean;
};

/**
 * choice and detect: timed button presses. recall: word lists. adjust: a slider.
 * span: digits typed back (digit span). change: same or changed squares (change detection).
 * Builds of the app from before span and change were added are never sent those two.
 */
export type TaskKind = "choice" | "detect" | "recall" | "adjust" | "span" | "change";

/* ------------------------------------------------------------------ */
/* Stage 2: experimenter                                               */
/* ------------------------------------------------------------------ */

export type PickOne = { q: string; options: string[]; answer: number; why: string };
export type PickMany = { q: string; options: { text: string; ok: boolean; why: string }[] };

export type DesignSpec = {
  design: PickOne;
  iv: PickOne;
  /** Heading for the second question when "independent variable" does not fit (a measurement practical). */
  ivTitle?: string;
  dv: PickOne;
  controls: PickMany;
  hypothesis: {
    /** The typed hypothesis must mention one word from each group. */
    needs: { label: string; words: string[] }[];
    model: string;
    nullModel: string;
  };
};

/* ------------------------------------------------------------------ */
/* Stage 3: your data                                                  */
/* ------------------------------------------------------------------ */

export type Table = { caption: string; head: string[]; rows: (string | number)[][]; note?: string };

export type Chart =
  | { kind: "bars"; label: string; unit: string; items: { label: string; value: number; highlight?: boolean }[] }
  | { kind: "line"; label: string; yLabel: string; xLabel: string; max?: number; labels: string[]; series: { name: string; values: number[]; dashed?: boolean }[] };

export type DataView = {
  tables: Table[];
  chart: Chart | null;
  /** What was left out and why, in plain sentences. */
  exclusions: string[];
  /** One sentence reading the result. */
  reading: string;
};

/* ------------------------------------------------------------------ */
/* Stage 4: class data                                                 */
/* ------------------------------------------------------------------ */

export type ClassSpec = {
  /** The difference score, named ("Clash minus match"). */
  label: string;
  unit: string;
  dp: number;
  /** What a score above zero means. */
  meaning: string;
  /** A made-up class, used until at least 10 real students have run it. */
  sample: number[];
  /** A measure that must be 1 for a run to count in the class totals (runs of an older version of the task do not count). The database function has the same rule. */
  onlyIf?: string;
};

/** Class totals only: never a single student's row. */
export type ClassTotals = { n: number; mean: number; sd: number; p25: number; median: number; p75: number; shareAbove: number };

/* ------------------------------------------------------------------ */
/* Stage 5: statistics walk-through                                    */
/* ------------------------------------------------------------------ */

export type StatStep =
  | { id: string; kind: "number"; prompt: string; answer: number; dp: number; unit?: string; hints: string[]; working: string }
  | { id: string; kind: "choice"; prompt: string; options: string[]; answer: number; hints: string[]; working: string };

export type StatsPlan = {
  test: string;
  why: string;
  /** Said plainly when part of the table is not the student's own data. */
  dataNote: string;
  tables: Table[];
  steps: StatStep[];
};

/* ------------------------------------------------------------------ */
/* Stage 6: lab report                                                 */
/* ------------------------------------------------------------------ */

export type ReportSection = "aim" | "method" | "results" | "discussion";
export type ReportText = Record<ReportSection, string>;

export type ReportSpec = {
  /** What each section should hold, shown above its box. */
  guide: Record<ReportSection, string>;
  /** Word groups; a section "names" a thing when one word from the group is in it. */
  ivWords: string[];
  dvWords: string[];
  methodWords: { label: string; words: string[] }[];
  /** The numbers the results section must report, built from the student's own run. */
  numbers: (s: RunSummary) => { label: string; value: number; dp: number; /** The same value written another way (a rate as a percentage). */ alt?: number }[];
  /** The name of the statistic that must appear ("t", "slope", "d prime"). */
  statWords: string[];
  /** Did the student's OWN data go the predicted way? Decides which conclusion words fit. Never based on made-up participants. */
  supported: (s: RunSummary) => boolean;
  /** The rule behind `supported`, said on screen. */
  basis: string;
};

/* ------------------------------------------------------------------ */
/* The practical                                                       */
/* ------------------------------------------------------------------ */

export type Practical = {
  /** Same id as the experiment in the Lab catalogue. */
  id: string;
  kind: TaskKind;
  conditions: { id: string; label: string }[];
  variants?: { id: string; label: string; note: string }[];
  pads: Record<string, Pad>;
  cutoffs: Cutoffs | null;
  /** Detect tasks: how long the display stays up, in ms. */
  flashMs?: number;
  intro: {
    /** What to do, one line each. */
    task: string[];
    /** Trial counts and time, honestly. */
    size: string;
    /** What changes in the untimed version. */
    untimed: string;
  };
  plan: (seed: number, variant?: string) => Planned[];
  summarise: (rows: readonly TrialRow[], mode: RunMode, variant?: string) => RunSummary;
  /** A made-up but realistic run, for a student who cannot do the task. */
  sampleRows: (seed: number) => TrialRow[];
  /** Headline numbers for the saved record (keeps the keys older screens and the app read). */
  headline: (s: RunSummary) => Record<string, number>;
  design: DesignSpec;
  data: (s: RunSummary) => DataView;
  classSpec: ClassSpec;
  stats: (s: RunSummary) => StatsPlan;
  report: ReportSpec;
};

/** A finished run with its trials, as kept on the device and sent to storage. */
export type PracticalRun = {
  v: 1;
  /** Made in the browser, so saving twice never makes two rows. */
  id: string;
  exp: string;
  seed: number;
  mode: RunMode;
  variant?: string;
  input: InputType;
  device: DeviceType;
  at: string;
  trials: TrialRow[];
  summary: RunSummary;
};

export const STAGES = [
  { id: "participant", label: "Participant" },
  { id: "design", label: "Experimenter" },
  { id: "data", label: "Your data" },
  { id: "class", label: "Class data" },
  { id: "stats", label: "Statistics" },
  { id: "report", label: "Lab report" },
] as const;
export type StageId = (typeof STAGES)[number]["id"];
