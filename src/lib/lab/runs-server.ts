import "server-only";
/**
 * Lab practical runs, database side (table lab_runs and function
 * lab_class_totals, see supabase/migrations_pending/2026_12_06_lab_runs.sql).
 *
 * Every call fails open. If the table or the function is missing, or a query
 * fails, a save reports `stored: false` and class totals come back null. The
 * Lab then keeps working from the student's saved headline numbers and shows
 * the labelled sample class.
 *
 * The summary is worked out again here from the trials, so a browser cannot
 * send a made-up difference score into the class totals. Students cannot
 * write to the table themselves; this file (service role) is the only writer.
 *
 * Storage is bounded: each student keeps their latest KEEP_RUNS runs of each
 * practical, and can save at most DAILY_SAVES runs in 24 hours.
 */
import { createAdminClient } from "@/lib/supabase/server";
import { parseClassTotals } from "./class";
import type { ClassTotals, DeviceType, InputType, PracticalRun, RunMode, TrialRow } from "./practical";
import { practicalById } from "./practicals";
import { clipBytes, REPORT_SECTION_BYTES } from "./report";
import { capTrials, MAX_TRIAL_BYTES } from "./trials";

const TABLE = "lab_runs";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const MODES: readonly RunMode[] = ["timed", "untimed", "sample"];
const INPUTS: readonly InputType[] = ["touch", "mouse", "pen", "keyboard", "mixed", "none"];
const DEVICES: readonly DeviceType[] = ["phone", "tablet", "desktop"];

type Admin = ReturnType<typeof createAdminClient>;
function admin(): Admin | null {
  try {
    return createAdminClient();
  } catch {
    return null;
  }
}

const fin = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const text = (x: unknown, max: number): string | undefined => (typeof x === "string" && x.length <= max ? x : undefined);

/** Keep only well-formed trial rows, with only the fields a trial may have. */
export function cleanTrials(raw: unknown): TrialRow[] {
  if (!Array.isArray(raw)) return [];
  const out: TrialRow[] = [];
  for (const r of raw.slice(0, 400)) {
    if (!r || typeof r !== "object") continue;
    const t = r as Record<string, unknown>;
    const c = text(t.c, 40);
    if (!c || !fin(t.b)) continue;
    const row: TrialRow = { c, b: Math.max(0, Math.min(99, Math.floor(t.b))) };
    if (t.p === true) row.p = true;
    if (fin(t.rt) && t.rt >= 0 && t.rt <= 600_000) row.rt = Math.round(t.rt);
    if (typeof t.ok === "boolean") row.ok = t.ok;
    const s = text(t.s, 60);
    if (s) row.s = s;
    const a = text(t.r, 40);
    if (a) row.r = a;
    if (fin(t.v) && Math.abs(t.v) <= 1e6) row.v = t.v;
    if (t.miss === true) row.miss = true;
    out.push(row);
  }
  return capTrials(out, MAX_TRIAL_BYTES);
}

export type CleanRun = { id: string; exp: string; mode: RunMode; variant: string | null; input: InputType; device: DeviceType; trials: TrialRow[]; summary: PracticalRun["summary"] };

/** Check a run sent by the browser and work its summary out again from the trials. Null when it is not a real run. */
export function cleanRun(raw: unknown): CleanRun | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = text(r.id, 40);
  const practical = typeof r.exp === "string" ? practicalById(r.exp) : undefined;
  if (!id || !UUID.test(id) || !practical) return null;
  const mode = MODES.find((m) => m === r.mode);
  if (!mode) return null;
  const variant = practical.variants?.find((v) => v.id === r.variant)?.id ?? null;
  const trials = cleanTrials(r.trials);
  if (!trials.length) return null;
  return {
    id,
    exp: practical.id,
    mode,
    variant,
    input: INPUTS.find((x) => x === r.input) ?? "none",
    device: DEVICES.find((x) => x === r.device) ?? "desktop",
    trials,
    summary: practical.summarise(trials, mode, variant ?? undefined),
  };
}

/** Scores from the later stages and the report text, kept beside the run's summary. */
export type RunProgress = { design?: { right: number; total: number }; stats?: { right: number; total: number; hints: number }; report?: { met: number; total: number; text?: Record<string, string> } };

export function cleanProgress(raw: unknown): RunProgress {
  const p = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const n = (x: unknown) => (fin(x) && x >= 0 && x <= 100 ? Math.floor(x) : 0);
  const part = (x: unknown) => (x && typeof x === "object" ? (x as Record<string, unknown>) : null);
  const out: RunProgress = {};
  const d = part(p.design);
  if (d) out.design = { right: n(d.right), total: n(d.total) };
  const s = part(p.stats);
  if (s) out.stats = { right: n(s.right), total: n(s.total), hints: n(s.hints) };
  const rep = part(p.report);
  if (rep) {
    out.report = { met: n(rep.met), total: n(rep.total) };
    const t = part(rep.text);
    if (t) out.report.text = Object.fromEntries(["aim", "method", "results", "discussion"].map((k) => [k, clipBytes(typeof t[k] === "string" ? (t[k] as string).slice(0, 20_000) : "", REPORT_SECTION_BYTES)]));
  }
  return out;
}

export const KEEP_RUNS = 5;
export const DAILY_SAVES = 40;

/** What saving needs from the database. The real one is Supabase; tests pass a small in-memory one. */
export type RunStore = {
  /** Who owns the run with this id; null when there is none. */
  ownerOf: (id: string) => Promise<string | null>;
  /** Runs this student has saved since the given time. */
  savedSince: (userId: string, sinceIso: string) => Promise<number>;
  cohortOf: (userId: string) => Promise<string | null>;
  insert: (row: Record<string, unknown>) => Promise<void>;
  /** This student's run ids for one practical, newest first. */
  idsNewestFirst: (userId: string, exp: string) => Promise<string[]>;
  remove: (userId: string, ids: string[]) => Promise<void>;
  summaryOf: (userId: string, id: string) => Promise<Record<string, unknown> | null>;
  setSummary: (userId: string, id: string, summary: Record<string, unknown>) => Promise<void>;
  classTotals: (exp: string, cohort: string | null) => Promise<unknown>;
};

const must = <T,>(r: { data: T; error: unknown }): T => {
  if (r.error) throw new Error("lab_runs query failed");
  return r.data;
};

function supabaseStore(db: Admin): RunStore {
  const cohortOf = async (userId: string) => {
    // No cohort table, or no cohort: the run is saved without one.
    const { data, error } = await db.from("cohort_members").select("cohort_id, added_at").eq("user_id", userId).lte("added_at", new Date().toISOString()).order("added_at", { ascending: false }).limit(1);
    const id = !error && Array.isArray(data) && data.length ? (data[0] as { cohort_id?: unknown }).cohort_id : null;
    return typeof id === "string" ? id : null;
  };
  return {
    cohortOf,
    ownerOf: async (id) => {
      const rows = must(await db.from(TABLE).select("user_id").eq("id", id).limit(1)) as { user_id?: unknown }[] | null;
      return rows?.length && typeof rows[0].user_id === "string" ? rows[0].user_id : null;
    },
    savedSince: async (userId, sinceIso) => {
      const r = await db.from(TABLE).select("id", { count: "exact", head: true }).eq("user_id", userId).gte("created_at", sinceIso);
      if (r.error) throw new Error("lab_runs query failed");
      return r.count ?? 0;
    },
    insert: async (row) => {
      must(await db.from(TABLE).insert(row));
    },
    idsNewestFirst: async (userId, exp) => {
      const rows = must(await db.from(TABLE).select("id").eq("user_id", userId).eq("exp_id", exp).order("created_at", { ascending: false }).limit(200)) as { id: string }[] | null;
      return (rows ?? []).map((r) => r.id);
    },
    remove: async (userId, ids) => {
      must(await db.from(TABLE).delete().eq("user_id", userId).in("id", ids));
    },
    summaryOf: async (userId, id) => {
      const rows = must(await db.from(TABLE).select("summary").eq("id", id).eq("user_id", userId).limit(1)) as { summary?: Record<string, unknown> }[] | null;
      return rows?.length ? (rows[0].summary ?? {}) : null;
    },
    setSummary: async (userId, id, summary) => {
      must(await db.from(TABLE).update({ summary, updated_at: new Date().toISOString() }).eq("id", id).eq("user_id", userId));
    },
    classTotals: async (exp, cohort) => must(await db.rpc("lab_class_totals", { p_exp: exp, p_cohort: cohort })),
  };
}

function store(): RunStore | null {
  const db = admin();
  return db ? supabaseStore(db) : null;
}

/**
 * Save (or re-save) one run for its owner. Never overwrites another student's
 * row. Refuses once the daily cap is reached, and after a save removes this
 * student's runs of the same practical beyond the latest KEEP_RUNS.
 */
export async function saveRunIn(db: RunStore, userId: string, raw: unknown, now: number = Date.now()): Promise<{ stored: boolean }> {
  const run = cleanRun(raw);
  if (!run || !userId) return { stored: false };
  try {
    const owner = await db.ownerOf(run.id);
    if (owner !== null) return { stored: owner === userId };
    if ((await db.savedSince(userId, new Date(now - 24 * 60 * 60 * 1000).toISOString())) >= DAILY_SAVES) return { stored: false };
    await db.insert({ id: run.id, user_id: userId, exp_id: run.exp, cohort_id: await db.cohortOf(userId), device: run.device, input_type: run.input, mode: run.mode, variant: run.variant, trials: run.trials, summary: run.summary });
    try {
      const old = (await db.idsNewestFirst(userId, run.exp)).slice(KEEP_RUNS);
      if (old.length) await db.remove(userId, old);
    } catch {
      // The run is saved; tidying older ones can wait for the next save.
    }
    return { stored: true };
  } catch {
    return { stored: false };
  }
}

/** Add stage scores and the report to the student's own run. The run's numbers are never changed here. */
export async function saveProgressIn(db: RunStore, userId: string, runId: string, raw: unknown): Promise<{ stored: boolean }> {
  if (!userId || !UUID.test(runId)) return { stored: false };
  try {
    const summary = await db.summaryOf(userId, runId);
    if (!summary) return { stored: false };
    await db.setSummary(userId, runId, { ...summary, ...cleanProgress(raw) });
    return { stored: true };
  } catch {
    return { stored: false };
  }
}

export async function saveRun(userId: string, raw: unknown): Promise<{ stored: boolean }> {
  const db = store();
  return db ? saveRunIn(db, userId, raw) : { stored: false };
}

export async function saveProgress(userId: string, runId: string, raw: unknown): Promise<{ stored: boolean }> {
  const db = store();
  return db ? saveProgressIn(db, userId, runId, raw) : { stored: false };
}

/** Class totals for this student's cohort (every student when they are in none). Null until enough students have a timed run. */
export async function classTotals(userId: string, exp: string): Promise<ClassTotals | null> {
  const db = store();
  if (!db || !userId || !practicalById(exp)) return null;
  try {
    return parseClassTotals(await db.classTotals(exp, await db.cohortOf(userId)));
  } catch {
    return null;
  }
}
