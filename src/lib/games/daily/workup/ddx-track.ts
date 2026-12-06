/**
 * The running differential. In an investigation the student commits a ranked
 * top three, with rough confidence, three times: after the history (h),
 * after the mental state examination (m) and after the tests (t, the final
 * ranking). This scores how close each one is to what a clinician would hold
 * at that point, and whether each update moved the right way given what the
 * student had just learned. Pure: no I/O, no clock, no randomness.
 */

export const SNAP_POINTS = ["h", "m", "t"] as const;
export type SnapAt = (typeof SNAP_POINTS)[number];

/** A committed differential: three pool ids, most likely first, and a rough confidence for each (any positive scale). */
export type Snap = { ids: string[]; c: number[] };

/** What a clinician would hold at one point. */
export type Expected = { ids: string[]; conf: number[] };

/** The confidence levels a student can give (the web shows them as words). */
export const CONF_LEVELS = [1, 2, 3] as const;
/** When no confidence was sent (an older screen), the ranking alone: 50, 30, 20. */
export const RANK_CONF = [5, 3, 2];

export type Move = "toward" | "held" | "flat" | "stuck" | "away";

export type Step = {
  from: SnapAt;
  to: SnapAt;
  /** How close the earlier and the later differential are to what is expected at the later point (0 to 1). */
  before: number;
  after: number;
  /** How many new findings came in between (abnormal findings examined, useful tests ordered). */
  learned: number;
  move: Move;
  points: number;
};

export type Track = {
  /** Fit of each committed snapshot to what is expected at that point; null when not committed. */
  fit: Record<SnapAt, number | null>;
  steps: Step[];
  /** Out of DDX_TRACK_MAX. */
  points: number;
  notes: string[];
};

export const FIT_POINTS = 2;
/** A list this close to the expected one earns full points (three confidence words cannot match 9, 1, 1 exactly). */
export const FULL_FIT = 0.75;
export const STEP_POINTS = 3;
export const DDX_TRACK_MAX = FIT_POINTS * SNAP_POINTS.length + STEP_POINTS * 2;

/** A clean probability per id, from ids and raw confidences (missing or bad ones fall back to rank order). */
export function dist(s: { ids: string[]; c?: number[]; conf?: number[] }): Map<string, number> {
  const raw = s.c ?? s.conf ?? [];
  const w = s.ids.map((_, i) => {
    const v = raw[i];
    return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : (RANK_CONF[i] ?? 1);
  });
  const sum = w.reduce((a, x) => a + x, 0) || 1;
  const out = new Map<string, number>();
  s.ids.forEach((id, i) => out.set(id, (out.get(id) ?? 0) + w[i] / sum));
  return out;
}

/** How much two differentials agree, 0 to 1 (the shared probability). */
export function fitOf(s: Snap, e: Expected): number {
  const a = dist(s);
  const b = dist(e);
  let shared = 0;
  for (const [id, p] of a) shared += Math.min(p, b.get(id) ?? 0);
  return Math.round(shared * 100) / 100;
}

const NEAR = 0.1;
const GOOD = 0.7;

/** Did the update from one point to the next move the right way? */
export function judge(before: number, after: number, learned: number): Move {
  const d = after - before;
  if (d >= NEAR) return "toward";
  if (d <= -NEAR) return "away";
  if (before >= GOOD) return "held";
  return learned > 0 ? "stuck" : "flat";
}

const MOVE_POINTS: Record<Move, number> = { toward: 3, held: 3, flat: 2, stuck: 1, away: 0 };

/**
 * Score the trail. `expected` gives what a clinician would hold at each
 * point; `learned` how many new findings came in before m and before t.
 */
export function trackDdx(snaps: Partial<Record<SnapAt, Snap>>, expected: Record<SnapAt, Expected>, learned: { m: number; t: number }): Track {
  const fit = { h: null, m: null, t: null } as Record<SnapAt, number | null>;
  const notes: string[] = [];
  let points = 0;
  for (const at of SNAP_POINTS) {
    const s = snaps[at];
    if (!s) continue;
    fit[at] = fitOf(s, expected[at]);
    // Full points from FULL_FIT up: a fair working list need not match the consultant's exactly.
    points += FIT_POINTS * Math.min(1, fit[at]! / FULL_FIT);
  }
  if (!snaps.h) notes.push("No differential was committed after the history.");
  if (!snaps.m) notes.push("No differential was committed after the mental state examination.");

  const steps: Step[] = [];
  for (const [from, to] of [["h", "m"], ["m", "t"]] as const) {
    const a = snaps[from];
    const b = snaps[to];
    if (!a || !b) continue;
    const before = fitOf(a, expected[to]);
    const after = fitOf(b, expected[to]);
    const n = to === "m" ? learned.m : learned.t;
    const move = judge(before, after, n);
    steps.push({ from, to, before, after, learned: n, move, points: MOVE_POINTS[move] });
    points += MOVE_POINTS[move];
    if (move === "away") notes.push(`Between ${WORD[from]} and ${WORD[to]} your list moved away from where the findings pointed.`);
    if (move === "stuck") notes.push(`New findings came in before ${WORD[to]}, and your list did not change to take them in.`);
  }
  return { fit, steps, points: Math.round(Math.min(DDX_TRACK_MAX, points) * 10) / 10, notes };
}

const WORD: Record<SnapAt, string> = { h: "the history", m: "the mental state", t: "the tests" };

export const SNAP_LABEL: Record<SnapAt, string> = { h: "After the history", m: "After the mental state", t: "After the tests" };

export const MOVE_LABEL: Record<Move, string> = {
  toward: "Moved the right way",
  held: "Held a good list",
  flat: "Little changed, little new to go on",
  stuck: "Did not take in the new findings",
  away: "Moved away from the evidence",
};
