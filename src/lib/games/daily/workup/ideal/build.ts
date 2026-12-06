import type { CollateralSource, Ideal, MseDomainId, Workup } from "../types";

/**
 * Compact authoring for a case's ideal path, collateral and test marks.
 * - ask, mse, tests: [id, why].
 * - h, m, t: the differential a consultant would hold after the history,
 *   after the mental state and after the tests: [[id, confidence 1 to 9], ...], why.
 * - unsafe: test id to why leaving it out is unsafe here.
 * - coll: [budget in minutes, ...sources]; a source is
 *   [kind, who, label, text, minutes, yield, why].
 */
export type Snap3 = [[string, number], [string, number], [string, number], string];
export type CollSrc = [CollateralSource["kind"], string, string, string, number, 0 | 1 | 2, string];

export type IdealSrc = {
  ask: [string, string][];
  mse: [MseDomainId, string][];
  tests: [string, string][];
  h: Snap3;
  m: Snap3;
  t: Snap3;
  unsafe?: Record<string, string>;
  /** Rupees for tests, when the default (investigate.ts) is not right for the case; 0 turns the budget off (a case set outside India). */
  budget?: number;
  /** Tests already done before the visit: test id to the label of the result to read. They cost nothing now. */
  done?: Record<string, string>;
  coll?: [number, ...CollSrc[]];
};

const snap = (s: Snap3) => ({ ids: [s[0][0], s[1][0], s[2][0]], conf: [s[0][1], s[1][1], s[2][1]], why: s[3] });

export function ideal(s: IdealSrc): Ideal {
  return {
    ask: s.ask.map(([id, why]) => ({ id, why })),
    mse: s.mse.map(([id, why]) => ({ id, why })),
    tests: s.tests.map(([id, why]) => ({ id, why })),
    ddx: { h: snap(s.h), m: snap(s.m), t: snap(s.t) },
  };
}

/** The work-up with its ideal path, collateral and unsafe-to-skip tests added. */
export function withIdeal(w: Workup, s: IdealSrc): Workup {
  const [budget, ...src] = s.coll ?? [0];
  return {
    ...w,
    ideal: ideal(s),
    ...(s.budget ? { testBudget: s.budget } : {}),
    ...(s.budget === 0 ? { noBudget: true } : {}),
    tests: w.tests.map((t) => {
      let x = t;
      if (s.done?.[t.id]) x = { ...x, label: s.done[t.id], cost: { rs: 0, days: 0 } };
      if (s.unsafe?.[t.id]) x = { ...x, unsafeSkip: s.unsafe[t.id] };
      return x;
    }),
    ...(s.coll
      ? {
          collateral: {
            budget,
            sources: (src as CollSrc[]).map(([kind, who, label, text, cost, y, why], i) => ({ id: `c${i + 1}`, kind, who, label, text, cost, yield: y, why })),
          },
        }
      : {}),
  };
}
