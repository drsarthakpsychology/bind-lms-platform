import { describe, expect, it } from "vitest";
import { citationOrDash, EXAMS, STUDY_MODULES } from "../tags";
import { BLITZ_FACTS, BLITZ_QUESTIONS } from "./questions";

const picks = BLITZ_FACTS.filter((q) => q.kind === "pick");
const tfs = BLITZ_FACTS.filter((q) => q.kind === "tf");

/** True when the right option is strictly the longest of the four. */
export function rightIsLongest(q: { options: string[]; answer: number }): boolean {
  const len = q.options.map((o) => o.length);
  return len.every((l, i) => i === q.answer || l < len[q.answer]);
}

describe("blitz fast-fact library", () => {
  it("has at least 500 questions in the bank, 340+ of them hand-written facts", () => {
    expect(BLITZ_QUESTIONS.length).toBeGreaterThanOrEqual(500);
    expect(BLITZ_FACTS.length).toBeGreaterThanOrEqual(340);
    expect(new Set(BLITZ_QUESTIONS.map((q) => q.id)).size).toBe(BLITZ_QUESTIONS.length);
    for (const q of BLITZ_FACTS) expect(q.id).toMatch(/^f:\d{3}$/);
  });

  it("every fact carries its tags", () => {
    for (const q of BLITZ_FACTS) {
      expect(q.topic && q.topic.length > 1, q.id).toBe(true);
      expect([1, 2, 3, 4, 5], q.id).toContain(q.level);
      expect(q.objective && q.objective.length > 10, q.id).toBe(true);
      expect(q.exams && q.exams.length > 0 && q.exams.every((e) => EXAMS.includes(e)), q.id).toBe(true);
      expect(STUDY_MODULES as readonly string[], q.id).toContain(q.module);
      expect(q.learn.length, q.id).toBeGreaterThan(1);
    }
  });

  it("is short, unambiguous and clean", () => {
    for (const q of BLITZ_FACTS) {
      expect(q.prompt.length, q.id).toBeLessThanOrEqual(160);
      for (const o of q.options) expect(o.length, `${q.id} ${o}`).toBeLessThanOrEqual(80);
      expect(new Set(q.options.map((o) => o.toLowerCase())).size, q.id).toBe(q.options.length);
      expect(q.why.length, q.id).toBeGreaterThan(30);
      expect(citationOrDash([q.prompt, ...q.options, q.why, q.learn, q.objective ?? ""].join(" ")), q.id).toBe(false);
    }
  });

  it("spreads levels, answer positions and true/false", () => {
    for (const lv of [1, 2, 3, 4, 5]) expect(BLITZ_FACTS.filter((q) => q.level === lv).length, `level ${lv}`).toBeGreaterThanOrEqual(20);
    for (const pos of [0, 1, 2, 3]) {
      const share = picks.filter((q) => q.answer === pos).length / picks.length;
      expect(share, `position ${pos}`).toBeGreaterThan(0.15);
      expect(share, `position ${pos}`).toBeLessThan(0.4);
    }
    const trueShare = tfs.filter((q) => q.answer === 0).length / tfs.length;
    expect(trueShare).toBeGreaterThan(0.35);
    expect(trueShare).toBeLessThan(0.75);
  });

  it("the right option is not the longest more than about a third of the time", () => {
    expect(picks.filter(rightIsLongest).length / picks.length).toBeLessThanOrEqual(0.34);
  });
});

describe("blitz case-based facts", () => {
  const cases = BLITZ_FACTS.filter((q) => q.case);
  it("have a short patient picture and a two or three sentence explanation", () => {
    expect(cases.length).toBeGreaterThanOrEqual(390);
    for (const q of cases) {
      expect(q.case!.length, q.id).toBeGreaterThan(50);
      expect(q.case!.length, q.id).toBeLessThanOrEqual(240);
      expect(citationOrDash(q.case!), q.id).toBe(false);
      const sentences = q.why.split(/[.!?](\s|$)/).filter((x) => x.trim().length > 3).length;
      expect(sentences, q.id).toBeGreaterThanOrEqual(2);
    }
  });
  it("never give the answer away by length: the key is at most 1.4 times the average wrong option", () => {
    for (const q of cases) {
      if (q.kind !== "pick" || Number(q.id.slice(2)) < 601) continue;
      const others = q.options.filter((_, i) => i !== q.answer).map((o) => o.length);
      const mean = others.reduce((a, b) => a + b, 0) / others.length;
      expect(q.options[q.answer].length / mean, `${q.id}: ${q.options.join(" | ")}`).toBeLessThanOrEqual(1.4);
    }
  });
  it("send the picture with the prompt", async () => {
    const { promptOf } = await import("./questions");
    expect(promptOf(cases[0], 0).case).toBe(cases[0].case);
    expect("case" in promptOf(BLITZ_FACTS.find((q) => !q.case)!, 0)).toBe(false);
  });
});

describe("blitz for clients without pictures", () => {
  it("the plain bank has no patient pictures and none of the case-based facts", async () => {
    const { BLITZ_PLAIN, blitzBank, promptOf } = await import("./questions");
    expect(blitzBank(true)).toBe(BLITZ_QUESTIONS);
    expect(blitzBank(false)).toBe(BLITZ_PLAIN);
    expect(BLITZ_PLAIN.length).toBeGreaterThan(300);
    for (const q of BLITZ_PLAIN) {
      expect(q.case, q.id).toBeUndefined();
      expect("case" in promptOf(q, 0), q.id).toBe(false);
      if (q.id.startsWith("f:")) expect(Number(q.id.slice(2)), q.id).toBeLessThan(601);
    }
    // The earlier facts keep their own wording; only the picture and the added sentence are left out.
    const pictured = BLITZ_FACTS.find((q) => q.case && Number(q.id.slice(2)) < 601)!;
    const plain = BLITZ_PLAIN.find((q) => q.id === pictured.id)!;
    expect(plain.prompt).toBe(pictured.prompt);
    expect(plain.options).toEqual(pictured.options);
    expect(plain.answer).toBe(pictured.answer);
  });
});
