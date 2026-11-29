/**
 * For tests only: the "What would you do?" server actions run in memory on
 * the same pure rules (scenario-play.ts), so a rendered game can be played
 * without a database. Never import this from app code.
 */
import { caseResult, revealBeat, scenarioView, whole, withMark } from "./scenario-play";
import { scenarioById, type Scenario } from "./scenarios";
import type { AnswerScenario, DealScenarios, ResumeScenarios } from "./scenario-view";

export const FAKE_SEED = 7;

export function fakeScenarioActions(round: () => readonly Scenario[]): { deal: DealScenarios; resume: ResumeScenarios; answer: AnswerScenario } {
  let ids: string[] = [];
  let marks: string[] = [];
  const firsts = new Map<string, number>();
  return {
    deal: async () => {
      ids = round().map((x) => x.id);
      marks = [];
      firsts.clear();
      return { ok: true, token: "t", deck: ids.map((id) => scenarioView(scenarioById(id)!, FAKE_SEED)), at: 0, recycled: false };
    },
    resume: async ({ ids: saved, at }) => {
      ids = (Array.isArray(saved) ? saved : []).map(String);
      return { ok: true, token: "t", deck: ids.map((id) => scenarioView(scenarioById(id)!, FAKE_SEED)), at, recycled: false };
    },
    answer: async ({ si, bi, pick, hints }) => {
      const sc = scenarioById(ids[si] ?? "");
      if (!sc || whole(pick, 10) === null) return { ok: false, error: "That didn't load. Try again." };
      const key = `${si}.${bi}`;
      const p = firsts.get(key) ?? pick;
      firsts.set(key, p);
      const r = revealBeat(sc, bi, FAKE_SEED, p, hints);
      if (!r) return { ok: false, error: "That didn't load. Try again." };
      marks = withMark(marks, si, bi, r.mark);
      const last = bi === sc.beats.length - 1;
      return { ok: true, token: "t", reveal: { ...r, ...(last ? { done: caseResult(sc, si, marks) } : {}) } };
    },
  };
}
