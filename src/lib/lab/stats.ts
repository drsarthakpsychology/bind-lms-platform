/**
 * Lab statistics, done the way a student does them on paper: every function
 * returns its answer AND the working, one line per step. Pure functions only.
 *
 * Rounding: each step is rounded to `dp` places and the NEXT step uses the
 * rounded number, exactly as a student carrying numbers down a page would.
 * So a student who follows the steps gets the same final answer we show.
 */

export type Work = {
  /** Stable id, so a walk-through can ask for this step by name. */
  id: string;
  /** What this line works out, in plain words. */
  label: string;
  /** The sum as written on paper, numbers filled in. */
  formula: string;
  value: number;
};

export type Worked<T = number> = { value: T; steps: Work[] };

export function round(x: number, dp = 2): number {
  if (!Number.isFinite(x)) return 0;
  const f = 10 ** dp;
  const r = Math.round((x + Math.sign(x) * Number.EPSILON) * f) / f;
  return Object.is(r, -0) ? 0 : r;
}

/** A number as a student would write it: fixed places, no "-0". */
export function fmt(x: number, dp = 2): string {
  return round(x, dp).toFixed(dp);
}

const list = (xs: readonly number[], dp: number) => xs.map((x) => (x < 0 ? `(${fmt(x, dp)})` : fmt(x, dp))).join(" + ");

/** The mean: add them up, divide by how many. */
export function mean(xs: readonly number[], dp = 2): Worked {
  if (!xs.length) return { value: 0, steps: [] };
  const total = round(xs.reduce((a, b) => a + b, 0), dp);
  const m = round(total / xs.length, dp);
  return {
    value: m,
    steps: [
      { id: "sum", label: "Add the scores", formula: `${list(xs, dp)} = ${fmt(total, dp)}`, value: total },
      { id: "n", label: "Count the scores", formula: `N = ${xs.length}`, value: xs.length },
      { id: "mean", label: "Divide the total by N", formula: `${fmt(total, dp)} / ${xs.length} = ${fmt(m, dp)}`, value: m },
    ],
  };
}

/** Sample standard deviation (divide by N - 1). */
export function sd(xs: readonly number[], dp = 2): Worked {
  if (xs.length < 2) return { value: 0, steps: [] };
  const m = mean(xs, dp);
  const devs = xs.map((x) => round(x - m.value, dp));
  const squares = devs.map((d) => round(d * d, dp));
  const ss = round(squares.reduce((a, b) => a + b, 0), dp);
  const variance = round(ss / (xs.length - 1), dp);
  const s = round(Math.sqrt(variance), dp);
  return {
    value: s,
    steps: [
      ...m.steps,
      { id: "ss", label: "Take each score minus the mean, square it, add them up", formula: `${squares.map((q) => fmt(q, dp)).join(" + ")} = ${fmt(ss, dp)}`, value: ss },
      { id: "variance", label: "Divide by N - 1", formula: `${fmt(ss, dp)} / ${xs.length - 1} = ${fmt(variance, dp)}`, value: variance },
      { id: "sd", label: "Take the square root", formula: `square root of ${fmt(variance, dp)} = ${fmt(s, dp)}`, value: s },
    ],
  };
}

/** Difference scores, second minus first (b - a), one per pair. */
export function diffScores(a: readonly number[], b: readonly number[], dp = 2): Worked<number[]> {
  const n = Math.min(a.length, b.length);
  const ds = Array.from({ length: n }, (_, i) => round(b[i] - a[i], dp));
  return { value: ds, steps: ds.map((d, i) => ({ id: `d${i + 1}`, label: `Pair ${i + 1}`, formula: `${fmt(b[i], dp)} - ${fmt(a[i], dp)} = ${fmt(d, dp)}`, value: d })) };
}

/** Two-tailed critical t at the 5% level. */
const T_05: Record<number, number> = {
  1: 12.71, 2: 4.3, 3: 3.18, 4: 2.78, 5: 2.57, 6: 2.45, 7: 2.36, 8: 2.31, 9: 2.26, 10: 2.23,
  11: 2.2, 12: 2.18, 13: 2.16, 14: 2.14, 15: 2.13, 16: 2.12, 17: 2.11, 18: 2.1, 19: 2.09, 20: 2.09,
  21: 2.08, 22: 2.07, 23: 2.07, 24: 2.06, 25: 2.06, 26: 2.06, 27: 2.05, 28: 2.05, 29: 2.05, 30: 2.04,
  31: 2.04, 32: 2.037, 33: 2.035, 34: 2.032, 35: 2.03, 36: 2.028, 37: 2.026, 38: 2.024, 39: 2.023, 40: 2.021,
};

export function tCritical(df: number): number {
  const d = Math.floor(df);
  if (d < 1) return Infinity;
  if (d <= 40) return T_05[d];
  if (d <= 60) return 2.0;
  if (d <= 120) return 1.98;
  return 1.96;
}

export type PairedT = { diffs: number[]; meanD: number; sdD: number; se: number; t: number; df: number; critical: number; reliable: boolean };

/**
 * Paired (repeated measures) t test on b - a.
 * t = mean difference / (SD of differences / square root of N), df = N - 1.
 */
export function pairedT(a: readonly number[], b: readonly number[], dp = 2): Worked<PairedT> {
  const d = diffScores(a, b, dp);
  const n = d.value.length;
  if (n < 2) return { value: { diffs: d.value, meanD: 0, sdD: 0, se: 0, t: 0, df: 0, critical: Infinity, reliable: false }, steps: d.steps };
  const m = mean(d.value, dp);
  const s = sd(d.value, dp);
  const root = round(Math.sqrt(n), dp);
  const se = round(s.value / root, dp);
  const t = se === 0 ? 0 : round(m.value / se, dp);
  const df = n - 1;
  const critical = tCritical(df);
  return {
    value: { diffs: d.value, meanD: m.value, sdD: s.value, se, t, df, critical, reliable: Math.abs(t) >= critical },
    steps: [
      ...d.steps,
      { ...m.steps[2], id: "meanD", label: "Mean of the differences" },
      { ...s.steps[3], id: "ss", label: "Sum of squared deviations of the differences" },
      { ...s.steps[5], id: "sdD", label: "SD of the differences" },
      { id: "se", label: "Standard error: SD divided by the square root of N", formula: `${fmt(s.value, dp)} / ${fmt(root, dp)} = ${fmt(se, dp)}`, value: se },
      { id: "t", label: "t: mean difference divided by the standard error", formula: `${fmt(m.value, dp)} / ${fmt(se, dp)} = ${fmt(t, dp)}`, value: t },
      { id: "df", label: "Degrees of freedom: N - 1", formula: `${n} - 1 = ${df}`, value: df },
    ],
  };
}

export type Slope = { meanX: number; meanY: number; sxy: number; sxx: number; slope: number; intercept: number };

/** Least-squares line through (x, y): slope = Sxy / Sxx, intercept = mean y - slope × mean x. */
export function slope(xs: readonly number[], ys: readonly number[], dp = 2): Worked<Slope> {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return { value: { meanX: 0, meanY: 0, sxy: 0, sxx: 0, slope: 0, intercept: 0 }, steps: [] };
  const x = xs.slice(0, n);
  const y = ys.slice(0, n);
  const mx = mean(x, dp).value;
  const my = mean(y, dp).value;
  const cross = x.map((v, i) => round((v - mx) * (y[i] - my), dp));
  const sq = x.map((v) => round((v - mx) ** 2, dp));
  const sxy = round(cross.reduce((a, b) => a + b, 0), dp);
  const sxx = round(sq.reduce((a, b) => a + b, 0), dp);
  const b = sxx === 0 ? 0 : round(sxy / sxx, dp);
  const a = round(my - b * mx, dp);
  return {
    value: { meanX: mx, meanY: my, sxy, sxx, slope: b, intercept: a },
    steps: [
      { id: "meanX", label: "Mean of x", formula: `(${x.map((v) => fmt(v, dp)).join(" + ")}) / ${n} = ${fmt(mx, dp)}`, value: mx },
      { id: "meanY", label: "Mean of y", formula: `(${y.map((v) => fmt(v, dp)).join(" + ")}) / ${n} = ${fmt(my, dp)}`, value: my },
      { id: "sxy", label: "For each point: (x - mean x) × (y - mean y). Add them up", formula: `${list(cross, dp)} = ${fmt(sxy, dp)}`, value: sxy },
      { id: "sxx", label: "For each point: (x - mean x) squared. Add them up", formula: `${list(sq, dp)} = ${fmt(sxx, dp)}`, value: sxx },
      { id: "slope", label: "Slope: the first total divided by the second", formula: `${fmt(sxy, dp)} / ${fmt(sxx, dp)} = ${fmt(b, dp)}`, value: b },
      { id: "intercept", label: "Intercept: mean y minus slope × mean x", formula: `${fmt(my, dp)} - ${fmt(b, dp)} × ${fmt(mx, dp)} = ${fmt(a, dp)}`, value: a },
    ],
  };
}

/**
 * z score for a proportion: the point on the normal curve with that much area
 * below it (Acklam's rational approximation, accurate to about 1e-9).
 */
export function zOf(p: number): number {
  if (!(p > 0 && p < 1)) return p <= 0 ? -Infinity : Infinity;
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const lo = 0.02425;
  if (p < lo) {
    const q = Math.sqrt(-2 * Math.log(p));
    return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }
  if (p > 1 - lo) return -zOf(1 - p);
  const q = p - 0.5;
  const r = q * q;
  return ((((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q) / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
}

export type Rates = { hitRate: number; faRate: number; corrected: boolean };

/**
 * Hit rate and false-alarm rate. A rate of exactly 0 or 1 has no z score, so
 * it is replaced by 1/(2N) or 1 - 1/(2N), the usual correction.
 */
export function sdtRates(hits: number, nSignal: number, fas: number, nNoise: number, dp = 3): Worked<Rates> {
  const fix = (k: number, n: number) => (n <= 0 ? 0.5 : k <= 0 ? 1 / (2 * n) : k >= n ? 1 - 1 / (2 * n) : k / n);
  const h = round(fix(hits, nSignal), dp);
  const f = round(fix(fas, nNoise), dp);
  const hc = nSignal > 0 && (hits <= 0 || hits >= nSignal);
  const fc = nNoise > 0 && (fas <= 0 || fas >= nNoise);
  const how = (k: number, n: number, v: number, c: boolean) => (c ? `${k} / ${n} would be ${k <= 0 ? 0 : 1}, so use ${k <= 0 ? `1 / (2 × ${n})` : `1 - 1 / (2 × ${n})`} = ${fmt(v, dp)}` : `${k} / ${n} = ${fmt(v, dp)}`);
  return {
    value: { hitRate: h, faRate: f, corrected: hc || fc },
    steps: [
      { id: "hitRate", label: "Hit rate: hits divided by trials with a target", formula: how(hits, nSignal, h, hc), value: h },
      { id: "faRate", label: "False-alarm rate: false alarms divided by trials with no target", formula: how(fas, nNoise, f, fc), value: f },
    ],
  };
}

export type DPrime = { zHit: number; zFa: number; dPrime: number };

/** Sensitivity: d′ = z(hit rate) - z(false-alarm rate). */
export function dPrime(hitRate: number, faRate: number, dp = 2): Worked<DPrime> {
  const zh = round(zOf(hitRate), dp);
  const zf = round(zOf(faRate), dp);
  const d = round(zh - zf, dp);
  return {
    value: { zHit: zh, zFa: zf, dPrime: d },
    steps: [
      { id: "zHit", label: "z for the hit rate", formula: `z(${fmt(hitRate, 3)}) = ${fmt(zh, dp)}`, value: zh },
      { id: "zFa", label: "z for the false-alarm rate", formula: `z(${fmt(faRate, 3)}) = ${fmt(zf, dp)}`, value: zf },
      { id: "dPrime", label: "d′: z(hits) minus z(false alarms)", formula: `${fmt(zh, dp)} - ${zf < 0 ? `(${fmt(zf, dp)})` : fmt(zf, dp)} = ${fmt(d, dp)}`, value: d },
    ],
  };
}

/** Response bias: c = -(z(hit rate) + z(false-alarm rate)) / 2. Above 0 leans "no", below 0 leans "yes". */
export function criterion(hitRate: number, faRate: number, dp = 2): Worked {
  const zh = round(zOf(hitRate), dp);
  const zf = round(zOf(faRate), dp);
  const total = round(zh + zf, dp);
  const c = round(-total / 2, dp);
  return {
    value: c,
    steps: [
      { id: "zSum", label: "Add the two z scores", formula: `${fmt(zh, dp)} + ${zf < 0 ? `(${fmt(zf, dp)})` : fmt(zf, dp)} = ${fmt(total, dp)}`, value: total },
      { id: "criterion", label: "Halve it and flip the sign", formula: `-(${fmt(total, dp)}) / 2 = ${fmt(c, dp)}`, value: c },
    ],
  };
}

/** Quartiles and spread of a set of scores (for class totals). Linear interpolation between ranks. */
export function spread(xs: readonly number[], dp = 1): { n: number; mean: number; sd: number; p25: number; median: number; p75: number } {
  const s = [...xs].filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  const n = s.length;
  if (!n) return { n: 0, mean: 0, sd: 0, p25: 0, median: 0, p75: 0 };
  const q = (p: number) => {
    const pos = (n - 1) * p;
    const lo = Math.floor(pos);
    const hi = Math.ceil(pos);
    return s[lo] + (s[hi] - s[lo]) * (pos - lo);
  };
  const m = s.reduce((a, b) => a + b, 0) / n;
  const v = n > 1 ? s.reduce((a, b) => a + (b - m) ** 2, 0) / (n - 1) : 0;
  return { n, mean: round(m, dp), sd: round(Math.sqrt(v), dp), p25: round(q(0.25), dp), median: round(q(0.5), dp), p75: round(q(0.75), dp) };
}
