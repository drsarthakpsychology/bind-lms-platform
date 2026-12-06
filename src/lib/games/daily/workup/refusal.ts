/**
 * Why a work-up move changed nothing, in plain words for the student. Pure:
 * the server calls it only after the move was refused by the engine.
 */

import { type WAction, type WorkupCase, type WProgress } from "./engine";
import { budgetOn, collateralSource, collateralUsed, spentOn, testBudget } from "./investigate";
import { MSE_PICKS, TEST_PICKS } from "./types";

export const NO_TIME = "Not enough time left for that question.";
export const NO_PICKS = "You have used all your picks here.";
export const NO_MONEY = "The family cannot pay for that test now. Choose one that fits what is left.";
export const NO_COLL_TIME = "Not enough time left for that. Choose a shorter one or go on.";
export const DONE_ALREADY = "You have already done that.";
export const NOT_NOW = "That move isn't allowed now.";

export function refusalW(c: WorkupCase, p: WProgress, a: WAction): string {
  if (a.t !== "w") return NOT_NOW;
  const w = c.workup;
  switch (a.k) {
    case "ask":
      return NO_TIME;
    case "exam":
      if (p.stage === 2 && (p.examined as string[]).includes(a.id)) return DONE_ALREADY;
      return p.stage === 2 && p.examined.length >= MSE_PICKS ? NO_PICKS : NOT_NOW;
    case "test": {
      if (p.stage === 4 && p.tests.includes(a.id)) return DONE_ALREADY;
      if (p.stage !== 4 || !w.tests.some((t) => t.id === a.id)) return NOT_NOW;
      if (p.tests.length >= TEST_PICKS) return NO_PICKS;
      if (p.inv && budgetOn(w) && spentOn(w, [...p.tests, a.id]).rs > testBudget(w)) return NO_MONEY;
      return NOT_NOW;
    }
    case "coll": {
      const src = collateralSource(w, a.id);
      if (!p.inv || p.stage !== 1 || !src || p.coll.includes(a.id)) return NOT_NOW;
      return collateralUsed(w, p.coll) + src.cost > (w.collateral?.budget ?? 0) ? NO_COLL_TIME : NOT_NOW;
    }
    default:
      return NOT_NOW;
  }
}
