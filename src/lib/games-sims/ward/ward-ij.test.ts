import { describe, expect, it } from "vitest";
import { CAMPAIGNS_I } from "./campaigns-i";
import { CAMPAIGNS_J } from "./campaigns-j";
import { campaignById, CAMPAIGNS } from "./campaigns";
import { papersInBeats, sceneOf } from "./deal";
import { choose, currentDecision, startState, visibleBeats, visiblePapers, weekReview, type WardState } from "./engine";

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
const thursday = (id: string, st: WardState) => visiblePapers(campaignById(id)!, st, 3).flatMap((p) => p.lines).join(" ");

describe("Ward Week sets I and J: five-day stays", () => {
  const SETS = [...CAMPAIGNS_I, ...CAMPAIGNS_J];
  it("are listed, with a day and papers every session", () => {
    for (const c of SETS) {
      expect(CAMPAIGNS.some((x) => x.id === c.id)).toBe(true);
      expect(c.chapters.map((ch) => ch.day)).toEqual(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]);
      const best = pick(c.id, q("best"));
      for (let i = 0; i < 5; i++) expect(visiblePapers(c, best, i).length, `${c.id} day ${i}`).toBeGreaterThan(0);
    }
  });
  it("the best choice is never the longest and the others are not much shorter", () => {
    for (const c of SETS)
      for (const ch of c.chapters)
        for (const d of ch.decisions) {
          const best = d.options.find((o) => o.q === "best")!;
          const others = d.options.filter((o) => o !== best).map((o) => o.text.length);
          expect(best.text.length, `${d.id} best is the longest`).toBeLessThan(Math.max(...others));
          expect(Math.min(...others) / best.text.length, d.id).toBeGreaterThanOrEqual(0.6);
        }
  });
  it("old app builds read the papers as plain lines before the story", () => {
    for (const c of SETS) {
      const s = papersInBeats(sceneOf(c, startState(c)));
      expect(s.beats[0]).toBe("Handover sheet, Night nurse to day team:");
      expect(s.beats.every((b) => b.trim().length > 0 && !b.includes("[object"))).toBe(true);
    }
  });
  it("new confusion left for the round on Tuesday ends in a fall on Thursday", () => {
    const c = campaignById("wk-kamala")!;
    const missed = pick("wk-kamala", (d, os) => (d === "ki2a" || d === "ki3x" ? q("poor")(d, os) : q("best")(d, os)));
    expect(thursday("wk-kamala", missed)).toContain("found on the floor");
    expect(weekReview(c, missed).some((r) => !r.good && r.text.startsWith("Tuesday"))).toBe(true);
    const good = pick("wk-kamala", q("best"));
    expect(thursday("wk-kamala", good)).not.toContain("found on the floor");
    expect(weekReview(c, good).every((r) => r.good)).toBe(true);
  });
  it("worsening confusion caught on Wednesday is a second chance: treated, no fall", () => {
    const c = campaignById("wk-kamala")!;
    const ids: string[] = [];
    const late = pick("wk-kamala", (d, os) => (ids.push(d), d === "ki2a" ? q("poor")(d, os) : q("best")(d, os)));
    expect(ids).toContain("ki3x");
    expect(late.flags).toContain("lateDelirium");
    expect(thursday("wk-kamala", late)).toContain("Sodium 123");
    expect(thursday("wk-kamala", late)).not.toContain("found on the floor");
    const r = weekReview(c, late);
    expect(r.some((x) => !x.good && x.text.includes("waited a day"))).toBe(true);
    expect(r.some((x) => x.text.includes("found on the floor"))).toBe(false);
    const goodIds: string[] = [];
    pick("wk-kamala", (d, os) => (goodIds.push(d), q("best")(d, os)));
    expect(goodIds).not.toContain("ki3x");
  });
  it("a tablet timeline kept from the doctor on Tuesday opens a liver emergency on Wednesday", () => {
    const c = campaignById("wk-sravani")!;
    const ids: string[] = [];
    pick("wk-sravani", (d, os) => (ids.push(d), d === "ks2a" ? q("poor")(d, os) : q("best")(d, os)));
    expect(ids).toContain("ks3x");
    const late = pick("wk-sravani", (d, os) => (d === "ks2a" ? q("poor")(d, os) : q("best")(d, os)));
    expect(thursday("wk-sravani", late)).toContain("started late");
    const never = pick("wk-sravani", (d, os) => (d === "ks2a" || d === "ks3x" ? q("poor")(d, os) : q("best")(d, os)));
    expect(never.flags).toContain("icu");
    expect(thursday("wk-sravani", never)).toContain("medical ICU");
    expect(thursday("wk-sravani", never)).not.toContain("She says she is fine now");
    expect(visibleBeats(c, { ...never, chapter: 3 }).join(" ")).toContain("In the ICU");
    expect(visibleBeats(c, { ...never, chapter: 3 }).join(" ")).not.toContain("go back to work");
    const friday = visiblePapers(c, never, 4).flatMap((p) => p.lines).join(" ");
    expect(friday).toContain("Still in the medical ICU");
    expect(friday).not.toContain("Discharge planned");
    expect(friday).not.toContain("fit for discharge");
    expect(weekReview(c, never).some((r) => !r.good && r.text.includes("ICU"))).toBe(true);
    expect(weekReview(c, never).some((r) => r.text.includes("discharge on her word"))).toBe(false);
    expect(thursday("wk-sravani", late)).not.toContain("medical ICU");
    const goodIds: string[] = [];
    const good = pick("wk-sravani", (d, os) => (goodIds.push(d), q("best")(d, os)));
    expect(goodIds).not.toContain("ks3x");
    expect(thursday("wk-sravani", good)).toContain("settling");
    expect(weekReview(c, good).every((r) => r.good)).toBe(true);
  });
});
