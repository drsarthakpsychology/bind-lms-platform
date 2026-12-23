/**
 * Class data for a practical. Only totals ever reach the browser, and only
 * when at least CLASS_MIN students have a timed run. Until then (or before
 * the lab_runs table exists) the stage teaches with a sample class that is
 * labelled as one.
 *
 * Only within-student difference scores are compared (clash minus match, the
 * slope, d prime), never raw reaction times: phones and laptops time
 * differently, but each student did every condition on one device.
 */
import type { ClassSpec, ClassTotals, RunSummary } from "./practical";
import { round, spread } from "./stats";

/** With fewer students, a mean, a spread and quartiles together could give back single scores. */
export const CLASS_MIN = 10;

export function totalsOf(values: readonly number[], dp: number): ClassTotals {
  const s = spread(values, dp);
  const above = values.filter((v) => v > 0).length;
  return { ...s, shareAbove: values.length ? Math.round((above / values.length) * 100) : 0 };
}

/** Read what the database function returned. Anything odd, or fewer than CLASS_MIN students, is no class data. */
export function parseClassTotals(raw: unknown): ClassTotals | null {
  const r = (Array.isArray(raw) ? raw[0] : raw) as Record<string, unknown> | null | undefined;
  if (!r || typeof r !== "object") return null;
  const num = (k: string) => (typeof r[k] === "number" ? (r[k] as number) : typeof r[k] === "string" && r[k] !== "" ? Number(r[k]) : NaN);
  const out: ClassTotals = { n: num("n"), mean: num("mean"), sd: num("sd"), p25: num("p25"), median: num("median"), p75: num("p75"), shareAbove: num("share_above") };
  if (!Object.values(out).every((v) => Number.isFinite(v))) return null;
  if (out.n < CLASS_MIN) return null;
  return out;
}

export type ClassView = { source: "class" | "sample"; totals: ClassTotals };

export function classView(spec: ClassSpec, real: ClassTotals | null): ClassView {
  return real && real.n >= CLASS_MIN ? { source: "class", totals: real } : { source: "sample", totals: totalsOf(spec.sample, spec.dp) };
}

export type Place = { band: "below" | "middle" | "above"; text: string; counted: boolean };

/** Where one student's difference score sits against the class. */
export function placeInClass(s: RunSummary, view: ClassView, spec: ClassSpec): Place | null {
  if (s.diff === null) return null;
  const { p25, p75 } = view.totals;
  const band = s.diff < p25 ? "below" : s.diff > p75 ? "above" : "middle";
  const who = view.source === "class" ? "the class" : "the sample class";
  const mine = `${round(s.diff, spec.dp)}${spec.unit}`;
  const text =
    band === "middle"
      ? `Your score, ${mine}, sits in the middle half of ${who}.`
      : band === "above"
        ? `Your score, ${mine}, is higher than three quarters of ${who}.`
        : `Your score, ${mine}, is lower than three quarters of ${who}.`;
  return { band, text, counted: s.mode === "timed" && s.usable && (!spec.onlyIf || s.measures[spec.onlyIf] === 1) };
}
