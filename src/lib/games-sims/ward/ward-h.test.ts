import { describe, expect, it } from "vitest";
import { CAMPAIGNS_H } from "./campaigns-h";
import { campaignById } from "./campaigns";
import { choose, currentDecision, startState, visiblePapers, weekReview, type WardState } from "./engine";

const pick = (id: string, choiceFor: (decision: string, os: { id: string; q: string }[]) => string): WardState => {
  const c = campaignById(id)!;
  let st = startState(c);
  for (let i = 0; i < 40 && !st.done; i++) {
    const d = currentDecision(c, st)!;
    st = choose(c, st, choiceFor(d.id, d.options));
  }
  return st;
};
const q = (want: string) => (_d: string, os: { id: string; q: string }[]) => (os.find((o) => o.q === want) ?? os[0]).id;

describe("Ward Week set H: five-day stays", () => {
  it("each day has papers and the best choice never stands out by length", () => {
    for (const c of CAMPAIGNS_H) {
      expect(c.chapters.map((ch) => ch.day)).toEqual(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
      expect(visiblePapers(c, startState(c), 0).length).toBeGreaterThan(0);
      for (const ch of c.chapters)
        for (const d of ch.decisions) {
          const best = d.options.find((o) => o.q === "best")!;
          const others = d.options.filter((o) => o !== best).map((o) => o.text.length);
          expect(best.text.length / (others.reduce((a, b) => a + b, 0) / others.length), d.id).toBeLessThanOrEqual(1.4);
          expect(best.text.length, `${d.id} best is the longest`).toBeLessThan(Math.max(...others));
        }
    }
  });
  it("a missed withdrawal seizure history on Tuesday shows up as a seizure on Thursday", () => {
    const c = campaignById("wk-gill")!;
    const missed = pick("wk-gill", (d, os) => (d === "hg2a" ? q("ok")(d, os) : q("best")(d, os)));
    expect(visiblePapers(c, missed, 3).flatMap((p) => p.lines).join(" ")).toContain("seizure lasting");
    expect(weekReview(c, missed).some((r) => !r.good && r.text.startsWith("Tuesday"))).toBe(true);
    const good = pick("wk-gill", q("best"));
    expect(visiblePapers(c, good, 3).flatMap((p) => p.lines).join(" ")).not.toContain("seizure lasting");
    expect(weekReview(c, good).every((r) => r.good)).toBe(true);
  });
  it("a delayed abuse report on Tuesday lets the tutor reach her on Thursday", () => {
    const c = campaignById("wk-ananya")!;
    const delayed = pick("wk-ananya", (d, os) => (d === "at2a" ? q("ok")(d, os) : q("best")(d, os)));
    expect(visiblePapers(c, delayed, 3).flatMap((p) => p.lines).join(" ")).toContain("spoke to Ananya");
    const good = pick("wk-ananya", q("best"));
    expect(visiblePapers(c, good, 3).flatMap((p) => p.lines).join(" ")).toContain("turned him away");
  });
});
